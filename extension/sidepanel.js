// ── Storage schema version ────────────────────────────────
const STORAGE_VERSION = 1;

const versionFooterEl = document.getElementById('version-footer');
if (versionFooterEl) versionFooterEl.textContent = 'EcoMeter AI v' + chrome.runtime.getManifest().version + ' by Legerly';

// ── DOM refs ──────────────────────────────────────────────
const setupScreen   = document.getElementById('setup-screen');
const trackerScreen = document.getElementById('tracker-screen');
const apiKeyInput   = document.getElementById('api-key-input');
const saveBtn       = document.getElementById('save-btn');
const errorMsg      = document.getElementById('error-msg');
const statusDot     = document.getElementById('status-dot');
const platformBadge = document.getElementById('platform-badge');
const totalTokens   = document.getElementById('total-tokens');
const totalMsgs     = document.getElementById('total-msgs');
const ioRatio       = document.getElementById('io-ratio');
const totalCost     = document.getElementById('total-cost');
const modelLabel    = document.getElementById('model-label');
const modelMain     = document.getElementById('model-select-main');
const msgList       = document.getElementById('msg-list');
const totalWater      = document.getElementById('water-inline');
const waterDisclaimer = document.getElementById('water-disclaimer');
const refreshBtn    = document.getElementById('refresh-btn');
const clearBtn      = document.getElementById('clear-btn');
const logoutBtn     = document.getElementById('logout-btn');
const latestBtn     = document.getElementById('latest-btn');
const exportBtn     = document.getElementById('export-btn');
const usageOptin    = document.getElementById('usage-optin');
const usageActions  = document.getElementById('usage-actions');
const clearUsageBtn = document.getElementById('clear-usage-btn');
const footerStatus  = document.getElementById('footer-status');
const setupGoogleKeyInput   = document.getElementById('setup-google-key-input');
const setupLink             = document.getElementById('setup-link');
const anthropicKeyInput     = document.getElementById('anthropic-key-input');
const anthropicKeySave      = document.getElementById('anthropic-key-save');
const anthropicKeyClear     = document.getElementById('anthropic-key-clear');
const googleKeyInput = document.getElementById('google-key-input');
const googleKeySave  = document.getElementById('google-key-save');
const googleKeyClear = document.getElementById('google-key-clear');
const openaiKeyInput = document.getElementById('openai-key-input');
const openaiKeySave  = document.getElementById('openai-key-save');
const openaiKeyClear = document.getElementById('openai-key-clear');
const exactStatus    = document.getElementById('exact-status');

// ── Pricing — loaded from prices.json ────────────────────
let FLAT_PRICES = {};

// A build freezes prices.json, so a promotional rate would otherwise outlive its end
// date for as long as that build stays in the store, understating cost (2x for the
// Gemini promos), which is the harmful direction. prices.json records each promo as
// { until, standard }: once the user's local date is past `until`, use `standard`.
// `until` is the last promo day, inclusive. When the provider never published the
// reverting rate (`standard: null`, e.g. GPT-5.6 Sol) the rate is left alone, since
// inventing one is worse; a later build has to fix that case. Local date, not the
// provider's time zone, so the switch can be off by a few hours at the boundary.
function localDay(d) {
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function effectiveRate(entry, today) {
  const promo = entry && entry.promo;
  if (!promo || !promo.until || !promo.standard) return entry;
  if (typeof promo.standard.input !== 'number' || typeof promo.standard.output !== 'number') return entry;
  if (today <= promo.until) return entry;
  const out = Object.assign({}, entry, { input: promo.standard.input, output: promo.standard.output });
  delete out.promo;
  return out;
}

function parsePrices(json, today) {
  const day = today || localDay(new Date());
  const temp = {};
  for (const provider in json) {
    if (provider.startsWith('_')) continue;
    const group = json[provider];
    for (const modelId in group) {
      if (group[modelId]?.input !== undefined) temp[modelId] = effectiveRate(group[modelId], day);
    }
  }
  // Sort longest key first so the substring fallback in getPrice()
  // matches "gpt-4o" before "gpt-4", "claude-sonnet-4-6" before "claude-sonnet", etc.
  const sorted = Object.keys(temp).sort((a, b) => b.length - a.length);
  FLAT_PRICES = {};
  for (const k of sorted) FLAT_PRICES[k] = temp[k];
}

// Minimal fallback so the picker/prices still work if prices.json can't load
// (it's bundled, so this is defensive only). Mirrors the free-tier shape.
const FALLBACK_API = {
  anthropic: {
    'claude-sonnet-5':           { input: 2.00/1e6, output: 10.00/1e6 },
    'claude-sonnet-4-6':         { input: 3.00/1e6, output: 15.00/1e6 },
    'claude-opus-5':             { input: 5.00/1e6, output: 25.00/1e6 },
    'claude-haiku-4-5-20251001': { input: 1.00/1e6, output:  5.00/1e6 },
  },
  openai: {
    'gpt-6-astra':  { input: 10.00/1e6, output: 50.00/1e6 },
    'gpt-5.5':      { input: 5.00/1e6, output: 30.00/1e6 },
    'gpt-5.4-mini': { input: 0.75/1e6, output:  4.50/1e6 },
  },
  google: {
    'gemini-3.5-flash-lite': { input: 0.30/1e6, output: 2.50/1e6 },
  },
};
// Full model catalog for the picker — every model EcoMeter can cost, including
// paid/advanced ones. Paid users must be able to attribute advanced-model chats
// (Opus, o3, Gemini Pro…) so the usage export reflects real frontier use.
// Keys match prices.json `api`; getPrice() resolves the rate.
const MODEL_CATALOG = [
  { label:'Claude', models:[
    { key:'claude-sonnet-5-5', name:'Claude Sonnet 5.5' },
    { key:'claude-sonnet-5', name:'Claude Sonnet 5' },
    { key:'claude-sonnet-4-6', name:'Claude Sonnet 4.6' },
    { key:'claude-opus-5-5', name:'Claude Opus 5.5' },
    { key:'claude-opus-5', name:'Claude Opus 5' },
    { key:'claude-opus-4-8', name:'Claude Opus 4.8' },
    { key:'claude-haiku-5-5', name:'Claude Haiku 5.5' },
    { key:'claude-haiku-4-5-20251001', name:'Claude Haiku 4.5' },
    { key:'claude-fable-5', name:'Claude Fable 5' },
    { key:'claude-fable-5-2', name:'Claude Fable 5.2' },
    { key:'claude-fable-5-1', name:'Claude Fable 5.1' },
    { key:'claude-mythos-5-1', name:'Claude Mythos 5.1' },
    { key:'claude-mythos-5', name:'Claude Mythos 5' },
  ]},
  { label:'ChatGPT', models:[
    { key:'gpt-6-astra', name:'GPT-6 Astra' },
    { key:'gpt-6.1-sol', name:'GPT-6.1 Sol' },
    { key:'gpt-6.1-terra', name:'GPT-6.1 Terra' },
    { key:'gpt-6-sol', name:'GPT-6 Sol' },
    { key:'gpt-6-luna', name:'GPT-6 Luna' },
    { key:'gpt-5.6-sol', name:'GPT-5.6 Sol' },
    { key:'gpt-5.6-terra', name:'GPT-5.6 Terra' },
    { key:'gpt-5.6-luna', name:'GPT-5.6 Luna' },
    { key:'gpt-5.5', name:'GPT-5.5' },
    { key:'gpt-5.4', name:'GPT-5.4' },
    { key:'gpt-5.4-mini', name:'GPT-5.4 mini' },
    { key:'gpt-4o', name:'GPT-4o' },
    { key:'gpt-4.1', name:'GPT-4.1' },
    { key:'gpt-4.1-mini', name:'GPT-4.1 mini' },
  ]},
  { label:'Gemini', models:[
    { key:'gemini-4-carbon', name:'Gemini 4 Carbon' },
    { key:'gemini-4-neon', name:'Gemini 4 Neon' },
    { key:'gemini-4-hydrogen', name:'Gemini 4 Hydrogen' },
    { key:'gemini-3.8-flash', name:'Gemini 3.8 Flash' },
    { key:'gemini-3.6-flash', name:'Gemini 3.6 Flash' },
    { key:'gemini-3.5-flash-lite', name:'Gemini 3.5 Flash-Lite' },
    { key:'gemini-3.1-pro-preview', name:'Gemini 3.1 Pro' },
    { key:'gemini-3.1-flash-lite', name:'Gemini 3.1 Flash-Lite' },
    { key:'gemini-2.5-flash-lite', name:'Gemini 2.5 Flash-Lite' },
  ]},
  { label:'Grok', models:[
    { key:'grok-4.7', name:'Grok 4.7' },
    { key:'grok-4.6', name:'Grok 4.6' },
    { key:'grok-4.5', name:'Grok 4.5' },
    { key:'grok-4.3', name:'Grok 4.3' },
    { key:'grok-4.20', name:'Grok 4.20' },
    { key:'grok-4', name:'Grok 4' },
    { key:'grok-3', name:'Grok 3' },
    { key:'grok-3-mini', name:'Grok 3 Mini' },
  ]},
  { label:'Mistral', models:[
    { key:'mistral-large-4', name:'Mistral Large 4' },
    { key:'mistral-large-3', name:'Mistral Large 3' },
    { key:'mistral-medium-3.5', name:'Mistral Medium 3.5' },
    { key:'mistral-medium-3', name:'Mistral Medium 3' },
    { key:'mistral-small-4', name:'Mistral Small 4' },
    { key:'codestral', name:'Codestral' },
  ]},
  { label:'DeepSeek', models:[
    { key:'deepseek-v4-pro', name:'DeepSeek V4 Pro' },
    { key:'deepseek-v4-flash', name:'DeepSeek Flash' },
    { key:'deepseek-v3', name:'DeepSeek V3' },
    { key:'deepseek-r1', name:'DeepSeek R1' },
  ]},
];

async function loadPrices() {
  try {
    const res  = await fetch(chrome.runtime.getURL('prices.json'));
    const json = await res.json();
    parsePrices(json.api || json);
  } catch(e) {
    console.warn('[TokenTracker] prices.json failed, using hardcoded fallback');
    parsePrices(FALLBACK_API);
  }
  buildModelDropdown();
}

// Build the model picker from the full catalog (all models, incl. advanced/paid).
function buildModelDropdown() {
  if (!modelMain) return;
  const prev = userSelectedModel || modelMain.value;
  modelMain.innerHTML = '';

  const ph = document.createElement('option');
  ph.value = '';
  ph.disabled = true;
  ph.selected = true;
  ph.textContent = '— pick a model for cost estimates —';
  modelMain.appendChild(ph);

  for (const grp of MODEL_CATALOG) {
    const og = document.createElement('optgroup');
    og.label = grp.label;
    grp.models.forEach(mo => {
      const opt = document.createElement('option');
      opt.value = mo.key;
      opt.textContent = mo.name;
      og.appendChild(opt);
    });
    modelMain.appendChild(og);
  }

  if (prev) modelMain.value = prev;   // restore the user's stored model
}

function getPrice(modelKey) {
  if (!modelKey) return null;
  // Exact match first (fast path — covers all well-formed dropdown values)
  if (FLAT_PRICES[modelKey]) return FLAT_PRICES[modelKey];
  // Substring fallback: keys are sorted longest-first, so "claude-sonnet-4-6"
  // is tested before "claude-sonnet". Only match in one direction (lookup key
  // contains the price-table key) to avoid "gpt-4" swallowing "gpt-4o" lookups.
  const k = modelKey.toLowerCase();
  for (const key of Object.keys(FLAT_PRICES)) {
    if (k.includes(key.toLowerCase())) return FLAT_PRICES[key];
  }
  return null;
}

// ── Water data ────────────────────────────────────────────
let WATER_DATA   = {};   // modelId -> { energy?, class, host }
let WATER_ENERGY = {};   // { measured: {...}, class: {...} } — Wh per request
let WATER_HOSTS  = {};   // host -> { pue, wue_site, wue_source }

function parseWater(json) {
  WATER_ENERGY = json._energy || {};
  WATER_HOSTS  = json._hosts  || {};
  WATER_DATA   = {};
  for (const provider in json) {
    if (provider.startsWith('_')) continue;
    const group = json[provider];
    for (const modelId in group) {
      const e = group[modelId];
      if (e && e.class && e.host) WATER_DATA[modelId] = e;
    }
  }
}

async function loadWater() {
  try {
    const res  = await fetch(chrome.runtime.getURL('water.json'));
    const json = await res.json();
    parseWater(json);
  } catch(e) {
    console.warn('[TokenTracker] water.json failed to load');
  }
}

// Water = how much ENERGY the model spends x how much water that host spends
// per unit of energy. The two are separated because the evidence says they are
// separate: the same DeepSeek model uses ~7-10x less water on Azure than on
// DeepSeek's own data centres. Folding both into one size tier produced a
// non-monotonic mess where "small" outranked "medium".
//
// Energy is a function of query SIZE, not a flat rate per token — a fixed cost
// per request (latency to first token, idle capacity held for availability),
// plus cheap parallel prefill of input and expensive sequential decode of
// output. In Jegham et al. a 28x rise in tokens raises energy only ~5x.
//
// WUE is defined per unit of IT energy (The Green Grid), and Google applies it
// that way with no PUE multiplier. Off-site generation water tracks what the
// facility draws from the grid, so that term does carry PUE.
//
// Units work out directly: 1 Wh x (L/kWh) = 1 mL.
// Fitted by scripts/derive-water-model.js; see water.json _hosts and _energy.
function getWaterParams(modelKey) {
  const m = modelKey && WATER_DATA[modelKey];
  if (!m) return null;
  const measured = m.energy && (WATER_ENERGY.measured || {})[m.energy];
  const curve = measured || (WATER_ENERGY.class || {})[m.class];
  const host = WATER_HOSTS[m.host];
  if (!curve || !host) return null;
  return {
    curve,
    // Both ends of the honest range, always. Low = on-site cooling only, the way
    // operators report it. High adds the water consumed generating the electricity,
    // which is where most of it actually goes. We used to make the reader pick one
    // and then printed it to two decimal places, which presented a figure carrying
    // an order of magnitude of real uncertainty as though it had been measured.
    mlPerWhLow:  host.wue_site,
    mlPerWhHigh: host.wue_site + host.pue * host.wue_source,
    measured: !!measured,
    host: m.host,
  };
}

function waterForRequest(prm, turns, inputTokens, outputTokens) {
  const wh = prm.curve.base_wh * Math.max(turns, 1)
           + prm.curve.wh_per_input_token  * inputTokens
           + prm.curve.wh_per_output_token * outputTokens;
  return { low: wh * prm.mlPerWhLow, high: wh * prm.mlPerWhHigh };
}

// Two significant figures. The underlying number swings by an order of magnitude
// with host and cooling design, so further decimal places are decoration that
// reads as precision we do not have.
function sigFigs2(n) {
  if (!isFinite(n) || n <= 0) return '0';
  return String(Number(n.toPrecision(2)));
}
function waterUnit(ml) {
  if (ml >= 1000) return { div: 1000,  unit: 'L' };
  if (ml >= 1)    return { div: 1,     unit: 'ml' };
  return { div: 0.001, unit: 'µl' };
}
// One unit across the whole range, chosen off the top end so the two numbers stay
// directly comparable: "0.9\u20137 ml", never "900 µl \u2013 7 ml".
function fmtWaterRange(low, high) {
  const u = waterUnit(high);
  return sigFigs2(low / u.div) + '\u2013' + sigFigs2(high / u.div) + ' ' + u.unit;
}

// ── Usage log — local only, for the Subscription Auditor ──────────────────────
// Accumulates day-by-day message/token totals per platform so the user can EXPORT
// a usage summary and upload it to the Auditor. Everything stays in
// chrome.storage.local — nothing is ever sent anywhere.
//
// We track each conversation's RUNNING TOTAL and add only the positive delta to
// the daily aggregate. That's streaming-safe (a growing reply's tokens are added
// once, not re-added each poll) and dedup-safe (reopening a conversation adds 0).
let USAGE     = { days: {} };   // { 'YYYY-MM-DD': { provider: { msgs, inTok, outTok, byModel:{} } } }
let convState = {};             // convKey -> { msgs, inTok, outTok } running totals
let convOrder = [];             // FIFO of conv keys (bounded)
let _usageSaveTimer = null;
let usageTrackingEnabled = false;   // OPT-IN — off by default; nothing is recorded unless enabled

const PROVIDER_OF = {
  ChatGPT:'openai', Claude:'anthropic', Gemini:'google', Copilot:'microsoft',
  Grok:'xai', Mistral:'mistral', Perplexity:'perplexity', Poe:'poe', DeepSeek:'deepseek',
};

function usageTodayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
}
function usageHash(role, text) {
  let h = 5381; const s = role + ':' + text;
  for (let i = 0; i < s.length; i++) { h = ((h << 5) + h) ^ s.charCodeAt(i); h >>>= 0; }
  return h.toString(36);
}

