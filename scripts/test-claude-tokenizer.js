#!/usr/bin/env node
/**
 * Guards the measured Claude tokenizer correction.
 *
 * Claude text is counted with cl100k and multiplied by a ratio measured with Anthropic's
 * free count_tokens (scripts/calibrate-claude-tokenizer.js → claude-tokenizer-measurement.json).
 * That ratio now lives in four places: sidepanel.js (extension counts), plan-limits.json
 * (the site's source), and fallback copies in pricing.html and audit.html. Each page also
 * carries its own copy of the "which Claude generation is this" rule. This fails if:
 *   - any copy of the factors drifts from the measurement file,
 *   - the extension's error band is tighter than the measured error on chat prompts,
 *   - the three generation rules disagree on any Claude model we price or offer,
 *   - a known model lands in the wrong generation.
 *
 * Run: node scripts/test-claude-tokenizer.js
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let fails = 0;
const fail = m => { fails++; console.log('FAIL  ' + m); };
const ok = m => console.log('ok    ' + m);
const r2 = x => Math.round(x * 100) / 100;

// ── the measurement ──
const meas = JSON.parse(read('scripts/claude-tokenizer-measurement.json'));
const M = meas.models || {};
const cur = ['claude-opus-5-5', 'claude-sonnet-5-5'].map(k => M[k]).filter(m => m && !m.error);
const old = M['claude-sonnet-4-6'];
if (!cur.length || !old || old.error) { console.log('FAIL  measurement file is missing a model'); process.exit(1); }
const want = {
  current: r2(cur.reduce((a, m) => a + m.ratio_overall, 0) / cur.length),
  older: r2(old.ratio_overall),
};
const chatErr = {
  current: Math.max(...cur.map(m => (m.sets['chat prompts'] || {}).fit_mae || 0)),
  older: (old.sets['chat prompts'] || {}).fit_mae || 0,
};
console.log('measured ' + meas.measured_on + ': current ' + want.current + 'x, older ' + want.older + 'x cl100k\n');

// ── the copies ──
const side = read('extension/sidepanel.js');
const grab = (src, re, what) => { const m = src.match(re); if (!m) { fail(what + ': not found'); return null; } return m; };

const sf = grab(side, /const CLAUDE_TOKEN_FACTOR = \{ current: ([\d.]+), older: ([\d.]+) \}/, 'sidepanel CLAUDE_TOKEN_FACTOR');
if (sf) (+sf[1] === want.current && +sf[2] === want.older)
  ? ok('sidepanel.js factors match') : fail('sidepanel.js factors ' + sf[1] + '/' + sf[2] + ' ≠ measured ' + want.current + '/' + want.older);

const se = grab(side, /const CLAUDE_TOKEN_ERR\s*= \{ current: ([\d.]+), older: ([\d.]+) \}/, 'sidepanel CLAUDE_TOKEN_ERR');
if (se) {
  // The band must not be tighter than the measured chat-prompt error (rounded to a whole %).
  (+se[1] >= Math.round(chatErr.current * 100) / 100)
    ? ok('current-Claude band ±' + se[1] * 100 + '% covers measured chat error ' + (chatErr.current * 100).toFixed(1) + '%')
    : fail('current-Claude band ±' + se[1] * 100 + '% is tighter than the measured ' + (chatErr.current * 100).toFixed(1) + '%');
  (+se[2] >= Math.round(chatErr.older * 100) / 100)
    ? ok('older-Claude band ±' + se[2] * 100 + '% covers measured chat error ' + (chatErr.older * 100).toFixed(1) + '%')
    : fail('older-Claude band is tighter than the measured chat error');
}
const ma = grab(side, /'claude-calibrated': \{ err: ([\d.]+)/, 'METHOD_ACCURACY claude-calibrated');
if (ma && se) (+ma[1] === +se[1]) ? ok('METHOD_ACCURACY matches the current-Claude band') : fail('METHOD_ACCURACY claude-calibrated ≠ CLAUDE_TOKEN_ERR.current');

const tk = (JSON.parse(read('plan-limits.json'))._meta || {}).tokenizer || {};
(tk.claude_current === want.current && tk.claude_older === want.older)
  ? ok('plan-limits.json _meta.tokenizer matches') : fail('plan-limits.json _meta.tokenizer ' + tk.claude_current + '/' + tk.claude_older + ' ≠ measured');

for (const page of ['pricing.html', 'audit.html']) {
  const m = grab(read(page), /return older \? \(t\.claude_older \|\| ([\d.]+)\) : \(t\.claude_current \|\| ([\d.]+)\);/, page + ' fallback');
  if (m) (+m[2] === want.current && +m[1] === want.older) ? ok(page + ' fallback matches') : fail(page + ' fallback ' + m[2] + '/' + m[1] + ' ≠ measured');
}

// ── the generation rule, three copies ──
function lift(src, name) {
  const i = src.indexOf('function ' + name);
  if (i < 0) throw new Error('not found: ' + name);
  let d = 0;
  for (let k = src.indexOf('{', i); k < src.length; k++) {
    if (src[k] === '{') d++;
    if (src[k] === '}') { d--; if (!d) return src.slice(i, k + 1); }
  }
}
const sideGen = new Function(lift(side, 'claudeTokenizerGen') + '; return claudeTokenizerGen;')();
const T = { claude_current: 'C', claude_older: 'O' };   // tags, not numbers: compares the rule only
const pageGen = page => {
  const meta = page === 'pricing.html' ? 'var PLAN_LIMITS = { _meta: { tokenizer: T } };' : 'var LIMITS = { _meta: { tokenizer: T } };';
  const f = new Function('T', meta + lift(read(page), 'claudeTokenFactor') + '; return claudeTokenFactor;')(T);
  return k => ({ C: 'current', O: 'older', 1: null })[f(k)];
};
const gens = { 'sidepanel.js': sideGen, 'pricing.html': pageGen('pricing.html'), 'audit.html': pageGen('audit.html') };

const prices = JSON.parse(read('extension/prices.json'));
const keys = new Set(Object.keys((prices.api || {}).anthropic || {}));
for (const m of side.matchAll(/key:'(claude-[^']+)'/g)) keys.add(m[1]);
const expect = {
  'claude-sonnet-4-6': 'older', 'claude-haiku-4-5-20251001': 'older', 'claude-opus-4-5': 'older',
  'claude-opus-4-1': 'older', 'claude-3-5-sonnet-20241022': 'older', 'claude-opus-4': 'older',
  'claude-opus-4-7': 'current', 'claude-opus-4-8': 'current', 'claude-opus-5-5': 'current',
  'claude-sonnet-5-5': 'current', 'claude-haiku-5-5': 'current', 'claude-fable-5-2': 'current',
  'claude-mythos-5': 'current', 'anthropic:claude-opus-5-5': 'current',
  'gpt-6-sol': null, 'gemini-4-carbon': null, 'perplexity:sonar-pro': null,
};
Object.keys(expect).forEach(k => keys.add(k));

let disagree = 0, wrong = 0;
for (const k of keys) {
  const got = Object.fromEntries(Object.entries(gens).map(([n, g]) => [n, g(k)]));
  const vals = new Set(Object.values(got));
  if (vals.size > 1) { disagree++; fail(k + ': copies disagree ' + JSON.stringify(got)); }
  if (k in expect && got['sidepanel.js'] !== expect[k]) { wrong++; fail(k + ': ' + got['sidepanel.js'] + ', expected ' + expect[k]); }
}
if (!disagree) ok('generation rule agrees across all three copies on ' + keys.size + ' model keys');
if (!wrong) ok('every named model is in the expected generation');

console.log(fails ? '\n' + fails + ' failure(s).' : '\nAll Claude tokenizer checks pass.');
process.exit(fails ? 1 : 0);
