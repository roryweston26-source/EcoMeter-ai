#!/usr/bin/env node
/**
 * Legerly — Subscription Auditor behaviour tests.
 *
 * check-auditor.js checks the DATA is consistent. This checks the ENGINE actually
 * recommends the right plan, by sweeping every combination of quiz answers and
 * asserting invariants, then exercising the EcoMeter import path.
 *
 * It found a real bug on the first run: the volume-aware downgrade kept its own
 * copy of "does this tier clear your needs" which never got the image-generation
 * gate, so 450 combinations told people who generate images regularly to drop to
 * a free tier that throttles it. Reading the code did not reveal that; sweeping
 * the space did.
 *
 * Zero dependencies. Loads the real audit.html and the real JSON, so it fails if
 * the page or the data drifts.  Run:  node scripts/test-auditor.js
 */
const fs = require('fs');
const R = require('path').join(__dirname, '..') + '/';

/* ---------- load the page's engine with a minimal DOM ---------- */
const html = fs.readFileSync(R + 'audit.html', 'utf8');
const src = html.slice(html.indexOf('<script>') + '<script>'.length, html.lastIndexOf('</script>'));

const stubEl = () => ({
  innerHTML: '', textContent: '', className: '', dataset: {}, files: null, offsetTop: 0, open: false,
  classList: { add() {}, remove() {}, contains() { return false; } },
  addEventListener() {}, click() {}, scrollIntoView() {},
  querySelector() { return stubEl(); }, querySelectorAll() { return []; }
});
const documentStub = { getElementById: stubEl, querySelector: stubEl, querySelectorAll: () => [] };
// A fake localStorage, so the saved-audit code can be driven. `blocked` makes every
// call throw, the way a private window or blocked site data does.
const fakeStore = { data: {}, writes: 0, blocked: false,
  getItem(k) { if (this.blocked) throw new Error('blocked'); return k in this.data ? this.data[k] : null; },
  setItem(k, v) { if (this.blocked) throw new Error('blocked'); this.writes++; this.data[k] = String(v); },
  removeItem(k) { if (this.blocked) throw new Error('blocked'); delete this.data[k]; } };
const windowStub = { scrollTo() {}, localStorage: fakeStore };
const FILES = { '/extension/prices.json': 'extension/prices.json',
                '/student-access.json': 'student-access.json',
                '/plan-limits.json': 'plan-limits.json',
                '/transparency-index.json': 'transparency-index.json' };
const fetchStub = url => {
  const f = FILES[String(url).split('?')[0]];
  if (!f) return Promise.resolve({ ok: false });
  return Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(fs.readFileSync(R + f, 'utf8'))) });
};
function FileReaderStub() {}

const EXPORTS = ['PLANS', 'API', 'MODELS', 'NAME', 'TOP_IS_FREE', 'LEGACY_ONLY', 'state',
  'recommend', 'profileFor', 'meetsNeeds', 'clearsNonModelNeeds', 'apiCostPerMonth',
  'currentPlans', 'classify', 'applyEcometer', 'limitsFactor', 'advancedModels', 'payOptions',
  'breakEven', 'costPerMessage', 'ARCHETYPE', 'PURPOSE_TOK', 'studentNote', 'offerLive',
  'needsSplit', 'shareLine', 'totalCard', 'money',
  'computeRecs', 'loadSaved', 'saveAudit', 'forgetAudit', 'resultDiff', 'privacyLine', 'loadPractices'];
const A = new Function('document', 'window', 'fetch', 'FileReader',
  src + '\nreturn {' + EXPORTS.join(',') + '};')(documentStub, windowStub, fetchStub, FileReaderStub);

/* ---------- load pricing.html's break-even engine, to compare against ----------
   audit.html carries its own copy of breakEven() so the Auditor can quote the same
   figure the subscriptions table shows. Two implementations of one number is the
   drift this repo keeps paying for, so rather than trust them to stay in step we
   load BOTH and assert they agree. pricing.html's script is an IIFE, so we slice
   its body and inject a return. */
const pricingHtml = fs.readFileSync(R + 'pricing.html', 'utf8');
const pSrc = pricingHtml.slice(pricingHtml.indexOf('<script>') + '<script>'.length, pricingHtml.lastIndexOf('</script>'));
const pBody = pSrc.slice(pSrc.indexOf('{', pSrc.indexOf('(function')) + 1, pSrc.lastIndexOf('})()'));
const pDocEl = () => ({
  innerHTML: '', textContent: '', value: '', className: '', dataset: {}, style: {}, checked: false, open: false,
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  addEventListener() {}, click() {}, appendChild() {}, setAttribute() {}, getAttribute() { return null; },
  querySelector() { return pDocEl(); }, querySelectorAll() { return []; }, closest() { return pDocEl(); },
  remove() {}, focus() {}
});
const pDoc = { getElementById: pDocEl, querySelector: pDocEl, querySelectorAll: () => [],
               createElement: pDocEl, body: pDocEl(), addEventListener() {} };
const pWin = { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), location: { hash: '' } };
const PFILES = { '/extension/prices.json': 'extension/prices.json', '/plan-limits.json': 'plan-limits.json' };
const pFetch = url => {
  const f = PFILES[String(url).split('?')[0]];
  if (!f) return Promise.resolve({ ok: false });
  return Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(fs.readFileSync(R + f, 'utf8'))) });
};
const P = new Function('document', 'window', 'fetch',
  pBody + '\nreturn { breakEven, costPerMessage, state, ceiling, capPerDay, limitsFor, longWindow, PLAN_LIMITS: () => PLAN_LIMITS, setPlanLimits: d => { PLAN_LIMITS = d; } };')(pDoc, pWin, pFetch);

let bad = 0, ran = 0;
const ok = (name, cond, detail) => {
  ran++;
  if (cond) return;
  bad++;
  console.log('  X ' + name + (detail !== undefined ? '  → ' + JSON.stringify(detail) : ''));
};

/* ---------- helpers mirroring how finish() builds its inputs ---------- */
const sigFor = a => ({
  hits_limits: a.limits, media: a.media, media_generation: a.media !== 'no',
  team: a.team === 'team', current_plans: A.currentPlans(a), priority: a.priority
});
const sorted = prov => A.PLANS[prov].slice().sort((x, y) => x.price - y.price);
const tierByName = (prov, nm) => A.PLANS[prov].find(t => t.m === nm);

// What did recommend() actually tell the user to do, and what does it cost?
function parse(prov, r) {
  const tiers = sorted(prov);
  if (/Team plan/.test(r.head)) return { kind: 'team', cost: Infinity };
  if (/pay-as-you-go/.test(r.head)) {
    const base = /Drop to free/.test(r.head) ? tiers[0]
      : tierByName(prov, (r.head.match(/^(.+?) \+ pay-as-you-go/) || [])[1]);
    const m = r.why.join(' ').match(/~\$([\d.]+)\/mo/);
    return { kind: 'hybrid', tier: base, cost: base ? base.price + (m ? parseFloat(m[1]) : 0) : NaN };
  }
  if (/Stay on the free/.test(r.head)) return { kind: 'tier', tier: tiers[0], cost: 0 };
  const m = r.head.match(/^(.+?) — \$/);
  const tier = m && tierByName(prov, m[1]);
  return { kind: 'tier', tier, cost: tier ? tier.price : NaN };
}