async function loadUsage() {
  try {
    const { usage, usageTracking } = await chrome.storage.local.get(['usage', 'usageTracking']);
    usageTrackingEnabled = usageTracking === true;   // default OFF
    if (usage) {
      if (usage.days) USAGE = { days: usage.days };
      if (usage.conv) { convState = usage.conv.state || {}; convOrder = usage.conv.order || []; }
    }
  } catch(e) { /* start a fresh log */ }
}

// Persist days + conv-state TOGETHER (atomic snapshot) so on reload they're
// consistent — the invariant that keeps close/refresh/reopen self-healing.
// Keep the FULL history (bounded ~3 years) for the lifetime export.
function _persistUsage() {
  const dates = Object.keys(USAGE.days).sort();
  while (dates.length > 1200) { delete USAGE.days[dates.shift()]; }
  try { chrome.storage.local.set({ usage: { days: USAGE.days, conv: { state: convState, order: convOrder } } }).catch(() => {}); } catch(e) {}
}
function scheduleUsageSave() { clearTimeout(_usageSaveTimer); _usageSaveTimer = setTimeout(_persistUsage, 2000); }
// Flush immediately when the panel is hidden/closed, so the 2s debounce can't
// drop the last few seconds of usage on close.
function flushUsageSave() { clearTimeout(_usageSaveTimer); _persistUsage(); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushUsageSave(); });

function accumulateUsage(msgs, platformName, model) {
  if (!usageTrackingEnabled) return;   // opt-in: record nothing unless the user turned it on
  const counted = (msgs || []).filter(m => m.counted && m.tokens);
  if (!counted.length) return;

  // conversation key = hash of the first message (stable for the life of a chat)
  const first = counted[0];
  const key = usageHash(first.role, first.text.slice(0, 200));

  let cm = 0, ci = 0, co = 0, cu = 0;
  for (const m of counted) { cm++; if (m.role === 'user') { ci += m.tokens; cu++; } else co += m.tokens; }

  // Visible tokens (ci/co) are what's on screen. They are NOT what gets billed:
  // every turn resends the transcript, so real input is several times larger and
  // grows with conversation length. Track the billed figure too — it's the one the
  // Subscription Auditor needs, and it cannot be reconstructed from ci afterwards.
  // Excludes the per-turn system-prompt overhead, which is a modelled constant
  // rather than a measurement; uTurns is exported so a consumer can add it.
  const cb = estimateBilledInput(counted);

  const prev = convState[key] || { msgs:0, inTok:0, outTok:0, billedIn:0, uTurns:0 };
  const dM = Math.max(0, cm - prev.msgs), dI = Math.max(0, ci - prev.inTok), dO = Math.max(0, co - prev.outTok);
  const dB = Math.max(0, cb - (prev.billedIn || 0)), dU = Math.max(0, cu - (prev.uTurns || 0));
  if (dM === 0 && dI === 0 && dO === 0 && dB === 0) return;   // nothing new (re-poll of same state)

  // Track the per-field MAXIMUM, never the latest — so a transient scrape drop or
  // a lower re-count can't later be re-added as a phantom delta (no double-count).
  convState[key] = {
    msgs: Math.max(cm, prev.msgs), inTok: Math.max(ci, prev.inTok), outTok: Math.max(co, prev.outTok),
    billedIn: Math.max(cb, prev.billedIn || 0), uTurns: Math.max(cu, prev.uTurns || 0),
  };
  if (convOrder[convOrder.length - 1] !== key) { convOrder = convOrder.filter(k => k !== key); convOrder.push(key); }
  while (convOrder.length > 2000) { delete convState[convOrder.shift()]; }   // bound history (generous)

  const prov = PROVIDER_OF[platformName] || (platformName || 'other').toLowerCase();
  const mdl  = model || '(unspecified)';
  const date = usageTodayStr();
  const day  = USAGE.days[date] || (USAGE.days[date] = {});
  const p    = day[prov]        || (day[prov] = { msgs:0, inTok:0, outTok:0, byModel:{} });
  const bm   = p.byModel[mdl]   || (p.byModel[mdl] = { msgs:0, inTok:0, outTok:0 });
  p.msgs += dM;  p.inTok += dI;  p.outTok += dO;
  bm.msgs += dM; bm.inTok += dI; bm.outTok += dO;
  // Added 2026-07-29. Days recorded before this exist without these keys, so every
  // reader must treat them as absent rather than zero — a 0 here means "not
  // measured", and averaging it in would silently drag the figure down.
  p.billedIn  = (p.billedIn  || 0) + dB;  p.uTurns  = (p.uTurns  || 0) + dU;
  bm.billedIn = (bm.billedIn || 0) + dB;  bm.uTurns = (bm.uTurns || 0) + dU;
  scheduleUsageSave();
}

