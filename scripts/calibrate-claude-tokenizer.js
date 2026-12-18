#!/usr/bin/env node
/**
 * EcoMeter AI — Claude tokenizer calibration.
 *
 * WHY THIS EXISTS
 * Without an Anthropic key, the extension counts Claude text with the bundled
 * cl100k tokenizer and labels the result "±10% · approx". That band was never
 * measured. Anthropic says Claude 4.7 and later use a newer tokenizer that
 * produces about 30% MORE tokens for the same text, and outside measurements
 * put it at 1.4–1.7x OpenAI's tokenizer. If either is right, every Claude count
 * without a key is a systematic undercount sitting inside a ±10% label, and every
 * Claude break-even on pricing.html is priced on too few tokens.
 *
 * WHAT IT DOES
 * Counts a fixed corpus three ways: locally with cl100k, and with Anthropic's
 * POST /v1/messages/count_tokens for each Claude model named below. Reports, per
 * content type, the Claude/cl100k ratio and how well "cl100k × ratio" predicts the
 * real count (MAE, bias, p95). Also reports characters per token, which is what
 * derive-archetypes.js needs to size a Claude message.
 *
 * COST
 * Anthropic documents token counting as FREE, with its own rate limit separate
 * from message creation (platform.claude.com/docs/en/build-with-claude/token-counting,
 * read 2026-12-18). No messages are created and nothing is billed.
 *
 * WHAT IT SENDS
 * Only this repo's own text and scripts/reasoning-prompts.json — never anyone's
 * chats. Nothing it sends is private.
 *
 * KEY
 * ANTHROPIC_API_KEY, or "anthropic" in the gitignored scripts/.keys.local.json
 * (same file measure-reasoning.js reads). Nothing prints or logs it.
 *
 * Run:
 *   node scripts/calibrate-claude-tokenizer.js --dry-run     corpus + request count, no network
 *   node scripts/calibrate-claude-tokenizer.js --limit 5     quick check, 5 samples per set
 *   node scripts/calibrate-claude-tokenizer.js               full run, writes the result to
 *                                                            scripts/claude-tokenizer-measurement.json
 *   --models a,b    override the models (default: one per tokenizer generation, plus a
 *                   second new-generation model to confirm they really share a tokenizer)
 *   --no-write      print only
 */
const fs = require('fs');
const path = require('path');
const https = require('https');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'claude-tokenizer-measurement.json');

const args = process.argv.slice(2);
const flag = f => args.includes(f);
const opt = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const DRY = flag('--dry-run');
const LIMIT = opt('--limit') ? parseInt(opt('--limit'), 10) : Infinity;
const WRITE = !flag('--no-write') && LIMIT === Infinity && !DRY;

// One model per tokenizer generation, plus a second new-generation model. Anthropic
// says 4.7+ share one tokenizer; the second model checks that instead of assuming it.
const MODELS = (opt('--models') || 'claude-opus-5-5,claude-sonnet-5-5,claude-sonnet-4-6').split(',').map(s => s.trim()).filter(Boolean);

// ── local ground for comparison: the exact cl100k the extension bundles ──
eval(fs.readFileSync(path.join(ROOT, 'extension/tokenizer_cl100k.js'), 'utf8'));
const cl = t => cl100k.encode(t).length;

// ── corpus: same construction as calibrate-tokenizer.js, plus real chat prompts ──
function chunk(text, size) {
  const out = [];
  for (let i = 0; i < text.length; i += size) {
    const s = text.slice(i, i + size).trim();
    if (s.length > 200) out.push(s);
  }
  return out;
}
const read = p => { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch { return ''; } };