async function main() {
  await new Promise(r => setImmediate(r));   // let the prices.json fetch land

  /* ---------- 0. live data actually loaded ---------- */
  ok('prices.json fetched into API (not just the inline fallback)', !!A.API['gemini-3.6-flash']);
  ok('subscription prices synced', tierByName('google', 'Google AI Plus').price === 4.99);

  /* ---------- 1. full sweep of the answer space ---------- */
  const MSG = ['lt5', '5to20', '20to50', '50to150', '150plus'],
        FREQ = ['rarely', 'fewWeek', 'mostDays', 'manyDay', 'constant'],
        PUR = ['quick', 'writing', 'research', 'coding', 'agentic'],
        LIM = ['never', 'rarely', 'sometimes', 'often', 'constant'],
        FRO = ['default', 'sometimes', 'always'], MED = ['no', 'occ', 'regular'], TEAM = ['solo', 'team'],
        PRIO = ['cost', 'capability', 'privacy', 'feature'];
  const problems = {};
  const note = (t, extra) => { problems[t] = problems[t] || { n: 0, first: extra }; problems[t].n++; };
  let combos = 0;

  for (const prov of Object.keys(A.PLANS)) {
    const tiers = sorted(prov);
    for (const messages of MSG) for (const frequency of FREQ) for (const purpose of PUR)
    for (const limits of LIM) for (const frontier of FRO) for (const media of MED) for (const team of TEAM)
    for (const priority of PRIO) {
      const a = { tools: [prov], messages, frequency, purpose, limits, frontier, media, team,
                  pays: ['none'], priority, student: 'no' };
      const sig = sigFor(a);
      combos++;
      let pf, r;
      try { pf = A.profileFor(prov, a, sig); r = A.recommend(pf, sig); }
      catch (e) { note('THREW', { prov, a, e: String(e) }); continue; }
      if (!r || !r.head || !Array.isArray(r.why) || !r.why.length) { note('EMPTY_RESULT', { prov, a }); continue; }
      // A duration past 24 hours inside a per-day figure reads as nonsense ("2.5 days of
      // use a day"). Haiku 5.5's $0.10/$0.50 made it happen on Claude Pro on 2026-10-18.
      if (r.why.some(w => typeof w === 'string' && /days (of use a day|\/day)/.test(w)))
        note('DURATION_OVER_A_DAY_PER_DAY', { prov, a, line: r.why.find(w => /days (of use a day|\/day)/.test(w)) });
      // Both anchors can be the same model (Google AI Plus, 2026-10-20). The range copy then
      // printed "121 messages on Gemini 3.6 Flash, or 121 on Gemini 3.6 Flash".
      if (r.why.some(w => typeof w === 'string' && /messages on ([^,—]+), or [\d,.]+ on \1 —/.test(w)))
        note('SAME_MODEL_PRINTED_AS_A_RANGE', { prov, a, line: r.why.find(w => / or [\d,.]+ on /.test(w)) });

      const got = parse(prov, r);
      if (got.kind === 'team') {
        if (tiers.some(t => A.meetsNeeds(t, pf, sig))) note('TEAM_DEADEND_BUT_A_TIER_FITS', { prov, a });
        continue;
      }
      if (!got.tier) { note('UNPARSEABLE_HEAD', { prov, head: r.head }); continue; }

      if (got.kind === 'tier') {
        // must satisfy everything, and be the cheapest that does
        if (!A.meetsNeeds(got.tier, pf, sig)) note('RECOMMENDED_TIER_DOES_NOT_MEET_NEEDS', { prov, a, head: r.head });
        if (tiers.some(t => t.price < got.tier.price && A.meetsNeeds(t, pf, sig)))
          note('NOT_THE_CHEAPEST_TIER_THAT_FITS', { prov, a, head: r.head });
      } else {
        // the downgrade offloads MODELS to the API — it may not offload volume,
        // seats or image generation, and it must genuinely be cheaper
        if (!A.clearsNonModelNeeds(got.tier, pf, sig))
          note('DOWNGRADE_BASE_FAILS_VOLUME_SEATS_OR_MEDIA', { prov, a, head: r.head });
        const fit = tiers.find(t => A.meetsNeeds(t, pf, sig));
        if (fit && got.cost >= fit.price + 1e-9) note('DOWNGRADE_NOT_ACTUALLY_CHEAPER', { prov, a, head: r.head });
      }
    }

    // more usage must never cost less
    for (const purpose of PUR) for (const frontier of FRO) for (const media of MED) {
      let prev = -1;
      for (const messages of MSG) {
        const a = { tools: [prov], messages, frequency: 'mostDays', purpose, limits: 'never',
                    frontier, media, team: 'solo', pays: ['none'], priority: 'cost', student: 'no' };
        const sig = sigFor(a);
        const cost = parse(prov, A.recommend(A.profileFor(prov, a, sig), sig)).cost;
        if (cost < prev - 1e-9) note('MORE_VOLUME_COSTS_LESS', { prov, purpose, frontier, media, messages, cost, prev });
        prev = cost;
      }
    }
  }
  for (const t of Object.keys(problems)) ok('sweep: ' + t, false, problems[t]);
  ok('swept every answer combination with no invariant broken', Object.keys(problems).length === 0,
     { combos, kinds: Object.keys(problems) });

  /* ---------- 1b. break-even must match pricing.html exactly ---------- */
  {
    const limits = JSON.parse(fs.readFileSync(R + 'plan-limits.json', 'utf8'));
    const subs = JSON.parse(fs.readFileSync(R + 'extension/prices.json', 'utf8')).subscriptions;
    let compared = 0, mismatches = [];
    for (const arch of ['light', 'standard', 'heavy']) {
      P.state.arch = arch;                                   // pricing.html reads this
      const arc = { in: limits._meta.archetypes[arch].input, out: limits._meta.archetypes[arch].output, basis: 'cl100k' };
      for (const prov of Object.keys(A.PLANS)) for (const tier of A.PLANS[prov]) {
        const sub = subs.find(s => s.p === prov && s.m === tier.m);
        const lim = limits.plans.find(x => x.p === prov && x.m === tier.m);
        const mine = A.breakEven(prov, tier, arc);
        const theirs = P.breakEven(sub, lim);
        if (!mine && !theirs) continue;
        compared++;
        if (!mine || !theirs) { mismatches.push({ arch, plan: tier.m, mine: !!mine, theirs: !!theirs }); continue; }
        if (Math.abs(mine.few - theirs.few) > 1e-9 || Math.abs(mine.many - theirs.many) > 1e-9
            || mine.fewModel !== theirs.fewModel || mine.manyModel !== theirs.manyModel
            || Math.abs((mine.fewLowest || 0) - (theirs.fewLowest || 0)) > 1e-9
            || mine.fewLowestModel !== theirs.fewLowestModel)
          mismatches.push({ arch, plan: tier.m, mine, theirs });
      }
    }
    P.state.arch = 'standard';
    ok('break-even agrees with pricing.html on every plan and archetype', mismatches.length === 0,
       { compared, mismatches: mismatches.slice(0, 3) });
    ok('break-even was actually computed for the paid plans', compared >= 24, compared);

    // unmeasured_range: the headline must NOT move (it stays at 1x), and the low end
    // must be exactly the break-even at the bounding model's measured multiplier.
    // Computed by hand from the raw JSON, so neither engine is checked against itself.
    const ur = ((limits._meta.reasoning || {}).unmeasured_range || {}).models || {};
    let rangeChecked = 0;
    for (const [key, u] of Object.entries(ur)) {
      const mult = limits._meta.reasoning.models[u.up_to].mid;
      const rate = Object.values(JSON.parse(fs.readFileSync(R + 'extension/prices.json', 'utf8')).api).map(g => g[key]).find(Boolean);
      const arc = limits._meta.archetypes.standard;
      // Claude prices on its own tokenizer: archetype tokens times the MEASURED ratio in
      // _meta.tokenizer. Every model in unmeasured_range today is Claude 4.7+ ('current').
      const tf = key.startsWith('claude') ? limits._meta.tokenizer.claude_current : 1;
      for (const pl of limits.plans.filter(p => p.value_models && Object.values(p.value_models).includes(key))) {
        const sub = subs.find(s => s.p === pl.p && s.m === pl.m);
        if (!sub || !sub.price) continue;
        P.state.arch = 'standard';
        const b = P.breakEven(sub, pl);
        const at1 = sub.price / ((arc.input * rate.input + arc.output * rate.output) * tf) / limits._meta.month_days;
        const atUp = sub.price / ((arc.input * rate.input + arc.output * mult * rate.output) * tf) / limits._meta.month_days;
        ok(pl.m + ': headline still prices ' + key + ' at 1x', Math.abs(b.few - Math.min(at1, b.many)) < 1e-9, { few: b.few, at1 });
        ok(pl.m + ': low end is the ' + u.up_to + ' multiplier (x' + mult + ')',
           b.fewLowestModel === key && Math.abs(b.fewLowest - atUp) < 1e-9, { fewLowest: b.fewLowest, atUp });
        rangeChecked++;
      }
    }
    ok('the unmeasured range was exercised on at least one paid plan', rangeChecked > 0 || !Object.keys(ur).length, rangeChecked);

    // The Claude tokenizer factor applies to ARCHETYPE sizes (cl100k) and never to sizes
    // from an EcoMeter export, which are already in Claude's tokens. Both cost paths must
    // agree on that, and the factor must be exactly the measured one.
    {
      const key = 'claude-opus-5-5', tfc = limits._meta.tokenizer.claude_current, days = 30, msgs = 10;
      const arcA = { in: 4000, out: 500, basis: 'cl100k' }, arcE = { in: 4000, out: 500 };
      const perA = A.costPerMessage('anthropic', key, arcA), perE = A.costPerMessage('anthropic', key, arcE);
      ok('Claude archetype cost is the export cost times the measured factor', perA && perE && Math.abs(perA / perE - tfc) < 1e-9, { perA, perE, tfc });
      const base = { provider: 'anthropic', models_used: [key], days_per_month: days, messages_per_day: msgs,
        input_tokens_per_day: 4000 * msgs, output_tokens_per_day: 500 * msgs, perModel: null };
      const mA = A.apiCostPerMonth(Object.assign({}, base, { arc: arcA })), mE = A.apiCostPerMonth(Object.assign({}, base, { arc: arcE }));
      ok('monthly cost applies the factor to archetypes only, matching per-message', Math.abs(mA / (days * msgs) - perA) < 1e-9 && Math.abs(mE / (days * msgs) - perE) < 1e-9, { mA, mE });
      const gpt = A.costPerMessage('openai', 'gpt-5.6-sol', arcA), gptE = A.costPerMessage('openai', 'gpt-5.6-sol', arcE);
      ok('non-Claude models are untouched by the factor', gpt && Math.abs(gpt - gptE) < 1e-12, { gpt, gptE });
    }

    // The long-context tier is DORMANT at today's archetypes (heavy is 15k input,
    // the thresholds are 200k-272k), so comparing outputs can't see it — both pages
    // would agree even if one dropped it. Force an archetype over the threshold so
    // the branch is actually executed, and losing it fails here rather than silently
    // halving the cost the day someone adds a document-sized archetype.
    const prices = JSON.parse(fs.readFileSync(R + 'extension/prices.json', 'utf8'));
    const sol = prices.api.openai['gpt-5.6-sol'];
    ok('the model used for the long-context check still has a long tier', !!(sol && sol.long));
    if (sol && sol.long) {
      const big = { in: sol.long.over + 28000, out: 1000 };
      const pl = P.PLAN_LIMITS();
      pl._meta.archetypes.__over = { input: big.in, output: big.out };
      P.state.arch = '__over';
      const mine = A.costPerMessage('openai', 'gpt-5.6-sol', big);
      const theirs = P.costPerMessage('openai', 'gpt-5.6-sol');
      // gpt-5.6-sol reasons by default, so thinking tokens ride on the output side
      // in both engines; the expectation has to include them or it tests the old model.
      const rx = ((P.PLAN_LIMITS()._meta || {}).reasoning || {}).models || {};
      const mult = (rx['gpt-5.6-sol'] || {}).mid || 1;
      const shortRate = big.in * sol.input + big.out * mult * sol.output;
      const longRate  = big.in * sol.long.input + big.out * mult * sol.long.output;
      ok('above the threshold the LONG rate is used, not the short one',
         Math.abs(mine - longRate) < 1e-9 && Math.abs(mine - shortRate) > 1e-9, { mine, longRate, shortRate });
      ok('and pricing.html does the same thing there', Math.abs(mine - theirs) < 1e-9, { mine, theirs });
      P.state.arch = 'standard';
      delete pl._meta.archetypes.__over;
    }
  }

  /* ---------- 1b-credits. Max / Ultra API credits are shown, never netted ----------
     Rory, 2026-11-10: the $100 / $200 monthly Claude API credits only spend on the API,
     so they are a bonus line, not a discount. Any Claude recommendation landing on Max or
     Ultra must say so; no other tier may. */
  {
    let onCredit = 0, offCredit = 0, wrong = [];
    for (const messages of MSG)
      for (const frontier of FRO)
        for (const purpose of PUR) {
          const a = { tools: ['anthropic'], messages, frequency: 'constant', purpose, limits: 'often',
                      frontier, media: 'no', team: 'solo', pays: ['none'], priority: 'capability', student: 'no' };
          const sig = sigFor(a);
          let r; try { r = A.recommend(A.profileFor('anthropic', a, sig), sig); } catch (e) { continue; }
          const got = parse('anthropic', r); const tier = got.tier && got.tier.m;
          const has = (r.why || []).some(w => typeof w === 'string' && /a month of Claude API credits/.test(w));
          const should = tier === 'Claude Max' || tier === 'Claude Ultra';
          if (should) onCredit++; else offCredit++;
          if (has !== should) wrong.push(tier + ' ' + messages + ' ' + frontier);
        }
    ok('Max / Ultra recommendations name their API credits, and no other tier does (' + onCredit + ' on, ' + offCredit + ' off)',
       wrong.length === 0 && onCredit > 0, wrong.slice(0, 5));
  }

  /* ---------- 1c. break-even appears on a paid recommendation ---------- */
  {
    const a = { tools: ['anthropic'], messages: '50to150', frequency: 'constant', purpose: 'coding',
                limits: 'never', frontier: 'always', media: 'no', team: 'solo', pays: ['none'],
                priority: 'cost', student: 'no' };
    const sig = sigFor(a);
    const r = A.recommend(A.profileFor('anthropic', a, sig), sig);
    const line = r.why.find(w => typeof w === 'string' && /Break even at/.test(w));
    ok('a paid recommendation carries the break-even figure', !!line, r.why);
    ok('break-even line names both value models', !!line && /Opus|Haiku|Sonnet/.test(line), line);
    ok('and says where the user sits against it',
       r.why.some(w => typeof w === 'string' && /messages\/day (clears|you're below)/.test(w)), r.why);
    // Opus 5.5 is priced at 1x for want of a measurement; the user must be told how
    // far that figure could fall, not just shown one confident number.
    const range = r.why.find(w => typeof w === 'string' && /haven’t measured how much/.test(w));
    ok('an unmeasured reasoning model carries its range to the user',
       !!range && /Opus 5\.5/.test(range) && /Opus 5 did/.test(range), range || r.why);
    // free recommendations must NOT carry one — there is nothing to break even on
    const b = Object.assign({}, a, { messages: 'lt5', frequency: 'rarely', purpose: 'quick', frontier: 'default' });
    const rb = A.recommend(A.profileFor('anthropic', b, sigFor(b)), sigFor(b));
    ok('a free recommendation carries no break-even line',
       /Stay on the free/.test(rb.head) && !rb.why.some(w => typeof w === 'string' && /Break even/.test(w)), rb.head);
  }

  /* ---------- 1d. the DeepSeek price caveat says something TRUE ----------
     It claimed "still the cheapest provider we track" for six days after the
     2026-08-24 rise had moved DeepSeek to third. The rates were updated; the
     sentence they justified was not. check-prices.js §9 guards the ranking from
     the data side — this guards that the corrected sentence actually reaches the
     user, which is the half a string search cannot prove. */
  {
    const a = { tools: ['deepseek'], messages: '50to150', frequency: 'constant', purpose: 'coding',
                limits: 'never', frontier: 'always', media: 'no', team: 'solo', pays: ['none'],
                priority: 'cost', student: 'no' };
    const sig = sigFor(a);
    const r = A.recommend(A.profileFor('deepseek', a, sig), sig);
    const line = r.why.find(w => typeof w === 'string' && /DeepSeek carried out the price rise/.test(w));
    ok('the DeepSeek price caveat reaches the user', !!line, r.why);
    ok('it does NOT claim DeepSeek is the cheapest provider',
       !!line && !/cheapest provider we track/i.test(line), line);
    ok('it places DeepSeek third of the Auditor set (behind Haiku 5.5), and second off-peak',
       !!line && /now the third cheapest/.test(line) && /off-peak lifts it to second of the four/.test(line) && !/cheapest of the four again/.test(line), line);
    ok('it still carries the peak/off-peak clock warning',
       !!line && /half price/.test(line), line);
  }

  /* ---------- 2. over/under-payment detection ---------- */
  {
    const a = { tools: ['openai'], messages: '5to20', frequency: 'mostDays', purpose: 'writing', limits: 'never',
                frontier: 'default', media: 'no', team: 'solo', pays: ['openai::ChatGPT Plus'], priority: 'cost', student: 'no' };
    const sig = sigFor(a);
    const r = A.recommend(A.profileFor('openai', a, sig), sig);
    const save = r.why.find(w => typeof w === 'object' && /saves/.test(w.html));
    ok('spots overpayment against a plan the user says they buy', !!save, r.why);
    ok('saving is priced off the real plan price', !!save && /\$20/.test(save.html), save && save.html);
  }

  /* ---------- 2b. every paid tier is selectable ----------
     Four of the ten were not, and the list was hand-written with no guard on the
     completeness direction. The expensive one was Claude Max 20x: a $200/mo payer
     had to pick "Claude Max", which resolved to Max 5x at $100, so the saving we
     quoted them was $100/mo too small — this tool's headline number, wrong, on the
     largest overpayment it exists to catch. */
  {
    const opts = A.payOptions(), vals = new Set(opts.map(o => o.v));
    const missing = [];
    for (const prov of Object.keys(A.PLANS)) for (const tier of A.PLANS[prov])
      if (tier.price > 0 && !vals.has(prov + '::' + tier.m)) missing.push(prov + '::' + tier.m);
    ok('every paid tier can be named in "what do you pay for today?"', missing.length === 0, missing);
    ok('the pays list still offers "Nothing" and the API', vals.has('none') && vals.has('api'));

    const a = { tools: ['anthropic'], messages: '5to20', frequency: 'mostDays', purpose: 'writing',
                limits: 'never', frontier: 'default', media: 'no', team: 'solo',
                pays: ['anthropic::Claude Ultra'], priority: 'cost', student: 'no' };
    const cp = A.currentPlans(a);
    ok('Claude Ultra (was Max 20x) resolves to its own $200 price', cp.length === 1 && cp[0].price === 200, cp);
    const sig = sigFor(a);
    const r = A.recommend(A.profileFor('anthropic', a, sig), sig);
    const save = r.why.find(w => typeof w === 'object' && /saves/.test(w.html));
    ok('and the over-payment is quoted against $200, not $100', !!save && /\$200/.test(save.html), save && save.html);
  }

  /* ---------- 2c. frequency moves the money ----------
     It used to feed nothing but the cosmetic level badge, so a few-times-a-week
     user was billed for a month of daily use and every subscription looked better
     than it was. Volume for CAP checks still has to be the busy day. */
  {
    const base = { tools: ['openai'], messages: '20to50', purpose: 'writing', limits: 'never',
                   frontier: 'always', media: 'no', team: 'solo', pays: ['none'], priority: 'cost', student: 'no' };
    const daily = Object.assign({}, base, { frequency: 'constant' });
    const weekly = Object.assign({}, base, { frequency: 'fewWeek' });
    const pd = A.profileFor('openai', daily, sigFor(daily));
    const pw = A.profileFor('openai', weekly, sigFor(weekly));
    ok('a few-times-a-week user is billed for fewer days than a daily one',
       pw.days_per_month < pd.days_per_month, { weekly: pw.days_per_month, daily: pd.days_per_month });
    ok('and the API bill scales with exactly that',
       Math.abs(A.apiCostPerMonth(pw) / A.apiCostPerMonth(pd) - pw.days_per_month / pd.days_per_month) < 1e-9,
       { weekly: A.apiCostPerMonth(pw), daily: A.apiCostPerMonth(pd) });
    ok('but the cap check still uses the busy day, not the average',
       pw.messages_per_day === pd.messages_per_day, { pw: pw.messages_per_day, pd: pd.messages_per_day });
    ok('while break-even compares the average day', pw.avg_messages_per_day < pw.messages_per_day,
       { avg: pw.avg_messages_per_day, busy: pw.messages_per_day });
    ok('an unknown frequency bills all 30 days — never understate an API bill',
       A.profileFor('openai', Object.assign({}, base, { frequency: 'nonsense' }), sigFor(base)).days_per_month === 30);
  }

  /* ---------- 2d. "what matters most" is not dead ----------
     It was collected into the signals object and read by nothing: the last question
     before the result changed nothing about the result. The second assertion here is
     the one that would have caught that. */
  {
    let worse = null, moved = 0;
    for (const prov of Object.keys(A.PLANS))
      for (const messages of MSG) for (const purpose of PUR) for (const frontier of FRO) for (const media of MED) {
        const base = { tools: [prov], messages, frequency: 'mostDays', purpose, limits: 'never',
                       frontier, media, team: 'solo', pays: ['none'], student: 'no' };
        const c = Object.assign({}, base, { priority: 'cost' });
        const k = Object.assign({}, base, { priority: 'capability' });
        const rc = parse(prov, A.recommend(A.profileFor(prov, c, sigFor(c)), sigFor(c)));
        const rk = parse(prov, A.recommend(A.profileFor(prov, k, sigFor(k)), sigFor(k)));
        if (rc.cost > rk.cost + 1e-9 && !worse) worse = { prov, base, cost: rc.cost, capability: rk.cost };
        if (Math.abs(rc.cost - rk.cost) > 1e-9) moved++;
      }
    ok('"lowest cost" never lands on a costlier answer than "best capability"', !worse, worse);
    ok('and the tie-break actually fires somewhere — question 11 is wired to something', moved > 0, moved);

    const a = { tools: ['openai'], messages: '50to150', frequency: 'mostDays', purpose: 'coding',
                limits: 'never', frontier: 'always', media: 'no', team: 'solo', pays: ['none'],
                priority: 'privacy', student: 'no' };
    const rp = A.recommend(A.profileFor('openai', a, sigFor(a)), sigFor(a));
    ok('the privacy answer gets an actual answer back',
       rp.why.some(w => typeof w === 'string' && /privacy matters most/.test(w)), rp.why);
    // The graded branch. The fake fetch above used not to serve transparency-index.json,
    // so the assertion just above only ever saw the 'couldn't load' fallback. Since the
    // Index page was retired (2026-11-12) each graded point links to the provider's own
    // page instead, and nothing may link to the retired page.
    await A.loadPractices();
    for (const prov of ['openai', 'anthropic', 'google', 'microsoft', 'deepseek']) {
      const line = A.privacyLine(prov);
      ok('privacy answer for ' + prov + ' is graded, with a provider source link', /states it|does not state it/.test(line) && line.includes('<a href="https://'), line);
      ok('privacy answer for ' + prov + ' does not link to the retired Index', !line.includes('transparency-index.html'), line);
    }
    const b = Object.assign({}, a, { priority: 'feature' });
    const rf = A.recommend(A.profileFor('openai', b, sigFor(b)), sigFor(b));
    ok('the feature answer names what the tier actually adds',
       rf.why.some(w => typeof w === 'string' && /specific feature is what matters/.test(w)), rf.why);
    ok('and never leaks a raw feature key at the reader',
       !rf.why.some(w => typeof w === 'string' && /sol-pro|image-gen|video-gen|extended-thinking/.test(w)), rf.why);
  }

  /* ---------- 2b. more than one tool ----------
     The quiz path used to give every tool the reader's WHOLE busy day, so a 50-a-day
     user on ChatGPT and Claude was sized as 50 on each — double their real use, and
     sometimes two subscriptions where one would do. The busy-day answer is now a total
     across tools and each tool is sized on its share. */
  let splitCombos = 0, twoPaidBefore = 0, twoPaidAfter = 0, splitChanged = 0;
  {
    const base = { messages: '20to50', frequency: 'mostDays', purpose: 'writing', limits: 'never',
      frontier: 'default', media: 'no', pays: ['none'], team: 'solo', priority: 'cost', student: 'no' };
    const mpd = a => A.profileFor(a.tools[0], a, sigFor(a)).messages_per_day;
    const per = (a, p) => A.profileFor(p, a, sigFor(a)).messages_per_day;
    const one = Object.assign({}, base, { tools: ['openai'] });
    ok('one tool still gets the whole busy day', mpd(one) === 35, mpd(one));
    ok('and is never asked how to split it', !A.needsSplit(one));
    const two = Object.assign({}, base, { tools: ['openai', 'anthropic'], split: 'even' });
    ok('two tools are asked how to split', A.needsSplit(two));
    ok('an even split halves the busy day', per(two, 'openai') === 17.5 && per(two, 'anthropic') === 17.5,
       [per(two, 'openai'), per(two, 'anthropic')]);
    const unanswered = Object.assign({}, two, { split: undefined });
    ok('no split answer falls back to even, never to the whole day', per(unanswered, 'openai') === 17.5);
    const main = Object.assign({}, base, { tools: ['openai', 'anthropic', 'google'], split: 'anthropic' });
    const shares = ['openai', 'anthropic', 'google'].map(p => per(main, p));
    ok('"mostly" gives the main tool two-thirds', Math.abs(shares[1] - 35 * 2 / 3) < 1e-9, shares);
    ok('and the rest share what is left', Math.abs(shares[0] - shares[2]) < 1e-9 && shares[0] < shares[1], shares);
    ok('the shares add back up to the busy day', Math.abs(shares.reduce((s, x) => s + x, 0) - 35) < 1e-9, shares);
    const stale = Object.assign({}, base, { tools: ['openai', 'google'], split: 'anthropic' });
    ok('a main tool since deselected falls back to even', per(stale, 'openai') === 17.5);
    const withOther = Object.assign({}, base, { tools: ['openai', 'other'], split: 'other' });
    ok('"something else" takes its share too', Math.abs(per(withOther, 'openai') - 35 / 3) < 1e-9, per(withOther, 'openai'));
    const sl = A.shareLine('anthropic', A.profileFor('anthropic', main, sigFor(main)), main);
    ok('the card says the two-thirds is our assumption', /two-thirds is our assumption/.test(sl || ''), sl);
    ok('a single tool gets no share line', A.shareLine('openai', A.profileFor('openai', one, sigFor(one)), one) === null);

    // Sweep every pair of tools: the split must never make a tool MORE expensive than
    // the old whole-day sizing, and count how often it changes the advice.
    const provs = Object.keys(A.PLANS);
    for (let i = 0; i < provs.length; i++) for (let j = i + 1; j < provs.length; j++)
    for (const messages of MSG) for (const frequency of FREQ) for (const purpose of PUR)
    for (const limits of LIM) for (const frontier of FRO) for (const media of MED)
    for (const split of ['even', provs[i], provs[j]]) {
      const pair = [provs[i], provs[j]];
      const a = Object.assign({}, base, { tools: pair, messages, frequency, purpose, limits, frontier, media, split });
      const sig = sigFor(a);
      splitCombos++;
      let paidNow = 0, paidOld = 0;
      for (const p of pair) {
        const now = A.recommend(A.profileFor(p, a, sig), sig);
        const solo = Object.assign({}, a, { tools: [p] });
        const old = A.recommend(A.profileFor(p, solo, sig), sig);
        const cNow = now.monthly == null ? Infinity : now.monthly, cOld = old.monthly == null ? Infinity : old.monthly;
        if (cNow > cOld + 1e-9) note('SPLIT_MADE_A_TOOL_DEARER', { p, a, now: now.head, old: old.head });
        if (now.head !== old.head) splitChanged++;
        if (now.paid) paidNow++; if (old.paid) paidOld++;
      }
      if (paidOld >= 2) twoPaidBefore++;
      if (paidNow >= 2) twoPaidAfter++;
    }
    for (const t of Object.keys(problems)) if (/^SPLIT_/.test(t)) ok('split sweep: ' + t, false, problems[t]);
    ok('the split sweep ran', splitCombos > 0, splitCombos);
    ok('splitting never adds a second paid plan', twoPaidAfter <= twoPaidBefore, { twoPaidBefore, twoPaidAfter });

    // The combined card sums the per-tool costs and names two paid plans out loud.
    const heavy = Object.assign({}, base, { tools: ['openai', 'anthropic'], messages: '150plus',
      frontier: 'always', split: 'even', pays: ['openai::ChatGPT Pro', 'anthropic::Claude Ultra'] });
    const hs = sigFor(heavy);
    const recs = heavy.tools.map(p => ({ prov: p, r: A.recommend(A.profileFor(p, heavy, hs), hs) }));
    const card = A.totalCard(recs, heavy, hs);
    const sum = recs.reduce((s, x) => s + (x.r.monthly || 0), 0);
    ok('the combined card shows the summed monthly cost', card.includes(A.money(sum) + '/mo all in'), { card, sum });
    ok('one tool gets no combined card', A.totalCard(recs.slice(0, 1), heavy, hs) === '');
  }

  /* ---------- 2c. remembering the last audit ----------
     Opt-in, this browser only, deletable. The check on a return visit re-runs the
     saved answers and must say "changed" only when the advice or its cost moved. */
  {
    ok('nothing is stored just by loading the page', fakeStore.writes === 0 && A.loadSaved() === null, fakeStore.data);
    const srcCalls = (src.match(/\.setItem\(/g) || []).length;
    ok('saveAudit is the only place the page writes to storage', srcCalls === 1, srcCalls);
    const a = { tools: ['openai', 'anthropic'], split: 'even', messages: '20to50', frequency: 'mostDays',
      purpose: 'writing', limits: 'never', frontier: 'sometimes', media: 'no',
      pays: ['openai::ChatGPT Plus'], team: 'solo', priority: 'cost', student: 'no' };
    const { recs } = A.computeRecs(a);
    ok('saving works when storage is available', A.saveAudit(a, recs) === true);
    const saved = A.loadSaved();
    ok('the saved answers come back intact', saved && JSON.stringify(saved.answers) === JSON.stringify(a), saved);
    ok('and carry the day they were saved', saved && /^\d{4}-\d{2}-\d{2}$/.test(saved.savedAt), saved && saved.savedAt);
    ok('re-run at the same prices, nothing has changed', A.resultDiff(saved, A.computeRecs(saved.answers).recs).length === 0);
    const moved = JSON.parse(JSON.stringify(saved));
    moved.results[0].head = 'Something we said before.';
    const d = A.resultDiff(moved, recs);
    ok('a different recommendation is reported as a change', d.length === 1 && d[0].prov === moved.results[0].prov, d);
    const cheaper = JSON.parse(JSON.stringify(saved));
    cheaper.results[0].monthly = (cheaper.results[0].monthly || 0) + 5;
    ok('a cost that moved $5 is a change', A.resultDiff(cheaper, recs).length === 1);
    const pennies = JSON.parse(JSON.stringify(saved));
    pennies.results[0].monthly = (pennies.results[0].monthly || 0) + 0.2;
    ok('a few cents of drift is not', A.resultDiff(pennies, recs).length === 0);
    A.forgetAudit();
    ok('Forget deletes it', A.loadSaved() === null && Object.keys(fakeStore.data).length === 0, fakeStore.data);
    fakeStore.data['legerly.auditor.saved.v1'] = '{not json';
    ok('a corrupt entry reads as nothing saved', A.loadSaved() === null);
    fakeStore.data = {};
    fakeStore.blocked = true;
    ok('blocked storage reads as nothing saved', A.loadSaved() === null);
    ok('and saving reports that it failed rather than throwing', A.saveAudit(a, recs) === false);
    fakeStore.blocked = false;
  }

  /* ---------- 3. EcoMeter import ---------- */
  const load = log => { A.state.i = 0; A.state.answers = {}; A.applyEcometer(log); };
  const withRest = (o) => Object.assign(A.state.answers,
    { frequency: 'mostDays', purpose: 'writing', limits: 'never', media: 'no',
      pays: ['none'], team: 'solo', priority: 'cost', student: 'no' }, o || {});
  const profile = prov => A.profileFor(prov, A.state.answers, sigFor(A.state.answers));

  load({ version: 2, platforms: [{ provider: 'openai', messages_per_day: 30,
    input_tokens_per_day: 18000, output_tokens_per_day: 15000, billed_input_tokens_per_day: 120000,
    user_turns_per_day: 30, billed_days: 30, models_used: ['gpt-5.6-luna', 'gpt-5.6-sol'],
    model_usage: [
      { key: 'gpt-5.6-luna', input_tokens_per_day: 15000, output_tokens_per_day: 12000, billed_input_tokens_per_day: 100000 },
      { key: 'gpt-5.6-sol', input_tokens_per_day: 3000, output_tokens_per_day: 3000, billed_input_tokens_per_day: 20000 }] }] });
  withRest();
  let pf = profile('openai');
  ok('v2 prices the billed input, not the visible text', pf.input_tokens_per_day === 120000, pf.input_tokens_per_day);
  ok('v2 carries the per-model split', pf.perModel && pf.perModel.length === 2);
  ok('v2 sets the frontier signal from a paid-tier model', A.state.answers.frontier === 'always', A.state.answers.frontier);
  // Output is multiplied by the model's reasoning factor: measured output tokens are
  // the VISIBLE reply, and a reasoning model bills its thinking at the output rate on
  // top. luna does not reason (no entry, so 1); sol does.
  const rm = k => {
    const r = ((P.PLAN_LIMITS() || {})._meta || {}).reasoning || {};
    const e = (r.models || {})[k];
    return e && typeof e.mid === 'number' ? e.mid : 1;
  };
  const expected = (100000 * A.API['gpt-5.6-luna'].in + 12000 * rm('gpt-5.6-luna') * A.API['gpt-5.6-luna'].out
                  + 20000 * A.API['gpt-5.6-sol'].in + 3000 * rm('gpt-5.6-sol') * A.API['gpt-5.6-sol'].out) * pf.days_per_month;
  ok('and the reasoning multiplier is actually in there', rm('gpt-5.6-sol') > 1, rm('gpt-5.6-sol'));
  ok('each model is priced at its OWN rate', Math.abs(A.apiCostPerMonth(pf) - expected) < 1e-9,
     { got: A.apiCostPerMonth(pf), expected });
  ok('and billed across the days actually used, not a flat 30', pf.days_per_month === 24, pf.days_per_month);

  load({ version: 1, platforms: [{ provider: 'anthropic', messages_per_day: 20,
    input_tokens_per_day: 9000, output_tokens_per_day: 7000, models_used: ['claude-sonnet-5'] }] });
  withRest(); pf = profile('anthropic');
  ok('v1 falls back to visible input', pf.input_tokens_per_day === 9000, pf.input_tokens_per_day);
  ok('v1 absent billed field is not read as zero', pf.input_tokens_per_day > 0);
  ok('free-tier-only models do not set the frontier signal', A.state.answers.frontier === 'default');

  load({ version: 2, platforms: [{ provider: 'anthropic', messages_per_day: 5, input_tokens_per_day: 4000,
    output_tokens_per_day: 3000, billed_input_tokens_per_day: 0, models_used: ['claude-sonnet-5'] }] });
  withRest();
  ok('a MEASURED billed value of 0 is respected', profile('anthropic').input_tokens_per_day === 0);

  let threw = null;
  try {
    load({ version: 2, platforms: [
      { provider: 'xai', messages_per_day: 50, input_tokens_per_day: 1, output_tokens_per_day: 1, models_used: ['grok-4.5'] },
      { provider: 'openai', messages_per_day: 10, input_tokens_per_day: 5000, output_tokens_per_day: 4000, models_used: ['gpt-5.6-luna'] }] });
  } catch (e) { threw = String(e); }
  ok('an export naming a provider we do not audit does not throw', !threw, threw);
  ok('unaudited provider is dropped', !(A.state.answers.tools || []).includes('xai'), A.state.answers.tools);
  ok('audited provider in the same export survives', (A.state.answers.tools || []).includes('openai'));

  load({ version: 2, platforms: [{ provider: 'openai', messages_per_day: 10, input_tokens_per_day: 5000,
    output_tokens_per_day: 4000, billed_input_tokens_per_day: 30000, models_used: ['gpt-4o'],
    model_usage: [{ key: 'gpt-4o', input_tokens_per_day: 5000, output_tokens_per_day: 4000, billed_input_tokens_per_day: 30000 }] }] });
  withRest(); pf = profile('openai');
  ok('a legacy model unknown to the tier list does not force an upgrade',
     /Stay on the free/.test(A.recommend(pf, sigFor(A.state.answers)).head));
  ok('that legacy model is still priced', A.apiCostPerMonth(pf) > 0);

  for (const [name, log] of [['empty platforms', { platforms: [] }], ['no platforms key', {}],
                             ['platform with no numbers', { version: 2, platforms: [{ provider: 'openai' }] }]]) {
    threw = null;
    try { load(log); withRest(); A.recommend(profile('openai'), sigFor(A.state.answers)); } catch (e) { threw = String(e); }
    ok('degenerate export survives: ' + name, !threw, threw);
  }

  load({ version: 2, platforms: [
    { provider: 'openai', messages_per_day: 30, input_tokens_per_day: 1000, output_tokens_per_day: 1000, models_used: ['gpt-5.6-luna'] },
    { provider: 'anthropic', messages_per_day: 40, input_tokens_per_day: 1000, output_tokens_per_day: 1000, models_used: ['claude-sonnet-5'] }] });
  ok('the volume band uses total messages across platforms', A.state.answers.messages === '50to150', A.state.answers.messages);
  withRest();
  ok('but each provider is sized on ITS OWN volume', profile('anthropic').messages_per_day === 40);

  /* ---------- 3b. a corrected pre-filled answer beats the export ----------
     The quiz pre-filled these, showed them as answerable, let the reader change
     them — and then used the export's value anyway. Asking a question and
     discarding the answer, only harder to notice than the dead question 11. */
  load({ version: 2, platforms: [{ provider: 'openai', messages_per_day: 30, input_tokens_per_day: 18000,
    output_tokens_per_day: 15000, billed_input_tokens_per_day: 120000, models_used: ['gpt-5.6-luna'] }] });
  withRest();
  ok('the import records which answers it filled in', !!(A.state.answers._ecoFill || {}).messages,
     A.state.answers._ecoFill);
  ok('left alone, the measured volume is used', profile('openai').messages_per_day === 30);
  A.state.answers.messages = 'lt5';
  A.state.answers._ecoOverride = { messages: true };
  const corrected = profile('openai');
  ok('corrected, the reader own answer wins', corrected.messages_per_day === 3, corrected.messages_per_day);
  ok('and we stop calling that volume measured', corrected.measured === false);
  {
    // A corrected count is a busy day across ALL tools, so with two platforms each
    // gets its measured share of it, not the whole corrected total.
    load({ version: 2, platforms: [
      { provider: 'openai', messages_per_day: 30, input_tokens_per_day: 1000, output_tokens_per_day: 1000, models_used: ['gpt-5.6-luna'] },
      { provider: 'anthropic', messages_per_day: 10, input_tokens_per_day: 1000, output_tokens_per_day: 1000, models_used: ['claude-sonnet-5'] }] });
    withRest({ messages: '150plus' });
    A.state.answers._ecoOverride = { messages: true };
    const o = profile('openai').messages_per_day, c = profile('anthropic').messages_per_day;
    ok('a corrected total is split by the export’s measured shares', o === 150 && c === 50, { o, c });
    ok('and an export is never asked the split question', !A.needsSplit(A.state.answers));
  }
  ok('but the measured per-message SIZE survives and rescales',
     Math.abs(corrected.input_tokens_per_day - 3 * (120000 / 30)) < 1, corrected.input_tokens_per_day);

  /* ---------- 4. the student answer has to reach the recommendation ----------
     It didn't: the routes panel rendered below the cards, so a student could be told
     to buy a plan while a free year of that same plan sat further down the page,
     unconnected. These assert the join exists, stays inside 'claimable by this
     reader', and dies with the deadline. */
  const stu = o => Object.assign({ tools: ['google'], frequency: 'mostDays', messages: '20to50',
    purpose: 'writing', limits: 'sometimes', frontier: 'default', media: 'no', team: 'solo',
    pays: ['none'], priority: 'cost', student: 'student' }, o || {});
  const gNote = A.studentNote('google', stu());
  ok('a student picking Gemini is told about the claimable route', !!gNote, gNote);
  ok('and the note names the offer from the data, not from prose here',
     !!gNote && gNote.includes('Google'), gNote);
  ok('a non-student gets no student note', A.studentNote('google', stu({ student: 'no' })) === null);
  ok('a teacher is not sold a student offer', A.studentNote('google', stu({ student: 'teacher' })) === null);
  ok('an institutional programme is not presented as claimable',
     A.studentNote('anthropic', stu({ tools: ['anthropic'] })) === null);
  ok('a deadline in the past is not a live offer', A.offerLive({ claim_by: '2020-01-01' }) === false);
  ok('a deadline in the future is', A.offerLive({ claim_by: '2099-01-01' }) === true);
  ok('and a route with no deadline is live', A.offerLive({}) === true);

  /* ---------- 5. the two cost paths must agree ----------
     apiCostPerMonth() drives the recommendation; costPerMessage() drives the
     break-even figure printed beside it. Both answer "what would this usage cost on
     the API", and for one day they answered differently: break-even counted thinking
     tokens and the API estimate did not, so the Auditor advised dropping a plan
     against a bill it had understated by ~30%. Two implementations of one number is
     the drift this repo keeps paying for — assert they agree per message. */
  {
    for (const [prov, key] of [['anthropic', 'claude-opus-5'], ['openai', 'gpt-5.6-sol'],
                               ['openai', 'gpt-5.6-luna'], ['google', 'gemini-3.6-flash']]) {
      const msgs = 20, days = 30;
      // No perModel: that path keys tokens as inTok/outTok, and writing in/out here
      // silently produced zero-cost profiles that made this very test pass vacuously.
      const p = { provider: prov, models_used: [key], days_per_month: days,
        messages_per_day: msgs, input_tokens_per_day: 4000 * msgs, output_tokens_per_day: 500 * msgs };
      const monthly = A.apiCostPerMonth(p);
      const perMsg = A.costPerMessage(prov, key, { in: 4000, out: 500 });
      if (monthly == null || perMsg == null) { ok('cost paths comparable for ' + key, false, 'null'); continue; }
      ok('both cost paths agree per message on ' + key,
         Math.abs(monthly / (days * msgs) - perMsg) < 1e-9,
         { monthlyPerMsg: monthly / (days * msgs), perMsg });
    }
  }

  /* ---------- 6. the unquantified weekly window reaches the reader ----------
     Anthropic and Google both state that a weekly cap sits above their short window
     and publish neither figure, which makes every `cap` on this page a BURST rate.
     The number cannot be corrected — guessing lower would push people onto pricier
     tiers on a figure nobody published — so the only honest fix is to say it, and
     say it only to the users a weekly cap can actually reach.

     Three things have to hold, and the first is the one that rots: the caveat has to
     reach r.why at all. The 2026-08-30 DeepSeek caveat sat in the code for six days
     saying something false because hand-driving the wizard never reached its branch. */
  {
    const base = { tools: [], messages: '50to150', purpose: 'writing', limits: 'never',
                   frontier: 'default', media: 'no', team: 'solo', pays: ['none'],
                   priority: 'cost', student: 'no' };
    const ask = (prov, frequency) => {
      const a = Object.assign({}, base, { tools: [prov], frequency });
      const sig = sigFor(a);
      return A.recommend(A.profileFor(prov, a, sig), sig).why
        .map(w => (typeof w === 'string' ? w : w.html || '')).join(' ');
    };
    const WEEKLY = /caps usage weekly as well as in short windows/;
    for (const prov of ['anthropic', 'google']) {
      ok('weekly-window caveat reaches a most-days ' + prov + ' user', WEEKLY.test(ask(prov, 'mostDays')));
      // ...and stays quiet for someone it cannot bite. A caveat that fires on every
      // reader is noise, and noise is how a real warning stops being read.
      ok('weekly-window caveat stays quiet for a rarely-' + prov + ' user', !WEEKLY.test(ask(prov, 'rarely')));
    }
    // OpenAI DOES state a weekly window as of 2026-08-31 — for Codex and the agentic
    // features sharing its allowance, not for ChatGPT chat. The Auditor prices chat,
    // so it must stay silent: repeating a Codex disclosure at a Plus subscriber
    // asserts about a surface this tool does not measure. pricing.html shows it,
    // scope named. This check changed meaning on that date and the comment says so,
    // because a green check whose reason has silently moved is worse than a red one.
    ok('weekly-window caveat does not fire for a window scoped to another product',
       !WEEKLY.test(ask('openai', 'mostDays')));
    {
      const oai = JSON.parse(fs.readFileSync(R + 'plan-limits.json', 'utf8')).plans
        .find(p => p.p === 'openai' && p.m === 'ChatGPT Plus');
      ok('the OpenAI weekly window is still recorded, and still scoped',
         !!(oai && (oai.unquantified_windows || [])[0] &&
            oai.unquantified_windows[0].window === '7d' &&
            oai.unquantified_windows[0].scope),
         oai && oai.unquantified_windows);
    }
    // The claim must trace to the data, not to the copy. Read plan-limits.json off
    // DISK: P.PLAN_LIMITS() falls back to pricing.html's inline snapshot, which mirrors
    // the same field — so emptying the real file left this check green while the two
    // checks above went red. A guard that passes off the mirror of the thing it is
    // guarding is worth nothing.
    const pl = JSON.parse(fs.readFileSync(R + 'plan-limits.json', 'utf8'));
    const stated = (pl.plans || []).filter(l => (l.unquantified_windows || []).some(u => u.window === '7d'));
    ok('a 7d unquantified window is recorded for the providers the caveat names',
       ['anthropic', 'google'].every(p => stated.some(l => l.p === p)),
       stated.map(l => l.p + '/' + l.m));
  }

  /* ---------- 7. the ceiling's window arithmetic ----------
     A ceiling is the SMALLEST messages-per-day any published window permits, and the
     math panel prints every window beside it. Two invariants therefore have to hold
     or the panel contradicts the headline it explains: the headline equals the
     smallest window, and no window row is below it.

     No shipped plan reaches a ceiling through a multiplier — every chain has
     base_disclosed:false or scope_unclear — so that branch is unexercised by the
     real data, and it was wrong: it carried the BASE's per-day rates up to a
     multiplied headline, printing 143 msgs/day under a headline of 714. Synthetic
     plans are the only way to reach it. */
  {
    const live = P.PLAN_LIMITS();
    const L = JSON.parse(JSON.stringify(live));
    L.plans.push({ p:'openai', m:'__TestBase', provenance:'disclosed',
      caps:[{ n:100, unit:'messages', window:'5h', soft:false, scope_limited:false },
            { n:1000, unit:'messages', window:'7d', soft:false, scope_limited:false }],
      value_models:{ low:'gpt-5.4-mini', high:'gpt-5.6-sol' } });
    L.plans.push({ p:'openai', m:'__TestX5', provenance:'derived',
      multiplier:{ of:'__TestBase', x:5 }, value_models:{ low:'gpt-5.4-mini', high:'gpt-5.6-sol' } });
    P.setPlanLimits(L);
    try {
      // 1000/week is 143/day; 100/5h is 480/day if held round the clock. The weekly
      // window binds, and picking the other one would overstate the plan by 3.4x.
      const base = P.capPerDay(L.plans[L.plans.length - 2]);
      ok('ceiling binds on the smallest window, not the first',
         base && base.cap.window === '7d', base && base.cap.window);
      ok('binding rate is the smallest window rate',
         base && Math.abs(base.perDay - 1000 / 7) < 1e-9, base && base.perDay);
      ok('no window row sits below the headline',
         base && base.windows.every(w => w.perDay >= base.perDay - 1e-9),
         base && base.windows.map(w => w.cap.window + ':' + Math.round(w.perDay)));
      // The multiplied tier must not inherit rates that contradict its own headline.
      const via = P.capPerDay(L.plans[L.plans.length - 1]);
      ok('multiplier scales the headline', via && Math.abs(via.perDay - 5000 / 7) < 1e-9,
         via && via.perDay);
      ok('a multiplied ceiling does not print the base plan\u2019s per-day windows as its own',
         via && !via.windows, via && via.windows && via.windows.map(w => Math.round(w.perDay)));
      // Every SHIPPED plan with a ceiling must satisfy the same invariant.
      P.setPlanLimits(live);
      for (const pl of live.plans) {
        const c = P.capPerDay(pl);
        if (!c || !c.windows) continue;
        ok('headline equals the smallest window on ' + pl.m,
           Math.abs(c.perDay - Math.min(...c.windows.map(w => w.perDay))) < 1e-9,
           { headline: c.perDay, windows: c.windows.map(w => w.perDay) });
      }
    } finally { P.setPlanLimits(live); }
  }

  /* ---------- 8. the longer-window column ----------
     It answers two questions per plan: is there a window longer than a day, and does
     it bind harder than the short one. Both answers are claims about a PROVIDER, so
     the failure modes are the ones this repo keeps paying for: asserting an absence
     nobody checked, and dividing two numbers that do not measure the same thing. */
  {
    // Load the FILE, not whatever the engine happens to hold. pricing.html falls back
    // to an inline snapshot that mirrors only what the cells render, and window_check's
    // provenance is not part of that — so reading the engine's copy made every 'none'
    // look like an 'unchecked' and the guard passed on an empty set. Second time this
    // exact trap has been hit in this file; the tell is a count assertion reading 0.
    const L = JSON.parse(fs.readFileSync(R + 'plan-limits.json', 'utf8'));
    P.setPlanLimits(L);
    let ratios = 0, nones = 0;
    for (const pl of L.plans) {
      const w = P.longWindow(pl);

      // "none published" is an assertion about the provider. It may only be made where
      // a check was actually recorded — otherwise the cell must say we have not looked.
      // This is the ⚪-versus-🔴 rule from the Transparency Index, one column over.
      if (w.state === 'none') {
        nones++;
        ok('"none published" on ' + pl.m + ' is backed by a recorded check',
           !!(w.read && w.read.checked && (w.read.pages_read || []).length), w.read);
      }

      // A ratio between two windows is meaningless unless they measure the same thing.
      // Microsoft publishes 25 agent tasks a month and 15 minutes of Vision a day;
      // dividing those would produce a confident number about nothing.
      if (w.state === 'ratio') {
        ratios++;
        ok('ratio on ' + pl.m + ' compares like with like',
           w.long.cap.unit === w.short.cap.unit &&
           (w.long.cap.scope || '') === (w.short.cap.scope || ''),
           { long: w.long.cap, short: w.short.cap });
        ok('ratio on ' + pl.m + ' is the SHORT window over the LONG one',
           Math.abs(w.ratio - (w.short.perDay / w.long.perDay)) < 1e-9 && w.ratio > 0);
        // A long window that is LOOSER than the short one would not be the binding
        // constraint, and calling it "tighter" would be backwards.
        ok('the long window on ' + pl.m + ' actually binds harder', w.ratio >= 1, w.ratio);
      }
    }
    // Z.ai is the only plan on the table with both windows sized, and the figure is
    // quoted in FRESHNESS B4, PROJECT-CONTEXT and the commit history. Pin it.
    const lite = P.longWindow(L.plans.find(p => p.m === 'GLM Coding Lite'));
    ok('the Z.ai binding ratio is still 6.72x', lite.state === 'ratio' &&
       Math.abs(lite.ratio - 6.72) < 0.005, lite.ratio);
    ok('exactly the plans with two sized windows get a ratio', ratios === 3, ratios);
    ok('at least one plan is recorded as having no longer window', nones > 0, nones);

    // FRESHNESS B9 tabulates how many plans land in each state. That table was wrong
    // in three of six rows on the day it was written, because it was typed from a
    // mid-build snapshot — a stale number inside the entry documenting a stale-number
    // guard. Recompute it and fail on drift, the same way check-transparency §4b does
    // for the allowance counts.
    {
      const counts = {};
      for (const pl of L.plans) { const s = P.longWindow(pl).state; counts[s] = (counts[s] || 0) + 1; }
      const fresh = fs.readFileSync(R + 'FRESHNESS.md', 'utf8');
      for (const st of ['ratio', 'sized', 'named', 'none', 'unchecked', 'unknown']) {
        const m = fresh.match(new RegExp('\\| `' + st + '` \\| (\\d+)'));
        if (!m) { ok('FRESHNESS B9 tabulates the ' + st + ' state', false); continue; }
        ok('FRESHNESS B9 count for ' + st + ' matches the engine',
           Number(m[1]) === (counts[st] || 0), { doc: Number(m[1]), actual: counts[st] || 0 });
      }
      ok('every plan lands in exactly one longer-window state',
         Object.values(counts).reduce((a, b) => a + b, 0) === L.plans.length, counts);
    }
    P.setPlanLimits(P.PLAN_LIMITS());
  }

  console.log(bad ? '\n' + bad + ' FAILURE(S) of ' + ran + ' checks'
                  : 'all auditor behaviour tests pass — ' + ran + ' checks, ' + combos + ' answer combinations swept, plus ' + splitCombos + ' two-tool ones');
  process.exit(bad ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