// LIFETIME export: aggregate ALL tracked history. Volume is averaged per ACTIVE
// day (days you actually used that tool) → "on a day you use it, how much".
// Lifetime rather than a recent window so infrequent-but-real usage — e.g. an
// advanced model you reach for a few times a term — still shows up for the Auditor.
function buildUsageExport() {
  const agg = {};
  for (const date in USAGE.days) {
    const day = USAGE.days[date];
    for (const prov in day) {
      const a = agg[prov] || (agg[prov] = { days:new Set(), billedDays:new Set(), msgs:0, inTok:0, outTok:0, billedIn:0, uTurns:0, models:new Set(), byModel:{} });
      a.days.add(date);
      a.msgs += day[prov].msgs; a.inTok += day[prov].inTok; a.outTok += day[prov].outTok;
      // Billed input is averaged over the days that actually recorded it, not over
      // all tracked days — otherwise history from before the field existed dilutes
      // the average toward zero and the Auditor under-reads real usage.
      if (day[prov].billedIn != null) {
        a.billedDays.add(date);
        a.billedIn += day[prov].billedIn; a.uTurns += (day[prov].uTurns || 0);
      }
      // Roll up per-model tokens too (already tracked per day) so the export can carry a
      // per-model split — lets the Auditor price each model at its own API rate.
      for (const mdl in day[prov].byModel) {
        if (mdl === '(unspecified)') continue;
        a.models.add(mdl);
        const src = day[prov].byModel[mdl];
        const bm  = a.byModel[mdl] || (a.byModel[mdl] = { inTok:0, outTok:0, billedIn:0, uTurns:0, billedDays:new Set() });
        bm.inTok += src.inTok; bm.outTok += src.outTok;
        if (src.billedIn != null) { bm.billedDays.add(date); bm.billedIn += src.billedIn; bm.uTurns += (src.uTurns || 0); }
      }
    }
  }
  const platforms = Object.keys(agg).map(prov => {
    const a = agg[prov], activeDays = Math.max(1, a.days.size);
    const bDays = a.billedDays.size;
    return {
      provider: prov,
      messages_per_day:      Math.round(a.msgs   / activeDays),
      input_tokens_per_day:  Math.round(a.inTok  / activeDays),
      output_tokens_per_day: Math.round(a.outTok / activeDays),
      // v2 fields. input_tokens_per_day counts only the text you can see; this is
      // what the provider actually charges for, which is larger because every turn
      // resends the transcript. Omitted entirely (not zeroed) when nothing has been
      // recorded since the field was added, so a reader can tell "none" from "zero".
      // Excludes the modelled per-turn system-prompt overhead; divide by
      // user_turns_per_day for billed input per message.
      ...(bDays ? {
        billed_input_tokens_per_day: Math.round(a.billedIn / bDays),
        user_turns_per_day:          Math.round(a.uTurns   / bDays),
        billed_days:                 bDays,
      } : {}),
      total_messages: a.msgs,
      active_days: a.days.size,
      models_used: [...a.models],
      // Per-model token split (identified models only). Same per-active-day denominator as
      // the platform figures above, so these sum to ~the platform totals. Optional field:
      // older readers ignore it; the Auditor falls back to conservative pricing when absent.
      model_usage: Object.keys(a.byModel).map(mdl => {
        const m = a.byModel[mdl], mb = m.billedDays.size;
        return {
          key: mdl,
          input_tokens_per_day:  Math.round(m.inTok  / activeDays),
          output_tokens_per_day: Math.round(m.outTok / activeDays),
          ...(mb ? {
            billed_input_tokens_per_day: Math.round(m.billedIn / mb),
            user_turns_per_day:          Math.round(m.uTurns   / mb),
          } : {}),
        };
      }),
    };
  });
  return { app:'EcoMeter AI', kind:'usage-export', version:2, scope:'lifetime',
    generated: new Date().toISOString().split('T')[0], days_tracked: Object.keys(USAGE.days).length, platforms };
}