const prose = [
  ...chunk(read('PROJECT-CONTEXT.md').replace(/```[\s\S]*?```/g, ''), 1200),
  ...chunk(read('CLAUDE.md'), 1200),
  ...chunk(read('README.md'), 1200),
  ...chunk(read('extension/STORE-LISTING.md'), 1200),
];
const code = [
  ...chunk(read('extension/sidepanel.js').slice(0, 120000), 1500),
  ...chunk(read('scripts/update-prices.js'), 1500),
  ...chunk(read('scripts/check-prices.js'), 1500),
];
const fenced = chunk(read('PROJECT-CONTEXT.md'), 2500).filter(s => s.includes('```'));
const urls = (() => {
  const all = (read('plan-limits.json') + read('extension/water.json') + read('transparency-index.json'))
    .match(/https?:\/\/[^\s"'<>)]+/g) || [];
  const out = [];
  for (let i = 0; i < all.length; i += 8) {
    const s = all.slice(i, i + 8).join('\n');
    if (s.length > 200) out.push(s);
  }
  return out;
})();
// Short, plain chat prompts: the one set here that looks like what people type.
const chat = (() => {
  try {
    const g = JSON.parse(read('scripts/reasoning-prompts.json')).groups || {};
    return Object.values(g).flat().filter(s => typeof s === 'string' && s.trim());
  } catch { return []; }
})();

const SETS = [
  ['chat prompts', chat],
  ['prose',        prose],
  ['code',         code],
  ['fenced md',    fenced],
  ['URL-dense',    urls],
].map(([name, s]) => [name, s.slice(0, LIMIT)]);

// The texts used to measure each model's fixed per-request framing. count_tokens
// counts a whole request, so the role/turn markers ride on every number. "a" and
// "the" are one token in every BPE we know of; taking the minimum over a few
// one-token texts gives framing = count - 1 without trusting any single one.
const PROBES = ['a', 'the', 'x', '.'];

const total = SETS.reduce((n, [, s]) => n + s.length, 0);
const requests = (total + PROBES.length) * MODELS.length;

console.log('Claude tokenizer calibration — corpus from this repo, cl100k as the local baseline.\n');
for (const [name, s] of SETS) console.log('  ' + name.padEnd(13) + String(s.length).padStart(4) + ' samples');
console.log('  models:       ' + MODELS.join(', '));
console.log('  requests:     ' + requests + ' to POST /v1/messages/count_tokens (free per Anthropic)\n');

if (DRY) {
  console.log('Dry run — no requests sent. cl100k totals per set:');
  for (const [name, s] of SETS) {
    const chars = s.reduce((a, t) => a + t.length, 0), toks = s.reduce((a, t) => a + cl(t), 0);
    console.log('  ' + name.padEnd(13) + String(toks).padStart(7) + ' tokens, ' + (chars / (toks || 1)).toFixed(2) + ' chars/token');
  }
  process.exit(0);
}

// ── key (same loader as measure-reasoning.js) ──
const KEYFILE = path.join(__dirname, '.keys.local.json');
let fileKeys = {};
try {
  if (fs.existsSync(KEYFILE)) fileKeys = JSON.parse(fs.readFileSync(KEYFILE, 'utf8').replace(/^\uFEFF/, ''));
} catch (e) {
  console.error('scripts/.keys.local.json exists but is not valid JSON: ' + e.message);
  process.exit(1);
}
const clean = s => (typeof s === 'string' ? s.trim().replace(/^[<"']+|[>"']+$/g, '') : undefined);
const KEY = clean(process.env.ANTHROPIC_API_KEY) || clean(fileKeys.anthropic);
if (!KEY) {
  console.error('No Anthropic key. Set ANTHROPIC_API_KEY, or put { "anthropic": "sk-ant-..." } in scripts/.keys.local.json.');
  console.error('Use --dry-run to see the corpus without one.');
  process.exit(1);
}
if (/paste|placeholder|^sk-\.\.\./i.test(KEY) || !/^[A-Za-z0-9_\-]{20,}$/.test(KEY)) {
  console.error('The Anthropic key is still placeholder text, not a real key.');
  process.exit(1);
}

// ── API ──
function post(body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = https.request({
      hostname: 'api.anthropic.com', path: '/v1/messages/count_tokens', method: 'POST',
      headers: { 'x-api-key': KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json',
                 'content-length': Buffer.byteLength(data) },
    }, res => {
      let d = ''; res.on('data', c => d += c);
      res.on('end', () => {
        let j = null; try { j = JSON.parse(d); } catch {}
        resolve({ status: res.statusCode, json: j, retryAfter: res.headers['retry-after'] });
      });
    });
    req.on('error', reject);
    req.setTimeout(60000, () => req.destroy(new Error('timeout')));
    req.write(data); req.end();
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function count(model, text) {
  for (let attempt = 0; attempt < 5; attempt++) {
    let r;
    try { r = await post({ model, messages: [{ role: 'user', content: text }] }); }
    catch (e) { await sleep(1000 * (attempt + 1)); continue; }
    if (r.status === 200 && r.json && typeof r.json.input_tokens === 'number') return r.json.input_tokens;
    if (r.status === 429 || r.status >= 500) { await sleep((parseFloat(r.retryAfter) || 2 ** attempt) * 1000); continue; }
    const msg = (r.json && r.json.error && r.json.error.message) || ('HTTP ' + r.status);
    throw new Error(model + ': ' + msg);   // 400/401/403/404: retrying will not help
  }
  throw new Error(model + ': gave up after retries');
}
// Small fixed concurrency: fast enough, nowhere near the documented RPM limits.
async function mapLimit(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); }
  }));
  return out;
}

// ── stats ──
const q = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const mean = xs => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);
const r3 = x => Math.round(x * 1000) / 1000;
const pct = x => (x * 100).toFixed(1) + '%';
const sgn = x => (x >= 0 ? '+' : '') + (x * 100).toFixed(1) + '%';