function exportUsage() {
  const data = buildUsageExport();
  if (!data.platforms.length) {
    if (footerStatus) footerStatus.textContent = 'No usage tracked yet — chat on a supported site first.';
    return;
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = 'ecometer-usage.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  if (footerStatus) footerStatus.textContent = 'Exported → upload it to the Subscription Auditor at legerlyai.com.';
}

function setUsageTracking(on) {
  usageTrackingEnabled = !!on;
  chrome.storage.local.set({ usageTracking: usageTrackingEnabled }).catch(() => {});
  if (usageActions) usageActions.style.display = usageTrackingEnabled ? 'flex' : 'none';
  if (footerStatus) footerStatus.textContent = usageTrackingEnabled
    ? 'Usage tracking on — local only. Export it to the Auditor anytime.'
    : 'Usage tracking off.';
}

async function clearUsageHistory() {
  USAGE = { days: {} }; convState = {}; convOrder = [];
  clearTimeout(_usageSaveTimer);
  try { await chrome.storage.local.set({ usage: { days: {}, conv: { state: {}, order: [] } } }); } catch(e) {}
  if (footerStatus) footerStatus.textContent = 'Usage history cleared.';
}

// ── Tokenizer loading ─────────────────────────────────────
// tokenizer_cl100k.js (~1 MB) and tokenizer_o200k.js (~2.7 MB) are loaded
// lazily — only when a model is selected that actually needs tiktoken.
// Gemini, Perplexity, Copilot, and Poe all use char-ratio and never trigger
// this. Loading is deferred so the panel renders immediately on first open.
//
// MV3 CSP forbids eval/new Function, so we inject a <script> tag pointing to
// the bundled file via chrome.runtime.getURL. The IIFE inside each file sets
// the global (cl100k / o200k); we wait for the load event to confirm it.
let _cl100k           = null;
let _o200k            = null;
let _tokenizerReady   = false;
let _tokenizerPromise = null;

function _injectScript(filename) {
  return new Promise((resolve, reject) => {
    // Already loaded by a previous call — globals will be present.
    const existing = document.querySelector('script[data-tokenizer="' + filename + '"]');
    if (existing) { resolve(); return; }
    const el = document.createElement('script');
    el.src = chrome.runtime.getURL(filename);
    el.dataset.tokenizer = filename;
    el.onload  = () => resolve();
    el.onerror = () => reject(new Error('Failed to load ' + filename));
    document.head.appendChild(el);
  });
}

async function loadTokenizers() {
  if (_tokenizerReady) return true;
  if (_tokenizerPromise) return _tokenizerPromise;
  _tokenizerPromise = (async () => {
    try {
      await Promise.all([
        _injectScript('tokenizer_cl100k.js'),
        _injectScript('tokenizer_o200k.js'),
      ]);
      if (typeof cl100k !== 'undefined' && typeof o200k !== 'undefined') {
        _cl100k = cl100k.encode;
        _o200k  = o200k.encode;
        _tokenizerReady = true;
        return true;
      }
      console.warn('[TokenTracker] tokenizer globals not found after inject');
      return false;
    } catch(e) {
      console.warn('[TokenTracker] tokenizer load failed:', e.message);
      return false;
    }
  })();
  return _tokenizerPromise;
}

// ── Exact-LOCAL tokenizers (Phase 3, pluggable + self-verified) ────────────
// An encoder module (tokenizer_hf.js, and future Tekken/Gemma modules) registers here
// ONLY after it reproduces reference counts exactly (see tokenizer_hf.js). Until one
// does, exactLocalCount() returns null and counting falls back to the tiktoken proxy /
// estimate — so this is completely inert unless a verified tokenizer asset is bundled.
const EXACT_LOCAL = {};                                   // model-substring -> async (text) => count
function registerExactTokenizer(match, fn) { EXACT_LOCAL[match] = fn; }   // global: injected modules call this
let _exactLoaded = false, _exactPromise = null;
function loadExactTokenizers() {
  if (_exactLoaded) return Promise.resolve();
  if (_exactPromise) return _exactPromise;
  _exactPromise = (async () => {
    try { await _injectScript('tokenizer_hf.js'); } catch (e) {}   // no-op if the file/asset is absent
    _exactLoaded = true;
  })();
  return _exactPromise;
}
async function exactLocalCount(text, modelKey) {
  if (!modelKey) return null;
  await loadExactTokenizers();
  const k = modelKey.toLowerCase();
  for (const m in EXACT_LOCAL) {
    if (k.includes(m)) { try { return await EXACT_LOCAL[m](text); } catch (e) { return null; } }
  }
  return null;
}

// Claude tokenizer correction, MEASURED 2026-12-18 by scripts/calibrate-claude-tokenizer.js
// with Anthropic's free count_tokens endpoint (result: scripts/claude-tokenizer-measurement.json).
// We cannot run Claude's tokenizer locally, so Claude text is counted with cl100k and
// multiplied by the measured ratio. Without this, current Claude was undercounted by about
// a third under a '±10%' label nobody had measured.
//   Claude 4.7 and later (one tokenizer; Opus 5.5 and Sonnet 5.5 agree to 0.2%): 1.51x cl100k.
//     Mean error left after the factor: ~9% on short chat prompts, ~3% prose, ~7% code (p95 ~19%).
//   Claude 4.6 and earlier (measured on Sonnet 4.6): 1.16x. Error bound ~11% on chat prompts.
// scripts/test-claude-tokenizer.js fails if these drift from the measurement file, or from
// the copies in pricing.html, audit.html and plan-limits.json.
const CLAUDE_TOKEN_FACTOR = { current: 1.51, older: 1.16 };
const CLAUDE_TOKEN_ERR    = { current: 0.09, older: 0.11 };
// 'current' or 'older' for a Claude model key, null for anything else. An unknown future
// Claude counts as current: the newest tokenizer is the better guess for a new model.
function claudeTokenizerGen(modelKey) {
  const k = String(modelKey || '').toLowerCase().split(':').pop();
  if (!k.startsWith('claude')) return null;
  if (/^claude-(?:[0-3]|instant)/.test(k)) return 'older';
  const m = k.match(/^claude-(?:opus|sonnet|haiku)-(\d+)(?:-(\d{1,2})(?!\d))?/);
  if (m && (+m[1] < 4 || (+m[1] === 4 && +(m[2] || 0) < 7))) return 'older';
  return 'current';
}

// Which tiktoken encoding to use for a given model key.
function getEncodingForModel(modelKey) {
  if (!modelKey) return 'char-ratio';
  const k = modelKey.toLowerCase();
  // o200k_base (OpenAI's modern 200k encoding) — EXACT for GPT-4o, GPT-4.1, GPT-5.x
  // and the o-series. NB: GPT-5.x (ChatGPT's default, and Copilot) previously fell
  // through to char-ratio here — a ~30% overcount — because only gpt-4o/4.1 matched.
  if (k.includes('gpt-4o') || k.includes('gpt-4.1') || k.includes('gpt-5') ||
      k === 'o1' || k === 'o1-mini' ||
      k === 'o3' || k === 'o3-mini' || k.startsWith('o4-')) return 'o200k_base';
  // cl100k_base (100k) — GPT-4/Turbo/3.x exact; and the closest public proxy for the
  // other tiktoken-family BPEs we can't run locally yet: Claude's own BPE (then corrected by the measured CLAUDE_TOKEN_FACTOR), Mistral
  // (Tekken ~130k), Grok, DeepSeek (~128k), and the Llama-based Perplexity Sonar.
  // Not exact (labelled tiktoken-approx), but far closer than a char ratio.
  if (k.includes('gpt-4') || k.includes('gpt-3') ||
      k.includes('claude') ||
      k.includes('mistral') || k.includes('codestral') ||
      k.includes('deepseek') || k.includes('grok') ||
      k.includes('sonar')) return 'cl100k_base';
  // Gemini uses the Gemma SentencePiece tokenizer (256k) — estimated locally.
  if (k.includes('gemini')) return 'sentencepiece';
  // Unknown / wrapper models (some Poe; Copilot when the model is unknown) — char-ratio.
  return 'char-ratio';
}

function methodLabel(enc, modelKey) {
  if (enc === 'char-ratio') return 'estimated';
  if (enc === 'sentencepiece') return 'sp-estimated';
  const k = (modelKey || '').toLowerCase();
  if (enc === 'cl100k_base' && claudeTokenizerGen(k)) return 'claude-calibrated';
  return isOpenAIModel(k) ? 'tiktoken-exact' : 'tiktoken-approx';
}

function isOpenAIModel(modelKey) {
  const k = (modelKey || '').toLowerCase();
  return k.includes('gpt') || k === 'o1' || k === 'o1-mini' ||
         k === 'o3' || k === 'o3-mini' || k.startsWith('o4-');
}

// Error band per counting method (fraction of the counted tokens), for the "±X%"
// label in the UI.
//
// 'estimated' (char-ratio) is the ONLY band here that is actually measured:
// scripts/calibrate-tokenizer.js runs this estimator against the bundled real
// cl100k over a corpus built from this repo and reports 10.5% MAE, +2.2% bias.
// It previously advertised ±8% on the strength of a comment with nothing behind
// it; the real figure was 12.9% MAE with a -9.4% undercount bias. Re-run the
// script after touching the ratios — it exits non-zero if this band is optimistic.
//
// ⚠️ The band is MEAN absolute error, not worst case: p95 is ~24%, worst ~42% on
// code-heavy text. A single message can be well outside ±11%.
//
// 'claude-calibrated' IS measured (scripts/calibrate-claude-tokenizer.js, 2026-12-18): cl100k
// times CLAUDE_TOKEN_FACTOR, ~9% mean error on short chat prompts for current Claude. Older
// Claude carries its own, wider ~11% (CLAUDE_TOKEN_ERR) on each counted message.
//
// ⚠️ 'tiktoken-approx' and 'sp-estimated' are NOT measured — they are guesses,
// and have been since they were written. Validating them needs the relevant
// tokenizer bundled (Gemma for SentencePiece, per-family BPEs for the rest);
// comparing them to cl100k would measure the gap between two tokenizers, not
// the estimator's accuracy. Don't quote these as if they were measured.
//
// All of these cover TEXT tokenization only — provider billing adds hidden
// system/role/tool tokens, modelled separately by PLATFORM_OVERHEAD_TOKENS.
const METHOD_ACCURACY = {
  'api-visible':     { err: 0.00, label: 'exact · provider API' },
  'exact-local':     { err: 0.00, label: 'exact · local tokenizer' },
  'tiktoken-exact':  { err: 0.00, label: 'exact tokenizer' },
  'claude-calibrated': { err: 0.09, label: '±9% · cl100k × measured Claude ratio' },
  'tiktoken-approx': { err: 0.10, label: '±10% · approx (BPE family)' },
  'sp-estimated':    { err: 0.10, label: '±10% · estimated' },
  'estimated':       { err: 0.11, label: '±11% · estimated' },
};
const methodErr = m => (METHOD_ACCURACY[m] || {}).err ?? 0.10;

function tiktokenCount(text, enc) {
  try {
    if (enc === 'o200k_base' && _o200k)   return _o200k(text).length;
    if (enc === 'cl100k_base' && _cl100k) return _cl100k(text).length;
  } catch(e) {}
  return null;
}

// ── Char-ratio fallback ───────────────────────────────────
// Segments text into code fences, URLs, and prose, applying different
// chars-per-token ratios to each. BPE tokenizers compress code more
// aggressively than prose, and URLs almost maximally.
//
//   Code fence content:  ~3.0 chars/token
//   URLs:                ~2.0 chars/token (very high density)
//   Code-heavy prose:    ~3.0 chars/token (detected by syntax symbols)
//   Normal prose:        ~4.0 chars/token
function charRatioEstimate(text) {
  if (!text) return 0;
  let tokens = 0;
  let remaining = text;

  // Segment out markdown code fences (```...```) — common in AI output
  const fenceRe = /```[\s\S]*?```/g;
  let lastIndex = 0;
  let match;
  while ((match = fenceRe.exec(text)) !== null) {
    // Prose before this fence
    const before = text.slice(lastIndex, match.index);
    tokens += _estimateProse(before);
    // Code fence content: ~4.0 chars/token (recalibrated 2026 vs tiktoken)
    tokens += Math.ceil(match[0].length / 4.0);
    lastIndex = match.index + match[0].length;
  }
  remaining = text.slice(lastIndex);

  // Within remaining text, pull out URLs (https?://...) — measured ~3.5 chars/token
  // against cl100k. (An older 2.0 was a large overcount; 4.0 then undershot.)
  const urlRe = /https?:\/\/\S+/g;
  let urlLastIndex = 0;
  while ((match = urlRe.exec(remaining)) !== null) {
    tokens += _estimateProse(remaining.slice(urlLastIndex, match.index));
    tokens += Math.ceil(match[0].length / 3.5);
    urlLastIndex = match.index + match[0].length;
  }
  tokens += _estimateProse(remaining.slice(urlLastIndex));

  return Math.max(1, tokens);
}

// Estimate prose/code-mixed text by detecting syntax density.
function _estimateProse(text) {
  if (!text) return 0;
  const chars = text.length;
  if (chars === 0) return 0;
  const syntaxCount =
    (text.match(/[{}[\];=<>()]/g) || []).length +
    (text.match(/\b(function|const|let|var|class|import|export|def|return|async|await|if|for|while)\b/g) || []).length * 3;
  // Ratios MEASURED against bundled cl100k by scripts/calibrate-tokenizer.js.
  // Re-run that script after touching these; it prints the measured chars/token
  // per segment class and fails if METHOD_ACCURACY understates the real error.
  //
  // The previous values (4.8 prose / 4.0 code) carried a comment claiming ~8% MAE
  // and ~0 bias. Measured, they were 12.9% MAE with a systematic -9.4% bias: 4.8
  // chars/token is well above what cl100k actually does to English prose (~4.0),
  // so every estimate came in low. Corrected to the measured figures.
  const ratio = (syntaxCount > chars * 0.025) ? 3.7 : 4.0;
  return Math.ceil(chars / ratio);
}

// ── SentencePiece estimate for Gemini ────────────────────
// All Gemini models (2.0, 2.5 Flash, 2.5 Pro, etc.) use the Gemma 3
// SentencePiece tokenizer with a 262k-token vocabulary.
// English prose averages ~4.2 chars/token (vs BPE's ~4.0).
// Code is ~3.2 chars/token (SentencePiece handles code less aggressively than BPE).
// URLs remain ~2.0 chars/token.
function sentencePieceEstimate(text) {
  if (!text) return 0;
  let tokens = 0;
  let remaining = text;

  // Segment out code fences — SP is less aggressive on code than BPE
  const fenceRe = /```[\s\S]*?```/g;
  let lastIndex = 0;
  let match;
  while ((match = fenceRe.exec(text)) !== null) {
    const before = text.slice(lastIndex, match.index);
    tokens += _estimateSPProse(before);
    tokens += Math.ceil(match[0].length / 4.0);
    lastIndex = match.index + match[0].length;
  }
  remaining = text.slice(lastIndex);

  // Pull out URLs
  const urlRe = /https?:\/\/\S+/g;
  let urlLastIndex = 0;
  while ((match = urlRe.exec(remaining)) !== null) {
    tokens += _estimateSPProse(remaining.slice(urlLastIndex, match.index));
    tokens += Math.ceil(match[0].length / 4.0);
    urlLastIndex = match.index + match[0].length;
  }
  tokens += _estimateSPProse(remaining.slice(urlLastIndex));
  return Math.max(1, tokens);
}

function _estimateSPProse(text) {
  if (!text) return 0;
  const chars = text.length;
  if (chars === 0) return 0;
  const syntaxCount =
    (text.match(/[{}[\];=<>()]/g) || []).length +
    (text.match(/\b(function|const|let|var|class|import|export|def|return|async|await|if|for|while)\b/g) || []).length * 3;
  // SP's 256k vocab is a bit more efficient than BPE, so ratios run slightly higher
  // than the char-ratio path (recalibrated 2026; ~5.0 prose / 4.0 code).
  const ratio = (syntaxCount > chars * 0.025) ? 4.0 : 5.0;
  return Math.ceil(chars / ratio);
}

// ── Unified token counter ─────────────────────────────────
// Priority: Anthropic token-counting API (Claude + API key, user messages only)
//         → tiktoken exact/approx (OpenAI & BPE-family models)
//         → char-ratio segmented estimate (Gemini, Perplexity, etc.)
async function countTokens(text, role, modelKey) {
  if (!text || text.trim().length === 0) return { count: 0, method: 'estimated', err: methodErr('estimated') };

  // Anthropic token-counting API — exact for Claude, requires API key.
  // Gated on the PLATFORM as well as the model: the picker is independent of the
  // site, so a Claude pick left over on chatgpt.com would otherwise send ChatGPT
  // chats to Anthropic. Same for Google below. Strict: Poe/Copilot never qualify.
  if (apiKey && role === 'user' && currentPlatformName === 'Claude' &&
      modelKey && modelKey.toLowerCase().includes('claude')) {
    const api = await countTokensAnthropicAPI(text, modelKey);
    if (api !== null) return { count: api, method: 'api-visible', err: methodErr('api-visible') };
  }

  // Google token-counting API — exact for Gemini, opt-in (separate optional key)
  if (googleApiKey && role === 'user' && currentPlatformName === 'Gemini' &&
      modelKey && modelKey.toLowerCase().includes('gemini')) {
    const g = await countTokensGoogleAPI(text, modelKey);
    if (g !== null) return { count: g, method: 'api-visible', err: methodErr('api-visible') };
  }

  // OpenAI token-counting API — opt-in (separate optional key). Only for OpenAI
  // models with NO exact local tokenizer (today: GPT-6.x, which OpenAI has not
  // documented). GPT-4o/4.1/5.x stay on the bundled o200k, which is already exact,
  // so we never send text off-device when it gains the user nothing.
  // Gated on the PLATFORM too: the model picker is independent of the site, so a
  // GPT-6 pick left over on claude.ai would otherwise send Claude chats to OpenAI.
  if (openaiApiKey && role === 'user' && currentPlatformName === 'ChatGPT' && isOpenAIModel(modelKey) &&
      methodLabel(getEncodingForModel(modelKey), modelKey) !== 'tiktoken-exact') {
    const o = await countTokensOpenAIAPI(text, modelKey);
    if (o !== null) return { count: o, method: 'api-visible', err: methodErr('api-visible') };
  }

  // Exact LOCAL tokenizer (Phase 3) — only if a bundled tokenizer verified itself;
  // otherwise null and we fall through to tiktoken/estimate. Applies to both roles.
  const local = await exactLocalCount(text, modelKey);
  if (local !== null) {
    const count = (role === 'assistant') ? Math.ceil(local * 1.04) : local;
    return { count, method: 'exact-local', err: methodErr('exact-local') };
  }

  const enc = getEncodingForModel(modelKey);

  if (enc !== 'char-ratio') {
    const ready = await loadTokenizers();
    if (ready) {
      const raw = tiktokenCount(text, enc);
      if (raw !== null) {
        // tiktoken counts literal scraped text. Assistant messages have markdown
        // stripped by the DOM, so apply a small correction to recover those tokens.
        const gen = enc === 'cl100k_base' ? claudeTokenizerGen(modelKey) : null;
        const base = gen ? raw * CLAUDE_TOKEN_FACTOR[gen] : raw;
        const count = Math.ceil((role === 'assistant') ? base * 1.04 : base);
        const method = methodLabel(enc, modelKey);
        return { count, method, err: gen ? CLAUDE_TOKEN_ERR[gen] : methodErr(method) };
      }
    }
  }

  // SentencePiece estimate for Gemini (better accuracy than char-ratio)
  if (enc === 'sentencepiece') {
    const count = (role === 'assistant')
      ? Math.ceil(sentencePieceEstimate(text) * 1.04)
      : sentencePieceEstimate(text);
    return { count, method: 'sp-estimated', err: methodErr('sp-estimated') };
  }

  return {
    count: Math.ceil(((enc !== 'char-ratio' && role === 'assistant')
      ? charRatioEstimate(text) * 1.08
      : charRatioEstimate(text)) * (CLAUDE_TOKEN_FACTOR[claudeTokenizerGen(modelKey)] || 1)),
    method: 'estimated',
    err: methodErr('estimated'),
  };
}

// ── Reasoning token multipliers ───────────────────────────
// o1/o3 and DeepSeek R1 use hidden chain-of-thought tokens billed at output rates.
// These are highly variable (1–10× depending on task complexity).
// Shown as a range in the UI; the midpoint is used for the cost estimate.
const REASONING_RANGES = {
  'o1':           { lo: 2, hi: 6,  mid: 3.5 },
  'o1-mini':      { lo: 1, hi: 4,  mid: 2.0 },
  'o3':           { lo: 3, hi: 8,  mid: 4.0 },
  'o3-mini':      { lo: 1, hi: 5,  mid: 2.5 },
  'o4-mini':      { lo: 1, hi: 4,  mid: 2.0 },
  'deepseek-r1':        { lo: 1, hi: 5,  mid: 2.5 },
  'deepseek-v4-flash':  { lo: 1, hi: 5,  mid: 2.5 },
  'deepseek-reasoner':  { lo: 1, hi: 5,  mid: 2.5 },
};

// ── Platform system-prompt overhead ──────────────────────
// Hidden system prompts, safety policies, tool schemas added to every API call.
// Perplexity overhead varies significantly: ~8k when web search is active,
// ~1.5k for direct answers. The value here represents the web-search case.
const PLATFORM_OVERHEAD_TOKENS = {
  'Claude':      3000,
  'ChatGPT':     2000,
  'Gemini':      3500,
  'Perplexity':  8000,  // Includes search result context when web search fires
  'Copilot':     4000,
  'Grok':        2000,
  'Mistral':     1500,
  'DeepSeek':    2000,
  'Poe':         2000,
};

// ── Image token estimation ────────────────────────────────
// Uses actual image dimensions when available (passed from content.js).
// Falls back to documented per-platform averages when dimensions are absent or zero.
//
// Claude:   tile formula — ceil(w/32) * ceil(h/32) * 65 tokens (empirically ~1600 for 1000×1000)
// GPT-4o:   85 base + ceil(w/512) * ceil(h/512) * 170 tiles
// Gemini:   fixed 258 tokens per image (Google-documented)
// Others:   1000 token fallback
function estimateImageTokens(img, platformName, modelKey) {
  const w = img.width  || 0;
  const h = img.height || 0;

  if (w > 0 && h > 0) {
    if (platformName === 'Claude') {
      // Anthropic: "Claude views images in patches instead of pixels. Each patch is
      // a 28x28-pixel block... an image costs ceil(w/28) x ceil(h/28) visual tokens."
      // Images over a tier's long-edge or visual-token limit are downscaled first,
      // which CAPS the cost — so a 4K screenshot is not ruinous.
      //
      // This previously used 32px patches multiplied by 65, a factor with no basis
      // in the docs, which overcounted every Claude image by ~51x. Verified against
      // every row of Anthropic's published worked table.
      const hi = /(-4-7|-4-8|opus-5|sonnet-5|fable-5|mythos-5)/.test(modelKey || '');
      const maxEdge   = hi ? 2576 : 1568;   // Claude 4.7+ get the high-resolution tier
      const maxTokens = hi ? 4784 : 1568;
      let sw = w, sh = h;
      const edge = Math.max(sw, sh);
      if (edge > maxEdge) { const s = maxEdge / edge; sw = Math.round(sw * s); sh = Math.round(sh * s); }
      const at = s => Math.ceil((sw * s) / 28) * Math.ceil((sh * s) / 28);
      if (at(1) <= maxTokens) return at(1);
      // Anthropic scales to "the largest size that fits the tier's limits", so find
      // the biggest scale still inside the budget rather than undershooting it.
      let lo = 0, hi2 = 1;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi2) / 2;
        if (at(mid) <= maxTokens) lo = mid; else hi2 = mid;
      }
      return Math.min(at(lo), maxTokens);
    }
    if (platformName === 'ChatGPT') {
      // Images >2048 on either side are scaled down by the API
      const sw = Math.min(w, 2048);
      const sh = Math.min(h, 2048);
      return 85 + Math.ceil(sw / 512) * Math.ceil(sh / 512) * 170;
    }
    // Gemini is fixed regardless of dimensions
    if (platformName === 'Gemini') return 258;
  }

  // No dimensions — use documented averages
  const FALLBACK = { Claude: 1600, ChatGPT: 765, Gemini: 258 };
  return FALLBACK[platformName] || 1000;
}

// ── Billed input estimation ───────────────────────────────
// Real AI APIs resend the whole transcript with every request, so total input is
// the sum of each request's context — NOT the sum of the messages.
//
// A request happens once per USER turn, and carries everything before it plus the
// new message:  input_k = sum_{j<k}(u_j + a_j) + u_k.
//
// Two things this must not do, both of which it did before 2026-07-29 and which
// together charged input at almost exactly 2x:
//   1. Accumulate after assistant messages as well as user ones. Replies don't
//      trigger a request, and the final reply is generated, never re-sent.
//   2. Be added on top of a separate "each message once" charge by the caller.
//      The returned figure is the COMPLETE input for the conversation, excluding
//      only the per-turn system-prompt overhead, which the caller adds.
function estimateBilledInput(messages) {
  let prior = 0, total = 0;
  for (const m of messages) {
    const tok = m.tokens || 0;
    if (m.role === 'user') total += prior + tok;   // this request's full context
    prior += tok;
  }
  return total;
}

// ── Long-context pricing tiers ────────────────────────────
// OpenAI (>272k input tokens), Google (>200k) and xAI (>=200k) charge roughly
// double past a threshold, and the higher rate applies to EVERY token in that
// request, not just the excess. Anthropic tiers only Claude Haiku 5.5 (>100k).
//
// The tier is a property of a single API call, not of the conversation: each turn
// resends the whole history plus the hidden system prompt, so a long chat crosses
// the threshold partway through and every subsequent turn is billed at the higher
// rate. Charging the whole conversation at one tier would be wrong in both
// directions — short rate undercounts the tail, long rate overcounts the start.
// So walk the turns, pick the tier each request would actually be billed at, and
// return the token-weighted average rate.
function blendedInputRate(messages, p, overheadPerTurn) {
  if (!p || !p.long) return p ? p.input : 0;
  let prior = 0, tokens = 0, weighted = 0;
  for (const m of messages) {
    const tok = m.tokens || 0;
    // One request per user turn — same discriminator estimateBilledInput() uses,
    // so the tier chosen always matches the tokens actually being charged.
    if (m.role === 'user') {
      const ctx  = prior + tok + overheadPerTurn;
      const rate = ctx > p.long.over ? p.long.input : p.input;
      weighted += ctx * rate;
      tokens   += ctx;
    }
    prior += tok;
  }
  return tokens ? weighted / tokens : p.input;
}

// Output is billed per response at that request's tier. The peak context is the
// right discriminator for the replies that matter (the later, larger ones).
function outputRateAt(p, peakContextTokens) {
  if (!p || !p.long) return p ? p.output : 0;
  return peakContextTokens > p.long.over ? p.long.output : p.output;
}