(async () => {
  const started = new Date().toISOString().slice(0, 10);
  const result = {
    measured_on: started,
    method: 'POST /v1/messages/count_tokens (free) per sample per model, minus that model\'s fixed request framing (min over one-token probes, minus 1). Compared with the bundled cl100k count of the same text. Ratio = Claude tokens / cl100k tokens per sample. "fit" scores cl100k × the set\'s mean ratio as a predictor of the real count.',
    caveat: 'The corpus is this repo\'s own technical prose and code plus 24 short chat prompts. It under-represents casual chat and has no non-English text, where tokenizers differ most. Counts are Anthropic\'s documented estimate, which may include a few system tokens that are not billed.',
    corpus: 'scripts/calibrate-claude-tokenizer.js (built from repo files and scripts/reasoning-prompts.json)',
    models: {},
  };

  for (const model of MODELS) {
    process.stdout.write('Counting with ' + model + ' ');
    let probes;
    try { probes = await mapLimit(PROBES, 2, t => count(model, t)); }
    catch (e) { console.log('\n  ✗ ' + e.message + ' — skipping this model.'); result.models[model] = { error: e.message }; continue; }
    const framing = Math.min(...probes) - 1;
    const sets = {}; const allRatios = []; const allFit = []; let ch = 0, tk = 0, errors = 0;

    for (const [name, samples] of SETS) {
      const rows = await mapLimit(samples, 4, async t => {
        try { const c = await count(model, t) - framing; process.stdout.write('.'); return { t, claude: c, cl: cl(t) }; }
        catch (e) { errors++; process.stdout.write('x'); return null; }
      });
      const ok = rows.filter(r => r && r.cl >= 5 && r.claude > 0);
      if (!ok.length) continue;
      const ratios = ok.map(r => r.claude / r.cl);
      const m = mean(ratios);
      const fitErr = ok.map(r => (r.cl * m - r.claude) / r.claude);
      const chars = ok.reduce((a, r) => a + r.t.length, 0), toks = ok.reduce((a, r) => a + r.claude, 0);
      ch += chars; tk += toks; allRatios.push(...ratios);
      sets[name] = {
        n: ok.length,
        ratio_mean: r3(m), ratio_p5: r3(q(ratios, 0.05)), ratio_p50: r3(q(ratios, 0.5)), ratio_p95: r3(q(ratios, 0.95)),
        chars_per_token: r3(chars / toks),
        fit_mae: r3(mean(fitErr.map(Math.abs))), fit_p95: r3(q(fitErr.map(Math.abs), 0.95)),
        uncorrected_bias: r3(mean(ok.map(r => (r.cl - r.claude) / r.claude))),
      };
    }
    // One overall ratio, and how well it does across every sample (the number a single
    // correction factor in the extension would actually achieve).
    const overall = mean(allRatios);
    result.models[model] = { framing_tokens: framing, probes, sets, ratio_overall: r3(overall),
                             chars_per_token_overall: r3(ch / (tk || 1)), errors };
    console.log(errors ? ' (' + errors + ' failed)' : '');
  }

  // ── single-factor fit: what one correction number in the extension would achieve ──
  for (const model of MODELS) {
    const m = result.models[model];
    if (!m || m.error) continue;
    // Re-derived from the per-set means, weighted by n, so the figure is reproducible from the file.
    let n = 0, wsum = 0; for (const s of Object.values(m.sets)) { n += s.n; wsum += s.ratio_mean * s.n; }
    m.ratio_weighted = r3(wsum / (n || 1));
  }

  // ── report ──
  console.log('\nset            model                 n   ratio   p5–p95        chars/tok  fit MAE  fit p95  cl100k bias');
  console.log('-'.repeat(108));
  for (const model of MODELS) {
    const m = result.models[model];
    if (!m || m.error) { console.log(model + ': ' + (m ? m.error : 'not run')); continue; }
    for (const [name, s] of Object.entries(m.sets)) {
      console.log(name.padEnd(14) + model.padEnd(20) + String(s.n).padStart(4) + s.ratio_mean.toFixed(2).padStart(8) +
        ('  ' + s.ratio_p5.toFixed(2) + '–' + s.ratio_p95.toFixed(2)).padEnd(14) + s.chars_per_token.toFixed(2).padStart(9) +
        pct(s.fit_mae).padStart(9) + pct(s.fit_p95).padStart(9) + sgn(s.uncorrected_bias).padStart(12));
    }
    console.log(('  ' + model + ': overall ratio ' + m.ratio_overall + ' (n-weighted ' + m.ratio_weighted + '), ' +
      m.chars_per_token_overall + ' chars/token, framing ' + m.framing_tokens + ' tokens per request'));
  }

  // Do the new-generation models really share a tokenizer? Compare their per-set ratios.
  const gen = MODELS.filter(k => result.models[k] && !result.models[k].error && !/4-[56]|4-5-|haiku-4/.test(k));
  if (gen.length > 1) {
    let worst = 0;
    for (const set of Object.keys(result.models[gen[0]].sets))
      for (const k of gen.slice(1)) {
        const a = result.models[gen[0]].sets[set], b = (result.models[k].sets || {})[set];
        if (a && b) worst = Math.max(worst, Math.abs(a.ratio_mean - b.ratio_mean) / a.ratio_mean);
      }
    result.same_tokenizer_check = { models: gen, worst_set_divergence: r3(worst) };
    console.log('\n' + gen.join(' vs ') + ': worst per-set divergence ' + pct(worst) +
      (worst < 0.01 ? ' — consistent with one shared tokenizer.' : ' — NOT the same counts; do not use one factor for both.'));
  }

  console.log('\nWhat this does NOT change: nothing in the extension or on the site reads this file yet.');
  console.log('The ratios become a correction (and a measured ±band) in a separate, reviewed change.');

  if (WRITE) {
    fs.writeFileSync(OUT, JSON.stringify(result, null, 2) + '\n');
    console.log('\nWrote ' + path.relative(ROOT, OUT));
  } else {
    console.log('\n(not written: ' + (LIMIT !== Infinity ? '--limit run' : '--no-write') + ')');
  }
})().catch(e => { console.error(e); process.exit(1); });