// ── Anthropic token counting API ──────────────────────────
// Counts are tokenizer-specific, and Claude models do NOT all share one: Opus 4.7
// introduced a new tokenizer (also used by Opus 4.8 / Opus 5 / Sonnet 5 / Fable 5 /
// Mythos 5) that yields materially more tokens for the same text than the older
// Haiku 4.5 / Sonnet 4.6 family. So count against the model the user actually
// selected — counting everything against Haiku undercounts frontier models while
// labelling the result "exact", which is exactly the kind of false precision we
// refuse to ship. If the id isn't valid for this key, the call fails and we fall
// through to the cl100k proxy, correctly labelled as an estimate.
async function countTokensAnthropicAPI(text, modelKey) {
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages/count_tokens', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'token-counting-2024-11-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: modelKey || 'claude-haiku-4-5-20251001',
        messages: [{ role: 'user', content: text }],
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.input_tokens || null;
  } catch(e) { return null; }
}

// ── Google (Gemini) token counting API — OPT-IN, exact for Gemini ──────────
// Off unless the user supplies an optional Google AI key. Sends the message text
// to Google's countTokens endpoint — the SAME content the user is already sending
// to Gemini — for an exact count. User (visible) messages only, mirroring the
// Anthropic path. The Gemini tokenizer is shared across versions, so any valid
// Gemini model id yields the same count; we fall back to a stable default.
async function countTokensGoogleAPI(text, model) {
  if (!googleApiKey) return null;
  const m = (model && /^gemini-/i.test(model)) ? model : 'gemini-3.5-flash-lite';
  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) +
      ':countTokens?key=' + encodeURIComponent(googleApiKey),
      { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text }] }] }) });
    if (!res.ok) return null;
    const json = await res.json();
    return json.totalTokens || null;
  } catch(e) { return null; }
}

// ── OpenAI token counting API — OPT-IN, exact for OpenAI models ──────────────
// Off unless the user supplies an optional OpenAI key. POST /v1/responses/input_tokens
// takes the same input as a Responses API request and returns `input_tokens`,
// including the few tokens OpenAI adds to mark the message's role and boundaries
// (those are billed too). User (visible) messages only, mirroring the other two
// paths. Counted against the model the user selected; if OpenAI rejects that id,
// we fall through to the local path, which stays labelled an estimate.
// OpenAI's docs do not say whether this endpoint is free — the UI says so.
async function countTokensOpenAIAPI(text, modelKey) {
  if (!openaiApiKey) return null;
  try {
    const res = await fetch('https://api.openai.com/v1/responses/input_tokens', {
      method: 'POST',
      headers: {
        'authorization': 'Bearer ' + openaiApiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ model: modelKey, input: text }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (typeof json.input_tokens === 'number' && json.input_tokens > 0) ? json.input_tokens : null;
  } catch(e) { return null; }
}

// ── State ─────────────────────────────────────────────────
let apiKey             = null;
let googleApiKey       = null;   // optional, opt-in — enables exact Gemini counts
let openaiApiKey       = null;   // optional, opt-in — enables exact counts for GPT-6.x
let msgData            = [];
let counting           = false;
let updateQueued       = false;
let latestPayload      = null;
let latestOnly         = false;
let currentPlatformName  = '—';
let currentPlatformColor = '#d4a843';
let currentImages        = [];   // array of {width, height} from content.js
let userSelectedModel    = null;
let _onSupportedTab      = false;  // flipped true when content script sends MESSAGES_UPDATED

function fmt(n) {
  if (n >= 1e6) return (n/1e6).toFixed(2) + 'M';
  if (n >= 1e3) return (n/1e3).toFixed(1) + 'k';
  return String(n);
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ── Render summary bar ────────────────────────────────────
function renderSummary() {
  const counted = msgData.filter(m => m.counted);
  const inp  = counted.filter(m => m.role === 'user').reduce((a,m) => a + (m.tokens||0), 0);
  const out  = counted.filter(m => m.role === 'assistant').reduce((a,m) => a + (m.tokens||0), 0);
  const tot  = inp + out;
  const key  = userSelectedModel;
  const p    = key ? getPrice(key) : null;
  const hasEstimates = msgData.some(m => m.method === 'estimated' || m.method === 'sp-estimated' || m.method === 'tiktoken-approx' || m.method === 'claude-calibrated');

  totalTokens.textContent = hasEstimates ? '~' + fmt(tot) : fmt(tot);
  totalMsgs.textContent   = msgData.length + ' message' + (msgData.length !== 1 ? 's' : '');
  ioRatio.textContent     = fmt(inp) + ' in · ' + fmt(out) + ' out';

  // Honest token-weighted accuracy band: exact where we run the real tokenizer,
  // an ±X% estimate otherwise. (Text tokenization only — billing overhead is on top.)
  const accEl = document.getElementById('token-accuracy');
  if (accEl) {
    const wsum = counted.reduce((a, m) => a + (m.tokens || 0), 0);
    const werr = wsum > 0
      ? counted.reduce((a, m) => a + (m.tokens || 0) * (m.err != null ? m.err : methodErr(m.method)), 0) / wsum
      : 0;
    accEl.textContent = !wsum ? '' : (werr < 0.005 ? '✓ exact tokenizer' : '±' + Math.round(werr * 100) + '% token estimate');
  }

  // Cost and water both work per REQUEST, so both need the turn count and the
  // reasoning-adjusted output. Hoisted out of the cost branch so water still
  // works when we have no price for a model.
  const range        = REASONING_RANGES[key];
  const adjustedOut  = out * (range ? range.mid : 1.0);
  const turns        = msgData.filter(m => m.counted && m.role === 'user').length;

  if (p && tot > 0) {
    const overheadPerTurn = PLATFORM_OVERHEAD_TOKENS[currentPlatformName] || 2000;

    // Every request resends the transcript, so this IS the whole input bill —
    // the visible messages included. Do not add `inp` on top of it.
    const billedInput = estimateBilledInput(msgData.filter(m => m.counted));

    // Long-context tiers: resolve the effective rates before costing anything.
    // Without this the estimate silently halves once a conversation crosses the
    // provider's threshold — and long chats are exactly where that happens.
    const inRate   = blendedInputRate(msgData.filter(m => m.counted), p, overheadPerTurn);
    const peakCtx  = tot + overheadPerTurn;
    const outRate  = outputRateAt(p, peakCtx);
    const onLongTier = !!(p.long && peakCtx > p.long.over);

    // Image cost — use actual dimensions if available
    const imgCost = currentImages.reduce((sum, img) => {
      const toks = estimateImageTokens(img, currentPlatformName, key);
      return sum + toks * inRate;
    }, 0);

    // The hidden system prompt / tool schemas are re-sent on EVERY API call, not
    // once per conversation — so overhead scales with the number of user turns.
    // (Charging it once, as this did previously, undercounts more the longer the
    // conversation runs.)
    const overheadTok  = overheadPerTurn * Math.max(turns, 1);

    const inputCost  = (billedInput + overheadTok) * inRate;
    const outputCost = adjustedOut * outRate;

    const trueCost = inputCost + outputCost + imgCost;
    // "Visible" = what the messages on screen would cost if history were free —
    // the naive figure, kept so the panel can show the gap between the two.
    const visibleCost = inp * inRate + outputCost + imgCost;

    totalCost.textContent = '~$' + trueCost.toFixed(3);

    // Model label: show reasoning range if applicable
    let labelText = key;
    if (range) labelText += ` · ×${range.lo}–${range.hi} reasoning (mid ×${range.mid})`;
    // A crossed context threshold roughly doubles the bill — the user should be
    // told, not just quietly charged more.
    if (onLongTier) labelText += ` · long-context rate (>${fmt(p.long.over)} tokens)`;
    modelLabel.textContent = labelText;

    const imgNote  = currentImages.length > 0
      ? ' · ' + currentImages.length + ' img' + (currentImages.length > 1 ? 's' : '')
      : '';
    const perfNote = currentPlatformName === 'Perplexity'
      ? ' (overhead assumes web search active)'
      : '';
    // The one thing a DOM-level tracker can see that almost nobody reports: chat
    // UIs resend the whole transcript every turn, so the bill is a multiple of the
    // text on screen — and that multiple CLIMBS as the conversation runs. Saying
    // only "includes replay" states the mechanism but hides the shape of it, and
    // the shape is the part that costs the user money.
    const replayMult = inp > 0 ? billedInput / inp : 1;
    const replayNote = (turns >= 2 && replayMult >= 1.05)
      ? ' — billed on ×' + replayMult.toFixed(1) + ' that, rising with every turn'
      : ' — true cost includes replay + overhead';

    const replayEl = document.getElementById('replay-cost-label');
    if (replayEl) {
      replayEl.textContent =
        '~$' + visibleCost.toFixed(4) + ' visible' + imgNote + replayNote + perfNote;
    }
  } else {
    totalCost.textContent = '—';
    modelLabel.textContent = 'select model ↓';
    const replayEl = document.getElementById('replay-cost-label');
    if (replayEl) replayEl.textContent = '';
  }

  // Water — per request, over VISIBLE input rather than the replayed transcript.
  // This deliberately diverges from the cost model: billing re-charges the whole
  // history every turn, but the compute does not re-spend it — the shared prefix
  // sits in the KV cache, so only the new tokens are actually prefilled. Feeding
  // the replayed figure here put a 20-turn chat at 1.29 ml per request against
  // Google's measured 0.26 ml, i.e. ~5x too high. Output still dominates, which
  // is what the benchmark shows.
  const wprm = getWaterParams(key);
  if (wprm && tot > 0 && totalWater) {
    const w = waterForRequest(wprm, turns, inp, adjustedOut);
    totalWater.textContent  = '💧 ' + fmtWaterRange(w.low, w.high);
    // Say which of the two this is. A curve fitted to THIS model is a much
    // stronger claim than one borrowed from other models of a similar size,
    // and the user should be able to find that out.
    totalWater.title = (wprm.measured
      ? 'Energy curve measured for this model'
      : 'Energy curve inferred from similarly-sized models — nobody has measured this one')
      + '; water rates from ' + wprm.host + '. Low end = on-site cooling only, the way '
      + 'operators report it. High end adds the water used generating that electricity. '
      + 'Both are operational only — training and hardware are not counted.';
    totalWater.style.display = 'inline';
    if (waterDisclaimer) waterDisclaimer.style.display = 'block';
  } else if (totalWater) {
    totalWater.style.display = 'none';
  }
}

// ── Render message cards ──────────────────────────────────
function renderMessages() {
  msgList.innerHTML = '';

  if (msgData.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';
    const icon = document.createElement('div');
    icon.className = 'empty-icon';
    icon.textContent = '💬';
    const title = document.createElement('div');
    title.className = 'empty-title';
    title.textContent = 'Waiting for conversation';
    const sub = document.createElement('div');
    sub.className = 'empty-sub';
    sub.textContent = 'Open any supported AI chat and messages will appear here with token counts.';
    empty.appendChild(icon);
    empty.appendChild(title);
    empty.appendChild(sub);
    msgList.appendChild(empty);
    return;
  }

  let display = [...msgData].reverse();
  if (latestOnly) {
    const lastA = display.find(m => m.role === 'assistant');
    const lastU = display.find(m => m.role === 'user');
    display = [lastA, lastU].filter(Boolean);
  }

  const maxTok    = Math.max(...msgData.map(m => m.tokens || 0), 1);
  const key       = userSelectedModel;
  const platColor = currentPlatformColor;

  // Which price tier a message was billed at depends on how much history preceded
  // it, not on the message alone — so map each message to the context size of the
  // request it belonged to. Built from msgData because `display` may be a subset.
  const ctxAt = new Map();
  {
    const ovh = PLATFORM_OVERHEAD_TOKENS[currentPlatformName] || 2000;
    let running = 0;
    for (const mm of msgData) {
      if (!mm.counted) continue;
      running += mm.tokens || 0;
      ctxAt.set(mm, running + ovh);
    }
  }

  display.forEach(m => {
    const isUser      = m.role === 'user';
    const borderColor = isUser ? (platColor || '#d4a843') : '#5b9cf6';
    const pct         = m.counted ? Math.round(((m.tokens || 0) / maxTok) * 100) : 0;
    const preview     = (m.text || '').replace(/\s+/g, ' ').trim().slice(0, 130);
    const isEst       = m.method === 'estimated' || m.method === 'sp-estimated' || m.method === 'tiktoken-approx' || m.method === 'claude-calibrated';
    const isApiVis    = m.method === 'api-visible';
    const tokSuffix   = isApiVis ? '*' : (m.method === 'tiktoken-approx' || m.method === 'claude-calibrated' || m.method === 'sp-estimated' ? '≈' : '');
    const tokPrefix   = isEst ? '~' : '';
    const platLabel   = (currentPlatformName && currentPlatformName !== '—') ? currentPlatformName : 'AI';

    const card = document.createElement('div');
    card.className        = 'c-card';
    card.style.borderLeft = '3px solid ' + borderColor;

    const header = document.createElement('div');
    header.className = 'c-hdr';

    const roleSpan = document.createElement('span');
    roleSpan.className   = 'c-role ' + (isUser ? 'c-role-u' : 'c-role-a');
    roleSpan.textContent = isUser ? 'You' : platLabel;
    header.appendChild(roleSpan);

    const metaDiv = document.createElement('div');
    metaDiv.className = 'c-meta';

    if (m.counted) {
      const tokSpan = document.createElement('span');
      tokSpan.className   = 'c-tok';
      tokSpan.textContent = tokPrefix + fmt(m.tokens) + tokSuffix + ' tok';
      metaDiv.appendChild(tokSpan);

      if (key) {
        const p = getPrice(key);
        if (p) {
          const onLong = !!(p.long && (ctxAt.get(m) || 0) > p.long.over);
          const rate   = isUser
            ? (onLong ? p.long.input  : p.input)
            : (onLong ? p.long.output : p.output);
          const c = m.tokens * rate;
          const costSpan = document.createElement('span');
          costSpan.className   = 'c-cost';
          costSpan.textContent = '$' + c.toFixed(5);
          metaDiv.appendChild(costSpan);
        }
      }
    } else {
      const countingSpan = document.createElement('span');
      countingSpan.className   = 'c-counting';
      countingSpan.textContent = 'counting…';
      metaDiv.appendChild(countingSpan);
    }

    header.appendChild(metaDiv);
    card.appendChild(header);

    if (m.counted) {
      const barWrap = document.createElement('div');
      barWrap.className = 'c-bar';
      const barFill = document.createElement('div');
      barFill.className        = 'c-bar-fill';
      barFill.style.width      = pct + '%';
      barFill.style.background = 'linear-gradient(90deg,' + borderColor + ',#5b9cf6)';
      barWrap.appendChild(barFill);
      card.appendChild(barWrap);
    }

    const previewDiv = document.createElement('div');
    previewDiv.className   = 'c-preview';
    previewDiv.textContent = preview;
    card.appendChild(previewDiv);

    msgList.appendChild(card);
  });

  msgList.scrollTop = 0;
}

// ── Update platform badge ─────────────────────────────────
function updatePlatformBadge() {
  if (!platformBadge) return;
  platformBadge.textContent       = currentPlatformName;
  platformBadge.style.background  = currentPlatformColor + '22';
  platformBadge.style.color       = currentPlatformColor;
  platformBadge.style.borderColor = currentPlatformColor + '55';
}

function setStatus(s) {
  statusDot.className = 'status-dot ' + (s || '');
}

// ── Process messages from content script ──────────────────
async function processMessages(rawMsgs, platformName, platformColor, images) {
  if (!rawMsgs || rawMsgs.length === 0) return;

  if (counting) {
    latestPayload = { rawMsgs, platformName, platformColor, images };
    updateQueued  = true;
    return;
  }

  counting     = true;
  updateQueued = false;
  latestPayload = null;

  try {
    currentPlatformName  = platformName  || currentPlatformName;
    currentPlatformColor = platformColor || currentPlatformColor;
    currentImages        = images        || [];
    updatePlatformBadge();
    setStatus('live');
    footerStatus.textContent = 'Reading conversation…';

    // Hash-keyed merge — preserves counted results regardless of index shifts
    const cache = new Map(msgData.map(m => [m.role + ':' + m.text, m]));
    msgData = rawMsgs.map(raw => {
      const hit = cache.get(raw.role + ':' + raw.text);
      if (hit && hit.counted) return hit;
      return { role: raw.role, text: raw.text, tokens: null, cost: null, counted: false, method: null };
    });

    renderMessages();
    renderSummary();

    const activeModelKey = userSelectedModel;
    if (activeModelKey && getEncodingForModel(activeModelKey) !== 'char-ratio') {
      footerStatus.textContent = 'Loading tokenizer…';
      await loadTokenizers();
    }

    footerStatus.textContent = 'Counting tokens…';

    // Snapshot guard: if Refresh/Clear replaces msgData mid-await, we discard
    const snapshot = msgData;
    await Promise.all(
      snapshot.map(async (m, i) => {
        if (m.counted) return;
        try {
          const result        = await countTokens(m.text, m.role, activeModelKey);
          snapshot[i].tokens  = result.count;
          snapshot[i].counted = true;
          snapshot[i].method  = result.method;
          snapshot[i].err     = result.err;
        } catch(e) {
          const base    = charRatioEstimate(m.text);
          const fallEnc = getEncodingForModel(activeModelKey);
          snapshot[i].tokens  = (fallEnc !== 'char-ratio' && m.role === 'assistant')
            ? Math.ceil(base * 1.08) : base;
          const cf = CLAUDE_TOKEN_FACTOR[claudeTokenizerGen(activeModelKey)];
          if (cf) snapshot[i].tokens = Math.ceil(snapshot[i].tokens * cf);
          snapshot[i].counted = true;
          snapshot[i].method  = 'estimated';
        }
      })
    );

    if (msgData !== snapshot) return;

    accumulateUsage(msgData, currentPlatformName, activeModelKey);

    renderMessages();
    renderSummary();

    const methods = new Set(msgData.map(m => m.method).filter(Boolean));
    let methodSummary;
    if      (methods.has('api-visible') && methods.size === 1)                                              methodSummary = 'Exact (provider API)';
    else if (methods.has('api-visible'))                                                                    methodSummary = 'Your messages exact (provider API) · replies estimated';
    else if (methods.has('tiktoken-exact') && !methods.has('tiktoken-approx') && !methods.has('estimated')) methodSummary = 'Exact (tiktoken)';
    else if (methods.has('claude-calibrated') && !methods.has('estimated'))                                 methodSummary = '~Claude (cl100k × measured ratio)';
    else if (methods.has('tiktoken-approx') && !methods.has('estimated'))                                   methodSummary = '~tiktoken (approx, unmeasured)';
    else if (methods.has('tiktoken-approx') || methods.has('claude-calibrated'))                                                                methodSummary = '~tiktoken + estimated';
    else if (methods.has('sp-estimated') && !methods.has('estimated'))                                      methodSummary = '~SentencePiece (estimated, unmeasured)';
    else                                                                                                    methodSummary = '~estimated';
    footerStatus.textContent = methodSummary + ' · Updated ' +
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  } catch(err) {
    console.error('[TokenTracker] processMessages error:', err);
    footerStatus.textContent = updateQueued
      ? 'Error counting tokens — retrying…'
      : 'Error counting tokens — open a message to retry';
  } finally {
    counting = false;
    if (updateQueued && latestPayload) {
      const p   = latestPayload;
      latestPayload = null;
      updateQueued  = false;
      processMessages(p.rawMsgs, p.platformName, p.platformColor, p.images);
    }
  }
}

// ── Listen for messages from content script ───────────────
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'MESSAGES_UPDATED') {
    // Content script only fires this from supported AI sites, so we know
    // we're on a supported tab — no chrome.tabs.query needed.
    _onSupportedTab = true;
    setStatus('live');
    processMessages(msg.messages, msg.platformName, msg.platformColor, msg.images || []);
  }
  if (msg.type === 'CONVERSATION_CHANGED') {
    _onSupportedTab      = false;
    msgData              = [];
    currentImages        = [];
    latestPayload        = null;
    updateQueued         = false;
    currentPlatformName  = '—';
    currentPlatformColor = '#d4a843';
    renderMessages();
    renderSummary();
    updatePlatformBadge();
    footerStatus.textContent = 'New conversation — waiting for messages…';
  }
});

// ── Request messages from active tab ─────────────────────
// Routed via background.js so the sidepanel never needs the "tabs" permission.
// The background worker holds the activeTabId from the action.onClicked event
// and forwards the REQUEST_MESSAGES ping to the content script.
function requestMessages() {
  chrome.runtime.sendMessage({ type: 'REQUEST_MESSAGES_FROM_ACTIVE_TAB' },
    () => void chrome.runtime.lastError);
}

// ── Verify API key ────────────────────────────────────────
async function verifyKey(key) {
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages/count_tokens', {
      method: 'POST',
      headers: {
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'token-counting-2024-11-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        messages: [{ role: 'user', content: 'test' }],
      }),
    });
    return res.ok;
  } catch(e) { return false; }
}

// ── Show tracker ──────────────────────────────────────────
function showTracker() {
  chrome.storage.local.set({ setupDone: true });
  setupScreen.style.display   = 'none';
  trackerScreen.style.display = 'flex';
  setStatus('live');
  updatePlatformBadge();
  requestMessages();
  startPolling();
}

let pollingStarted  = false;
let pollingInterval = null;

function startPolling() {
  if (pollingStarted) return;
  pollingStarted = true;
  // Poll every 5s, but only when the tab is visible and on a supported site.
  // Pausing when hidden avoids pointless background roundtrips while the user
  // is in another tab or window.
  pollingInterval = setInterval(() => {
    if (_onSupportedTab && document.visibilityState === 'visible') requestMessages();
  }, 5000);
}

// ── Init ──────────────────────────────────────────────────
(async () => {
  await loadPrices();
  await loadWater();
  await loadUsage();

  // Reflect the saved opt-in state in the toggle + actions
  if (usageOptin) {
    usageOptin.checked = usageTrackingEnabled;
    if (usageActions) usageActions.style.display = usageTrackingEnabled ? 'flex' : 'none';
  }

  const stored        = await chrome.storage.local.get(['userModel', 'setupDone', 'storageVersion']);
  const storedSession = await chrome.storage.session.get(['apiKey', 'googleApiKey', 'openaiApiKey']);

  if (!stored.storageVersion) {
    await chrome.storage.local.set({ storageVersion: STORAGE_VERSION });
  }

  if (storedSession.apiKey) apiKey = storedSession.apiKey;
  if (storedSession.googleApiKey) googleApiKey = storedSession.googleApiKey;
  if (storedSession.openaiApiKey) openaiApiKey = storedSession.openaiApiKey;
  updateExactStatus();
  if (stored.userModel) {
    userSelectedModel = stored.userModel;
    if (modelMain) modelMain.value = stored.userModel;
  }

  if (stored.setupDone || storedSession.apiKey) {
    showTracker();
  } else {
    setupScreen.style.display   = 'flex';
    trackerScreen.style.display = 'none';
  }
})();

// ── Skip button ───────────────────────────────────────────
const skipBtn = document.getElementById('skip-btn');
if (skipBtn) skipBtn.addEventListener('click', () => showTracker());

if (exportBtn)     exportBtn.addEventListener('click', exportUsage);
if (usageOptin)    usageOptin.addEventListener('change', () => setUsageTracking(usageOptin.checked));
if (clearUsageBtn) clearUsageBtn.addEventListener('click', clearUsageHistory);

// ── Optional exact-count keys (opt-in provider tokenizer APIs) ─────────────
// Reports both providers independently — each key only affects its own platform,
// so a single combined "on/off" would misrepresent the state.
function updateExactStatus() {
  if (!exactStatus) return;
  const claude = apiKey       ? '✓ Claude — exact (Anthropic API)' : 'Claude — local estimate';
  const gemini = googleApiKey ? '✓ Gemini — exact (Google API)'    : 'Gemini — local estimate';
  const gpt6   = openaiApiKey ? '✓ GPT-6 — exact (OpenAI API)'      : 'GPT-6 — local estimate';
  exactStatus.textContent = claude + '  ·  ' + gemini + '  ·  ' + gpt6;
}

// Non-destructive route back to the setup screen. Deliberately NOT the same as
// "remove key" (logoutBtn), which is a full forget-me: it wipes usage history,
// model choice and setup state. Adding a key should never cost you your data.
if (setupLink) setupLink.addEventListener('click', () => {
  errorMsg.textContent = '';
  apiKeyInput.value = '';
  if (setupGoogleKeyInput) setupGoogleKeyInput.value = '';
  trackerScreen.style.display = 'none';
  setupScreen.style.display   = 'flex';
});

if (anthropicKeySave) anthropicKeySave.addEventListener('click', async () => {
  const k = ((anthropicKeyInput && anthropicKeyInput.value) || '').trim();
  if (!k) { exactStatus.textContent = 'Enter an Anthropic key (sk-ant-…) first.'; return; }
  if (!k.startsWith('sk-ant-')) { exactStatus.textContent = 'Anthropic key should start with sk-ant-…'; return; }
  anthropicKeySave.disabled = true;
  const prev = anthropicKeySave.textContent;
  anthropicKeySave.textContent = 'Verifying…';
  const ok = await verifyKey(k);
  anthropicKeySave.textContent = prev;
  anthropicKeySave.disabled = false;
  if (!ok) { exactStatus.textContent = '✗ Anthropic key rejected — still using local estimates.'; return; }
  apiKey = k;
  await chrome.storage.session.set({ apiKey: k });
  if (anthropicKeyInput) anthropicKeyInput.value = '';
  updateExactStatus();
  requestMessages();   // re-count the visible messages with the new method
});

if (anthropicKeyClear) anthropicKeyClear.addEventListener('click', async () => {
  apiKey = null;
  await chrome.storage.session.remove('apiKey');
  if (anthropicKeyInput) anthropicKeyInput.value = '';
  updateExactStatus();
  requestMessages();
});
if (googleKeySave) googleKeySave.addEventListener('click', async () => {
  const k = ((googleKeyInput && googleKeyInput.value) || '').trim();
  if (k) { googleApiKey = k; await chrome.storage.session.set({ googleApiKey: k }); }
  else   { googleApiKey = null; await chrome.storage.session.remove('googleApiKey'); }
  if (googleKeyInput) googleKeyInput.value = '';
  updateExactStatus();
  requestMessages();   // re-count the visible messages with the new method
});
if (googleKeyClear) googleKeyClear.addEventListener('click', async () => {
  googleApiKey = null;
  await chrome.storage.session.remove('googleApiKey');
  if (googleKeyInput) googleKeyInput.value = '';
  updateExactStatus();
  requestMessages();
});

// The OpenAI host is an OPTIONAL permission, asked for only here, on the click —
// users who never add a key never grant EcoMeter access to api.openai.com.
if (openaiKeySave) openaiKeySave.addEventListener('click', async () => {
  const k = ((openaiKeyInput && openaiKeyInput.value) || '').trim();
  if (!k) { exactStatus.textContent = 'Enter an OpenAI key (sk-…) first.'; return; }
  if (!k.startsWith('sk-')) { exactStatus.textContent = 'OpenAI key should start with sk-…'; return; }
  let granted = false;
  try { granted = await chrome.permissions.request({ origins: ['https://api.openai.com/*'] }); } catch(e) {}
  if (!granted) { exactStatus.textContent = '✗ Permission for api.openai.com not granted — still using local estimates.'; return; }
  openaiApiKey = k;
  await chrome.storage.session.set({ openaiApiKey: k });
  if (openaiKeyInput) openaiKeyInput.value = '';
  updateExactStatus();
  requestMessages();   // re-count the visible messages with the new method
});
if (openaiKeyClear) openaiKeyClear.addEventListener('click', async () => {
  openaiApiKey = null;
  await chrome.storage.session.remove('openaiApiKey');
  if (openaiKeyInput) openaiKeyInput.value = '';
  try { await chrome.permissions.remove({ origins: ['https://api.openai.com/*'] }); } catch(e) {}
  updateExactStatus();
  requestMessages();
});

// ── Model selection ───────────────────────────────────────
modelMain.addEventListener('change', async () => {
  userSelectedModel = modelMain.value || null;
  if (userSelectedModel) {
    await chrome.storage.local.set({ userModel: userSelectedModel });
  } else {
    await chrome.storage.local.remove('userModel');
  }
  renderMessages();
  renderSummary();
});

// ── Save API key ──────────────────────────────────────────
// Either key alone is enough — they're independent, and each only enables exact
// counts on its own platform. Both blank is what the Skip button is for.
saveBtn.addEventListener('click', async () => {
  const key   = apiKeyInput.value.trim();
  const gKey  = ((setupGoogleKeyInput && setupGoogleKeyInput.value) || '').trim();
  errorMsg.textContent = '';

  if (!key && !gKey) {
    errorMsg.textContent = 'Enter at least one key, or use Skip above for estimates.';
    return;
  }
  if (key && !key.startsWith('sk-ant-')) {
    errorMsg.textContent = 'Anthropic key should start with sk-ant-…';
    return;
  }

  saveBtn.textContent = 'Verifying…';
  saveBtn.disabled    = true;

  // Only the Anthropic key has a cheap verify endpoint. A bad Google key can't be
  // checked up front — it fails at count time and silently falls back to the local
  // estimate, which stays correctly labelled as an estimate.
  const ok = key ? await verifyKey(key) : true;

  saveBtn.textContent = 'Connect & Start';
  saveBtn.disabled    = false;

  if (!ok) {
    errorMsg.textContent = 'Anthropic key invalid — check it, or use Skip above for estimates.';
    return;
  }

  if (key) {
    apiKey = key;
    await chrome.storage.session.set({ apiKey: key });
  }
  if (gKey) {
    googleApiKey = gKey;
    await chrome.storage.session.set({ googleApiKey: gKey });
  }
  if (setupGoogleKeyInput) setupGoogleKeyInput.value = '';
  updateExactStatus();
  showTracker();
});

// ── Controls ──────────────────────────────────────────────
refreshBtn.addEventListener('click', () => {
  msgData = msgData.map(m => ({ ...m, tokens: null, cost: null, counted: false, method: null }));
  renderMessages();
  renderSummary();
  requestMessages();
});

latestBtn.addEventListener('click', () => {
  latestOnly = !latestOnly;
  latestBtn.classList.toggle('active', latestOnly);
  latestBtn.textContent = latestOnly ? 'All' : 'Latest';
  renderMessages();
});

clearBtn.addEventListener('click', () => {
  msgData = [];
  renderMessages();
  renderSummary();
  footerStatus.textContent = 'Cleared';
});

logoutBtn.addEventListener('click', async () => {
  await chrome.storage.local.remove(['userModel', 'setupDone', 'storageVersion', 'usage', 'usageTracking']);
  await chrome.storage.session.clear();
  // Wipe the local usage log too — logout means "forget me"
  USAGE = { days: {} }; convState = {}; convOrder = []; usageTrackingEnabled = false;
  if (usageOptin)   usageOptin.checked = false;
  if (usageActions) usageActions.style.display = 'none';
  apiKey            = null;
  googleApiKey      = null;
  openaiApiKey      = null;
  userSelectedModel = null;
  msgData           = [];
  clearInterval(pollingInterval);
  pollingInterval = null;
  pollingStarted  = false;
  trackerScreen.style.display = 'none';
  setupScreen.style.display   = 'flex';
  apiKeyInput.value = '';
  setStatus('');
});

