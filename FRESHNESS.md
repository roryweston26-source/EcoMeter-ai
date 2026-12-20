# FRESHNESS.md — everything here that rots

This repo publishes numbers about other people's products. Those products change
and we don't get told. This file is the complete list of what goes stale, where
each thing lives, what to check it against, and which script proves the fix.

**It exists so one prompt can re-verify the whole project.** Everything below is
written to be executed, not just read.

_Last full pass: **2026-09-19** — A through H, all eleven guards passing. The
2026-08-25 entry below is kept because its detail is still the reference for E.
Update this line when a pass completes._

_Previous full pass: **2026-08-25** — A, B, C, D, F verified 2026-08-24 and current.
**E is now fully verified**: all 12 datacenter sites re-checked (backlog cleared,
`last_updated` earned for the first time since 2026-07-13), and the Transparency
Index completed — Microsoft's per-site disclosure found in the fact sheet (the
first grade movement this index has recorded), Google/Meta/Amazon re-read from
current reports, and the **pricing and data-practices axes defined and scored**,
so all three axes are live and 114/114 cells are sourced. G, H were blocked on
things only Rory could do — **H closed 2026-08-24 when v6.13 went to the store.**
I, J done. Two guards added 2026-08-24. Update this line when a pass completes._

_**2026-08-26 — not a full pass; two targeted jobs.** (1) **The Subscription
Auditor's question section was audited** and three of its eleven questions turned
out to change nothing: `priority` was read by no code at all, `frequency` moved
only a cosmetic badge, and `media` asked about voice while gating on images. Four
stale facts went with them — an export instruction naming a button that never
existed, four of ten paid tiers unselectable (a Max 20× payer was shown a saving
$100/mo too small), a frontier example the engine deliberately ignores, and a
hand-typed month/count/deadline in the student copy. Six new guards in
`check-auditor.js`, each verified by injecting its fault; `test-auditor.js` now
sweeps `priority` (225,000 combinations). **New entry B5** — the days-per-month
assumption this created. PR #35. (2) **J1 cleared** — 25 remote and 24 local
branches deleted, two unmerged ones kept and documented. **All six guards pass.**_

_**2026-08-28 — not a full pass; one targeted job: F re-sourced.** `water.json`'s
`_tiers_last_sourced` had read `2025-12` for nine months while every other dataset
sat at days old. **Re-checked against primary sources: the anchors have not moved.**
Google's paper (arXiv:2508.15734) is still v1 and never revised, its 2026
Environmental Report repeats the same May-2025 per-prompt figures (matching what
`transparency-index.json` recorded on 2026-08-25 from a direct read), Anthropic
still discloses nothing, and no provider publishes water per *token* at all. So the
stale date was bookkeeping, not evidence — `_tiers_last_sourced` is now `2026-08`,
honestly earned. **But the pass found six errors in how the file described its own
numbers**, listed in F1: a scope label that overstated what Google measures, a
halved academic range, a 33× energy figure passed off as a water figure, an
unsourceable "10–25×", an unreproducible academic derivation, and a data-centre
cooling vendor's marketing blog sitting in `_sources` as our newest evidence. Two
of these were also live in the extension's user-facing disclaimer and are fixed
there. **No tier value changed** — all 68 preserved. **New: `_open_questions`** in
`water.json`, two items needing Rory — **and then researched in a second pass the same day (F1a): there is real evidence on both.** Li et al.’s own request definition is ~1,300 tokens not 500; OpenRouter’s 100T-token study puts real prompt+completion at >5,400; and Jegham et al. — which we were already citing without using — benchmarks 30 models at known token counts and shows the constant-ml-per-token model is **structurally** wrong, roughly right at short queries and 4–15× over at long ones. The ~40× full-scope multiplier is also outside the evidence range (real: 5× Google, 14× Azure, 26× AWS). **Then Rory chose option 2 and it shipped the same day (F1b): water is now a function of query size**, fitted to that benchmark by the new `scripts/derive-water-model.js`, with the flat ml-per-token constants deleted. Cross-checks against Google at 0.86x without being tuned to it; the full-scope multiplier lands at 14–25x, inside what real infrastructure implies, where the old value was 38x. Water and cost now make deliberately OPPOSITE caching assumptions — billing re-charges history, compute does not re-spend it. One live finding left open: the fitted tiers are **not monotonic** (`small` above `medium`), which undercuts size-based tiering and is shipped rather than smoothed. **A third pass then rebuilt it again (F1c): water is now energy × infrastructure**, because the inversion was the model telling us size was doing two jobs. Every published per-prompt figure now either feeds the model or tests it — Google’s 0.26 mL anchors Gemini’s energy curve (it had been 2.3× over on a cross-vendor average), Jegham’s 30 models fit the energy curves, and Li et al., Altman and **Mistral’s peer-reviewed LCA** validate. Host water rates now come from **our own directly-read 2025 figures**, not the paper’s 2022–23 ones (AWS WUE 0.12, not 0.18). Two methodology corrections against primary definitions: WUE applies to IT energy with no PUE multiplier, and off-site water carries PUE — Jegham has both backwards. Ten water guards, **10/10 verified by fault injection**. **All seven scripts pass.**_

_**2026-08-29 — not a full pass; one targeted job: F's presentation, plus three
outside-feedback fixes.** The water model itself is unchanged (F1c stands); what
changed is that it no longer **presents** as certain. The panel used to render
`'💧 ~' + fmtWater(...)` at `toFixed(2)` — two decimal places on a figure our own
disclaimer says swings **5×–50× by scope and 7–10× by host**. Verified against
`water.json` `_hosts`: the real scope spread is 5.1× (Google) to 49.5× (AWS), so
the disclaimer was right and the display was not. **Both endpoints are now shown
as a range at two significant figures** (`0.39–19 ml`), the Conservative /
Full-scope toggle is deleted (it existed only to pick which single number to
over-state), and `fmtWaterRange()` holds one unit across the range so the ends stay
comparable. Checked across all 68 models in `water.json` and every magnitude from
µl to L. **Six new guards in `test-water-model.js`, each verified by injecting its
fault** — they pin the *presentation*, not the model: the range must not collapse to
one number, the unit must come off the top end, neither end may exceed two
significant figures, and neither `waterScope` nor two-decimal ml formatting may
return. Its `W()` helper still takes a scope, because the scopes are now the ends of
the range rather than a thing the reader picks. This closes the gap between what CLAUDE.md requires — never present
modelled figures as measured — and what the extension actually did.
**Two more from the same feedback.** (1) The Auditor could tell a reader the API
was cheaper while only sometimes saying what they gave up; the trade-off is now
one shared `API_TRADEOFF` constant naming projects, connectors and the API's own
rate limits, and `pricing.html`'s break-even note says outright that a plan
pricing out at $4 of tokens can still be worth $20. **Note:** the second
`API_TRADEOFF` call site is defensive only — 36 probed profiles never reached it,
because whenever plain API beats the fit tier the hybrid branch has already
claimed the recommendation. (2) The replay label stated the mechanism but hid its
shape; it now shows the measured multiple and that it climbs (`×3.4 that, rising
with every turn`) — ×1.0 at turn 1 to **×62 at turn 50** on a 400/600-token
synthetic chat. That growth is the one thing DOM-level tracking can see that
almost nobody reports. **Homepage reordered** so the Transparency Index sits in
the top three; both "Coming soon" cards moved to the end, since nothing that
exists should rank below something that does not._

_**2026-09-19 — FULL PASS, A through H.** The first since 2026-08-25. **Exactly one of
79 API rates had moved** (DeepSeek cut Flash $0.44/$1.32 → $0.30/$1.20 and renamed it
deepseek-flash / V4.1-Flash), every student offer held, and the water anchors did not
budge. What the pass actually found was **rot in the machinery rather than the numbers**.
**check-prices.js ran in no workflow at all** — the guard carrying the promo-expiry check
written so "an expired promo cannot quietly become a wrong price" had never run
automatically, and the cost was measured: Z.ai's glm-5.3-flash promo expired 2026-09-09
and the site quoted half the real price for ten days. It is in CI now, with
test-cost-model and test-water-model, which were also ungated. **derive-archetypes.js
--write had been dead** since the archetypes gained nested rows, so check-auditor kept
naming a remedy that crashed; fixed, and extended to write all three copies it claimed to
own. **check-prices.js asserted `ctf < n`**, encoding "a lab is never dearer than every
host" — the exact finding the column exists to surface — and it had already corrupted a
shipped value. **`modified-mit` was whitelisted as OSI**, rendering a green "open" badge
for two licences that mean opposite things (Kimi's asks for a logo above $20M revenue;
Mistral Medium 3.5's forbids use entirely); all six bespoke licences read at source and a
required `restriction` field added. **DISCLOSURE GOT WORSE FOR THE FIRST TIME IN ONE
PASS**: OpenAI deleted ChatGPT Go's Thinking figure and Microsoft deleted all four of its
published limits, dropping the disclosed count 10 → 8. OpenAI also **paused new sign-ups
to Pro $200**, so the table was showing a price nobody could pay. New this pass: promo
and sunset warnings that fire BEFORE the date, `promo.standard: null` for a promo whose
reverting rate the provider won't publish (GPT-5.6 Sol is the first), a machine-checked
`sunset` block (Perplexity's Sonar, 2026-09-27), an `availability` block with a two-copy
guard, `check-extension.js` pinning the manifest and the x.com privacy carve-out, and the
Jegham benchmark version pinned after it turned out to be **four revisions ahead of our
citation** (transcription re-read from v6 and correct). Claude Fable 5.1 and Mythos 5.1
added across all six files. **Eleven guards, all in CI, all passing.**_

_**2026-11-10 — not a full pass; a new-model and plan sweep of all ten providers** (prices.json `_meta.checked_2026-11-10` lists every page read). **Six models added** in all the places A3 names: Claude Fable 5.2 and Mythos 5.2 ($8/$40 — cheaper than Fable 5.1), GPT-6.1 Terra, Gemini 4 Carbon (promo to 2026-11-30, API only), Mistral Large 4 and Kimi K3.1 Pro. Four OpenAI models retired, three new sunsets dated. **Two plan ladders changed under us.** Anthropic renamed Max 20× to **Claude Ultra** (same $200, weekly multiple on Pro cut from 20× to 10×, no 5-hour cap for verified accounts) and Max 5× to **Claude Max**, bundled $100/$200 a month of API credits into them, and swapped the Opus-only weekly meter for a Fable-only one. xAI replaced every SuperGrok plan with **Grok Plus / Premium / Super / Ultra** ($8/$30/$100/$200) on one usage pool shared with Cursor. Rory's calls: rename to the new names; **show the API credits, never net them**; **anchor Max and Ultra on Fable 5.2** (break-even top end halves: Max 137 → 69, Ultra 275 → 137 msgs/day, standard archetype). OpenAI **cancelled** the Pro 200 cut, which is what had the guard failing. **All eleven checks pass.** Not re-read: Perplexity, Poe, Microsoft, Le Chat and Z.ai plans, every free tier, C (student), D, E, F. The extension was NOT bumped or shipped — see H4 and the 2026-11-30 / 2027-01-01 rows above._

_**2026-11-26 — not a full pass; Google only, to prep the Argon/Carbon promo end.** It turned into a plan-ladder change. Read: ai.google.dev pricing and changelog, gemini.google/subscriptions, gemini.google/release-notes, and OpenRouter's model list (it agrees on every Gemini 4 rate). **Two models added** in all seven A3 places: **Gemini 4 Neon** ($3/$15, GA 2026-11-18) and **Gemini 4 Hydrogen** ($1.50/$7.50, GA 2026-11-12; free on the API free tier). **Google rebuilt the plan badges:** Plus "Includes Gemini 4 Hydrogen", Pro "Includes Gemini 4 Neon", Ultra "Includes Gemini 4 Carbon". **Gemini 4 Argon is no longer listed on any plan.** We found no removal note in either changelog, so the record says "no longer listed", not "removed". **The Free card names no model at all** ("Auto model selection"); 3.5 Flash-Lite stays as the last version Google named. Rory's calls: **each plan anchors high on its own badged model** (Pro on Neon, Ultra and Ultra 20× on Carbon), **low on Hydrogen** across Plus, Pro and Ultra, and add both models everywhere. **MODELS.google.top is Neon, by test score (Rory 2026-11-26: "whichever model tests best").** Artificial Analysis Intelligence Index, read 2026-11-26 at artificialanalysis.ai/models: **Neon (xhigh) 61.5, Carbon (high) 60.1**, Hydrogen (xhigh) 54.1; Argon not listed. Each at its highest thinking setting. The gap is small, and Google itself calls Carbon its "strongest reasoning model", so **re-read the index on every Google pass and move `top` if Carbon overtakes Neon**. It also keeps "always the best" on Pro ($19.99) rather than Ultra ($99.99). **Break-even, standard archetype, today:** Plus 36.5 → **18.3** msgs/day (Hydrogen costs what 3.6 Flash will cost after 2026-12-31), Pro 55 → **37** high end and 146 → **73** low end, Ultra 275 high end (Carbon is still $2/$10) and 732 → **366** low end. **Auditor:** 3,936 of 45,000 Gemini answers change headline today, mostly "Plus + pay-as-you-go for Argon" becoming "for Neon". Extension bumped to **6.19** for the two picker additions. **All checks pass** except `check-auditor`'s seven student-route staleness flags, which fail identically on `main` (student-access.json last verified 2026-09-19). Not re-read: every other provider._

_**2026-11-12 — the AI Clock and the Transparency Index are retired** (Rory: "only provide the services"). **D is retired whole**: `clock.json`, `roll-clock.js`, `check-clock.js` and `roll-clock.yml` are deleted, so the quarterly re-anchor and its 2027-01-01 roll no longer happen. **E is retired except E1f**: the Auditor's privacy answer still reads the data-practices axis of `transparency-index.json`, so those grades still need their re-read; the environmental and pricing axes and `datacenters.json` (deleted) are history. `check-transparency.js` now guards only what the Auditor shows. **Ten guards, all passing.** Sections D and E are kept below as history; do not run them._

_**2026-12-18 — not a full pass; expired promos and passed sunsets only.** `check-prices.js` had been red on `main` since 2026-12-01 with nobody watching. Read Google's pricing page and changelog, OpenAI's pricing page, deprecations page and gpt-5.6-sol model page, and Anthropic's deprecations page. Fixed: Gemini 4 Carbon/Argon to $4/$20 (Argon now routes to Carbon), GPT-5.6 Sol to $5/$30, o3 / Gemini 2.5 Pro / Gemini 2.5 Flash out of the picker and the Price Tracker, Sonnet 4.5 removed. **All eleven checks pass**, and `verify-openrouter.js` agrees. **Seen, not acted on** (needs a model sweep): OpenAI's gpt-6.3-astra, gpt-6.2-sol and gpt-6.2-astra; Anthropic deprecated claude-opus-4-5 (retires 2027-01-22); Gemini 4 cache writes cost 1.25x input from 2027-01-12. Whether GPT-5.6 Sol still powers ChatGPT's reasoning modes was not re-read, and it anchors every ChatGPT break-even._

---

## The one prompt

```
Work through FRESHNESS.md. Re-verify every entry, fix what has drifted,
and report per entry: current / fixed / needs Rory. Run the verification
suite at the end and don't stop until it passes.
```

Narrower runs are fine and cheaper — the section letters are the handles:

```
Work through FRESHNESS.md sections A and B (prices and plan limits) only.
```

```
Work through the FRESHNESS.md dated calendar. Anything due or overdue.
```

---

## Rules that apply to every entry

These are not style notes. Each one exists because breaking it has already put a
wrong number in front of a user.

1. **Verify against a provider-owned page, and prefer the help centre to the
   pricing table.** The pricing table is written to sell; the help article is
   written for people already paying. On 2026-08-08 the table implied GPT-5.5 was
   paid-only while the help article said it was still the default. The help
   article was right.
2. **Ask "what is the status right now, and when was it last true" —** not "does an
   offer exist", and not "has it expired" either. Google's student year closed
   2026-04-30 while the whole internet went on describing it as live, then
   relaunched before 2026-08-24 while *we* went on describing it as dead. Both
   directions rot, and the second one is the one that costs the reader money. See
   C1.
3. **"Not disclosed" is a finding. Never fill a gap with a plausible number.** If
   a provider withdraws a figure, record the withdrawal — don't fall back to the
   old one and don't invent a replacement.
4. **Where a file carries both a number and a sentence describing it, check them
   against each other.** Divergence between the two is the cheapest reliable
   smell in this repo. The capex level was 35% high while the prose beside it
   quoted the correct guidance, and that survived a full quarter.
5. **A figure can pass every script and still be wrong.** The scripts check form
   and internal agreement, not plausibility. Nothing here validates a level
   against the outside world.
6. **Plan-name strings are join keys** across `prices.json`, `plan-limits.json`
   and `audit.html`. Renaming one orphans rows in the other two. If a provider
   rebrands, confirm first, then change all three in one commit.
7. **Update the provenance, not just the value.** `last_verified` / `as_of` /
   `_meta.verified` should say *what you checked and what had moved*, the way
   `prices.json._meta.verified` does. A bumped date with unchanged prose is a
   claim you didn't make.
8. **Never upgrade an estimate by editing it.** `capSource`, `provenance` and the
   accuracy bands are the honesty layer. A number moving from `estimate` to
   `disclosed` requires a provider page saying so.
9. **A file nothing checks is a file that is wrong.** If you add a data file, or a
   seventh copy of an existing one, add it to a guard script in the same commit.

---

## Dated calendar — hard deadlines

| Date | What | Entry |
|---|---|---|
| ~~2026-11-30~~ ✅ DONE 2026-12-18 | **Re-run 2026-12-18: OpenRouter lists GPT-5.6 Sol at the same $5/$30 as OpenAI.** Was: **Re-run `scripts/verify-openrouter.js` when GPT-5.6 Sol's promo ends.** The OpenRouter line in "show the math" says Sol costs the same there as at OpenAI; if OpenAI's rate moves and OpenRouter's doesn't (or the other way), that sentence is false until re-checked. | [A12](#a12-openrouter--the-pay-per-token-route-added-2026-10-12) |
| ~~2026-11-30~~ ✅ DONE 2026-12-18 | **Fixed 18 days late.** OpenAI now publishes **$5/$30**, over 272k at 2x input and 1.5x output ($10/$45) — the pre-2026-08-24 rate. `promo` block removed. ChatGPT Plus break-even fell 25 → 19 msgs/day at Sol, Pro 127 → 94, Pro 500 637 → 468. Was: **GPT-5.6 Sol's $4/$20 is promotional "until November 30, 2026"** (re-read 2026-11-10; it was "at least through November 21" until then, so the date moved out nine days and lost its "at least"). OpenAI still does NOT say what it reverts to, so `promo.standard` stays `null` and the guard demands a re-read rather than asserting a number. **It is the ChatGPT Plus / Pro / Pro 20x break-even anchor, so those figures move with it.** | [A1](#a1-per-token-api-prices) |
| ~~2026-11-30~~ ✅ DONE 2026-12-18 (merged 18 days late; Argon now also routes to Carbon, from 2026-12-15) | **Gemini 4 Argon's AND Gemini 4 Carbon's $2/$10 end; $4/$20 from 2026-12-01** (Google's pricing page restated both on 2026-11-26). Carried as `promo` blocks, so `check-prices.js` fails once the date passes. **Revised 2026-11-26:** Argon is no longer listed on any Gemini plan and no longer anchors anything. **Carbon is now the high anchor on AI Ultra and Ultra 20×**, so those figures halve on the day (standard archetype: Ultra 275 → about 137 msgs/day, Ultra 20× 549 → about 275). Pro is on Neon, which has no promo, so it does not move. Swept: **0 of 45,000 Auditor headlines change** on the flip. **Flipped** by the `gemini-4-promo-end` PR (prepped 2026-11-26, merged on the day): both at $4/$20, promo blocks removed. **Re-run `verify-openrouter.js` after the flip**: on 2026-11-26 OpenRouter still served Carbon at $2/$10, so it reported Carbon as differing and dropped it from the computed map. The extension needs nothing: from 6.18 it switches to `promo.standard` itself. | [A6](#a6-promotional-rates) |
| **2026-12-31** | ⚠️ **The SHIPPED extension becomes wrong in the harmful direction.** **v6.15** (uploaded 2026-09-19) bundles the Gemini Flash promo rate, and the extension reads its OWN bundled `prices.json` — no remote fetch — so a build freezes its prices. After the promo reverts, a still-shipped v6.15 understates Gemini by 2×. Shipping v6.15 closed every OTHER drift and moved this deadline not at all. | [H4](#h4-the-shipped-build-vs-main) |
| ~~**2026-09-09**~~ | ~~Z.ai `glm-5.3-flash` half-price promo ends~~ — **EXPIRED AND MISSED BY TEN DAYS**, found 2026-09-19. Reverted to $0.15/$0.50. The guard was right; nothing ran it. Root cause fixed: `check-prices.js` is now in CI. | [A1](#a1-per-token-api-prices) |
| **2026-12-31** | **Google's free student year must be CLAIMED by this date** — 12 months of AI Pro (US) / AI Plus (intl). The single largest saving available to a student in anything we track, ~$240. | [C2](#c2-known-dated-offers) |
| **2026-12-31** | **Google's promotional rate on `gemini-3.8-flash` and `gemini-3.6-flash` expires** (and on the retired `gemini-3.7-flash` key) — half price reverts to $1.50/$7.50. Guarded by `check-prices.js`. | [A6](#a6-promotional-rates) |
| **2027-01-01** | **No re-upload needed IF v6.18 is in the store by then** — from 6.18 the extension switches expired promos to `promo.standard` on its own (H4). Otherwise: **RE-UPLOAD THE EXTENSION once the Gemini promos revert.** The extension reads its BUNDLED `prices.json` — there is no remote fetch — so the store copy freezes at whatever shipped. v6.15 carries the promo $0.75/$3.75; from 1 January that understates Gemini by **2×**, the direction that costs the reader money. `check-prices.js` fixes the repo automatically; only a manual upload fixes users. | [H4](#h4-the-shipped-build-vs-main), [A6](#a6-promotional-rates) |
| Rolling | **Google student year auto-converts to $19.99/mo** 12 months after each user claims it. We can't date this centrally — it's per-user — which is exactly why the Auditor copy has to warn about it at claim time. | [C2](#c2-known-dated-offers) |
| **2026-09-27** ✅ DONE | **Perplexity's Sonar chat API stops being supported** — superseded by its Agent API. All three Sonar rates in `prices.json` expire with it. Perplexity break-even no longer depends on them (see A3), but the rates are still shown in the model table. Now carried as a machine-checked `sunset` block on all three Sonar models — warns from 30 days out, fails once past. Re-confirmed verbatim at source 2026-09-19, date unchanged. | [A1](#a1-per-token-api-prices)
| **2026-10-01** ✅ DONE, with a fault | `roll-clock.yml` fired and pushed `auto/clock-reanchor-1`, then **failed to open the PR**: "GitHub Actions is not permitted to create or approve pull requests." Opened by hand as #73 and re-anchored on 2026-10-02. ~~**Next roll is 2027-01-01 and will fail the same way**~~ **No next roll: the AI Clock and `roll-clock.yml` were retired 2026-11-12.** The rest of this row is history: unless Rory enables Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests" (a security setting — his call). The `automated` / `ai-clock` labels it asks for don't exist either. | [D1](#d1-clockjson-anchor-levels-and-rates) |
| ~~Any day~~ ✅ DONE 2026-10-18 | **Claude Haiku 5.5** launched 2026-10-07 and is now in all seven places, with `value_models.low` on Claude Free and Pro. | [A3](#a3-the-model-line-up) |
| ~~2026-10-23~~ ✅ DONE 2026-11-10 | OpenAI shut down `o1`, `o3-mini`, `o4-mini` and `gpt-4.1-nano`; all four are gone from its rate card. Moved to `_legacy_keys`, and out of the picker and `MODEL_REGISTRY` (`o4-mini` stays in the Auditor's `LEGACY_MODELS` for old exports). | [A3](#a3-the-model-line-up) |
| ~~2026-10-29~~ ✅ CANCELLED | **OpenAI cancelled the Pro 200 allowance cut** on 2026-10-29: everyone on Pro 200 now has the same, higher allowance (still unsized). Found 2026-11-10 when the `transition` guard fired; the block is removed and both subscription notes rewritten. | [A2](#a2-consumer-subscription-prices), [B1](#b1-the-caps-themselves) |
| ~~2026-11-30~~ ✅ DONE 2026-12-18 | Retired (deprecations page). Removed from `prices.json`, `water.json` and `update-prices.js`; `test-water-model.js` count 93 → 92. Was: **Anthropic retires Claude Sonnet 4.5** on the Claude API (deprecated 2026-09-30; successor Sonnet 5.5). We price it but do not show it. Carried as a `sunset` block on `claude-sonnet-4-5` — `check-prices.js` warns from 30 days out and fails once past. When it goes: remove it from `prices.json`, `water.json` and `update-prices.js`. | [A3](#a3-the-model-line-up) |
| ~~2026-12-01~~ ✅ DONE 2026-12-18 | Routed (changelog 2026-12-01). Keys and rates kept, `sunset` blocks removed, out of the picker and `MODEL_REGISTRY`, recorded in `_legacy_keys`. Was: **Google routes `gemini-2.5-pro` to 3.8 Flash and `gemini-2.5-flash` to 3.5 Flash-Lite** (deprecated 2026-11-02). Both carry a `sunset` block. Routed, not shut down: keep the keys and rates, take both out of the picker and `MODEL_REGISTRY` (A3). | [A3](#a3-the-model-line-up) |
| ~~2026-12-11~~ ✅ DONE 2026-12-18 | Shut down (deprecations page now names gpt-6.2-sol as the replacement). In `_legacy_keys`, out of the picker and `MODEL_REGISTRY`; kept in the Auditor's `LEGACY_MODELS` for old exports, as `o4-mini` was. Was: **OpenAI shuts down `o3`.** `sunset` block on the key. Move it to `_legacy_keys`, out of the picker, `MODEL_REGISTRY` and the Auditor's ChatGPT tier lists. | [A3](#a3-the-model-line-up) |
| **2026-12-31** | **Moonshot plans to retire the K2 series "by the end of December 2026"** — `kimi-k2.7-code` carries a `sunset` on the last day it allows. Closed to new sign-ups since 2026-10-31. | [A3](#a3-the-model-line-up) |
| Every day | **`validate-site.yml` runs every guard at 07:00 UTC** (added 2026-12-18, after expired promos sat on the live site for 18 days because the guards only ran on a push). A failed daily run opens, or comments on, one issue titled "Daily guard run failed". Close it when the guards pass. GitHub disables schedules after 60 days with no commits in a public repo; it emails first, and one click in the Actions tab turns it back on. | [A6](#a6-promotional-rates) |
| Every Monday | `publish.yml` fires (09:15 UTC) — refreshes prices, builds, uploads a CWS draft. | [A1](#a1-per-token-api-prices), [G5](#g5-extension-version) |
| June 2027 | ChatGPT for Teachers free window ends (US K-12). | [C2](#c2-known-dated-offers) |
| Daily, by clock | **DeepSeek meters peak/off-peak by UTC time** — the only provider here that does. We store peak rates deliberately. | [A5](#a5-dated-price-events) |
| ~~2026-08-31~~ | ~~Sonnet 5 intro rate ends~~ — **resolved 2026-08-24.** Anthropic made $2/$10 permanent; the rise to $3/$15 will not occur. | [A5](#a5-dated-price-events) |
| ~~No date~~ | ~~DeepSeek's warned price rise~~ — **landed 2026-08-24**, ~3× input / ~4.5× output. | [A5](#a5-dated-price-events) |
| ~~No date~~ | ~~Mistral "Vibe" rename~~ — **confirmed 2026-08-24.** Product is branded Vibe; the `Le Chat Pro` plan key is kept as the cross-file join. | [A2](#a2-consumer-subscription-prices) |
| ~~Blocking~~ | ~~Store build materially wrong, fix unshipped~~ — **v6.13 uploaded 2026-08-24**, **v6.14 on 2026-08-28**. Top item since 2026-08-02. | [H4](#h4-the-shipped-build-vs-main) |

---

## Don't trust a "current state" list — including this one

This section deliberately doesn't enumerate what's broken today, because that list
rots faster than anything it would describe. **While this file was being written,
the working tree changed three times**: a price refresh landed, `audit.html` fell
five checks behind it, and a promo-expiry guard was built into `check-prices.js`
that made a paragraph here wrong within minutes.

**So: get the live answer, don't read it.**

```bash
node scripts/check-prices.js && node scripts/check-auditor.js
```

The one durable observation from that episode, because it has now happened three
times (2026-08-02, 2026-08-08, 2026-08-24): **`audit.html` is updated last, or not
at all.** It's the sixth copy of the price table, `check-prices.js` never opens it,
and the DeepSeek rows are the ones that bite — the Auditor priced pay-per-token at
a third of the real rate for the provider its downgrade advice leans on hardest.
**After any change to section A, run `check-auditor.js` before you believe you're
done.**

---

## Order of operations

Some entries feed others. Run them in this order or you'll verify a copy against
a source you're about to change.

1. **A** — prices and models (`prices.json` is upstream of five other files)
2. **B** — plan limits and caps
3. **C** — student access
4. **F** — water tiers (needs A's final model list)
5. ~~**D**~~ retired 2026-11-12. **E** — only E1f, the data-practices grades the Auditor shows (independent of the above)
6. **G**, **H** — extension and store (needs A and B settled)
7. **I**, **J** — copy, docs, hygiene (they describe everything above)
8. **Verification suite** — last, all seven

---

# A. Prices and models

## A1. Per-token API prices

**Goes stale:** constantly. OpenAI cut two models ~5× overnight on 2026-08-02.

**Source of truth:** `extension/prices.json` → `api` (10 providers, ~79 models).

**Copies that must follow — all four drift silently:**
- `pricing.html` → `FALLBACK_PRICES`
- `audit.html` → `API`
- `extension/sidepanel.js` → `FALLBACK_API`
- `scripts/update-prices.js` → hardcoded values (Anthropic / OpenAI / Google only; every other provider is by hand)

A drift here only shows when the live fetch *fails*, which is exactly why it rots
unnoticed. `gemini-3.5-flash` sat at a third of its real rate in `audit.html` for
ten days, biasing advice toward "drop your plan and pay per token".

**Verify against** (the list `_meta.verified` already names):
platform.claude.com/docs/en/about-claude/pricing · developers.openai.com/docs/pricing ·
ai.google.dev/gemini-api/docs/pricing · docs.x.ai/docs/models ·
api-docs.deepseek.com/quick_start/pricing · mistral.ai/pricing/api ·
docs.perplexity.ai/getting-started/pricing

Added 2026-08-29, and two of the three need care:
alibabacloud.com/help/en/model-studio/model-pricing — **JS-rendered; a plain fetch
returns a shell with no prices at all.** Render it. Also tiers by input-token count
(same semantics as `long`) and prices the same model differently by region — the
stored figures are the **International** tier ·
docs.z.ai/guides/overview/pricing — reads fine with curl ·
platform.moonshot.ai/docs/pricing/chat-k3 — **append `.md`** for a clean Markdown
copy. Guessing these paths returns a byte-identical SPA fallback that looks like a
successful fetch, so follow the real links from the pricing index

**Also check the `long` block** (context-threshold rates). Thresholds today are
OpenAI >272k, Google >200k, xAI ≥200k; Anthropic doesn't tier this way. Ignoring
`long` undercounts long conversations by roughly 2×, in the *opposite* direction
to the unmodelled prompt-caching discount — they do not cancel out.

**Then rewrite `_meta.last_updated` and `_meta.verified`** — the prose should name
what moved and what didn't.

**Two fetch notes earned on 2026-09-19.** `ai.google.dev` redirect-loops a plain
curl until it has a **cookie jar** (`-b jar -c jar`) — without one it returns 302
forever and looks like the site is down. `mistral.ai/pricing/api` renders its rate
card **client-side**, like Alibaba's: fetch the HTML and the numbers are simply not
in it. Render both. Neither failure announces itself as a failure.

### 2026-09-19 — the full nine-provider re-read, and what it cost to skip one

**One rate in seventy-nine had moved, and it moved DOWN.** DeepSeek cut its Flash
model from $0.44/$1.32 to **$0.30/$1.20** peak and renamed it: the rate card now
lists `deepseek-flash` (DeepSeek-V4.1-Flash) and says `deepseek-v4-flash` is
**retired**, legacy requests served by V4.1-Flash at the Flash price. We keep the old
key because it joins five files and DeepSeek still accepts it; the display name is now
"DeepSeek Flash". Everything else at all nine providers was unchanged — including both
Gemini Flash promos, every Anthropic family, all four Alibaba tiers, both Kimi models
and all three Sonar rates.

**The one thing that was wrong, we had already been warned about.** Z.ai's
`glm-5.3-flash` promo expired **2026-09-09** and nobody ran the guard, so the site
quoted **half the real price for ten days**. `check-prices.js` had been right and
simply had nothing to say until the data was already wrong. Three mechanisms now
close that gap, each fault-injected:

- **Promos warn 21 days out**, sunsets 30, via a new non-failing `warn()` channel.
  A guard that can only speak once the number is wrong speaks too late.
- **`promo.standard` may now be `null`** — for when a provider says a rate is
  promotional but *not* what it reverts to. Rule 3 forbids inventing the figure, so
  the guard records the absence and demands a re-read on expiry instead of asserting
  a number. **GPT-5.6 Sol is the first**: OpenAI says $4/$20 is promotional "at least
  through November 21, 2026" and never says what follows. That gap was spotted on
  2026-09-06 and left unactioned; three days later the GLM one bit.
- **A new `sunset` block** `{ on, what, source }` for an announced end-of-life. It
  warns as the date nears and **fails once past**, because a rate for an API nobody
  can call is not a price. Perplexity's three Sonar models carry the first, for
  **2026-09-27** — confirmed verbatim at source on 2026-09-19, date unchanged.

**Two Anthropic models were missing**: Claude Fable 5.1 and Claude Mythos 5.1, both
$10/$50, added across all six files that must agree. Both carry a **0.025× cache-hit
multiplier** where every other Claude model uses 0.1× — the first time that multiplier
has varied by model, and worth watching as a pattern rather than a quirk.

⚠️ **`o1` was wrongly listed in `_legacy_keys`.** It is still on OpenAI's current
pricing page at $15/$60, exactly our stored rate. `gpt-4` and `gpt-4-turbo` really
have gone. "I did not find it" and "it is not there" are different claims, and only
the second belongs in that list.

**Guard:** `check-prices.js`, `check-auditor.js`

## A2. Consumer subscription prices

**Goes stale:** less often, but sharply. Google AI Plus went $7.99 → $4.99;
Copilot Pro finished retiring 1 Aug 2026.

**Source of truth:** `extension/prices.json` → `subscriptions` (39 plans, 2026-10-13).

**Copies:** `plan-limits.json` → `plans` (joins on `p` + `m`) · `audit.html` →
`PLANS[].price`

**Watch:** plan names are the join key (rule 6). **The Mistral case is now
settled and is the worked example:** Mistral does brand the product "Vibe"
(confirmed 2026-08-24), and the plan key stayed `Le Chat Pro` anyway, with the
rename recorded in the row's `note`. A display name changing is not a reason to
change a join key.

**Recent movement (2026-08-24):** xAI added a **SuperGrok Plus** tier at $100;
Google AI Ultra (20×) corrected $200 → $199.99. A new tier means a new
`plan-limits.json` row and a new `audit.html` entry, or `check-prices.js` fails on
"subscription with no plan-limits entry".

**Recent movement (2026-09-30):** OpenAI **reopened ChatGPT Pro 200** to new subscribers
on 2026-09-29, with a lower allowance it doesn't size, and launched **Pro 500** at $500
(web only at launch, Astra Ultrafast included, "the highest included usage" and no
number). Pro 500 is in `prices.json`, `pricing.html` and `plan-limits.json` as
`not_disclosed`, and **not in `audit.html`**, same as Pro (20×): Pro 200's value anchor
is still open (A3), and a plan with no published allowance gives the Auditor nothing to
size. The name `ChatGPT Pro (20×)` is kept as the join key even though OpenAI no longer
states a multiple; the subscription note says so.

**Recent movement (2026-10-12):** Microsoft launched **Microsoft 365 Pro** at **$99.99/mo**
(monthly billing only), sold as "Highest usage limits". Added to `prices.json`,
`pricing.html` and `plan-limits.json` as `not_disclosed` with `no_api_rate`, and
**not in `audit.html`**, on the Pro 500 precedent: no allowance and no model, so nothing
for the Auditor to size. **The finding:** in Microsoft's own limits table (support
article, "Last updated: October 2026") Pro carries the same word as Premium ($19.99) and
Personal ($9.99) for Chat and Deep reasoning, "Extensive usage". It differs only on
Voice and Vision ("Highest" vs "More"). Words are not allowances, so this does not prove
the limits are equal; it proves Microsoft hasn't said how they differ. The individuals
pricing page names no model at any tier ("AI models selected by Microsoft"), so the
Microsoft break-even cells now say **"model not disclosed"** instead of "no API rate".
The blank is deliberate. See A1 on why we don't price Copilot on a stand-in model.
**Not added:** Personal ($9.99) and Family ($12.99), which now include Copilot chat
"with higher usage than free". They are Office bundles first; Rory's call, 2026-10-12.

**Guard:** `check-prices.js`, `check-auditor.js`

## A3. The model line-up

**Goes stale:** a new flagship every few weeks; old keys quietly vanish from
provider pages.

**Everywhere a model name lives — all seven must agree:**
- `extension/prices.json` → `api` (the rate)
- `extension/water.json` (a tier, or the water figure silently renders as nothing)
- `pricing.html` → `MODEL_REGISTRY` (display + order)
- `extension/sidepanel.js` → `MODEL_CATALOG` (the picker)
- `audit.html` → `PLANS[].models`, `MODELS`, and the `API` fallback
- `extension/prices.json` → `free_tiers`
- `plan-limits.json` → `value_models`

**The 2026-08-29 Chinese-lab addition touched only the first three**, deliberately.
The eight Alibaba / Z.ai / Moonshot models are priced, watered and shown on
`pricing.html`, and appear **nowhere else** — not in the extension picker, not in
`audit.html`, not in `plan-limits.json`. **One exception added 2026-08-30:**
`glm-5.3-flash` is now in `free_tiers` too (see A4). The other seven are unchanged. That is a coherent
state, not an oversight: `check-prices.js` §5 requires picker models to be priced,
not the reverse, and no subscription plans were added so no `plan-limits` rows were
needed. **Adding any of these models to the picker or the Auditor means doing the
other four files at the same time.**

**Checked all four unaudited providers on 2026-08-26** — the ones guard 9d cannot see,
because they have no tier model list. Two were wrong, both now fixed and re-dated:

- **xAI**: `x.ai/pricing` publishes one model row, **Grok 4.6**, across the consumer
  plans. We were pairing it with `grok-4.3`, which appears nowhere on that page, so
  every SuperGrok tier now shows a single figure instead of an invented range.
- **Perplexity**: its help centre (updated 2026-07-29) publishes a per-plan model
  table, and the plans are almost all **third-party frontier models** — Pro serves
  GPT-5.6 Terra, Gemini 3.1 Pro, Claude Sonnet 5 and Grok 4.5; Max adds GPT-5.6 Sol
  and Claude Opus 5. We were pricing both against Perplexity’s own Sonar rates.
  `value_models` now accepts a **`provider:model`** form for exactly this case.
  **Sonar is deliberately excluded**: the app model is branded Sonar 2 with no API
  rate published under that name, and the Sonar API adds a **per-request search fee**
  ($5/1,000) on top of tokens that this cost model does not carry — pricing it at
  token rates alone understates API cost, which pushes break-even **up** and makes
  the plan look harder to justify than it is. (First written the other way round;
  corrected 2026-08-26 along with the survey below.)
- **Mistral** ✅ confirmed on `mistral.ai/pricing`, which names Mistral Medium 3.5 and
  Mistral Small 4 as its latest models — exactly our pair.
- **DeepSeek** ✅ nothing to check: no paid consumer tier, so no break-even is computed.

**Guard added 2026-08-26** (`check-auditor.js` 9e): every `value_models` key in the
file, audited provider or not, must resolve to a priced rate — with the provider
prefix honoured. Verified by injecting both a bad model and a bad provider.

**The seventh place is the one that got missed, and it moved a published number.**
When `gemini-3.6-flash` / `3.7-flash` were added, `PLANS[].models` was updated and
`plan-limits.json` → `value_models` was not, so for weeks every Gemini break-even was
priced on `gemini-3.5-flash` and two Flash-Lites that no tier carries. Google AI Pro
read "break even at 48–64 messages a day" when on the models that plan actually serves
it is **48–137** — the error flattered the subscription, which is the harmful direction.
Both files were internally consistent and re-verified on different days, so only a join
could see it. **Guard added 2026-08-26** (`check-auditor.js` 9d): every `value_models`
entry for an audited provider must appear in that tier's `models` list. Verified by
injecting the fault. The four providers the Auditor does not audit have no tier model
list to join against — those stay a manual read.

**Retiring a model:** don't delete the key. Models no longer on a provider's
current page are retained at last-known rates because they stay selectable in the
picker — record them in `_meta.caveats._legacy_keys` and treat those numbers as
historical, not current.
**Routed, not shut down (added 2026-10-18):** when a provider deprecates a model and
routes its calls to a successor, keep the key and rate (logged usage still prices) but
take it out of the picker and `MODEL_REGISTRY`. Nobody can pick it any more, and a stored
rate that differs from the successor's would price new usage wrong. Gemini 3.7 / 3.5 Flash
are the first case.

**Deliberately untracked** — decide, don't default: `deepseek-v4-flash-vision-exp`
($0.44/$1.32 peak, seen on api-docs.deepseek.com 2026-08-27 — experimental vision
variant, not offered as a chat model, and adding it would mean inventing a
`water.json` tier for an image path we do not model), `grok-build-0.1` ($1/$2),
Sonar Deep Research, Magistral / Devstral / Ministral, Codex. They're specialist
or non-consumer-chat models, and adding any means inventing a `water.json` tier.

**Added 2026-08-24:** `gemini-3.7-flash` (promotional — see A6) and `grok-4.6`,
both with `water.json` tiers in the same commit, which is the pattern to copy. 68
models priced, 47 shown, 13 with long-context tiers, 27 plans as of that refresh —
those counts come from `check-prices.js` output and are worth pasting into a pass
report, since a change in them is the fastest signal that structure moved.

**Added 2026-11-10:** six models, each in every place it belongs. **Claude Fable 5.2 / Mythos 5.2** ($8/$40, 0.025× cache hits — Anthropic CUT the Fable price 20% with the new version; Mythos is for verified organizations only, so it is priced and shown but not in the picker). **GPT-6.1 Terra** ($1/$5, long $2/$7.50 over 272k; in ChatGPT Work and Codex on Plus and Pro, so it is in those two Auditor tier lists). **Gemini 4 Carbon** (promo $2/$10 to 2026-11-30, then $4/$20 — Google's page lists it identically priced to Argon while calling Argon the cheaper one per turn; it is on no consumer plan yet). **Mistral Large 4** ($0.70/$2.10). **Kimi K3.1 Pro** ($2/$10, cheaper than K3). The last three are priced, watered and shown only, like the other non-Auditor models. **Open weights for Large 4 and K3.1 Pro were not checked** — no `open_weights` block is a gap, not a claim. **Fable 5.2 reasons on every request and is unmeasured**, so it gets an `unmeasured_range` at Opus 5's 1.8× like Opus 5.5 — but here it is a second reading, NOT an upper bound: Fable is the heavier reasoner and may think more. Measuring it is a paid run (we do not do those). **Mistral deprecated Medium 3.5, Large 3, Medium 3 and Small 3** with no retirement date found; Medium 3.5 still anchors Le Chat Pro in `plan-limits.json`, so **re-read mistral.ai/pricing for what Le Chat now serves** on the next pass. **MODELS.anthropic.top stays Opus 5.5** (Anthropic's own "start here"), even though Max/Ultra now anchor on Fable 5.2 — a deliberate split, worth revisiting if Fable reaches Pro.

**Added 2026-11-26:** **Gemini 4 Neon** (`gemini-4-neon`, $3/$15, cache $0.15, no long tier) and **Gemini 4 Hydrogen** (`gemini-4-hydrogen`, $1.50/$7.50, cache $0.075, free of charge on the API free tier), both in all seven places. **Water classes are by analogy, not measurement:** Neon `large` like Carbon and Argon, Hydrogen `medium` on the measured Gemini energy curve like the Flash models it prices alongside. Google calls Hydrogen "speed and efficiency for everyday coding", which is a Flash-class description, but it does not call it a Flash model. **Plan lists:** Plus gains Hydrogen, Pro gains Hydrogen and Neon, Ultra gains Hydrogen, Neon and Carbon, and **Argon leaves Pro and Ultra** because gemini.google/subscriptions no longer lists it. The older Flash and 3.1 Pro keys stay on the paid tiers so the ladder stays monotonic. `value_models` and the OpenRouter map follow the new anchors (Argon and 3.6 Flash dropped from the map, Carbon, Neon and Hydrogen added). **Neither model's reasoning load is measured**; both run at the standing 1×, like Argon did. **Not done:** batch rates (half price on both) are not stored, like every other Gemini model. **`MODELS.google.top` follows the test score** (Rory 2026-11-26: "whichever model tests best"): Neon 61.5 vs Carbon 60.1 on the Artificial Analysis Intelligence Index, read 2026-11-26. **Re-read it on every Google pass** and swap `top` if Carbon overtakes Neon (or a new model tops both).

**Added 2026-09-06:** `gpt-6-astra` — OpenAI's new flagship, sitting above
`gpt-5.6-sol` on its pricing page at **$10/$50** per 1M short-context and
**$20/$75** long (>272k, the same threshold as the 5.6 family, read from that
page's own tooltip). It is ONE model, not a Sol/Terra/Luna-style family. **Six of
the seven places are done**, with the `water.json` tier in the same commit per the
pattern above: `prices.json` `api`, `water.json` (large / azure — INFERRED, OpenAI
discloses nothing), `pricing.html` `MODEL_REGISTRY`, `sidepanel.js`
`MODEL_CATALOG`, `audit.html` (`API`, `LABELS`, and `PLANS[].models` for Plus and
Pro), and `update-prices.js` `fetchOpenAI()`. Not in `free_tiers`: the plan table
says Free "No", Go "No".

**The seventh place is deliberately NOT done, and neither is `MODELS.openai.top`.**
`plan-limits.json` → `value_models` still points at `gpt-5.6-sol`, because the two
OpenAI surfaces disagree about which SURFACE Plus gets Astra on. The plan
comparison table says Plus "Yes" and Pro "Expanded". The help centre says GPT-6
Pro, "powered by GPT-6 Astra", is Pro $100 / Pro $200 / Business / Enterprise, and
that Plus gets Astra "in ChatGPT Work and Codex" — it names Chat for Pro and omits
it for Plus. Pricing a Plus break-even on $10/$50 when the plan may serve Sol at
$4/$20 in chat LOWERS the break-even and flatters the subscription — the harmful
direction, and exactly the Gemini Flash mistake recorded above. **Settle the
surface question before touching `value_models` or `top`.** The reasoning
multiplier is absent for the same reason: unmeasured, and every guess checked so
far has been too high.

**Two hand-maintained copies no guard opens are still stale, found the same day:**
`index.html`'s ticker had `GPT-5.5 $5.00` and now reads Astra $10.00, but it still
carries **Grok 4.3 $1.25** — a key this very section records as appearing nowhere
on x.ai's page — and **DeepSeek V3 $0.14**, a legacy key at a rate that rose ~3x on
2026-08-24. The `README.md` provider table is stale the same way outside its
OpenAI row (no 5.6 family before this pass, no Grok 4.6, no Chinese labs at all).

**Guard:** `check-prices.js` (water parity + "shown on page but unpriced"),
`check-auditor.js`

**Added 2026-09-25 — a new-model sweep, not a full pass.** Every rate card in the
2026-09-19 `verified` list was read for model ids we don't carry. Five were new, and
each went into all seven places in the same commit, water tier included:

| key | rate (short / long) | read at |
|---|---|---|
| `claude-opus-5-5` | $4 / $20, no long tier; cache hits **0.05x** base | platform.claude.com pricing |
| `gpt-6-sol` | $2 / $10; >272k $4 / $15 | developers.openai.com/docs/pricing |
| `gpt-6-luna` | $0.10 / $0.50; >272k $0.20 / $0.75 | same |
| `gemini-3.8-flash` | $0.75 / $3.75 **promo to 2026-12-31**, then $1.50 / $7.50 | ai.google.dev pricing |
| `grok-4.7` | $2 / $6; >=200k $4 / $12, identical to 4.6 | docs.x.ai model JSON (`longContextThreshold`) |

GPT-6 is now a three-model family (Astra / Sol / Luna), so the "ONE model, not a
family" line in the 2026-09-06 entry above is out of date. Opus 5.5 is cheaper than
Opus 5 ($5 / $25), which Anthropic now lists under "Additional models". Water tiers are
INFERRED from siblings, as usual: Opus 5.5 large/aws, GPT-6 Sol medium and Luna
small on azure, Gemini 3.8 Flash on Google's measured Gemini curve, Grok 4.7
large/unpublished. No reasoning multiplier for any of the five: unmeasured.

**Where they are on consumer plans (checked the same day):**
- **ChatGPT**: the compare grid's per-cell labels give all three GPT-6 models Free
  "No", Go "No", Plus "Yes", Pro "Expanded". Free and Go still run GPT-5.6 Luna.
  Added to Plus and Pro in `audit.html`; `free_tiers` unchanged.
- **Gemini app**: the free card still says 3.6 Flash. 3.8 Flash is API-only, like 3.7.
- **Grok apps**: x.ai/pricing still names Grok 4.6 only. 4.7 is API-only for now.
- **Claude**: see A4. claude.com/pricing now has a per-plan model table.

**Not skipped:** the sweep also turned up image, voice, TTS, embedding and
dated-snapshot ids at every provider, plus older Qwen, GLM and Kimi variants. None
are chat models we cost, so none were added.

**Break-even anchors MOVED 2026-09-26, on Rory's call.** `plan-limits.json`
`value_models` (plus `pricing.html`'s fallback copy) and `audit.html` `MODELS.*.top` now
price ChatGPT Plus / Pro / Pro 20x on `gpt-6-sol` ($2/$10), not `gpt-5.6-sol` ($4/$20),
and Claude Pro / Max 5x / Max 20x on `claude-opus-5-5` ($4/$20), not `claude-opus-5`
($5/$25). The low ends and Perplexity Max are unchanged. Perplexity's own model
menu was not re-checked, so its anchors still name the older models.

**The ChatGPT half of that move was REVERSED on 2026-09-30, on Rory's call; the Claude half
stands.** OpenAI's help centre says GPT-6 Sol is not in regular Chat (see the resolved item
below), so Plus / Pro / Pro 20x `high` and `MODELS.openai.top` are back on `gpt-5.6-sol`.

**What it did to the headline number** (the high-end break-even at the standard
archetype, 3,639 in / 470 out):

| plan | before | after | if the predecessor's multiplier held |
|---|---|---|---|
| Claude Pro $20 | 16.9 msgs/day | 27.8 | 21.2 |
| Claude Max 5x $100 | 84.7 | 139.1 | 105.9 |
| ChatGPT Plus $20 | 25.8 | 55.7 | 51.6 |
| ChatGPT Pro $100 | 129.0 | 278.3 | 258.0 |

_The two ChatGPT rows were reversed on 2026-09-30: Plus is back at 25.8 and Pro at 129.0,
measured (see below). The Claude rows stand._

**The last column is the open part.** Neither new model has a measured thinking-token
multiplier, so `reasoningMult()` returns 1, per its rule that an invented multiplier
is worse than none. Opus 5 measured 1.8 and GPT-5.6 Sol 1.2. So for Claude, about
a third of the rise is the missing measurement, not the price. Leaving it at 1
understates API cost and **undersells** the subscription, which is the less harmful
direction, but it is still a known bias. **Fix: run `node scripts/measure-reasoning.js
--run --write --models=claude-opus-5-5,gpt-6-sol`.** It needs real Anthropic and
OpenAI keys and costs money. **Rory declined on 2026-09-27**, so the 1x stays until
that changes. Don't re-propose a paid run without a reason.

**Update 2026-09-30:** the ChatGPT rows no longer depend on it. They are anchored on
`gpt-5.6-sol` again, whose measured 1.2 applies; only the Claude rows still run an
unmeasured model (Opus 5.5) at 1x.

**Update 2026-09-30 (later): the Claude rows now show the range instead of one number.**
`plan-limits.json` `_meta.reasoning.unmeasured_range` bounds Opus 5.5 by Opus 5's measured
1.8x. The headline still prices it at 1x and the Auditor still decides on 1x; the range is
shown beside it on pricing.html (cell + math panel) and in the Auditor's break-even line.
Standard archetype, Opus end: **Claude Pro 21–28 msgs/day, Max 5x 106–139, Max 20x 212–278.**
Why 1.8x is a fair ceiling: anthropic.com/claude-opus-5-5 (read 2026-09-30) says Opus 5.5
"uses fewer tokens per task" than Opus 5. That is from coding and agent tasks, so it gives no
chat multiplier. Guards: `check-auditor.js` requires `up_to` to be a `measured: true` row and
fails while a model sits in both `models` and `unmeasured_range`; `test-auditor.js` checks
both pages agree on the low end and recomputes it from the raw JSON.

**The fix command above did nothing until 2026-09-30.** `claude-opus-5-5` was not in
`measure-reasoning.js` TARGETS, so `--models=claude-opus-5-5` filtered to zero models. It is
there now (with `claude-sonnet-5-5`), unknown `--models` names exit 1, and `--write` finds
the reasoning block by brace-matching. The old text search stopped inside the first
pretty-printed row. `--write` also drops a newly measured model from `unmeasured_range`. The
correct command is `--run --write --models=claude-opus-5-5`; `gpt-6-sol` no longer anchors
anything. Still a paid run, still declined.

**The homepage ticker was fixed while here.** It showed Gemini 3.5 Flash at **$0.50**
(the real rate is $1.50), Grok 4.3 (not listed by xAI) and DeepSeek V3 (legacy key).
It now shows Opus 5.5, GPT-6 Astra, Gemini 3.8 Flash (labelled promo), Grok 4.7,
GPT-6 Sol and DeepSeek V4.1 Flash, all from `prices.json`. **Still no guard opens it.**

**New guard: `validate-site.js` now compiles every inline `<script>`.** This pass
dropped a comma in `pricing.html`'s `MODEL_REGISTRY`. That kills the whole page script,
not one row, and `validate-site` passed it, because it only counted tags.
`test-auditor.js` caught it by chance. Checked by injecting the same fault.

**Removed 2026-09-27 — Perplexity Sonar, at its sunset.** `sonar-pro`, `sonar` and
`sonar-reasoning-pro` are gone from every copy (`prices.json`, `water.json`, both
`pricing.html` tables, the picker, `audit.html`, README). No successor was added:
the Agent API resells other labs' models at their own rates, which we already carry.
Perplexity Free in `free_tiers` now uses the Copilot pattern: GPT-5.6 Terra as a
**stand-in only**, flagged `no_api_rate`, so the free view prints "not disclosed".
Terra is the stand-in `plan-limits.json` already used for Perplexity Free, so nothing
new is asserted. Water entries 84 -> 81.

**Added 2026-09-30 — two models, from the same new-model sweep.** Both shipped after the
2026-09-25 pass and were read at provider-owned pages within two days of release.

| key | rate (short / long) | released | read at |
|---|---|---|---|
| `claude-sonnet-5-5` | $2 / $10, no long tier; cache hits 0.1x base ($0.20) | 2026-09-28, Anthropic's release notes | platform.claude.com pricing, Anthropic's launch post |
| `gpt-6.1-sol` | $2 / $10; >272k $4 / $15 | 2026-09-29, OpenAI's API changelog | developers.openai.com/api/docs/pricing and the model page |

Perplexity's Agent API lists both at the same rates, an independent read of the same
numbers. Water tiers went in the same commit, INFERRED from siblings as usual: Sonnet 5.5
medium/aws, GPT-6.1 Sol medium/azure. Water entries 81 -> 83, and `check-prices.js` now
reports 83 priced, 64 shown, 18 with long-context tiers. The GPT-6 family on OpenAI's
pricing page is now Astra / **6.1 Sol** / Luna. `gpt-6-sol` is **superseded, not retired**:
its model page still serves it at $2/$10 and says "See GPT-6.1 Sol for the newer Sol
model", so it keeps a current rate and is noted in `_legacy_keys`.

**Claude Sonnet 5.5 — all seven places, and no number moved.** It is listed on every
Claude tier (Anthropic's Sonnet page: "Anyone can chat with Claude using Sonnet 5.5"; the
family-level table already had Sonnet on every tier). Claude Free `high`, Max 5x / 20x
`low` and `MODELS.anthropic.free` now name it. Same $2/$10, and 1x either way (Sonnet 5's
measured 1.0 and an unmeasured model's default are the same number, and the "Thinking
tokens" line only renders above 1). **Checked rather than assumed:** pricing.html was
rendered before and after in all three views with every "show the math" panel open. The
only text that differs in Subscriptions is the model name on the two Max rows; their
break-evens (139–278 and 278–557 msgs/day) are identical. `test-auditor.js` is unchanged
at 114 checks over 225,000 combinations. Perplexity's anchors still read
`anthropic:claude-sonnet-5`; its model menu has not been re-read. No reasoning multiplier:
unmeasured, under the same standing decision as Opus 5.5 and GPT-6 Sol above. Anthropic
says Sonnet 5.5 "costs up to 30% less per task" because it uses fewer tokens. That is its
own test, and our archetypes use one output size for every model, so it is not modelled.
**Which Sonnet is Free's default is not published.** `free_tiers` lists 5.5 first and no
entry carries the `default` tag any more. Sonnet 5 and 4.6 stay listed, unchecked.

**GPT-6.1 Sol — six of the seven places, deliberately not `value_models`.** Not in
`free_tiers` (compare grid: Free "No", Go "No"). Listed on Plus and Pro in `audit.html`
(grid: Plus "Yes", Pro "Expanded", the pattern the other GPT-6 models follow). Not an
anchor, for the reason below.

**RESOLVED 2026-09-30, on Rory's call — OpenAI's help centre contradicted what ChatGPT Plus
and Pro were priced on, so they are priced on GPT-5.6 Sol again.**
help.openai.com/en/articles/20001275 (ChatGPT Work and Codex), read 2026-09-30:
"GPT-6.1 Sol, GPT-6 Sol and GPT-6 Luna are models for ChatGPT Work and Codex. They are
**not available in regular ChatGPT conversations**." Its sibling article (.../20001354)
says Chat runs **GPT-5.6 Sol** on Plus and Pro (GPT-5.6 Luna on Free and Go) and puts
GPT-6 Pro (Astra) in Chat for Pro $100 and $200, not Plus; Plus gets Astra in Work and
Codex. The 2026-09-22 ChatGPT release notes point the same way: the GPT-6 Sol and Luna
models are "separate from the models available in Chat". chatgpt.com/pricing's compare
grid, the source used on 2026-09-25, does not separate surfaces and lists all four GPT-6
models as Plus "Yes" / Pro "Expanded". Both pages are true at once; rule 1 says the help
article wins on what Chat serves.
- **What was wrong:** `plan-limits.json` `value_models.high` for ChatGPT Plus / Pro / Pro 20x,
  `audit.html` `MODELS.openai.top` and `pricing.html`'s fallback copy named `gpt-6-sol`,
  which Chat does not serve. Plus's break-even had its low end priced on a model a Plus
  subscriber cannot select in a chat. **It ran the harmful way:** it made the API look
  cheaper than Plus's chat would cost, the 2026-08-28 failure mode, where the tool is
  readier to say "drop the plan" than the bill supports.
- **What changed (option (a), Rory's call):** those anchors and `MODELS.openai.top` are back
  on `gpt-5.6-sol` ($4/$20, promotional to at least 2026-11-21, measured thinking
  multiplier 1.2). **Measured, not estimated**, at the standard archetype: Plus 55.7 ->
  **25.8** msgs/day, Pro 278.3 -> **129.0**, Pro 20x 557 -> **258**. The page shows 26 /
  129 / 258, and the "show the math" panel reads the measured 1.2 again. Those are the
  pre-2026-09-26 figures. The GPT-5.4 mini ends, every Claude row and every other provider
  are unchanged; in the per-token and free views no row differs at all.
- **What it does to the Auditor's advice,** swept over the same 225,000 answer combinations
  as `test-auditor.js`, committed tree against working tree: **no provider other than
  ChatGPT changes (0 of 180,000)**. For ChatGPT **4,480 of 45,000 (10.0%)** recommendations
  change: 2,410 (5.4%) move from pay-as-you-go to **ChatGPT Plus $20/mo**, because the API
  price of "the best model" is now the real Chat one, and 2,070 only swap the model named
  in the headline (GPT-6 Sol -> GPT-5.6 Sol). Another 10,520 change only the figures
  quoted. The direction is toward the subscription, which is what correcting an API price
  that was about half of what Plus's chat would cost should do.
- **The anchor now carries a promotional rate.** OpenAI does not say what $4/$20 reverts to
  (`promo.standard` is null), so after 2026-11-21 these figures could move either way. The
  dated calendar already carries that date.
- **What is still right, and unchanged:** listing the GPT-6 models on Plus and Pro in
  `PLANS[].models`. Both plans include them, on Work and Codex, so gating on them is
  correct. If a provider ever puts a GPT-6.x Sol in Chat, the anchor should follow it.
- **Also changed:** the GPT-6 Sol and Luna notes on pricing.html said "Plus and Pro in
  ChatGPT". They now say "Work and Codex ... not regular ChatGPT chat", as does the new 6.1
  Sol row.

**Announced, not released: Claude Haiku 5.5.** Sonnet 5.5's launch post says it "will join
the Claude 5.5 family in the coming weeks". No rate is published, so nothing is added and no
number is guessed. It would replace Haiku 4.5, which is the `low` end on Claude Free and Pro
and Free's limited model: all seven places plus `value_models.low` on two rows. It is in the
dated calendar.

**Seen, and not added** (so the next pass need not find them again):
- OpenAI: `gpt-5.6-cyber` ($12.50/$75) and `gpt-rosalind-research` ($5/$25, billing from
  2026-10-05) are trusted-access models, not consumer chat. GPT-6 Astra's **Ultrafast** tier
  ($60/$300; >272k $120/$450) is a service tier like Fast, Flex and Batch, not a model.
- Perplexity: `perplexity/sonar` ($0.25/$2.50, cache read $0.0625) is on its Agent API model
  page with **no docs link and no changelog entry**. A3 above says the app's Sonar has no
  published API rate; this is a rate for a model *named* sonar, but nothing says it is what
  the app runs, so it is not used. Its Router API also lists NVIDIA Nemotron 3 Ultra
  ($0.25/$2.50); NVIDIA is not a tracked provider.
- Mistral now hosts GLM 5.3 (`zai-glm-5-3`, GA 2026-09-28): a new *host* for A9's spread
  table, not a new model.
- Google: Gemini Omni Flash (video), 3.8 Live and the 3.8 Flash / Flash-Lite TTS models. On
  2026-09-18 Google also limited the 2.5 models to users who already used them (still served,
  not deprecated).
- Alibaba: `qwen3.8-max-0902` (a dated snapshot, same $2/$6), `qwen3.8-max-prime` (a Fast
  mode tier, $3.301/$9.902 in China) and `qwen3.8-omni-flash` (omni/realtime). Z.ai:
  `GLM-5.3-FlashX` ($0.37/$1.25, a speed variant).
- xAI and DeepSeek: nothing newer than Grok 4.7 and V4.1 Flash.

**Seen in passing, not acted on:**
- **ChatGPT Pro 200 is open again and Pro 500 is new** (ChatGPT release notes, 2026-09-29:
  Pro 200 "available for new subscriptions again at $200/month"; Pro 500 at $500/month, with
  Astra Ultrafast). `pricing.html` still says Pro (20×) is "Closed to new subscribers since
  2026-09-10". That is a live stale claim against the provider, found while checking models.
  It is a separate job: the `availability` block, `plan-limits.json`, `audit.html` and a new
  $500 row.
  **Done 2026-09-30** (A2, B1): the note is retired, Pro 500 is in as `not_disclosed`, and
  it stays out of `audit.html`, like Pro (20×).
- **No GPT-6 branch in `getEncodingForModel()`** (`extension/sidepanel.js`): every `gpt-6-*`
  key, the new one included, falls through to the char-ratio estimate and is labelled
  "estimated". That is the honest label, since OpenAI's docs do not say what tokenizer GPT-6
  uses and o200k would be labelled "tiktoken-exact". Leave it until OpenAI says.
  **2026-11-26:** users can now opt in to an OpenAI key, which makes GPT-6 counts exact via
  `POST /v1/responses/input_tokens` (developers.openai.com/api/docs/guides/token-counting).
  Without a key, GPT-6 is still char-ratio. Community evidence (tiktoken issue #608, unmerged
  PR #616) says GPT-6 matches o200k on 31 fixtures — not enough to label it exact. **Re-check:**
  (a) whether OpenAI documents GPT-6's tokenizer — if o200k, add a branch and the API call stops
  firing for it; (b) whether OpenAI's docs say if counting calls are billed — the panel and
  privacy policy say "not stated"; (c) a new OpenAI family with no local tokenizer gets the
  API path automatically, since the gate is `isOpenAIModel` + not `tiktoken-exact`.
- OpenAI shuts down a batch of older snapshots on **2026-10-23**
  (developers.openai.com/api/docs/deprecations). Of ours: `gpt-4.1-nano`, `o1` and `o3-mini`
  are priced and not yet in `_legacy_keys`; `gpt-4` and `gpt-4-turbo` already are.

**Added 2026-10-18 — Claude Haiku 5.5 and Gemini 4 Argon, a sweep of Anthropic and Google only.**
Read at source the same day: Anthropic's release notes and pricing table, claude.com/pricing,
anthropic.com/claude/haiku; Google's Gemini API changelog, pricing page and
gemini.google/subscriptions. OpenRouter's model list carries both at the same rates, an
independent read of the same numbers. Other providers were not re-read.

| key | rate (short / long) | released | read at |
|---|---|---|---|
| `claude-haiku-5-5` | $0.10 / $0.50; **prompts over 100k: $0.50 / $2.50** for the whole request | 2026-10-07 | platform.claude.com pricing, anthropic.com/claude/haiku |
| `gemini-4-argon` | $2 / $10 **promo to 2026-11-30**, then $4 / $20; one rate across its 1M context | GA 2026-10-13 | ai.google.dev pricing and changelog |

**Haiku 5.5 is the first Claude model with a long-context tier.** The `long` block (over
100000) is the same shape as OpenAI's and Google's, and every consumer of it already
handles any provider, so no code changed for it. The "Anthropic does not tier this way"
lines in `prices.json` and `sidepanel.js` were wrong from the day it launched and now name
the exception. It is 10x cheaper than Haiku 4.5, it uses the newer tokenizer (~30% more
tokens for the same text), and adaptive thinking is on by default. No reasoning multiplier:
unmeasured, and there is no measured Haiku to borrow a range from, so it runs at 1x.

**Haiku 5.5 — all seven places, and it moved one published number.** It is on every Claude
tier (anthropic.com/claude/haiku: "Free, Pro, Max, Team, and Enterprise users can select
Haiku 5.5 on Claude.ai"). As the 2026-09-30 entry planned, it replaced Haiku 4.5 as
`value_models.low` on Claude Free and Pro. **Claude Pro's break-even, standard archetype,
went from 27–110 to 27–1,098 msgs/day** (27 min–18 h). Only the Haiku end moved; the Opus
5.5 end is unchanged. Free has no break-even. Haiku 4.5 stays listed everywhere, not re-checked.

**Gemini 4 Argon — all seven places, and the Google anchor moved (Rory, 2026-10-18).**
gemini.google/subscriptions lists it on **AI Pro and Ultra only** ("Access to Gemini 4
Argon"); Free and Plus do not get it. It is in `PLANS[].models` for those two tiers, the
`high` value_model on AI Pro, Ultra and Ultra 20×, and `MODELS.google.top`. Free and Plus
keep 3.1 Pro as `high`. **Google has left `TOP_IS_FREE`**: paying for Pro now buys a better
model, not just volume, so "I always want the best" moves Gemini answers the way it moves
ChatGPT and Claude ones. The frontier question's help text says so.
Water tier large/google (INFERRED from 3.1 Pro, no energy curve).

**What the Argon anchor did**, measured against the Haiku-only state of this PR:
- **Break-even, standard archetype, Argon end only:** AI Pro 27 → **55** msgs/day, Ultra
  136 → **275**, Ultra 20× 272 → **549**. The Flash end is unchanged.
- **Most of that is thinking tokens, not price.** 3.1 Pro carries an ESTIMATED 3.0x (not
  measured); Argon is unmeasured and runs at the standing 1x, with no range shown, because
  `unmeasured_range` needs a measured sibling and Google has none. Google bills Argon's
  thinking at the output rate, so 1x understates its API cost.
- **Auditor: 10,800 of 45,000 Gemini answers changed headline (24%)**, all of them people who
  answered "sometimes" or "always" to the top-model question: 5,184 free → free +
  pay-as-you-go for Argon, 3,384 Plus → Plus + pay-as-you-go, 1,816 Plus → Pro, 416 free →
  Pro. No other provider moved.
- **It leans toward the API until one of two things happens.** Re-swept with Argon at its
  December $4/$20: 1,756 of those answers move to AI Pro. With 3.1 Pro's 3x estimate: 1,482
  do. Both errors run the way the project treats as worse (API looks cheaper than it is).
  The promo half fixes itself on 2026-12-01. The thinking half needs a measurement, which
  Rory has declined to pay for, so it stays labelled here.

**What Haiku 5.5 did to the Auditor** (before the Argon anchor), swept over all 225,000 answer combinations, `main` against
this branch: **0 recommendations changed for any provider.** Only reasons changed: 4,528
Claude answers quote the new Haiku 5.5 break-even, 1,845 Google answers mention Argon or
get the fix below, and all 15,000 DeepSeek answers get the corrected ranking sentence.

**Two stale claims this exposed, both fixed:**
- **DeepSeek is now THIRD of the Auditor's four, not second.** Haiku 5.5 blends to $0.20 per
  1M (3:1), under GPT-5.6 Luna's $0.45 and DeepSeek Flash's $0.525. Off-peak ($0.263) it is
  second, so "at off-peak makes it the cheapest of the four again" was also false.
  `check-prices.js` caught the first half; it now guards the off-peak clause too (both
  verified by putting Haiku 4.5 back as the anchor).
- **"Break even at 1.5 h–2.5 days of use a day".** When the cheap end of a range needs more
  than 24 hours, `pricing.html` already said "never pays off", but `audit.html` printed the
  days. Haiku 5.5 made it happen on Claude Pro (1,080 answers). **It was already live on
  `main` for 360 Google AI Ultra answers** ("5.6 h–1.7 days"). The Auditor now says "On
  Haiku 5.5 it never does", and `test-auditor.js` fails if any of the 225,000 answers
  prints a day-plus figure per day (1,080 failures on the unfixed page, 0 after).

**Seen, not acted on** (each a separate job):
- **Google deprecated `gemini-3.7-flash` and `gemini-3.5-flash` on 2026-10-08.** Neither can be
  picked in AI Studio, and API calls are routed to 3.8 Flash and 3.6 Flash. Neither is on the
  pricing page now. 3.7 Flash is billed the same either way. **3.5 Flash is not:** we store
  $1.50/$9.00, and a call to it is now served by 3.6 Flash at $0.75/$3.75, so the picker
  overstates it. Both belong in `_legacy_keys` or should leave the picker. **Done 2026-10-18**, below.
- **The Gemini app's Free card now says "Access to our Flash-Lite model"** and Plus says "our
  Flash model" (gemini.google/subscriptions, 2026-10-18). `free_tiers.google` and Free's
  `value_models` still say 3.6 Flash (verified 2026-08-24). Needs a proper A4 re-read. **Re-read 2026-10-18 (A4); Rory said go 2026-10-20.**
- Anthropic cut Sonnet 5.5 cache reads to $0.10 (0.05x) on 2026-10-07. Caching is not
  modelled, and no page claims Sonnet 5.5's cache rate, so nothing is wrong. The 2026-09-30
  table above that says "0.1x base ($0.20)" was true when written.
- `gemini-nano-banana-2.1` (image generation, GA 2026-10-06): not a chat model.
- `update-prices.js` gets Haiku 5.5, not Argon. Like Gemini 3.8 Flash, a promo rate there
  would be one more place to revert in December.

**Retired 2026-10-18 — Gemini 3.7 Flash and 3.5 Flash.** Read at source the same day:
ai.google.dev/gemini-api/docs/changelog (2026-10-08 entry) and /deprecations. Both are
"deprecated", "no longer available to select in Google AI Studio", and API requests are
"automatically routed" to 3.8 Flash and 3.6 Flash. The deprecations table gives neither a
shutdown date ("the endpoint is not shutting down"). Neither is on the pricing page.
- **Kept:** both keys and rates in `prices.json`, `water.json` and `update-prices.js`, so
  usage already logged against them still prices; `audit.html` keeps its labels and the
  3.5 Flash fallback rate, because an EcoMeter export can still name them. Both recorded in
  `_legacy_keys` and a `retired_2026-10-18` note in `_meta`.
- **Removed:** from the extension picker (`MODEL_CATALOG`), `pricing.html` (`MODEL_REGISTRY`
  and `FALLBACK_PRICES`) and the README model list. 66 shown → 64. A user whose stored
  model was one of them sees the picker reset to "pick a model" after the next store upload.
- **3.5 Flash's $1.50/$9.00 is now historical.** A call to it is served as 3.6 Flash
  ($0.75/$3.75). Google does not say how routed calls are billed, so "billed as 3.6 Flash"
  is our inference. 3.7 Flash costs the same either way.
- **Also fixed:** the sidepanel's `FALLBACK_API` had `gemini-3.5-flash` at $0.50/$3.00, a
  rate that was never right (see A1, 2026-07-28). It now carries 3.5 Flash-Lite at its
  standing $0.30/$2.50. No published number moved: neither model was a break-even anchor.
- **Not changed:** the `promo` block on `gemini-3.7-flash` stays, so `check-prices.js` still
  makes someone revert it on 2026-12-31. These are extension changes, so they reach users
  only with the next store upload.

## A4. What the free tiers include

**Goes stale faster than prices, and it moves the Auditor's whole answer.**
ChatGPT Free became unlimited text chat; Gemini's free app already has the 3.1 Pro
flagship.

**Source of truth:** `extension/prices.json` → `free_tiers` (drives the extension
picker) and `audit.html` → the price-0 row of each `PLANS` provider.

**Why it matters more than it looks:** `advancedModels()` derives itself from the
free rows, so a wrong free tier misreads a paying frontier user as a free-tier
one. And `TOP_IS_FREE` (`microsoft`, `deepseek`; Google left it 2026-10-18) encodes *"paying buys
quota and features, never smarter output"* — if one of those providers starts
gating its best model behind a paywall, that set is wrong and the Auditor will
stop recommending an upgrade that has become justified.

**The failure mode to hunt for:** a free tier capped in our data but advertised as
unlimited pushes a user to pay for volume that now costs nothing. That was the
single most expensive error found on 2026-08-08, and it pointed at the user's
wallet.

**Re-read 2026-10-18 and 2026-10-20 — Google now gates on MODELS, not just quota.** Rory said
go on 2026-10-20; the data change is in the PR from branch `google-free-tier-flash-lite`, and it
ships when that merges. gemini.google/subscriptions, read live on both dates, names no versions:

| card | says (2026-10-18, unchanged 10-20) | archived 2026-10-09 to 10-13 | archived up to 2026-10-06 |
|---|---|---|---|
| Free | "Access to our Flash-Lite model" | "Access to 3.5 Flash-Lite" | "Access to 3.6 Flash", "Varying access to 3.1 Pro" |
| AI Plus | "Access to our Flash model" | "Access to 3.6 Flash", "Access to 3.1 Pro" | (no model line found) |
| AI Pro | Argon, "our Pro model", "our Flash model" | "Access to 3.8 Flash", "Access to 3.1 Pro" | (no model line found) |
| AI Ultra | Argon, "Highest access to our Pro model / Flash model" | "Access to 3.8 Flash", "Access to 3.1 Pro" | (no model line found) |

The archived columns are the Wayback Machine's copies of the same page (web.archive.org,
CDX listing, then the raw `id_` captures, which arrive gzipped). That is a third-party copy, so
it dates the change; it is not the source. The help article (support.google.com/gemini/answer/16275805)
has no model table; it adds one line: a subscriber who hits the limit "can continue your
conversation with Flash-Lite". The Gemini app release notes have no entry for the change.

**What this means.** 3.1 Pro has left Free, and from 2026-10-14 the Plus card no longer lists
a Pro model either. `free_tiers.google` (3.6 Flash + 3.1 Pro, verified 2026-08-24) was two
models out of date. #83 had already taken Google out of `TOP_IS_FREE` and made Argon its top
model, for the Argon reason. The versions are the last ones Google named: Free 3.5 Flash-Lite,
Plus 3.6 Flash, Pro and Ultra 3.8 Flash. **That is an inference from what the page said on
2026-10-13, labelled as such.** One honest doubt: Plus lost "Access to 3.1 Pro" when the card
was rewritten in generic words. If Plus in fact still serves Pro, Plus's break-even below is
too high. The page is the only source, and it no longer says Pro.

**The change:** `free_tiers.google` → 3.5 Flash-Lite only; `PLANS` Free [3.5 Flash-Lite], Plus
[+ 3.6 Flash], Pro / Ultra [+ 3.8 Flash, 3.1 Pro, Argon] (3.6 Flash stays on Pro / Ultra only
to keep the ladder monotonic); `MODELS.google.free` → 3.5 Flash-Lite; `value_models` Free
3.5 Flash-Lite / 3.5 Flash-Lite, Plus 3.6 Flash / 3.6 Flash; OpenRouter map gains 3.5 Flash-Lite
(`verify-openrouter.js`: Google AI Studio, same rate). Pro and Ultra anchors untouched.

**Measured on top of #83 (main at 5970b96 + #84), before against after** — the 45,000
single-tool Google answers `test-auditor.js` sweeps, and `breakEven()` for every plan:
- **Published break-even: one row moves.** Google AI Plus, standard archetype, goes from
  **6.8–36.5 to 36.5 msgs/day** (the 3.1 Pro end is gone). Free still has none; Pro / Ultra
  are unchanged. Every other plan is identical.
- **Auditor: 0 recommendations change.** #83's Argon switch already sends "top model" readers
  to AI Pro. 9,046 answers change their reasons only: 7,500 default-model answers quote a
  lower API cost because it is now priced on Flash-Lite (never by $0.50/mo or more), and 1,546
  "what matters is a feature" answers now list 3.6 / 3.8 Flash and 3.1 Pro among what AI Pro
  adds over Free. (The 2026-10-18 figure of 10,800 changed answers was measured before #83's
  Argon commit and mostly belonged to it.)
- **A copy bug it exposed, fixed:** with both anchors on one model, the Auditor printed "2.0 h–2.0
  h of use a day — 121 messages on Gemini 3.6 Flash, or 121 on Gemini 3.6 Flash" (2,600
  answers). It now prints one figure, and `test-auditor.js` fails on the pattern (verified by
  disabling the fix: 2,600 failures, 0 after).

**Moved on 2026-08-24 — all four are the kind of change that silently invalidates
a recommendation:**
- **GPT-5.5 has finished leaving ChatGPT Free.** On 2026-08-08 that rollout was mid-flight and the honest record was "still there, limited". It has now completed: OpenAI files GPT-5.5 under "Legacy models" (Free: No, Go: No). Free is Luna + Thinking Mini only.
- **Gemini's free default is now 3.6 Flash**, not 3.5.
- **xAI's free app runs Grok 4.6** — x.ai ticks 4.6 in every column including Free, so **xAI gates on rate limits, not model access.** If xAI is ever added to the Auditor it belongs in `TOP_IS_FREE`.
- **Copilot's model mapping is now recorded as not disclosed.** Microsoft publishes no mapping for any consumer tier; GPT-5.5 is a stand-in for pricing only. Don't present it as Copilot's model.

**Re-verified 2026-08-30 against the providers’ own pages — nothing had moved in six
days.** Recording the negative because a check that found nothing is still a check,
and the next pass should know these were looked at rather than assumed:
- **Google** ✅ `gemini.google/subscriptions` Free card still reads "Access to 3.6 Flash"
  and "Varying access to 3.1 Pro". Our pair is exact. Note 3.7 Flash is priced in
  the API but is **not** on the free app — do not promote it on the strength of the
  API list alone. **Superseded 2026-10-18:** the Free card now offers Flash-Lite only (below).
- **OpenAI** ✅ read from the compare grid’s per-cell labels, not the visual grid.
  Free column: Luna **Yes**, Thinking Mini **Yes**, Sol **No**, Sol Pro **No**,
  Legacy models **No**. Terra on Free is "Limited access in Work and Codex on
  desktop" — deliberately not listed as a free chat model, and the note says so.
- **xAI** ✅ every plan column including Free carries a tick on Grok 4.6 (checkmark
  path vs the dash path used for a "no"). Gates on rate limits, not model access.
- **Anthropic** — nothing to check against. `claude.com/pricing` publishes feature
  bullets per plan and **no model mapping at any consumer tier**, so our free line-up
  is unverifiable from Anthropic’s own surfaces. That is a not-disclosed finding, not
  a gap in our data. API rates on the page did confirm Sonnet 5 $2/$10 and Haiku 4.5
  $1/$5.
  **Superseded 2026-09-25:** claude.com/pricing now carries a per-plan MODEL table,
  by family, no versions. Opus: Free "No", Pro/Max "Yes". Sonnet and Haiku: every
  tier. Fable: Free "No", Pro "Usage credits", Max 5x/20x "50% of weekly limits".
  Our Claude Free line-up (Sonnet + Haiku) agrees with it. `audit.html` now lists
  Opus 5.5 wherever Opus is, and Fable 5 / 5.1 on both Max tiers only. Before this, no
  tier listed Fable, so a Fable user was never gated and could be pointed at Free.
  **Updated 2026-09-30:** Anthropic's Sonnet page (anthropic.com/claude/sonnet) now says
  "Anyone can chat with Claude using Sonnet 5.5", so Sonnet 5.5 is on Free. Which Sonnet is the
  default is still not published: `free_tiers` lists 5.5 first and no longer tags any entry
  `default`. Sonnet 5 and 4.6 stay listed and were not re-checked.

**Two things the same pass fixed, both in `free_tiers`:**
- **Copilot’s stand-in rate was being printed as Copilot’s rate.** `pricing.html`’s
  free-tier view showed "Copilot (model not disclosed)" beside **$5.00 / $30.00** —
  GPT-5.5’s rates, an inference of ours that Microsoft has never published. The
  subscriptions view already guarded this with `no_api_rate`; the free view had no
  such guard. `free_tiers.microsoft.models[0]` now carries **`no_api_rate: true`**
  and the view prints "not disclosed" across both rate cells. **If another provider
  is ever priced against a stand-in, set this flag in the same commit.**
- **Z.ai was missing from the free tier entirely.** `subscriptions` has carried
  `Z.ai (Free) $0` since 2026-08-29 with the model named in its note, and
  `plan-limits.json` has the row — but `free_tiers` did not, so the Free-tier view
  showed eight platforms while the Subscriptions view showed nine. Added
  `glm-5.3-flash`. **Not independently verified by us** — the model is inherited
  from the subscriptions note (chat.z.ai is login-walled), and the entry says so.
  Its rate is on a promo to **2026-09-09**; `check-prices.js` fails once that passes.

**Open, not fixed (2026-08-30):**
- **`pricing.html`’s `FALLBACK_LIMITS` snapshot has drifted from `plan-limits.json`.**
  The free rows are worst: Gemini (Free) still says `gemini-2.5-flash-lite` /
  `gemini-3.5-flash`, Grok (Free) still says `grok-3-mini` / `grok-3`, ChatGPT Free
  still tops out at `gpt-5.5`, and Z.ai is absent. Live data overwrites all of it on
  load, so this is only visible when the fetch fails — but nothing guards it, and
  it will keep rotting. **No guard exists for fallback-vs-live drift.**
- **The free-tier view has no fallback data at all.** `freeData` is built only from
  live `prices.json`; the other two views carry snapshots. A failed fetch used to
  render "No matches. Try a different search.", blaming the reader for a network
  error — it now says the data did not load. A snapshot would be an eighth copy of
  the free line-up, so this was left as an honest empty state on purpose.
- **x.ai now brands itself SpaceXAI.** Page title "Pricing: Compare Grok Plans |
  SpaceXAI", footer "© 2026 SpaceXAI LLC". We display the provider as "xAI" and the
  key `xai` is a cross-file join. Same shape as the Le Chat → Vibe rename: **decide
  whether the display name follows, and never move the key.**

**Guard:** `check-auditor.js`, `test-auditor.js` (sweeps all 56,250 combinations)

## A5. Dated price events

**Two long-standing items closed on 2026-08-24. Both closed the opposite way to
the obvious guess, which is the argument for checking rather than assuming.**

- **Sonnet 5's introductory rate did not expire.** $2/$10 per 1M was listed
  "through 2026-08-31" and every plan assumed a rise to $3/$15 on 1 September.
  Anthropic made the introductory rate permanent instead. `_meta.caveats
  ['claude-sonnet-5']` now records the resolution. **No action at the end of
  August** — and note that the doomed assumption here was ours, not a provider's
  claim.
- **DeepSeek's warned increase landed.** `deepseek-v4-flash` went
  $0.14/$0.28 → $0.44/$1.32 and `v4-pro` $0.435/$0.87 → $1.32/$3.96 — roughly 3×
  input and 4.5× output. It is still the cheapest provider tracked but by a far
  narrower margin, and **the Auditor's "drop your plan and pay per token" advice
  leaned on the old numbers hardest.** Re-check every downgrade recommendation
  that reaches DeepSeek.

**DeepSeek now meters by clock time, which nothing else here does.** Peak is
01:00–04:00 and 06:00–10:00 UTC Monday–Friday; every other hour is half price.
**The stored rates are the peak (undiscounted) ones, deliberately** — off-peak is
a discount you only get if your usage happens to fall outside a window you don't
control, and quoting the cheap rate would understate the cost of the exact advice
this project is most likely to give. Off-peak is exactly half of every stored
figure. Don't "correct" this to a blended rate.

**Deliberately unmodelled:** Fast mode / priority service tiers (Anthropic bills
Opus 5 / 4.8 at $10/$50 under it; OpenAI renamed priority → Fast mode 2026-07-30).
These are opt-in service tiers like batch or caching, not the default consumer
rate. Leave them out — and don't quietly start modelling them.

## A6. Promotional rates

**A new class of time bomb, added 2026-08-24.** Some stored rates are time-limited
promotions rather than standing prices. They carry a machine-readable block:

```json
"promo": { "until": "2026-12-31", "standard": { "input": 1.5e-06, "output": 7.5e-06 } }
```

**Added 2026-10-18:** `gemini-4-argon`, $2/$10 through **2026-11-30**, then $4/$20. Google's page states both rates, so `standard` is filled in. In the dated calendar. `gemini-4-carbon` (added 2026-11-10) is on the identical schedule, and both were restated on Google's pricing page on 2026-11-26.

**Ended 2026-11-30, fixed 2026-12-18:** Argon and Carbon now sit at $4/$20 with no `promo` block, and so does GPT-5.6 Sol at $5/$30 (OpenAI published the standard rate once the promo ended). **The fix landed 18 days late because `check-prices.js` only runs on a PR or a push to `main`, and nothing was pushed between 2026-11-28 and 2026-12-18** — the same gap that let glm-5.3-flash expire unnoticed. Promotional rates left: the three Gemini Flash keys, to 2026-12-31.

**Currently promotional:** `gemini-3.8-flash`, `gemini-3.6-flash` and the retired `gemini-3.7-flash` key (A3), all at half
price through **2026-12-31**, reverting to $1.50/$7.50 — and **`glm-5.3-flash`, half
price through 2026-09-09**, reverting to $0.15/$0.50.

⚠️ **GLM-5.3 Flash is the nearest expiry in the file and it moves a headline number.**
At its promotional $0.075 it is the cheapest input rate on the whole tracker, so the
"Cheapest input / 1M" ticker reads **$0.07**. On 2026-09-10 that ticker should read
$0.10 (Gemini 2.5 Flash-Lite / GPT-4.1 nano). `check-prices.js` fails on the date, but
the ticker is computed live from whatever the file says, so it will quietly show a
wrong headline in the window between the promo lapsing and someone running the check.
Z.ai states the end as **24:00 on 2026-09-09 UTC+8**, which is 16:00 UTC — the stored
date is the local one, so the guard trips a few hours late.

**Record the standard rate at the moment you record the promo.** Going back to
find what a price *was* after the promo expires is how this data rots — and it's
why the `standard` sub-object exists rather than a bare date.

**Guard:** `check-prices.js` — it walks `api`, rejects a malformed `promo` block,
rejects a "promo" equal to its own standard rate, and **fails once `until` is in
the past**, naming the standard rate to restore. Its pass line reports the count
(`68 models priced, 2 on promotional rates, …`), so a promo silently disappearing
is visible too.

**Found 2026-09-06, NOT actioned — `gpt-5.6-sol` is on a promotional rate and this
file does not know it.** developers.openai.com/docs/pricing states, under the
flagship table: "GPT-5.6 Sol's promotional pricing is available at least through
November 21, 2026." The stored $4/$20 carries no `promo` block, so Sol is the one
promotional rate in the file with no expiry guard — `check-prices.js` will not warn
when it reverts. Two things need deciding before it can be recorded honestly. The
wording is a FLOOR ("at least through"), not an expiry, so `until: 2026-11-21`
would fire the guard as a RE-CHECK prompt rather than a known revert date. And
`standard` would have to be $5/$30 — what the rate was before 2026-08-24, but NOT
something OpenAI publishes as the revert target. Recording that as the standard
rate is the inference rule 8 forbids, so it is flagged here rather than guessed
into the file.

This is the one entry in this file that **cannot** go stale unnoticed, and it's
the model for the rest: a dated figure with a machine-readable expiry and a script
that fails on it beats a calendar entry and a human remembering. Where another
entry here relies on someone reading this document on time, that's a gap worth
closing the same way.

---

## A9. Open weights and the host spread (added 2026-08-29)

**Two new optional blocks on an `api` entry**, added with the three Chinese labs.
They rot faster than a price does, and neither is checkable against the provider's
own page the way `input`/`output` are.

```json
"open_weights": { "license": "apache-2.0", "osi": true, "params": "27B dense", "url": "https://huggingface.co/..." },
"hosted": { "n": 11, "low": {...}, "high": {...}, "cheaper_than_first_party": 7,
            "quant": ["fp8"], "checked": "2026-08-29", "source": "https://openrouter.ai/..." }
```

### The rule that produced these, and must survive

**Open weights is a property of a MODEL, not a provider.** Alibaba publishes weights
for `qwen3.8-2.4t-a95b` and `qwen3.8-27b` and *not* for the `qwen3.8-max` and
`qwen3.8-flash` tiers it sells beside them. Mistral publishes **only** Small — Medium
3.5, Large 3 and Codestral are all closed, which is the opposite of how Mistral is
usually described. Badging a provider would state a falsehood about specific models.
The page therefore drives the badge entirely off the presence of an `open_weights`
block, and that block is only written when the weights page has actually been loaded.

**Two independent sources agreed on the split** and should both be used again:
OpenRouter's `hugging_face_id` field (null for closed models), and Alibaba's own
pricing page, which carries a section headed *"Text generation - Qwen (open source)"* —
the lab drawing the line itself.

### `osi` is a second, weaker claim — don't collapse it

Only **6 of 11** badged models carry a standard OSI licence. The flagships mostly carry
bespoke licences *named after themselves* (`kimi-k3`, `glm-5.3`, `qwen3.8-max`), which
are not the same promise as MIT and may carry usage restrictions nobody has read. The
badge renders solid green for `osi: true` and dashed grey otherwise, and
`check-prices.js` fails if `osi` disagrees with the licence string in either direction.
**`deepseek-v3` is recorded as `"not stated in model-card metadata"`** — that is
literally what the HF API returned, and it is deliberately not a guess.

### What rots, and how fast

| Thing | Rots because | Re-read |
|---|---|---|
| `hosted.low/high/n` | hosts add, drop and reprice models constantly | `hosted.source` (OpenRouter endpoints API) |
| `cheaper_than_first_party` | same | recompute from the same fetch |
| `quant` | a host silently requantising changes what you're buying | same |
| `license` / `osi` | labs relicense between releases | the `url` |
| `params` | fixed per model — safe | — |

**Guard:** `check-prices.js` §8 — shape, `low ≤ high`, `n ≥ 2`,
`cheaper_than_first_party < n`, `hosted` without `open_weights`, `osi` disagreeing
with the licence, a missing/non-https `url`, a missing `source`, and **`checked`
older than 120 days fails loud**. All five destructive paths were validated by
breaking the data and watching them fire.

### The confound, which must stay in the copy

**Hosts serve at different numeric precisions** — int4, fp4, fp8, bf16, mxfp4 all
appear. A 4-bit quantisation is a lossy compression of the weights, so the cheapest
host is frequently *not running the same computation* as the dearest. The spread is
therefore partly a quality difference and only partly a margin difference, and most
hosts don't state precision on their own pricing pages. **The page says
"precision varies (…)" wherever `quant` has more than one value; don't quietly drop
that line to tidy the layout.** Where a host lists several SKUs for one model we take
the cheapest per host — otherwise Kimi K2.7 Code's "highspeed" SKU at double the rate
would masquerade as Moonshot charging two different prices for the same thing.

### Re-measured 2026-09-19 — the market moved hard in three weeks

**Every figure below replaces one three weeks older. The direction is uniform: more
hosts, lower floors, and the labs falling further behind their own resellers.**

| Model | lab's price | cheapest host | lab ÷ cheapest | hosts undercutting the lab | host spread |
|---|---|---|---|---|---|
| `deepseek-v4-flash` | $0.30 | **$0.039** (StreamLake) | **7.7×** | **16 of 16** | 5.32× |
| `qwen3.8-27b` | $0.50 | **$0.100** (Darkbloom) | **5.0×** | **16 of 16** | 4.50× |
| `deepseek-v4-pro` | $1.32 | $0.422 (StreamLake) | 3.13× | 6 of 15 | 4.52× |
| `glm-5.3-flash` | $0.15 | $0.075 (DeepInfra) | 2.00× | 8 of 27 | **6.00×** |
| `kimi-k3` | $3.00 | $1.700 (Relace) | 1.76× | 9 of 17 | 2.03× |
| `glm-5.3` | $1.40 | $0.844 (Baidu) | 1.66× | 18 of 30 | 1.66× |
| `kimi-k2.7-code` | $0.95 | $0.680 (DeepInfra) | 1.40× | 8 of 14 | 1.40× |
| `qwen3.8-2.4t-a95b` | $2.00 | $2.000 (all seven) | 1.00× | 0 of 7 | **1.00×** |

**Host spreads are now 1.00×–6.00×, where on 2026-08-29 they were 1.18×–2.88×.** The
order-of-magnitude gap the first pass went looking for and didn't find has since opened
up — but between *hosts and the lab*, not between hosts.

**The headline finding got stronger, not weaker: for 7 of 8 models the lab that made
the model sits in the more expensive half of the market for it**, up from 4 of 6. Two
labs are now dearer than **every single host** of their own model — DeepSeek on
`deepseek-v4-flash` and Alibaba on `qwen3.8-27b` — and two more are the single dearest
host in their own market: Z.ai is 30th of 30 for GLM-5.3, and **Moonshot has become the
dearest of 14 for Kimi K2.7 Code**, where on 2026-08-29 it was 12th of 15.

⚠️ **`cheaper_than_first_party` can equal `n`, and a guard used to forbid it.** Both
16-of-16 rows above were unstorable until 2026-09-19: `check-prices.js` asserted
`ctf < n`. That is the same assumption the range check had made and had already been
corrected for — this second copy of it was left behind. **It had already corrupted a
shipped value**: `qwen3.8-27b` was 11-of-11 on 2026-08-29 (dearest host $0.48 against
Alibaba's $0.50), was stored as `7` to satisfy the guard, and the page then rendered
"7 undercut Alibaba's own API" directly beside a note of ours saying all of them did.
Prose and data disagreed for three weeks and rule 4 is what catches it. The guard now
allows `ctf <= n` and carries the story in a comment.

**`mistral-small-4` lost its spread entirely and its `hosted` block is now gone.**
OpenRouter returns three endpoints for it and all three are Mistral itself ($0.15,
$0.15, $0.165); Venice, its one third-party host on 2026-08-29, has dropped it. Apache-2.0
weights with no third-party host at all is a surprising state for the one model Mistral
actually opened — see `_no_hosted_block` in `prices.json`, which records this so the next
pass doesn't re-add the block by reflex. It is worth re-checking rather than assuming.

**`qwen3.8-2.4t-a95b` is the opposite and just as interesting: all seven hosts charge
exactly Alibaba's list $2.00/$6.00.** A 1.00× spread is a real measurement, not a
missing one. But DeepInfra serves it at **fp4** and SiliconFlow at **fp8** — *the same
price for measurably different computations*. This is the sharpest case yet for the
quantisation caveat: where the dollar spread is zero, precision is the only axis left,
and it is the one hosts don't advertise.

### The 2026-08-29 finding, superseded above but kept for the shape of it
### The finding, as measured on 2026-08-29

Spreads were **1.18×–2.88×**, not the order-of-magnitude gaps this was expected to
show. The sharper result is *who* is expensive: **for 4 of 6 models the lab that made
the model is in the more expensive half of the market for it.** Z.ai is the single
dearest of 16 hosts for GLM-5.3. Moonshot is 12th of 15 for Kimi K2.7 Code, where nine
hosts undercut it and the cheapest is 31% below. **And Alibaba's published list price
for `qwen3.8-27b` ($0.50) is above all eleven hosts serving it — including Alibaba's
own resale at $0.425.** That last one broke the first version of the guard, which had
assumed the first-party rate must sit inside the host range; the guard now only catches
order-of-magnitude gaps, which is the real failure mode (a units error).

**This comparison only exists because the weights are public.** For a closed model
there is no second price. That is the argument for the column, and it's worth keeping
in the copy if it ever gets rewritten.

### DeepSeek's spread, first measured 2026-08-29 and re-measured 2026-09-19

**The table below is the 2026-08-29 measurement, superseded by the 2026-09-19 one
above.** It is kept because the *shape* of the finding survived re-measurement
unchanged, which is itself evidence it is structural rather than a snapshot:

| Model | first-party | cheapest host | spread | hosts cheaper than the lab |
|---|---|---|---|---|
| `deepseek-v4-flash` | $0.44 | **$0.068** (DigitalOcean) | **6.48×** | **16 of 17** |
| `deepseek-v4-pro` | $1.32 | $0.507 (Baidu) | 3.77× | 7 of 17 |
| `mistral-small-4` | $0.15 | $0.15 (Mistral) | 1.25× | 0 of 2 |

**DeepSeek raised its prices on 2026-08-24 and the open-weight market did not follow,
because the weights are MIT and it cannot be made to.** `_deepseek_increase_landed`
records the rise: v4-flash went $0.14/$0.28 → $0.44/$1.32. The same published model is
being served at **$0.039** — **7.7×** below DeepSeek's own API, measured against the CUT
price DeepSeek moved to on 2026-09-19, not the August one. **Cloudflare no longer matches
DeepSeek's list price**; on 2026-09-19 it does not serve this model at all, and
**the dearest of the 16 hosts, Azure at $0.21, is still below DeepSeek's own rate.**

**It survives the off-peak objection, which is the first thing anyone will raise.**
Stored DeepSeek rates are PEAK and off-peak is exactly half (`_deepseek_peak_offpeak`).
At the off-peak $0.15 it is **12 of 16**, not 16 of 16 — the first time this claim has
weakened, and it weakened because DeepSeek CUT its price. **v4-pro still does NOT survive it**:
6 of 15 at peak but only **2 of 15** off-peak, where StreamLake ($0.422) and Baidu
($0.431) stay below DeepSeek's $0.66 — the same two hosts as three weeks ago. Quote
the flash number; qualify the pro one.
DeepSeek's own released checkpoint carries `quantization_config.quant_method: "fp8"`
with `expert_dtype: "fp4"` (`config.json` on the HF repo, read 2026-08-29). So the fp8
and fp4 hosts are serving **the format DeepSeek itself published**, not a lossy
re-compression of a bf16 original. **Check `config.json` before repeating the generic
precision caveat for a given model — it is not equally true everywhere.**

⚠️ **`deepseek-v3` and `deepseek-r1` have no `hosted` block on purpose.** R1 has exactly
one priced host, which fails the `n >= 2` guard — correctly, a single host is not a
spread. V3's three hosts are all *dearer* than its stored $0.14, but that stored figure
is a **retired last-known rate**, not a live price, so the comparison would be
meaningless in the other direction too.

### `deepseek-v3`'s licence — resolved, and it is not MIT

Previously recorded as `"not stated in model-card metadata"`, which was accurate but
unhelpful. The repo carries **two** licence files: `LICENSE-CODE` is MIT, and
`LICENSE-MODEL` is the **"DEEPSEEK LICENSE AGREEMENT Version 1.0, 23 October 2023"** —
a bespoke licence governing the weights. Now recorded as such with `osi: false`.
**"DeepSeek is MIT" is true of V4 Flash, V4 Pro and R1 and false of V3**, so the split
is per-model here too.

### Not yet done

- **Xiaomi (MiMo) and Tencent (Hunyuan) are not tracked and outrank Kimi on OpenRouter
  token volume** — see A10, which now carries the evidence for both.
- **The consumer plans for these three labs are researched but NOT in the repo** — see
  **A11**. Z.ai's is the strongest allowance disclosure found anywhere so far.

---

## A11. The Chinese labs' consumer plans — researched 2026-08-30, deliberately NOT shipped

**Nothing in this section is in `prices.json` or `plan-limits.json`.** The 2026-08-29
change was scoped to the per-token view on purpose. This entry exists so the research
survives, and because **one finding contradicts the reason the scope was drawn that
way.**

When the scope was set, the argument for leaving subscriptions out included "cap data
for these labs will mostly be undisclosed." **That was wrong, and backwards for Z.ai.**

### Z.ai's GLM Coding Plan is the best allowance disclosure in the dataset

`z.ai/subscribe` (rendered) and `docs.z.ai/devpack/overview.md`, read 2026-08-30:

| Plan | Monthly | Annual (−30%) | Weekly credits | 5-hour credits |
|---|---|---|---|---|
| Lite | **$18** | $12.60 | 10,000 | 2,000 |
| Pro | **$80** | $56.00 | 60,000 | 12,000 |
| Max | **$168** | $117.60 | 140,000 | 28,000 |

It publishes, on its own docs, **all four** of the things this project spends its time
saying nobody publishes:

1. **Absolute credit allowances**, on two windows (rolling 5-hour *and* weekly).
2. **The credit formula**: `(input × in-mult + cached × cached-mult + output × out-mult) / 10,000`.
3. **Per-model multipliers** — GLM-5.3 `6.9 / 1.7 / 24`, GLM-5.3-Flash `2.3 / 0.56 / 8`;
   MCP tool calls `1.2` per call.
4. **A token conversion table** — e.g. Lite on GLM-5.3 at 95% cache hit is
   **48–97M tokens/week** — with the range's two ends defined (all-peak vs all-off-peak)
   and peak stated as **Mon–Fri 14:00–18:00 SGT**.

**This is more complete than Perplexity's**, which E1k records as the only exception
among the eight (credits + a conversion + typical task costs). Z.ai adds the raw
formula and the multipliers, so the allowance is independently computable rather than
illustrated. **If it is ever graded, it is a 🟢 and it is the strongest cell on the
axis.**

⚠️ **If these plans are added, quote the MIN of the token range, not the max.** The
range's top assumes 100% off-peak. That is the same discount-you-don't-control problem
`_deepseek_peak_offpeak` already resolved for DeepSeek by storing peak rates; be
consistent or the plan looks better than it is.

### Kimi is the exact opposite, and the contrast is the finding

`kimi.com/membership/pricing` (rendered), read 2026-08-30. Personal tiers, all
currently **"Join Waitlist"** — a banner says new plans are coming and existing
subscribers are unaffected, so **these are announced, not purchasable, and must not be
recorded as live consumer prices.** Free tier is "Adagio, $0".

| Plan | Monthly | Annual | Allowance as published |
|---|---|---|---|
| Moderato | $19 | $180/yr | "more agent credits" |
| Allegretto | $39 | $372/yr | "2x agent credits" |
| Allegro | $99 | $948/yr | "5x agent credits" |
| Vivace | $199 | $1,908/yr | "10x agent credits" |

**Kimi's own comparison table quantifies six other limits precisely** — concurrent
tasks (1/2/2/4/4), scheduled tasks (2/10/15/20/25), widget tasks, projects
(2/20/20/100/100), **project storage to the megabyte** (500MB/20GB/20GB/50GB/50GB),
swarm subagents (2/4/8/8). **The only thing it will not put a number on is the meter.**
"More agent credits" — more than what? The base is never stated anywhere on the page.

**That is the sharpest illustration of the site's central finding yet, and it is worth
using:** this is not a company that can't quantify, or hasn't got round to it. It
quantifies storage to the megabyte on the same table. Withholding the credit base is a
choice about which number is commercially sensitive.

### Qwen Chat — NOT ESTABLISHED, and that is the correct state

`chat.qwen.ai/pricing` redirects to the chat root and requires login. No public pricing
page was found. **Every source that surfaced was an SEO price-aggregator site**
(`aipricing.guru`, `aitoolsatlas.ai`, `aitooltier.com`, `aiplans.dev`, `agentplans.fyi`),
and this project does not accept those — the whole Alibaba correction in F1d came from
trusting a secondary summary.

**Record this as ⚪, not 🔴.** We could not read it; that is not the same as Alibaba
publishing nothing. Anyone picking this up: log in, or find an Alibaba-owned page.

### Why this matters beyond the three labs

The three span the **full range of the disclosure axis** — 🟢 Z.ai, 🔴 Kimi, ⚪ Qwen —
which kills any framing where disclosure quality tracks geography. It is the same
lesson E1g drew from xAI scoring 🔴 on all six environmental dimensions while taking 🟢
on three of five data-practice ones: **the axes are independent and must never be
averaged, and neither must the countries.**

### SHIPPED 2026-08-30 — Z.ai only, and it changed a headline statistic

Rory asked for "all subscription models" for the three labs. **Only Z.ai's could be
shipped**, and the reasons the other two could not are findings in themselves:

- **Z.ai — SHIPPED.** `Z.ai (Free)` plus GLM Coding **Lite $18 / Pro $80 / Max $168**,
  with `plan-limits.json` entries carrying the real credit caps on both windows.
- **Kimi — NOT SHIPPED.** Re-checked on 2026-08-30: **every CTA on the page is
  "Join Waitlist"**, on every tier. The banner says "you can still buy the current
  plan" but that plan's price is nowhere on the page. So the $19/$39/$99/$199 tiers
  are **announced, not purchasable, and the currently purchasable price is unknown to
  us.** Shipping them would publish prices nobody can pay. Re-check when the waitlist
  opens.
- **Qwen — NOT SHIPPED, ⚪.** Still login-walled, still no primary source.

**The headline statistic moved, and in the right direction.** The subscriptions callout
went from *27 plans, 2 disclosed* to **31 plans, 5 disclosed**. The finding is now
sharper rather than weaker, and the page states it as a split:

> The 2 figures that are published cover a single feature rather than the plan …
> Only 3 publish an allowance that bounds the whole product … every one of them from
> Z.ai, which also publishes the credit formula, the per-model multipliers and a token
> conversion, so the allowance can actually be checked.

**Both halves of that sentence are derived from `plan-limits.json`** — including the
attribution. The first draft hardcoded "every one of them from Z.ai", which is the same
stale-superlative bug as E3a one layer down; `check-prices.js` §10 now fails on that
exact string.

### ⚠️ Two live caveats on these rows

**1. The Ceiling column deliberately refuses to price them.** Z.ai's caps are in
**credits**, and `ceiling()` multiplies a cap by a cost *per message* — so 10,000
credits would render as 10,000 messages, turning the best allowance data on the table
into the worst number on the page. `capPerDay()` now skips any cap whose `unit` is not
`messages`, on the same principle as the `scope_limited` skip beside it.

**THE OPPORTUNITY, and it is real:** Z.ai publishes everything needed to convert
credits → tokens → messages (the formula, the per-model multipliers, a token table, and
the archetypes already give tokens/message). **Z.ai could become the first plan on the
site with a genuinely computed Ceiling.** Two cautions: the conversion needs a
cache-hit assumption, and Z.ai's own token range is already ~2× wide because peak
(Mon–Fri 14:00–18:00 SGT) costs double off-peak — **quote the all-peak end**, per
`_deepseek_peak_offpeak`.

**2. Break-even for these rows has NO reasoning multiplier behind it.**
`reasoning-measurement.json` covers four models — two Anthropic, two OpenAI — so
`reasoningMult()` returns **1** for GLM, i.e. *no thinking at all*. GLM-5.3 has a
documented thinking mode. An unmeasured multiplier understates output tokens, which
lowers cost-per-message, which **raises** the break-even threshold — so the plan looks
*harder* to justify than it is. That is the conservative direction, but it is still
wrong, and it is the same gap that would undercount **Kimi K3, which Moonshot's docs
say "always reasons" at default effort `max`.** Measuring it needs API keys for
Qwen / Z.ai / Moonshot; only an OpenAI key is in `scripts/.keys.local.json`.

---

## A10. "Biggest" depends on which measure, and they disagree (2026-08-29)

The three labs were picked as "the largest by user base". Checked rather than assumed,
and **the three measures do not agree**, so any future "biggest" claim needs to say
which one it means:

| Measure | What it actually measures | Order |
|---|---|---|
| HF 30-day downloads | self-hosting / research adoption | Qwen **315.5M** ≫ DeepSeek 25.3M > Z.ai 11.2M > MiniMax 7.5M > Moonshot 5.2M > Tencent 1.5M |
| HF likes | community attention | Qwen 125.6k > DeepSeek 72.4k > Z.ai 43.3k > Tencent 30.3k > Moonshot 25.2k > MiniMax 15.1k |
| OpenRouter weekly tokens | hosted API consumption | DeepSeek V4 Flash 12.3T (#2), **Xiaomi MiMo-V2.5 9.98T (#3)**, **Tencent Hy3 6.62T (#5)**, GLM 5.3 Flash 4.62T (#8), GLM 5.2 3.11T (#10) |

**Qwen is unambiguously first and Z.ai is solidly second.** **Kimi is the weak pick:**
it appears in no OpenRouter top-10 entry, and both Xiaomi's MiMo and Tencent's Hunyuan
move more tokens than anything Moonshot ships. It survives on downloads and likes, and
on having a large consumer product outside these measures. If a fourth lab is ever
added, **MiMo or Hunyuan has the better evidence than MiniMax**, which leads Moonshot
on downloads but trails it everywhere else.

Note that OpenRouter's top 10 is *dominated by Chinese open-weight models* — five of
the ten, plus a stealth model at #1. That is context for how large this category has
become relative to the eight providers the site tracked before.

### The two measures are close to opposites, and that is the real finding

Followed up 2026-08-29 with HF totals for the two labs that beat Kimi on tokens:

| Lab | HF downloads (30d) | HF likes | OpenRouter rank | Flagship licence |
|---|---|---|---|---|
| Qwen | **315.5M** | 125.6k | *absent from top 10* | bespoke |
| MiniMax | 7.5M | 15.1k | absent | — |
| Moonshot (Kimi) | 5.2M | 25.2k | absent | bespoke |
| Tencent | 1.5M | 30.3k | **#5** (Hy3, 6.62T) | Hy3 apache-2.0 |
| Xiaomi (MiMo) | **0.71M** | 3.5k | **#3** (MiMo-V2.5, 9.98T) | MIT |

**Xiaomi has the smallest HuggingFace footprint of every lab considered and the third
largest API token volume on OpenRouter.** Qwen is the exact inverse. The two metrics
are not noisy versions of one ranking — they measure **self-hosting** and **hosted API
consumption**, and a cheap model with no community mindshare can dominate the second
while barely registering in the first. MiMo-V2.5 is $0.14/$0.28 and Hy3 is
$0.132/$0.528, which is most of the explanation.

**So "biggest" cannot be stated without naming the measure**, and the site should
probably never claim it flatly.

**If a fourth lab is added, the open/closed pattern repeats and reinforces the badge
design:** Tencent's newest flagship `hy4-preview` (2026-08-28) is **closed** while Hy3
is Apache-2.0 — the same shape as Alibaba. **ByteDance Seed is closed across its entire
line**, which makes it the cleanest counter-example to "Chinese labs open-source
everything" if that claim ever needs rebutting. Xiaomi publishes both its models, MIT.

---

### A7. Non-token fees — what break-even does not carry

**Surveyed 2026-08-26 on provider-owned API pricing pages.** Our cost per message is
input tokens + output tokens. Every provider we track except DeepSeek also charges
per *call* for things a normal chat message can trigger — search above all.

| Provider | Per-call fee on top of tokens | Source |
|---|---|---|
| OpenAI | Web search **$10 / 1k calls** (all models); **$25 / 1k** on the non-reasoning preview tool; Code Interpreter container from **$0.03 / 20-min session**; file search storage $0.10/GB/day | `platform.openai.com/docs/pricing` |
| Anthropic | Web search **$10 / 1k searches**; code execution **$0.05 / container-hour** past 1,550 free hours (free when paired with web search/fetch); managed-agent session runtime $0.08/hr | `docs.claude.com` pricing |
| Google | Grounding with Google Search: **5,000 free/month** shared across Gemini 3.x, then **$14 / 1k requests**. One user request may fire several search queries, each billed. Retrieved context is *not* charged as input tokens | `ai.google.dev/gemini-api/docs/pricing` |
| xAI | `web_search` **$5 / 1k**, `x_search` **$5 / 1k**, file search $10 / 1k; image-view tools charge tokens only | `docs.x.ai/docs/pricing` |
| Perplexity | **$5 / 1k requests** on Sonar / Sonar Pro / Sonar Reasoning Pro, plus the Search API at $5 / 1k | `docs.perplexity.ai` |
| Mistral | "tool APIs are priced per call" — **no figure published** on the pricing page. Unverified, so nothing to quote | `mistral.ai/pricing` |
| DeepSeek | **None.** Cache-hit pricing and the peak/off-peak clock only | `api-docs.deepseek.com` |

**Which way the error runs:** omitting a real cost makes the API look cheaper, which
pushes break-even **up** — we print a higher messages-per-day bar than the truth, so a
plan looks *harder* to justify than it is. That is the conservative direction for a
"should I pay?" tool, and it is still wrong. Prompt caching biases the opposite way
(real API cost is lower than we model), so the two partly cancel — by an unknown amount.

**Why it is not modelled:** we have no honest figure for how often a given person’s
messages trigger a search. Inventing a rate would replace a stated gap with a number
nobody can check, which is the thing this project exists not to do. If it ever is
modelled, it needs to be a visible input the reader can set, like the archetype.

**Re-verify:** these are prices and they move. Treat as A1-class — check with the
per-token pass.

## A8. Break-even inputs — archetypes and thinking tokens

**Every break-even on the site is price ÷ cost-per-message ÷ 30, so cost-per-message
is the whole game.** Two things feed it and both changed on 2026-08-26.

### Archetypes — now generated, not hand-picked

**Owner:** `scripts/derive-archetypes.js`. Run `--write` to regenerate; never hand-edit
the numbers.

It splits the old assumption in half and measures the half that can be measured:

- **Message lengths** (`prompt_chars`, `reply_chars`, `history_turns`) are still
  judgement — but stated in characters, which a person can check against a real chat
  window. "A 1,800-character reply" is falsifiable; "500 output tokens" is not.
- **Characters → tokens** is measured with the real cl100k tokenizer over this repo’s
  prose: **3.781 chars/token, 388 samples** (re-derived 2026-10-09; 3.882 / 165 samples
  when first written). No folk 4-chars-per-token constant.

| Archetype | prompt | reply | history | → input | output |
|---|---|---|---|---|---|
| light | 220 ch | 900 ch | 2 turns | 650 | 238 |
| standard | 450 ch | 1,800 ch | 6 turns | 3,689 | 476 |
| heavy | 1,400 ch | 4,200 ch | 10 turns | 15,180 | 1,111 |

**The ratio drifts down as these docs grow, and that is a known wart, not noise.** The
corpus is `PROJECT-CONTEXT.md`, `CLAUDE.md`, `README.md` and this file. This file is
most of it, and it fills with dense, figure-heavy prose (prices, dates, model ids),
which takes more tokens per character than chat does. History: 3.882 (2026-08-26) →
3.831 (written in `ad45944`, the 2026-09-19 pass) → 3.781 (2026-10-09). The 2026-10-09
re-derive was set off by the `water-refit-large-class` branch: its F1e entry alone
(`38b5ab4`, +169 lines here) moved the ratio from 3.784 (main before this entry) to 3.773. No other corpus file
had changed, and the script itself had not changed. That pushed `CHARS_PER_TOKEN` past
its guard. That guard is **±0.05 absolute (~1.3%)**, tighter than the archetypes' 2%,
so it trips first. Effect of the re-derive: every archetype's token count is about 1.3%
higher, so every break-even is about 1.3% lower. **Open:** a fixed calibration corpus
(one that this file's growth can't move) would make this a real constant. Until then,
expect to re-run `--write` every few weeks of doc growth.

**Reproducibility:** the script normalises CRLF to LF before counting. Without
that the measured ratio depends on the checkout — a Windows working copy and a Linux
CI runner disagreed (3.911 vs 3.882) on the first CI run, and a measured constant that
changes with the platform is not one. The guard also carries a **2% tolerance**,
because the corpus includes docs that change most days; the two in-page copies are
still compared exactly, since a copy has no excuse for differing.

This is **not** a measurement of real chat traffic — there is no such corpus here, and
the file says so in those words. The intended anchor is still real EcoMeter exports.

**Three copies:** `plan-limits.json._meta.archetypes`, `audit.html` `ARCHETYPE`,
`pricing.html` `FALLBACK_LIMITS`. `check-auditor.js` re-runs the derivation and fails
on any of the three drifting, plus on `pricing.html`’s `CHARS_PER_TOKEN`.

### Thinking tokens — now priced

**Source:** `plan-limits.json._meta.reasoning.models` (lo/hi/mid; `mid` is applied).

A reasoning model emits hidden chain-of-thought before its reply and bills it at the
output rate. Counting only the visible reply understated API cost by **30–45% on the
frontier models people actually pay for** — and, being an understatement of cost, it
pushed break-even *up*, printing a higher bar than the truth.

| Plan | Before | After |
|---|---|---|
| ChatGPT Plus | 26–127 msgs/day | **16–141** |
| Claude Pro | 21–103 | **13–114** |
| Google AI Pro | 48–137 | **28–151** |
| Perplexity Pro | 48–51 | **32–41** |

**These multipliers are estimates, and coarse ones.** No provider publishes per-model
thinking-token statistics, so nobody outside them can measure it. They are modelled
anyway — unlike search fees and caching — because the omission was large and
one-directional, and because EcoMeter has modelled it since it shipped: the website
being out of step with our own extension was the harder position to defend.

**They do not have to stay estimates.** `scripts/measure-reasoning.js` measures them
against the providers’ own APIs and writes the result back with `measured: true`,
`n` and `as_of`. Dry-run first (it prices the run from our own `prices.json`); a full
pass over all five models and 24 prompts costs about **$3**.

```bash
node scripts/measure-reasoning.js                 # cost estimate, sends nothing
node scripts/measure-reasoning.js --run --write   # measure and update plan-limits.json
```

| Provider | How the number is obtained |
|---|---|
| OpenAI | Reported: `usage.output_tokens_details.reasoning_tokens` |
| Google | Reported: `total_thought_tokens` against `total_output_tokens` |
| Anthropic | **Derived** — thinking is billed inside `output_tokens` and the raw chain of thought is never returned, so the ratio is `output_tokens ÷ count_tokens(visible reply)` |

**What it measures is the API, not the app.** ChatGPT and Claude route and tune
thinking their own way behind the paywall and publish nothing about it. That is the
right scope anyway: break-even asks what the same usage would cost *on the API*.

**The corpus is deliberately ordinary** (`scripts/reasoning-prompts.json`, 24 prompts
across quick / writing / research / coding). Benchmark problems would measure the hard
case, overstate API cost, understate break-even, and tell people a subscription pays
for itself sooner than it does — the direction that costs the reader money.

`check-auditor.js` refuses a `measured: true` row that has no `n` and `as_of`, so the
flag cannot be set by hand.

**Four of them are now MEASURED** (`scripts/measure-reasoning.js`, 24 ordinary chat
prompts per model against each provider's own API). **All four guesses were too high:**

| Model | Guessed | Measured | n | By group | Date |
|---|---|---|---|---|---|
| Claude Opus 5 | ×3.0 | **×1.8** (1.1–2.1) | 23 | writing 1.3 · quick 1.7 · research 1.9 · coding 1.9 | 08-27 |
| Claude Sonnet 5 | ×2.0 | **×1.0** | 24 | 1.0 everywhere — no thinking at all | 08-27 |
| GPT-5.6 Sol | ×3.0 | **×1.2** (1.0–1.9) | 24 | writing 1.0 · research 1.2 · quick 1.3 · coding 1.8 | 08-28 |
| GPT-5.6 Terra | ×2.5 | **×1.1** (1.0–2.0) | 24 | writing 1.0 · quick/research 1.1 · coding 1.6 | 08-28 |

**Three findings that generalise:**

1. **Reasoning models mostly do not reason on ordinary questions.** Sonnet 5 returns
   `thinking_tokens: 0` on all 24; Terra and Sol return zero thinking on the writing
   group. We were charging readers for deliberation that never happens.
2. **Task type predicts it, consistently across vendors.** Writing ≈ 1.0, quick
   questions slightly above, research higher, coding highest. The archetype selector
   could eventually carry a per-group multiplier rather than one number per model.
3. **Anthropic thinks more than OpenAI on the same prompts** — Opus 1.8 against Sol 1.2.

Break-even moved up everywhere as a result: **ChatGPT Plus 16→26 msgs/day**, Claude Pro
13→17, Max 5× 63→86, Max 20× 127→172, Perplexity Pro 32→50.

**Still estimates:** `gemini-3.1-pro-preview`, the o-series and the DeepSeek rows. Four
guesses checked, four too high — assume the rest are too.

**⚠️ Gemini is BLOCKED, not merely undone — needs Rory.** On 2026-08-28, creating a key at
`aistudio.google.com/apikey` failed with **"failed to generate key, the request was
suspicious"** on a personal Gmail account with no VPN. That is Google's anti-abuse
system and it gives no detail, no reason code and no appeal. What is already ruled out:
VPN, managed/Workspace account, and the wrong URL. What is left to try, cheapest first:

1. Retry after a day or two — the signal is often transient, and rapid retries make it worse.
2. A different personal Google account, ideally an older one with a recovery phone.
3. **Vertex AI instead of AI Studio** — same models, different auth (a Cloud project plus
   `gcloud` ADC rather than an API key). It needs a Vertex code path in
   `measure-reasoning.js` that does not exist yet: roughly an hour's work to measure
   one number.

**The measurement is FREE when it does work** — `gemini-3.1-pro-preview` has a free tier
(`Input price: Free of charge`, checked 2026-08-28), so this is blocked on access, not
money. Note the free tier's trade: Google uses free-tier prompts to improve its products,
which is acceptable for a corpus of 24 synthetic questions and would not be for anything
else.

**Until then nothing is overclaimed:** every surface that shows a Gemini break-even says
"our estimate — not yet measured for this model", and `check-auditor.js` will not let
`measured: true` be set by hand.

**The multiplier is applied in TWO places and they must agree:** `breakEven()` (the
figure shown) and `apiCostPerMonth()` (the figure the downgrade recommendation is
made on). For one day it was only in the first, so the Auditor advised dropping plans
against an API bill it had understated by ~30%. `test-auditor.js` now asserts the two
agree per message across four models; verified by reverting the fix.

**The claim that this cannot be measured from outside was wrong**, and it was in this
file. Providers publish no per-model statistics, but all three report thinking tokens
**per response** in `usage` — `output_tokens_details.reasoning_tokens` (OpenAI),
`output_tokens_details.thinking_tokens` (Anthropic), `total_thought_tokens` (Google).

**Two method bugs, both found after the first paid run and worth not repeating:**

1. The first version *derived* Anthropic’s figure by subtracting a `count_tokens` of
   the visible reply, not knowing the field existed. `count_tokens` on an assistant
   message adds ~20 tokens of framing, so a reply with no thinking came out **negative**
   and clamped to exactly 1.0 — indistinguishable from a real 1.0.
2. `max_tokens: 4096` truncated long replies. Thinking is emitted first, so a truncated
   answer shrinks the visible half and **inflates** the ratio. Now 16,000, and any
   response that still hits the cap is discarded rather than counted.

`--from-report` applies a stored report without re-billing the API.

**Three copies again:** `plan-limits.json` (source), `pricing.html`’s
`FALLBACK_LIMITS.reasoning` mirror (used when the fetch fails), and
`extension/sidepanel.js` `REASONING_RANGES` (older, covers the o-series and R1).
`check-auditor.js` fails on mirror drift, on a `mid` outside its own lo/hi, on a model
with no API rate, and where the extension and the site contradict each other on a
model both name. All four verified by injecting the fault.

**Still not modelled, and both stated on the page:** per-search fees (§A7, pushes
break-even down) and prompt caching (pushes it up). They partly cancel, by an unknown
amount.

# B. Plan limits, caps and disclosure

## A13. Poe — points plans, the first reseller with a computed ceiling (added 2026-10-13)

**What it is:** Poe (Quora) resells most labs' models behind one subscription metered
in **points**. Six rows: Free plus five paid tiers. **Read signed in** (Rory's free
account, in the in-app browser) because the plan list is login-walled. Public pages
give the rate cards and the $30-per-1M figure but not the tiers.

| Plan (join key) | Price | Points | At $30/1M |
|---|---|---|---|
| Poe 10k points/day | $4.99/mo ($49.99/yr) | 10k/day | ~$9/mo if used daily |
| Poe 660k points/mo | $19.99/mo ($199.99/yr) | 660k/month | $19.80 |
| Poe 1.65M points/mo | $49.99/mo ($499.99/yr) | 1.65M/month | $49.50 |
| Poe 3.3M points/mo | $99.99/mo ($999.99/yr) | 3.3M/month | $99.00 |
| Poe 8.25M points/mo | $249.99/mo ($2,499.99/yr) | 8.25M/month | $247.50 |

**The findings:**
- **Poe publishes both halves**: what a point is worth (like Perplexity) and what a
  message costs in points (like Z.ai). So these are the first reseller rows with a
  computed Ceiling **and** a published dollar value.
- **The monthly plans are prepaid usage at about the API rate, not a discount.** Each
  tier's points are worth almost exactly its price at Poe's add-on rate. Unused points
  don't roll over. So break-even and ceiling land close together: the plan only pays
  off if you spend nearly every point. The 10k/day tier is the exception (about 1.8×
  its price in points) if you use it every day.
- **Poe's rates differ from the makers' in both directions.** GPT-5.5 is $4.55/$27.27
  per 1M on Poe vs OpenAI's $5/$30 (~9% cheaper). Claude Opus 5.5 is $4.04/$20.20 vs
  $4/$20 (~1% dearer). At our standard archetype on the $19.99 tier: GPT-5.5 break-even
  ~20 msgs/day vs ceiling ~22; on Opus 5.5 even every point does not quite reach break-even.
- **Poe's "standard size message" is ~500 points** ("20 standard size messages" from
  10k). Ours is ~980 on GPT-5.5 because it re-sends six turns of history. Both are
  arithmetic on the same published rates; the panel says so.
- **Web search is on by default** for these bots and costs 300–334 points a search,
  which break-even does not carry (A7). Same direction as everywhere else.
- **Free:** Poe says free users get daily points but not how many. Rory's free account
  showed "Available points 300". That is our observation, may be the remaining balance,
  and is not used as a cap. The home page features GPT-6-Astra, which a free account
  can't use (Rory hit this).

**Anchors:** `value_models` high = **GPT-5.5** (what Poe's Assistant sends subscribers'
general queries to, per its own model description at api.poe.com/v1/models) and low =
**Claude Opus 5.5** (featured flagship). The ceiling prices on GPT-5.5, which costs
more points per message, so it is the smaller ceiling. Free uses GPT-5.4-Nano, the
Assistant's non-subscriber route.

**Source of truth:** `plan-limits.json` → the six `poe` rows and
`_meta.credit_conversion.poe` (unit `points`, rate cards per 1k tokens, divisor 1000).
**Copies:** `extension/prices.json` → `subscriptions`; `pricing.html` → `SUBSCRIPTIONS`,
`FALLBACK_LIMITS` rows and its `credit_conversion.poe` mirror.

**Verify:** sign in to poe.com → "Get more points" (toggle Billed monthly) for tiers;
each bot's "Rates" panel for points per 1k tokens; the Poe FAQs article for the $30/1M.
Rate cards can move without the tiers moving. **Not graded on the Transparency Index**,
same as Z.ai; the pricing-axis note says so (check-transparency enforces it).

**Guard:** `check-prices.js` (credit-unit and conversion shape), `check-transparency.js`
(counts), `check-auditor.js` §19 (OpenRouter entries for the new anchors)

---

## A12. OpenRouter — the pay-per-token route (added 2026-10-12)

**What it is:** each subscription row's "show the math" panel now gives break-even
for the same usage bought through OpenRouter, and the callout says you can pay per
token without code. The headline break-even is **not** changed: it still prices at
the maker's own API rate. OpenRouter is the version of "pay per token" a non-developer
can actually use (one account, a chat window at openrouter.ai/chat).

**Source of truth:** `plan-limits.json` → `_meta.openrouter` (fee, minimum, and per
value model the OpenRouter id, or `null`). **No rates are stored**: OpenRouter passes
the maker's rate through, so the panel reuses `prices.json` × (1 + fee).

**Copies:** `pricing.html` → `FALLBACK_LIMITS._meta.openrouter` and the callout's
`<span id="or-fee">`. Both diffed by `check-auditor.js` §19, which also fails when a
value model has no `models` entry, so a new anchor model forces a re-check.

**Read at source 2026-10-12:**
- Fee: **5.5% on card credit purchases, $0.80 minimum** (FAQ; pricing page lists
  Standard pay-as-you-go at 5.5%). Crypto 5%. No minimum spend. Business tier is 8%.
  We apply × 1.055, exact for top-ups of $14.55 or more; the panel says small ones cost more.
- Markup: "We pass through the pricing of the underlying model providers without any
  markup" (FAQ). **Checked per model, not taken on trust:** 16 of 18 value models are
  served by their own maker on OpenRouter at exactly our `prices.json` rate. The two
  DeepSeek models have third-party hosts only, so they are `null`. That costs nothing
  today, because DeepSeek has no paid plan.
- **OpenRouter lists three OpenAI-served prices for GPT-5.6 Sol: $1/$5, $2/$10, $4/$20.**
  Its model list shows the lowest, which made Sol look half price at first glance. We
  match the $4/$20 endpoint. **We have not established which one a chat request gets**,
  which is why the panel says "same rate" only where an endpoint at our exact rate exists.

**Deliberately not used: third-party hosts.** For open-weight models they are often
far cheaper (GLM-5.3 spans $0.06–$2.80/M input across 40 hosts against Z.ai's $1.40),
but they run at different precisions, so they are not the same computation (A9).
Rory's call, 2026-10-12: first-party rate only.

**Privacy, said on the page:** messages pass through OpenRouter as well as the maker.
Recommending an intermediary is a trade the reader should see, not one we make for them.

**Verify:** `node scripts/verify-openrouter.js` (add `--print` for a paste-ready
`models` block; it does not write the file, because re-serialising reformats it). Re-run
whenever `prices.json` moves an anchor model's rate. The promo dates on GPT-5.6 Sol
(2026-11-21) and Gemini 3.6 Flash (2026-12-31) are the next forced re-checks. Re-read the
fee on the pricing page and the FAQ; the FAQ's fee string is rendered by a script.

**Guard:** `check-auditor.js` §19

---

## B1. The caps themselves

**Goes stale in one direction:** providers are *withdrawing* figures, not adding
them. Between 2026-07-28 and 2026-08-08 OpenAI deleted the only general absolute
cap anyone published.

**Source of truth:** `plan-limits.json` → `plans[]`, each carrying a provenance:
`disclosed` / `derived` / `third_party` / `not_disclosed`.

**Copies:**
- `pricing.html` → `FALLBACK_LIMITS` — a **seventh** copy of this data, 39 rows (2026-10-13), **generated from `plan-limits.json`, not hand-copied** (2026-08-30). It had drifted to 27 rows with no Z.ai at all while the callout derived "31 plans / 5 disclosed" from whatever was loaded, so a failed fetch printed a different finding from the one the data supports. `pricing.html` → `SUBSCRIPTIONS` had drifted the same way, to 26.
- `audit.html` → `PLANS[].cap` + `.capSource` — uses `estimate` where `plan-limits.json` says `not_disclosed`, because the Auditor needs a working number. **Only `disclosed` may be shown to a user as fact.**
- `audit.html` → `PLANS[].unquantifiedWindow` — the fetch-failure fallback for B6. Diffed both ways by `check-auditor.js` §18.

**Verify:** help centre first (rule 1). A figure being here today is not evidence
it will be next quarter — check each surviving figure is *still on the page*, not
just that you once found it.

**When a cap disappears:** move the row to `not_disclosed`, append the deletion to
`_meta.disclosure_is_getting_worse`, and then grep for prose asserting the deleted
number. Both the `pricing.html` callout and the lede had to be rewritten last
time, because they stated the withdrawn cap in words.

**Scope trap:** Go's "10 Thinking messages / 5h" is a *feature* sub-limit, not a
general allowance. It carries `scope_limited: true` and `capPerDay()` refuses it.
Pricing a plan off a feature sub-limit while ordinary chat is unlimited puts the
ceiling far below the plan's real worth. Don't "fix" that refusal.

**Window trap (added 2026-08-30):** a plan can publish **several** windows and they
all constrain. There used to be a `binding` field naming one; it is gone and must not
come back — `check-prices.js` §11 fails on it. Which window bites is a property of the
**user**, not the plan, so a plan cannot name it: the short window stops a burst, the
long one stops sustained use. `capPerDay()` takes the **smallest** messages-per-day
any published window permits, because that is what a month of maxed-out use can
actually contain.

### 2026-11-10 — two ladders renamed, and one multiple halved under a new name

**Anthropic: "The Max 20x plan is now called the Ultra plan"** (support.claude.com/en/articles/17728952, updated the day we read it). Same $200. What changed is the multiple: the old plan was sold as 20× Pro **per five-hour session**; Ultra is **10× Pro per week** with **no five-hour limit** for verified accounts. Those bound different windows, so nothing published says whether a heavy user gets more or less in a month — but the only number on the $200 plan halved, and Anthropic presents it as a rename. Max 5× is now just **Max**, and its 5× is now stated for the week as well as the session (`longer_window_multiple_stated: true`) — a disclosure improvement, recorded as one. Both carry **monthly Claude API credits ($100 / $200)**, claim required, API-only. **Rory's call: show, don't net** — `api_credits.counted_in_break_even: false` in `plan-limits.json`, a sentence in both subscription notes, and an Auditor line on any Max/Ultra recommendation (`test-auditor.js` asserts it appears there and nowhere else, fault-injected). The weekly meters changed too: **the Opus-only meter is gone; there is now a Fable-only one** on plans that include Fable (Max, Ultra). Pro, where Fable runs on usage credits, is back to one weekly meter.

**xAI: a new ladder, and the first relative sizes it has ever published.** x.ai/pricing now sells Free / **Plus $8** / **Premium $30** / **Super $100** / **Ultra $200** (SuperGrok Heavy was $300), each a "shared AI usage pool" covering Grok Chat, Voice, Imagine, Build **and Cursor**. Usage reads "Basic" for Plus, then **4×, 15× and 50× Plus**. Recorded as multipliers with `base_disclosed: false`, so provenance stays `not_disclosed` and no ceiling is computed — but **B8's line that xAI is "the only one naming neither a number nor a window" is now half wrong**: it names relative multiples, still no window. The page also stopped naming a Grok version per plan ("Latest Grok models" from Premium up), so `grok-4.6` is carried from the 2026-08-26 read and labelled as carried. A pool shared with a coding tool means a subscriber's chat allowance depends on how much they code — one more reason the Ceiling stays blank.

### 2026-09-19 — two providers withdrew figures in one pass, and one plan stopped being buyable

**All eight disclosed figures were re-read at source. Two providers had deleted theirs,
and the disclosed count fell 10 → 8.** This is the first pass where B1's warning —
*a figure being here today is not evidence it will be next quarter* — paid out twice.

- **OpenAI deleted ChatGPT Go's "10 messages every 5 hours after enabling Thinking".**
  Go is now sold in comparatives alone: *More messages with tools, More uploads, More
  image creation, More voice chats, Longer memory*. The whole pricing page carries **zero
  numeric allowances**, and the strings `every 5 hours` and `10 messages` do not appear
  on it. This was one of only **two** absolute consumer figures anyone published, so the
  loss is far larger than its size. Row moved to `not_disclosed`.
- **Microsoft deleted all four of its figures at once.** The AI-credits article was
  rewritten (*Last updated: September 2026*, retitled *AI credits and limits for Microsoft
  365 subscriptions*) and Agents 25 tasks/month, Vision 15 min/day, Voice 60 min/day and
  the 60 AI credits/month for Personal and Family are **all gone**. The replacement table
  grades four tiers entirely in words — *Extensive use / Standard usage / More usage /
  Highest usage / Not available*. Verified by regex over the rendered page at **both** URLs
  this file cited (they now resolve to the same article): not one numeric allowance phrase
  survives. **The largest single-step disclosure regression this project has recorded**, and
  note it took the CHEAP tiers' figure with it — this one was not hiding behind a price rise.

⚠️ **Microsoft is simultaneously the provider that produced the first positive grade
movement this project ever recorded** (E1g, per-site datacenter disclosure). Both
directions are running at once inside one company; do not flatten that into one attitude.

**A plan stopped being purchasable, which is a different failure from a missing number.**
OpenAI paused new sign-ups and upgrades to **ChatGPT Pro $200 (Pro 20×) on 2026-09-10**;
existing subscriptions continue and eligible leavers get one 30-day return. Corroborated
independently — `openai.com/chatgpt/pricing` now lists **$0 / $8 / $20 / $100** and no
$200 at all. The row is **kept, not deleted**: existing subscribers still need to know
whether to keep paying, which is the question the Auditor answers. But it now carries an
`availability` block, and **`check-prices.js` §7c fails unless BOTH subscription copies
carry a note saying so** — verified by injecting each. `audit.html` never offered this
plan, so no recommendation was ever wrong; the pricing table was showing a price nobody
could pay, which is what the Kimi decision in A11 refused to do.

**Reversed 2026-09-29, and the reversal needed its own guard.** OpenAI reopened Pro 200
to new subscribers, so `availability.status` is now `open`, with a `transition` for
2026-10-29, when grandfathered subscribers move to the lower allowance. §7c skips open
plans, so a stale "closed" note put back into either copy would have passed. **§7c-ii now
fails if any subscription note says closed/paused/cannot buy while plan-limits doesn't**,
and §7c-iii dates the transition. Both were verified on 2026-09-30 by injecting each fault
into a scratch copy.

**Open, not done in that change: the two OpenAI Pro rows are still graded `disclosed` on
figures OpenAI has since withdrawn.** The Pro tiers article no longer says 5x or 20x, and
the Codex pricing page dropped its Pro columns ("Pro plans currently have no five-hour
limit"). Both rows carry a `note` saying so. Re-grading them is its own commit because it
changes the headline count (8 disclosed of 32 would fall to 6, unverified), and the Plus
row's Codex figure needs re-reading in the same pass.

**What held.** OpenAI's Codex five-hour table is unchanged (Sol 10-100 / 50-500 /
200-2,000) and has **gained a GPT-6 Astra row** at 5-45 on Plus, still scaling exactly
5× and 20× to the Pro tiers across all seven models. Perplexity Max's 10,000 credits a
month, the 100-credits-per-dollar conversion and the 15–70 credit task range are all
still published. Mistral's 150 Flash answers a day holds. Z.ai's three plans verify
exactly — allowances, credit formula, per-model multipliers and peak window unchanged.
**Note the Codex page has moved to `learn.chatgpt.com`**; the old developers.openai.com
URL redirects.

**Anthropic, re-read as B9 instructs — all three pages together, and nothing moved.**
The best-practices article still says the panel shows when the weekly limit resets *"for
Opus only and all other models"*; the Max article still calls it *"a weekly usage limit
that applies across all models"*. **The contradiction is intact and still unresolved.**
The negative claim re-verified too: the usage-and-length-limits article contains *weekly*
**zero** times. The 5×/20× wording is unchanged and still session-only. **New, and
deliberately not made into a window:** the Max article reserves the right to limit usage
*"in other ways, such as weekly and **monthly** caps... at our discretion"*. That names a
monthly cap as a reserved right, not as a limit they say exists — recorded in the row,
given no `unquantified_windows` entry. If *may* ever hardens to *do*, it becomes a third
window.

**Guard:** `check-auditor.js`, `check-prices.js` §11

## B2. The disclosure findings (prose)

**Goes stale silently**, because it's prose and no script reads English.

- `plan-limits.json` → `_meta.finding` — currently claims *exactly one* absolute
  consumer figure is published anywhere. **Re-derive it from the rows every pass.**
  Count the `disclosed` rows and make the sentence match; don't carry it forward.
- `plan-limits.json` → `_meta.disclosure_is_getting_worse` — append-only history
  of what was withdrawn and when.
- `student-access.json` → `_meta.finding` — same treatment (see C1).
- `pricing.html` → the Break even / Ceiling callout and lede copy.

## B3. Tokens-per-message archetypes

**These are assumptions, not measurements**, and they are the largest single lever
on every figure in the Break even column.

**Where:** `plan-limits.json` → `_meta.archetypes`. Round numbers chosen to be
legible. `audit.html` maps onto the same three archetypes so both tools tell one
story — they disagreed ~6× before 2026-08-08, and the dollar totals happened to
land close through offsetting errors, which is luck, not correctness.

**The fix, when it's available:** anchor to a real EcoMeter usage export (v2,
which carries billed input). The number to use is
`billed_input_tokens_per_day ÷ user_turns_per_day`. **Blocked on a shipped build**
— see H4.

**Until then:** never describe them as measured. Each pass should confirm the
"THESE ARE ASSUMPTIONS" comment is still in the file and still true.

## B5. Days-per-month (the Auditor's duty cycle)

**Added 2026-08-25, and it is an assumption of ours, exactly like B3.**

**Where:** `audit.html` → `ACTIVE_DAYS` — `rarely:4`, `fewWeek:12`, `mostDays:24`,
`manyDay:30`, `constant:30`. Nowhere else; it has no copy in another file.

**What it fixed:** the quiz asks volume "on a busy day", and the engine was
multiplying that by a flat 30 to get a monthly API bill. For anyone who isn't
daily that overstated the API side several-fold, which made every subscription
look better than it was — and `frequency`, the question that knows the answer,
fed nothing but the cosmetic level badge. Volume for **cap** checks is still the
busy day (a cap bites on your worst day); only the monthly bill and the
break-even comparison use the average.

**The direction that matters:** an unknown or unanswered frequency falls back to
**30, never lower**. Understating an API bill is the error that argues someone out
of a subscription that was actually the cheaper option — the same asymmetry A1
records for DeepSeek.

**`manyDay` and `constant` are both 30 on purpose.** They describe intensity
*within* a day, which the messages question already measures. If a future edit
makes them differ, that is a real change of meaning, not a tidy-up.

**The fix, when it's available:** the same one as B3 — a real EcoMeter export.
The export averages **per active day** but cannot say how many active days a month
there are, so this stays the reader's answer to give even on the connected path.
That is why the import resumes the quiz at the frequency question.

## B4. Does the Ceiling column still earn its place

**From 2026-08-08 to 2026-08-30 it computed for ZERO plans**, which was deliberate —
an empty column *is* the finding. **It now computes for three: the Z.ai GLM Coding
tiers, at $84 / $506 / $1,181 a month against prices of $18 / $80 / $168.** Those are
the first Ceiling figures the site has ever printed.

**Why they are honest, and what would make them not:**

- Every input to the credits→messages conversion is **Z.ai's own published figure** —
  the formula, the divisor, the per-model multipliers. Nothing is estimated. See
  `_meta.credit_conversion`.
- The **weekly** window binds, not the 5-hour one, by exactly **6.72×**. Reading only
  the 5-hour figure would have printed $567/mo against an $18 plan and called it 31×
  the price. **That number would have been the single most wrong figure on the site,
  and it would have flattered the provider.**
- Two assumptions are ours and **both make the ceiling smaller**: `cache_hit: 0` and
  `peak: true`. Z.ai's own table assumes a 95% cache hit and its token range's top end
  assumes all-off-peak credits at half price. `check-prices.js` §11 fails if either is
  flipped, because either would raise every ceiling on a discount the reader cannot
  verify.

**The size of that choice, measured, because "conservative" without a number is just a
word:** GLM Coding Lite is **$84/mo at 0% cache, $114 at 50%, $167 at Z.ai's own stated
95%** — so the shipped figure is roughly **half** what Z.ai's own assumption would
produce. This is the one place the column is deliberately not an upper bound: a Ceiling
is supposed to be the outer edge of possible, and ours is the low end of it. That is
the right direction for this project, but **it is a real understatement and should be
stated as one, not defended as precision.** If a reader's actual cache hit is ever
knowable (an EcoMeter export would do it), this is the field to revisit.

**Check each pass:** the figure is nearly **archetype-independent** ($82–$85 for Lite
across light/standard/heavy), because credits and dollars are near-proportional at
Z.ai's own rates. That stability is the strongest evidence it is a real number rather
than an artefact of our token assumptions — **if a future re-verify sees it swing
widely by archetype, something has broken in the conversion, not in the plan.**

**The residual drift is itself a small finding:** Z.ai's credit multipliers weight
output slightly *less* against input than its own API prices do (6.9/24 vs 1.4/4.4),
so long-output use is marginally better value on the plan than on the API. It is worth
about 4% across the archetype range and is not currently stated anywhere user-facing.

**Still zero for everyone else, and that is still the finding.** Nobody else publishes
an allowance that bounds a whole plan.

## B10. Anthropic's five-hour cap is MEASURED, and the limit is not the bill (added 2026-09-02)

**Instrument: `scripts/measure-claude-limits.js`. Protocol and full working:
[`MEASURE-CLAUDE-LIMITS.md`](MEASURE-CLAUDE-LIMITS.md), rebuilt the same day.**

**The 2026-09-01 protocol named the wrong tool.** It said to pair panel readings with an
**EcoMeter export** — but EcoMeter watches the claude.ai DOM and **Claude Code usage never
touches a browser**. On a Claude Code account that export measures nothing that is burning
the limit. The right instrument was already on disk: `~/.claude/projects/**/*.jsonl` records
every API request with exact input / cache-write (5m and 1h split) / cache-read / output
counts. **Caching stops being the protocol's headline caveat and becomes a measured field.**

**A 429 is a 100% observation and needs no percentage reading at all.** Six exist in the
transcripts, all pure Opus 5; `resetsAt − 5h` gives each window's exact start. Five survive
the contamination test.

**The finding: the meter is not the invoice.** Six observations of one cap that disagree by
3.8× in raw tokens are six observations of the wrong unit. Grid-searching for the unit in
which they agree gives `input + cache_write + α·cache_read + β·output`:

| unit | spread |
|---|---|
| raw tokens | 3.84× |
| API dollars | 2.12× |
| **fitted, α = 0, β = 7.75** | **1.25×** (CV 8.3%) |

- **Cache reads weigh ZERO.** Forcing them to their billing weight of 0.1 — with β
  re-optimised in their favour so the comparison is fair — degrades the fit to 27% CV.
  **Re-sent context is close to free against the limit**, the opposite of what a naive
  token model says, and the opposite of what our own cost model assumes for billing.
- **Output weighs ~8×, against 5× on the price list.** Range 4.3–15 on this sample.

**FIVE-HOUR CAP = 3.09M units** (n=5, spread 1.25×). The same windows span **$35–$74** of
API-equivalent billing, which is why no dollar figure is quoted as *the* cap.

**It predicts out of sample**, which is the reason to believe any of it. Four checks, none of
them fitted: mid-scale levels of **18% vs 17%** and **45% vs 43%**, and caps of **3.43M** and
**3.21M** back-derived from 12- and 14-point moves against the fitted 3.09M (+11%, +4%). On
the first level, raw tokens would have said 4% and API dollars 13%.

**⚠️ Two counting traps, both live, both found by being wrong first.**
1. **The transcript writes one assistant message once per content block**, every copy
   carrying the identical complete usage object. Summing lines over-counts. Dedupe on
   `message.id` — not `requestId`, not lines. **Claude Code's own usage panel gets this
   wrong**: its token rows show the summed figure (Input 122 / cache read 6M / cache write
   235.9k) where the truth is 56 / 2.85M / 104k, while its **Cost row shows the deduped one
   and matched us to the cent ($3.27)**. That cost agreement is what validated the parser.
   Never quote the panel's Breakdown as token counts. **⚠️ And never "correct" for the
   over-count either — the factor is the mean content-blocks-per-message and therefore
   varies with how tool-heavy the work was: 2.1–2.6× on tool-dense stretches, 1.2–1.7× on
   long prose, same session, same day.** **Also check the client version**, which the copy
   report prints: `1.44121.1` rendered Output as 186 / 361 / 555 — wrong by three orders of
   magnitude while every neighbouring row over-counted consistently — and `1.44121.2` fixed
   it (191.2k against an actual 138.5k).
2. **Anthropic rounds a window's reset up to the next 10-minute mark**, so `resetsAt − 5h`
   can precede the true first request by up to ten minutes. A larger gap means unseen usage
   opened the window. One of six samples failed at 83 minutes and is dropped, not averaged.

**⚠️ SCOPE: VIOLATED, MEASURED, AND THE OLD CONFIRMATION IS RETRACTED (2026-09-05).** This
reads one machine's Claude Code transcripts. claude.ai, mobile or a second machine count
against the same meters and are invisible here, biasing every cap **downward**; Claude Code's
panel says the same of itself — *"this machine only, excludes claude.ai"*. B10 used to rest on
**"Rory confirmed on 2026-09-02 that Claude Code on one machine is all he uses"**, called here
"the only reason these figures are quotable at all". **That confirmation was wrong.** Asked
again on 2026-09-05, after the quiet column turned a single anomaly into a four-interval
pattern, the answer was **claude.ai and the mobile app are also in use**.

So this is no longer a caveat with a mitigation attached. **Every cap in B10 is a contaminated
floor by measurement**, and nothing here may be quoted as a figure for Claude Pro — only as a
lower bound on one account's, seen through a partial window. **The five-hour cap survives
better than the weekly** (a 429 is a 100% observation and the contamination test already drops
windows opened by usage we cannot see — one of six failed and was excluded); the weekly has no
such anchor and is hit hard. **The fitted unit is barely touched**, because α and β come from
the ratio *between* windows and browser use would have to be systematically cache-read-heavy
to move them. **Any future run states "no claude.ai, no phone" as a precondition** — it costs
nothing and it is what makes a bracket mean what it says. **And EcoMeter is the missing half:**
the tool this protocol correctly rejected for measuring Claude Code is exactly right for the
browser, so the two are complementary rather than rival. Neither sees the phone.

**USE THE COPY BUTTON, NOT A SCREENSHOT.** The usage panel's copy icon emits exact percentages
*and exact reset instants* — `session-0: 4% (resets 2026-09-03T02:50:00.618709+00:00)`,
`weekly_all-1: 8% (resets 2026-09-05T06:00:00.618731+00:00)`, plus a **Local activity** request
count. **That count validated the parser exactly: 72 (24h) and 2138 (7d), both matching the
`message.id` dedupe to the request.** So the app counts requests right and tokens wrong — it
dedupes for the activity line and not for the Breakdown, which settles which side trap 1 is on.
The `-0`/`-1` indices also imply a *list* of meters, so a third one would show up here.

**⚠️ An exact reset instant is a DETECTOR for unseen usage, and it fired immediately.** A
five-hour window opens on its first request, so `resets − 5h` names a moment something was sent.
The 22:08:50Z report puts a window open at **21:50Z**; the transcripts hold **nothing between
20:25:06Z and 22:09Z** — no requests, no sidechains, no file writes. 4% (~124k units) we did not
spend. **Until that is explained the one-machine scope is unproven and every cap here is a
floor, not a centre.** Ask Rory: phone, browser, second machine, Claude Code on the web?

**The weekly is NOT solved, and must not be published yet.** Best estimate **~10.2× the
five-hour cap, band 8.1–13.6**, from a four-point move (31.5M units, readings C→F) — and that
is a **floor**, because the unseen usage above sits inside the interval.

**⚠️ 2026-09-05: it is worse than a floor — it is a floor dragged down by contamination, and
the scope caveat is now CONTRADICTED rather than merely unproven.** The script reports, per
pair, the longest stretch with no request in the transcripts at all, and the readings sort
monotonically by it: **11m quiet reads 13.3×, 104m reads 12.8×, 197m reads 7.3×, 317m reads
3.1×**. Unseen usage can only bias a pair *downward* — the bar moves on usage we did not see
and we divide the usage we did see by that larger move — so **the maximum across pairs is the
estimate and the mean is meaningless**; the script now says so and names the offending pairs.
The loudest case came from pairing the 2026-09-03T03:31 baseline, which had been set aside as
"a starting line, not a data point": 18 requests in a five-minute burst, then **nothing for
5h17m while the weekly climbed four points**. Rounding cannot rescue it (even a three-point
reading gives 13M, 2.4× below C→F) and the transcripts are not at fault — the copy report's
own Local activity count of 4637 straddles our parse exactly (4631 at 03:31:10Z, 4639 at
03:33:10Z). **Roughly 0.9M units were spent somewhere this machine cannot see, in one night.**
The cleanest pair on record (C→D, 11 minutes quiet) reads 13.3×, but it is a one-point move
so its honest band is 6.7× to unbounded. A clean pair and a tight pair are not the same thing
and we have neither together.

**Derive the weekly from Δ between two readings, NEVER from cumulative usage since a stated
reset.** A Δ needs no window start, which is what makes it immune to the item below.

- **Parked at Rory's direction 2026-09-02: the weekly bar reset on a TUESDAY**, and Anthropic's
  Max-plan article says it cannot — *"The weekly limit resets at a fixed time each week that is
  assigned to your account. Your reset day and time stay the same regardless of when you start
  using Claude."* Two independent methods date it to within eleven minutes: the observed
  **43% → 2%** drop brackets 2026-09-01 17:00–20:05Z, and back-solving the measured cap lands at
  **2026-09-01T20:16Z**. Cause unknown — a credit top-up, a plan change, an Anthropic-side
  adjustment, or docs that differ from behaviour. **Recorded, not pursued, and nothing about it
  may be published until someone establishes which**: "Anthropic's docs are wrong" and "the user
  bought credits" are one question apart and only one is a finding.

**⚠️ PRO ONLY, and the ratio does NOT transfer — Anthropic's own wording is the evidence.**
The Max article quantifies the multiplier on **one** meter: *"Max 5x provides five times more
usage **per session**"*, *"Max 20x provides 20 times more usage **per session**"*, and then
*"Max plans **also** have a weekly usage limit"* — introduced separately, with no multiple, no
size, and no stated relation to the 5×/20×. If the weekly does not scale with the session, our
Pro ~10.2× becomes **2.0× on Max 5× and 0.5× on Max 20×**, and **a ratio below 1 means the
weekly is exhausted before one five-hour window can be filled.** The truth lies between "scales
identically" and "does not scale", and nothing published narrows it. **This is sayable today
without measuring a Max account: Anthropic quantifies the multiplier on the window that clears
itself in five hours and leaves the window that governs your month unquantified, in the same
paragraph.** The same paragraph also reserves further meters — *"we may limit your usage in
other ways, such as weekly and monthly caps or model and feature usage, at our discretion"* —
so even the two-meter picture is not guaranteed complete.

**THE REJECTIONS SELF-LABEL, and that is the route to the weekly (found 2026-09-05).** Every
429 carries a `quotaLimits` object that had been sitting in the transcripts unread:
`{"rateLimitType":"five_hour","overageStatus":"rejected","overageDisabledReason":
"org_level_disabled","isUsingOverage":false,"resetsAt":…}`. Three consequences.
**(1)** All seven rejections say `"five_hour"`, so "these are five-hour observations" is now
read off the record instead of assumed — the five-hour fit's load-bearing premise is
confirmed. **(2) A weekly 429 would announce itself**, and would be a 100% observation of
the weekly cap with **no percentage rounding at all** — the weekly could then be read exactly
the way the five-hour was. That is the cheapest route left and it costs nothing but waiting;
the script used to discard non-five-hour rejections silently and now shouts about them.
**(3)** `isUsingOverage: false` on all seven means no paid credit inflated any window, so
each is an observation of the plan and not of a purchase — which also **weakens the
"credit top-up" explanation for the parked mid-week reset** below, without killing it.
**Dead ends checked the same day, recorded so nobody re-treads them:** `~/.claude/.claude.json`
and its five rotating backups carry no utilization; `quotaLimits` rides only on rejections,
never on a successful response. The copy button is still the only source of levels.

**Tick brackets are BUILT and TESTED, and the protocol's price is now measured.** Percentage
quantisation was the only error term left. Between the instant the bar turns v−1 → v and the
instant it turns v → v+1 exactly one point is spent, so the estimator brackets it —
`capLo = 100 × units(first sighting of v → last sighting of v)` and
`capHi = 100 × units(last sighting of v−1 → first sighting of v+1)` — assuming nothing about
how the product rounds, and combining several brackets by intersection. **When they do not
intersect it reports a contradiction rather than averaging**, because a lower bound above an
upper one means either unseen usage or a wrong α/β.

**⚠️ The precision table is a SIMULATION, not a measurement of Anthropic** — the real
2026-08-24 → 09-01 token stream replayed against a *hypothetical* 31.5M cap, asking only how
tightly the estimator could recover it. Glancing every 30 min gives 14.6× and is useless;
15 min 2.34×; 10 min 1.54×; 5 min 1.18×; **3 min 1.06×**, and below three minutes nothing
improves because the floor is set by how far apart the *requests* are, not the glances.
**Six ticks is the target, not two:** two consecutive ticks read a median 1.46× and can be as
bad as 6.05×, six read a median 1.22× worst 1.47× — already better than the 8.1–13.6 band we
have. Across all 33 pairs, 32 triples, 31 quads and 29 six-runs, **every window contained the
true cap**; the method varies in tightness, it does not lie.

**Guarded by `scripts/test-limit-ticks.js` — 24 assertions, every one fault-injected.** It
runs the estimator against a cap it already knows, then breaks each assumption in turn:
20% of usage hidden off-machine makes the bracket land *below* the truth (the scope caveat,
made mechanical); a mid-run reset and a changed reset instant each split the readings so no
bracket spans them; a bar advancing slower than the unit model predicts is caught as a
contradiction — **the one failure the five-hour fit cannot catch on its own**; a level
glimpsed once yields no bracket rather than a confident-looking one. It prefers Rory's real
transcripts and falls back to a **seeded synthetic stream**, so it is not a test that only
runs on one machine — it is wired into `validate-site.yml` alongside the other guards.

**⚠️ The 2026-09-03 anchor has EXPIRED and a fresh window is open.** That baseline
(`weekly_all-1: 12%`) sat in the window that ended **2026-09-05T06:00:00Z**, so it can no
longer be paired with anything. The good news buried in that: the next run starts from an
almost-empty bar. **What the instrument now lacks is readings, not machinery.**

**A contrast worth keeping, and B9 supplies the other half.** Z.ai's credit multipliers
weight output *less* against input than its own API prices do (4.9× vs 5.5×), so long-output
use is marginally better value on its plan than on its API. Anthropic's limit weights output
*more* than its price list (~8× vs 5×). **The only two providers whose limit unit is knowable
lean in opposite directions**, so "the plan's unit tracks the price list" is not a safe
default for the seven we cannot see.

**Not yet in `plan-limits.json`, deliberately.** Nothing here has moved a shipped number.
When it does, it lands as `provenance: "measured"` (a value that does not exist yet) with
sample size, date, model and the one-account scope attached — and **displayed on
`pricing.html` before it is ever allowed near the Auditor's `cap` fit test**, per B6.

**⚠️ 2026-09-06 — A SEVENTH WINDOW LANDED AND THE FIT GOT WORSE, NOT BETTER. The 3.09M
above is stale; do not quote it without reading this.** A new 429 on **2026-09-05T11:00**
(still `rateLimitType: "five_hour"`, still no overage) refits the model to:

| | 6 windows to 2026-08-30 | 7 windows, incl. 2026-09-05 |
|---|---|---|
| output weight β | 7.75 | **18** |
| spread | 1.25× | **2.24×** |
| CV | 8.3% | **23.4%** |
| **five-hour cap** | **3.09M** | **5.05M** |

_(Both columns are the SUPERSEDED mean-spread estimator, kept to show what went wrong.
The envelope estimator that replaced it the same day gives β 8.2 and a cap of ≥3.58M on
all seven windows, and does not move when the seventh is added — see below.)_

**The new window is tiny — 96 requests, $16 of API-equivalent, against $35–$74 for every
other one.** A 429 at a fifth of the usage is what a window looks like when most of it was
spent somewhere this machine cannot see, which since 2026-09-05 we know happens on this
account. **The existing contamination test cannot catch it:** `unseenMin` checks only the
gap before the window's FIRST visible request, and this window scored a clean 3 minutes.
Contamination arriving *mid-window* is invisible to it.

**Do not fix this by dropping the sample.** The principled reading is the one the quiet
column already forced on the weekly: **every 429 is a LOWER bound on the cap**, because
unseen usage can only ever make the visible units too small. So the estimator should fit
the **upper envelope** of the windows, not minimise spread across their mean — and a
window far below the others is a contamination detector rather than evidence of a smaller
cap. Minimising CV across a contaminated sample is what dragged β from 7.75 to 18.

**IMPLEMENTED 2026-09-06, and both findings survived the rebuild** — which is the main
reason to believe them, since the method moved underneath them and they did not.

**The cap is now `max_i units_i`, and nothing is discarded.** A contaminated window sits
below the envelope and its distance below estimates what was spent off-machine. The
`unseenMin` exclusion is gone: the 83-minute window is back in, sitting 28% short.
**β is fixed by RECONCILING TWO INDEPENDENT FAMILIES** rather than by internal spread —
the rejections give a cap, the panel deltas give a cap, and β is where they agree
(**0.0% at β = 8.2**, within 2% over **6.8–10.1**). β from the rejections alone is
worthless: on the same seven windows minimising CV says **21.5** and minimising one-sided
shortfall says **4.75**.

**FIVE-HOUR CAP ≥ 3.58M units** (band 3.17M–4.14M). Per-window shortfall below the
envelope — an estimate of off-machine usage — runs **0% / 8% / 11% / 14% / 20% / 28%** and
then **56%** for 2026-09-05, i.e. this account's transcripts see 80–90% of a good window
and under half of a bad one.

**⚠️ α IS NOW IMPOSED AT 0, NOT FITTED, and that correction came out of testing the
estimator rather than from the data.** Cache reads run 16M–111M per window against 0.9–1.7M
of cache write and 0.14–0.30M of output — one to two orders of magnitude larger — so a hair
of α swamps the unit and buys agreement for free. Left free, the search wandered to α = 0.04
on synthetic data with a known answer and returned a β less than half the truth. **α coming
back 0 on the real rejections was partly luck.** The claim now rests on evidence beside the
fit: a free one-sided search does put it at 0 and holds it there when the contaminated
window is added; at the billing weight of 0.1 the two families disagree by **36%** instead
of 0.0%; and the one exact-agreement branch off zero needs α = 0.02 with **β = 36**, output
weighing seven times the price list, which is a degeneracy and not a rival answer.

**⚠️ THE ">=" IS CONDITIONAL AND THE CONDITION IS UNMET HERE.** Measured on synthetic
samples with a known answer: at the true β the envelope never exceeds the truth; with one
clean window AND one clean panel delta the fitted cap never exceeds it; **with nothing clean
in either family it overshoots in about a third of samples, badly, and the β band does not
rescue it.** We do not know that any window on this account is clean. **A clean run — browser
and phone untouched — is what earns the lower bound**, and until then 3.58M is a figure with
a condition attached, not a floor.

**⚠️ AND THE OUT-OF-SAMPLE CHECK IS GONE.** B10 used to lean on it: the old fit used only
429s, so the panel levels (18% vs 17%, 45% vs 43%) were genuine predictions. **The new fit
consumes those deltas to identify β, so they are inputs now, not tests**, and "the two
families agree to 0.0%" is the criterion being satisfied rather than evidence. Restoring a
check is cheap — predict the next 429 or the next panel delta *before* adding it. **Do that
before quoting the cap as anything but a floor.**

**Guarded by `scripts/test-limit-envelope.js` — 20 assertions, in CI.** It recovers a known
cap, a known β and each window's hidden fraction exactly; checks the fit refuses to move
when a badly contaminated window is added; and **requires the superseded mean-spread
estimator to FAIL that same test**, because a change nobody can demonstrate the need for is
not an improvement.

**Re-verify:** re-run the script after any new 429; every rejection is a free extra sample —
**but check the spread and CV, not just the cap.** A new sample that widens the spread is
telling you the sample is dirty, not that the model needs a bigger β. If a re-fit ever moves α off 0, the "re-sent context is
free" claim must come down everywhere it has been repeated. **Check the `rateLimitType` line
in the output every time** — the day it stops reading `"five_hour"` for all of them is the
day the weekly becomes directly measurable. And run `node scripts/test-limit-ticks.js`
before believing any bracket the script prints.

## B9. The "Longer window" column (added 2026-09-01)

**A sixth column on the subscriptions table, answering two questions per plan: is
there a window longer than a day, and does it bind harder than the short one.**

**The ratio is computed in the cap's OWN unit** — credits against credits, messages
against messages — so it never touches the token model and inherits none of its
assumptions. It is a pure statement about two numbers the provider published.

**Six states, and the boring ones carry the most weight:**

| State | Rows | Reads |
|---|---|---|
| `ratio` | 3 (Z.ai) | **6.7× tighter** + both figures |
| `sized` | 5 | the long window, published, with nothing comparable to set against it |
| `named` | 12 | *weekly — not published* |
| `none` | 15 | *none published* + **the date it was read** |
| `unchecked` | 3 | *not checked — our gap, not their silence* |
| `unknown` | 1 (DeepSeek) | *not established* |

**`sized` fell 2 → 1 and `none` rose 10 → 11 on 2026-09-19**, and not because the
engine changed: ChatGPT Go's five-hour Thinking figure was **withdrawn** from OpenAI's
pricing page, so the row that used to publish a sized window now publishes nothing.
Microsoft's three figures went the same week (see B1). The table is guarded precisely
so a withdrawal shows up here as a number rather than as silence.

**These six counts are guarded** (`test-auditor.js` §8) because the first version of
this table was written from a mid-build snapshot and was wrong in three of six rows
by the time the work finished — the stale-number bug, committed inside the entry
documenting a stale-number guard. The three `unchecked` rows are the free tiers of
Anthropic, Perplexity and Z.ai: providers the 2026-08-31 survey did not re-sweep.
**They are the whole to-do list for the next pass.**

⚠️ **`none` and `unchecked` are different claims and must stay that way.** "None
published" asserts something about a provider; it may only be rendered where a
`window_check` records the date and the pages. Everything else says we have not
looked. This is the ⚪-versus-🔴 rule from E1g applied one column over, and
`test-auditor.js` §8 fails if a `none` ever appears without sources behind it.

⚠️ **Two windows are only comparable when they bound the SAME THING.** Microsoft
publishes 25 agent tasks a month and 15 minutes of Vision a day; dividing one by the
other yields a confident number about nothing. The unit AND the scope must match, and
the guard fails if that check is loosened. That row renders as `sized` with the
reason stated instead.

**`window_check` is provider-wide.** The survey read provider pages — `x.ai/pricing`
covers every SuperGrok tier — so a check recorded on one row speaks for its siblings.
An unscoped check wins; a scoped one (`"ChatGPT chat surfaces"`) is the fallback.
Safe because any plan with a long window of its own resolves before the check is
consulted, which is why Microsoft 365 Premium never inherits Copilot Free's entry.

### 2026-09-06 — Anthropic names TWO weekly limits, and the multiplier covers neither

**Read at source the same day, both pages current.** The column gave all three paid
Claude rows one flat cell — *"weekly — not published · Anthropic says it exists and never
sizes it"*. Two things Anthropic **does** publish were missing from it.

**(1) There are two weekly meters.** The usage-limit best-practices article says the panel
shows *"when your plan's weekly usage limit resets **for Opus only and all other models**"*
— naming Pro, Max, Team and seat-based Enterprise in the same sentence. `plan-limits.json`
had carried this since 2026-09-01 as an **open question**: it inferred a sibling meter from
the *"Weekly · all models"* label and deliberately declined to assert it. **Anthropic has
now asserted it**, so it stops being our inference and becomes their disclosure. Both rows
render as `2 weekly limits — neither sized`.

**⚠️ Anthropic's own two pages disagree on how many weekly meters exist**, and both are
current: the Max article calls it a single limit *"that applies across all models"*, the
best-practices article says it resets *"for Opus only and all other models"*. Recorded
both rather than the tidier one. **And the product does not match either:** the one Pro
account we have read showed exactly two meters — `session-0`, `weekly_all-1` — with no
Opus sibling on 2026-09-02 and 2026-09-03. So the docs over-describe Pro, or the meter
appears conditionally. **Unresolved, and recorded as unresolved.** A Max account or heavier
Opus use on Pro would settle it; see B10, where the copy-report parser now shouts if a
third meter ever appears.

**(2) The 5×/20× multiplier covers the SESSION and nothing else.** *"Max 5x provides five
times more usage **per session**"*, then immediately *"Max plans **also** have a weekly
usage limit"* — introduced separately, with no multiple and no size. The Max cells now say
so directly: **"the 5-hour window is a stated 5× Claude Pro's · the weekly one carries no
stated multiple"**. That is the honest answer to the question Z.ai answers with 6.7×, and
**the asymmetry is published, not inferred.**

**⚠️ A GUARD CAUGHT A REAL REGRESSION, and the near-miss is the lesson.** Labelling the
weekly `scope: "all models"` made `audit.html` **drop the caveat entirely** — because both
`audit.html`'s `unquantifiedWindow()` and `check-auditor.js` §18 treat *any* `scope` as
narrowing the window to one product surface. That is right for OpenAI's Codex-only weekly
and exactly wrong for a phrase meaning the opposite. **Both now test for plan-wide wording
(`/^all(\s+models?)?$/i`), and the predicate is a TWO-COPY FACT** — if one moves and the
other does not, §18's two-way diff is what catches it. Do not "simplify" either copy.

**Claude Free deliberately left as `not checked`.** Anthropic's weekly sentence enumerates
only the paid plans, and rendering `none published` for Free would put an absence in their
mouth on the strength of a list Free was never in. Closing it needs a deliberate read of
Free's own pages, which nobody has done.

**Citation drift, checked and still sound.** `plan-limits.json` cites
`support.anthropic.com/…/11647753-understanding-usage-and-length-limits`; the article has
been **retitled** to *"How do usage and length limits work"* and the old slug now takes two
301s to reach it. It still resolves. **The negative claim attached to it was re-verified
2026-09-06 and holds: zero occurrences of "weekly" in the current text**, which is why the
weekly disclosure is sourced to the best-practices article instead.

**Re-verify:** the 6.72× is pinned by `test-auditor.js` §8 and quoted in B4, B8,
PROJECT-CONTEXT and two commit messages. If Z.ai changes either cap, that number moves
and every one of those copies is stale — the guard will say so. **For Anthropic, re-read
both pages together** — the contradiction above means checking only one will make the
other look settled.

**Known cosmetic limit:** the subscriptions table is now 1,184px wide on a 375px
phone. It scrolls inside `.tablewrap` and the page itself does not overflow, which is
correct behaviour, but it is a long drag. The Ceiling column (398px) is the widest and
predates this one. If it needs fixing, fix it there.

## B8. The window survey — all nine providers, asked the same question (2026-08-31)

**The question nobody had asked: does this provider name a usage WINDOW, and does it
size it?** That is not the allowance question. Anthropic proves it: 🔴 on allowance
and it still states a weekly window. Before this pass, four of nine providers had
window data and three of those four had arrived incidentally.

| Provider | Window named? | Sized? | Read at source |
|---|---|---|---|
| Z.ai | 5h + **7d** | **both, in credits** | ✅ |
| OpenAI | 5h + **7d** (Codex only) | 5h yes (ranges), 7d **no** | ✅ |
| Anthropic | 5h + **7d ×2** | neither | ✅ |
| Google | 5h + **7d** | neither | ✅ |
| Perplexity | **7d** + 30d | 30d yes (credits), 7d **no** | ✅ |
| Microsoft | **1d + 30d** | yes, per feature | ✅ |
| Mistral | **1d** | yes, one feature | ✅ |
| xAI | **none** | — | ✅ |
| DeepSeek | **⚪ unknown** | — | ❌ could not read |

**Five of nine name a weekly or monthly window. Only Z.ai sizes the long one.**

**Updated 2026-09-06 — Anthropic names *two* weekly windows, not one** (Opus-only and
all-models), and sizes neither; see B9. That makes it the only provider on this table
admitting to more hidden meters than it has ever sized, and the count is still a floor —
the same Max paragraph reserves *"weekly and monthly caps or model and feature usage, at
our discretion"*.

### The three corrections, all against the provider

Same direction as the 2026-08-29 pass, and that is now a pattern rather than an
incident: **when this project is wrong about disclosure, it is wrong by understating
what the provider published.** Disclosed plans went 5 → 10 of 31.

- **OpenAI** publishes a per-model, per-plan table of local messages per five-hour
  window for Codex (Sol 10–100 on Plus, 50–500 Pro 5×, 200–2,000 Pro 20×), a
  credits-per-1M-tokens rate card with cached rates, and "GPT-5.6 usage averages
  5–30 credits per message". **It also names a weekly window twice** — hedged on the
  pricing page ("Additional weekly limits may apply") and unhedged in the help
  centre (a banked reset "refreshes your 5-hour and weekly Codex usage windows").
  **All of it bounds Codex, not chat** — the ChatGPT Free FAQ and Pro tiers article
  name no window at all. ⚠️ **It is also the only place OpenAI has quantified the
  base its "5×/20× more usage" marketing multiplies:** the Pro columns are exactly
  5× and 20× the Plus column.
- **Microsoft** publishes Agents 25 tasks/month, Vision 10/10/15 min/day, Voice
  30/30/60 min/day, and 60 AI credits/month on Personal and Family — then makes
  Chat "Extensive use" and Premium's credits "Extensive usage beyond standard credit
  limits". **Quantified to the minute everywhere except the thing you upgrade for.**
- **Mistral** publishes exactly one absolute figure — "Flash answers: 200 / day on
  Team vs. 150 / day on Pro" — **in an FAQ answer to a different question**, while
  the plan comparison table it built for comparing plans is relative throughout.

### The two that did not move, and why they are different

- **xAI is 🔴 and read at source.** Three pages (`x.ai/pricing`, `x.ai/grok`,
  `help.x.com` X Premium). Every reference to Grok volume is relative AND unwindowed
  — "higher rate limits", "increased usage limits on Grok" — no base, no period, no
  reset. **Of nine providers it is the only one naming neither a number nor a
  window.**
- **DeepSeek is ⚪ and that is a correction to US.** Its allowance cell had been
  graded 🔴 off the shared aggregate sentence, never off a DeepSeek page. Checked
  properly: `deepseek.com` renders as a JS shell (599 chars to a plain fetch),
  `chat.deepseek.com` returns an empty 202. **The readable API doc covers per-account
  CONCURRENCY, which is not a consumer usage window and must not be quoted as one.**
  To close it: open `chat.deepseek.com` in a logged-in browser.

### Tooling notes for the next pass

- **`curl -sL -A "<browser UA>"` reached help.openai.com fine.** The standing note
  that OpenAI docs 403 applies to WebFetch, not to curl. Worth knowing before
  reaching for the browser.
- **Retry once.** `help.x.com` served a Cloudflare interstitial on the first request
  and the real page on the second. Check `<title>` before trusting a body.
- **microsoft.com blocked curl outright** ("Your request has been blocked"), but
  `support.microsoft.com` did not. A blocked host is not a silent provider — try its
  other hosts before recording anything.
- **Read the primary source even when a search result summarises it.** The search
  summary for Microsoft was roughly right and would still have cost us the exact
  per-day figures, which is what makes the cell worth anything.

**Re-verify:** OpenAI's Codex table is on a developer page that changes often, and
the weekly window is the thing to watch — if OpenAI ever sizes it, that is the first
whole-plan weekly figure from a Western provider and it moves B4, B6 and this entry.

**Guard:** `check-prices.js` §11 (window/scope shape and sources), `check-auditor.js`
§18 (scoped windows are excluded from the Auditor — see below), `check-transparency.js`
§4b (the allowance counts).

⚠️ **A scoped window must NOT reach the Auditor.** OpenAI's weekly window is real and
bounds Codex; the Auditor prices chat. Repeating it at a Plus subscriber asserts about
a surface the tool does not measure — the same category error as pricing a whole plan
off a feature sub-limit. `unquantified_windows[].scope` is what suppresses it, in both
the live resolver and the guard. `pricing.html` covers every surface and does show it,
with the scope named.

## B7. Credit allowances — valued, not turned into ceilings (added 2026-08-31)

**Two providers publish enough to say what a credit is worth, and they publish
different things.** The distinction is the point, and it is labelled on the page:

| Provider | What they publish | Our figure | Provenance |
|---|---|---|---|
| Perplexity | "100 credits equals $1" | **$0.01/credit** | **published** |
| Z.ai | credit multipliers + per-token rates, never the rate between them | **~0.20 cents/credit** | **derived** |
| Poe (2026-10-13) | "$30 per 1M points" **and** a per-bot rate card in points | **$0.00003/point** | **published** |

**So a Perplexity credit is worth about 5× a Z.ai credit.** That is the finding, and
it is why the panel says *credits are not a unit*: every provider mints its own and
the same word buys different amounts. Anyone comparing two plans that both quote
"credits" is comparing nothing until someone does this arithmetic.

**Perplexity Max's allowance is VALUED but gets NO ceiling, and that refusal is
load-bearing.** The 10,000 credits bound Computer, not the plan — `scope_limited:
true` — and Pro Search on Max is still marketed as unlimited. Pricing the plan off
one feature is the same error the ChatGPT Go refusal already prevents. What changed
on 2026-08-31 is only that refusing to compute a ceiling stopped being a reason to
withhold the number the provider *did* publish: **$100 of published value against a
$200/mo plan**, printed without calling it a ceiling.

**Source of truth:** `plan-limits.json` → `_meta.credit_conversion.<provider>`. A
block with `usd_per_credit` must carry `published: true`, the quoted `formula` and a
source; a block without one must NOT claim `published`. `check-prices.js` §11 fails
both ways — putting our arithmetic in a provider's mouth is the worst thing this
file could do, because it is the distinction the whole Transparency Index turns on.

**Re-verify:** Perplexity's conversion is worded "**Today**, 100 credits equals $1",
which is a provider telling you it reserves the right to change it. Re-read it, and
expect the dollar figure to move.

**Watch for:** the price comparison beside a valued allowance is deliberately shown
only for a **monthly** window. "$20 per 7d against an $18/mo plan" invites a
comparison between two different periods, and annualising the shorter window to fix
that would recreate the exact error B4's two-window ceiling exists to avoid.

## B6. Unquantified windows — the bias we label rather than guess (added 2026-08-30)

**Anthropic, Google and Perplexity each state that a weekly cap exists and none
publishes a number for it.** That makes every cap figure derived from a *shorter*
window a **burst rate**: right for a day, wrong for a week, and biased **high** — and
high on a cap flatters the plan.

This had been sitting in `plan-limits.json` as prose since at least 2026-07-28 ("A
weekly cap sits under the 5-hour window and binds first, so the limit cannot be hit
every day for 30 days") while `audit.html` shipped `cap: 144` — which is precisely
45/5h held every waking hour for thirty days. **The prose knew; the number didn't.**

**Source of truth:** `plan-limits.json` → `plans[].unquantified_windows[]`, each with
`window` / `stated` / `source` / `effect`. Sourceless entries fail `check-prices.js`
§11: an asserted absence is only as good as the fetch behind it (E1g).

**We do NOT invent the missing number, and this is the load-bearing decision.** The
Auditor's fit test reads `cap` to decide whether a tier is big enough, so guessing a
lower figure would push readers onto a **pricier tier on a number nobody published** —
the exact harm this project exists to prevent. The number stays; the claim attached to
it changes.

**Where it surfaces:**
- `pricing.html` ceiling cell — a third-party figure on a shorter window is labelled
  "a burst rate, not a sustainable one". Perplexity Pro correctly gets **no** such
  label: its third-party figure is already weekly, so there is no shorter-window bias.
- `pricing.html` math panel — the full provider statement, outside the ceiling block,
  because the plans that have an unquantified window are exactly the plans with no
  computable ceiling. The first draft rendered it inside and reached nobody.
- `audit.html` — fires only for readers at **≥24 days/month**, since a weekly cap
  cannot bite a four-days-a-month user. This is the one thing a per-day model cannot
  express: the same daily number is sustainable for one reader and not another.

### ⚠️ Anthropic METERS the weekly cap and shows you a percentage of it (observed 2026-09-01)

> **This is measurable, and there is a protocol for it: [`MEASURE-CLAUDE-LIMITS.md`](MEASURE-CLAUDE-LIMITS.md).**
> **Superseded 2026-09-02 — see B10.** The five-hour cap is now measured from 429s rather
> than estimated from a percentage, the weekly ratio stands at **~10×** (range 8.1–13.6×) against
> Z.ai's published 5×, and the instrument is `scripts/measure-claude-limits.js`. The old
> provisional **9× (7.2–12×)** rested on one 2% reading and an assumption that has since been
> contradicted: the weekly window did **not** run Saturday to Saturday.

**Seen in the Claude Pro usage panel, which no amount of page-reading would have
surfaced:** two live meters side by side — a *5-hour limit* with a countdown, and
*Weekly · all models* with a named reset (Saturday 02:00 local). **Both are rendered as
a percentage consumed. Neither ever states the denominator.**

**This sharpens the finding rather than softening it.** Anthropic is not failing to
quantify the weekly cap — it quantifies it precisely enough to render a live percentage
against it, several times a session. What it withholds is only the number that
percentage is *of*. **A consumer can watch themselves reach 43% of something they will
never be told the size of.** That is a design decision, not an omission, and it is the
clearest example on this file of the gap between *metering* and *disclosing*.

⚠️ **The label reads "Weekly · all models".** The qualifier implies a sibling meter
scoped to a subset — most plausibly a separate weekly budget for the priciest model.
**Not asserted:** only seen on Pro, no sibling visible there. **Check a Max account**,
where an Opus-specific weekly meter is the obvious candidate.

**Evidence quality:** one account, one moment, from a screenshot. It establishes that
the mechanism exists and what shape it takes. It establishes **nothing** about the size
of the cap, and no percentage from it is recorded in `plan-limits.json`.

**The structural point this confirms, and it needs no provider's numbers:** a week holds
**33.6** rolling five-hour windows. For the 5-hour cap to ever be the binding one, a
provider would have to set the weekly at 33.6× it. Z.ai — the only provider that
publishes both — sets it at **5×**. So the short window is a speed bump that clears
itself in hours, and **the weekly is the actual budget for anyone who is not bursting.**

**Re-verify:** if a provider ever *publishes* the weekly figure, this becomes a real
cap and the row moves to `caps[]`. Watch Anthropic's usage-limits article — it already
describes the mechanism, so quantifying it is one sentence away.

**Guard:** `check-prices.js` §11 (shape + sources), `check-auditor.js` §18 (the two
copies agree, both directions), `test-auditor.js` §6 (the caveat reaches `r.why`, and
stays quiet for the readers it cannot bite). All eight destructive paths validated by
reintroducing the bug.

---

# C. Student and teacher access

## C1. The routes

**Goes stale regionally and without notice.** Every route carries its own `as_of`;
anything older than a month or two needs a re-check.

**Source of truth:** `student-access.json` → `routes[]`, provenance one of
`disclosed` / `institutional` / `unverified` / `paused` / `none`.

**Read by:** `audit.html`, when the user says they're a student or teacher.

**Rule 2 matters more here than anywhere else in the repo.** Ask what the
redemption deadline was and whether it has passed. Do not ask whether an offer
exists — the internet will tell you yes for offers that closed months ago.

**Third-party sources are rejected on principle:** several quote Google AI Pro at
$28.99/mo when Google's own page says $19.99, and every site claiming a Claude
coupon code is selling something.

**Guard:** `check-auditor.js` (joins on `p`) — and since 2026-08-26 it also measures
**how old each `as_of` is**: a warning at 30 days, a hard fail at 60, plus the same
fail on `_meta.last_verified`. The "a month or two" rule had lived only in the file's
own caveats, which is exactly how the Google year got missed — a route saying *no offer
exists* has no `claim_by` to expire, so age is the only signal there is. Verified by
injecting both faults.


## C2. Known dated offers

_**Re-verified 2026-11-26, all six, at provider-owned pages** (prompted by `check-auditor` failing #93 at 69 days). **One change, against students: Mistral's $5.99 is now "valid for a maximum of 12 months" and only "if you haven't used Vibe (or Le Chat) before"**, so the headline, action and the tracker note in `prices.json` and `pricing.html` now say so; Mistral does not state the price after the 12 months. Unchanged and verbatim: OpenAI's K-12 Teachers line through June 2027, Anthropic's nine logos, Google's terms (claim by 2026-12-31, 18+, re-verify yearly, $19.99/$4.99 after), GitHub's free Copilot Student, DeepSeek's API-only pricing link. New but not an offer: OpenAI's "ChatGPT for Students" page, which only says "Try ChatGPT for free". CodePath is no longer mentioned on Anthropic's education page; the `also` line now says so. **Next due by 2027-01-25** (the 60-day guard), and **Google's claim window closes 2026-12-31**, after which `check-auditor` fails on `claim_by` and the Google route needs rewriting._

_All six re-verified 2026-08-24. Two changed, both in the direction that had been costing students money._

_**Re-verified again 2026-08-26** against provider-owned pages. No status changed — Google, GitHub and Mistral still `disclosed`, OpenAI and Anthropic still nothing for individuals — but three of our own lines were wrong and are fixed:_

- _**Google's excluded-countries list was hung off the wrong offer.** Bolivia, Albania, Canada, Macau, Hong Kong and Tunisia are excluded from the **international AI Plus** offer (footnote 3), not the US one — and that footnote excludes the US too. Our version implied a Canadian student could claim the international year; they are eligible for neither. New caveat in the file._
- _**SheerID was stated as fact for the main offer.** Footnotes 1 and 3 say only "Offer Terms apply"; SheerID is named in footnote 5, the YouTube bundle. Softened to "a school email address"._
- _**"Code completion is unlimited" on Copilot Student is not disclosed.** GitHub's plans page puts the 2,000-completions-a-month cap on Copilot **Free** and states no figure for Student. Removed; the newly documented "excludes third-party agents" added._

_Confirmed unchanged and verbatim: Google's 31 Dec 2026 deadline, payment method required, $19.99/$4.99 auto-conversion (blog.google, 19 Aug 2026); "Available for free to verified students, teachers, and open-source maintainers" (github.com/education/students); ChatGPT for Teachers free for verified U.S. K-12 educators through June 2027 (chatgpt.com/pricing FAQ); "Verified students can get Mistral Pro for $5.99 / month (normally $14.99)" (mistral.ai/pricing); still exactly nine institution logos on Anthropic's higher-education page, matching our named list. **DeepSeek re-checked 2026-08-27** (deepseek.com loaded on the third attempt after two navigation blocks): "Free access to DeepSeek", and the only pricing link on the entire site is API Pricing — there is no consumer plans page for a student discount to exist on. Row now carries a source, which a "none" finding should always have had, and all six routes are verified within the same week._


_Since 2026-08-25 a redemption deadline is a **field**, not just prose: `claim_by`
(ISO) plus `claim_label` on the route. `check-auditor.js` **fails once the date
passes**, the same way `check-prices.js` fails on an expired `promo.until` — so
the Auditor cannot go on advertising a dead offer, and its student copy composes
the date rather than hand-typing it. Add both fields to any new dated route._

_Since 2026-08-26 the **rendered page re-checks it too**: `offerLive()` in `audit.html`
is the single place the deadline is compared, and it governs the help text, the route
row (which flips to a `deadline has passed` tag and drops the call to action) and the
student line inside the recommendation card (which disappears). The CI guard only fires
when a build runs; the site is static and can be read long after one._

**2026-09-19 — all six routes re-verified, and for the first time nothing changed status.**
Google, GitHub and Mistral still `disclosed`; OpenAI and Anthropic still nothing for
individuals; DeepSeek still free anyway. Every figure confirmed verbatim at the provider's
own page: Google's 31 Dec 2026 deadline, payment method required and $19.99 conversion;
GitHub's *"free to verified students, teachers, and open-source maintainers"*; OpenAI's
*"free plan for verified U.S. K–12 educators through June 2027"*; Mistral's *"$5.99 /
month (normally $14.99)"*. Anthropic's logo wall is **still exactly nine institutions** and
the same nine — note the page now serves **18** logo files because they are light/dark
pairs, so a naive count doubles it and would have read as growth that did not happen.

**Two gaps closed, both on Google.** The student page is **no longer sign-in walled**,
which answers the open re-check question below: there is **no discounted rate after the
free year** — it converts to the full $19.99/mo, so the choice is cancel or pay full price.
And Google states two eligibility conditions we had never recorded, both of which a student
hits before any of our other detail matters: the US offer is for **college students aged
18+**, and **eligibility must be re-verified each year** to keep access. A second free year
is not automatic even for someone still enrolled.

**Worth setting against section B:** over the same month two providers *withdrew* published
plan limits, while every student offer held. The rot in this repo is not uniform, and
assuming it is would send the next pass looking in the wrong place.

| Provider | State | Re-check |
|---|---|---|
| Google | **RELAUNCHED.** 12 months AI Pro free (US) / AI Plus (140+ markets), SheerID, **claim by 2026-12-31** (now carried as `claim_by`, guarded). Status `none` → `disclosed`. | Does a *discounted* rate exist for after the free year? Landing page is behind a sign-in — **needs Rory signed in.** |
| GitHub / Microsoft | **PAUSE ENDED.** Free for verified students again, confirmed on github.com/education/students. Status `paused` → `disclosed`. | It is not Copilot Pro — auto model selection only, credit-metered chat. Re-check whether those limits move. |
| OpenAI | No individual student discount. ChatGPT for Teachers free for verified US K-12 educators **through June 2027**; ChatGPT Edu is institutional. Re-confirmed on openai.com. | Confirm the 2027 date each pass — the only forward-dated offer we carry. |
| Anthropic | Nothing for individuals; institutional only, and the institution list is not published. Re-confirmed on claude.com. | — |
| Mistral | $5.99/mo student rate, published on its own pricing page. Product now branded **Vibe**; plan key kept as the join. | Flagged `not_audited` (Mistral isn't in the Auditor yet). |
| DeepSeek | Free anyway; nothing to discount. | — |

> **The lesson this section exists to teach has an inverse, and the inverse is what bit us.** The file has warned since 2026-08-08 that *expired offers outlive themselves*. True — and it did not help, because the failure ran the other way. We checked Google carefully, correctly found the offer dead, wrote it down with sources, and the fact rotted anyway when Google relaunched. **A verified absence expires too.** A false negative is the worse direction here: it costs the reader money and it is invisible, because nobody publishes a correction when a discount quietly comes back. **Re-check the `none` and `paused` rows as hard as the live ones** — on this pass they were the only two that had changed.

## C3. Partner institutions

`student-access.json` → `partner_institutions` is **labelled examples and must
never be rendered as a lookup.** No provider publishes a complete list; Anthropic
shows nine logos with no terms and no directory, and Syracuse's own announcement
calls itself "one of the first", so the set is growing and any snapshot is stale
on arrival.

A partial list rendered as authoritative tells a student whose school is absent
that they can't get access — the opposite of true, and the exact failure this
project exists to prevent. `_meta.why_no_partner_directory` records the reasoning.
Don't "complete" the list.

**The highest-value advice on this page is not a plan comparison:** ask your own
university IT desk or library whether the school already pays for one of these.
It's free, takes a minute, and routinely goes unasked. Confirm that framing
survives any rewrite.

---

# D. The AI Clock

> **RETIRED 2026-11-12.** The clock is off the site (`ai-clock.html` is a notice) and `clock.json`, `roll-clock.js`, `check-clock.js` and `roll-clock.yml` are deleted. Nothing in this section is live; it is kept as history. Do not re-anchor anything.

## D1. `clock.json` anchor, levels and rates

**Goes stale by design** — it's a projection, re-anchored quarterly.

**Source of truth:** `clock.json` → `_meta.anchor`, `scenarios`, `rates`.

**Copy:** `ai-clock.html` → the `SCENARIOS` and `RATES` fallback block. Keep it in
sync when you re-anchor, so a failed fetch degrades to the same numbers rather
than to a silently stale year.

**Automation:** `roll-clock.yml`, 09:00 UTC on 1 Jan / Apr / Jul / Oct. **Rolling
is not re-anchoring.** The workflow advances the anchor and slides levels along
their own growth curves — mechanical, and it adds no new real-world data. The PR
body carries the checklist, and that checklist is the actual work:

- Tokens — latest Google / Microsoft / OpenAI disclosures
- Prompts — ChatGPT WAU × messages/day
- Electricity — latest IEA AI-specific TWh
- Capex — latest hyperscaler guidance
- Installed compute — latest Epoch AI H100e estimate
- Frontier training run — latest Epoch record FLOP
- Users — ChatGPT WAU / Gemini MAU
- Inference spend — **weakest link**; is it still a vendor-revenue proxy? (see D4)
- Growth rates — trim any multiplier reality has undershot

**Then update `_meta.reanchor_log` and `_meta.open_questions`.** They carry the
reasoning between cycles and are the only reason the last re-anchor was cheap.

## D2. Plausibility — now guarded

**Fixed 2026-08-24: `scripts/check-clock.js`.** This was the repo's oldest known
hole — `validate-site.js` checks that `clock.json` is well-formed, not that its
numbers are possible, and a capex level 35% above what four companies had
publicly guided passed cleanly for a quarter.

```bash
node scripts/check-clock.js
```

It asserts three things: `ai-clock.html`'s fallback matches `clock.json`; the
scenarios bracket the published totals recorded in `_meta.plausibility`; and no
single company's own disclosure is an absurd share of our world total. It was
validated by replaying the real bug — the pre-2026-08-08 levels fail it at capex
34.9% off and Google at 80% of all tokens on Earth. It's in CI.

**It covers capex and energy only, deliberately.** Those are the two counters with
a single authoritative worldwide total. Adding invented targets for tokens,
prompts, water, CO₂, users, compute or frontier would launder a guess into a
passing test — worse than no test. `_meta.plausibility.comment` says so, so nobody
"helpfully" completes the set.

**Still do this by hand:** the share bound is a floor, not a substitute for
judgement. Ask whether any single disclosed component takes an implausible share
of a total — that heuristic is what exposed the tokens error, and it generalises
to counters the script can't check.

**When the script fails, it can't tell you which side is wrong** — only that the
levels and the published figure disagree. Either reality moved (re-anchor) or the
levels are wrong (fix them). Resolve that by reading the source it names, never by
widening the tolerance.

**Maintaining the anchors:** at each re-anchor, update `_meta.plausibility.checks`
alongside the levels — a tolerance that passes because the target drifted with the
error is no test at all.

## D3. Page prose vs page numbers

`ai-clock.html` carries a dated narrative for every counter. Rule 4 applies hard
here — three of the four errors in the last re-anchor were prose contradicting the
data sitting next to it.

**Standing traps:**
- **The anchor date renders from `_meta.anchor` into `#anchor-date`. Never hardcode it again.** It was hardcoded as "Jan 1, 2026" and stale for a full quarter.
- Every `<dd>` names sources with dates. Re-read them against the current levels.
- The CO₂ copy must keep saying grid intensity is *part of what the scenarios bracket* — the levels imply 230/309/433 g CO₂/kWh, not a flat "~395–400".
- The fleet-size (">10 GW" vs Epoch's ~30 GW) and user-growth ("~2×/yr" vs ~1.3×) claims were both wrong in prose while `clock.json`'s own `_meta` had them right.

## D4. The counters that can't be verified

- **`frontier`** — no 2026 record training run is publicly confirmed; labs stopped
  disclosing training compute. Projected from Grok 4 (mid-2025) at 4.5×/yr and
  labelled on the page as the weakest number. **Don't quote it as sourced.**
- **`tokens` rate — CUT 5× → 4× at the 2026-10-01 re-anchor.** Google's first-party
  API went 16B → 22B tokens/minute in one quarter (Alphabet Q2 2026 call), ~3.6×
  annualised; its all-surfaces figure, 1.3 → 3.2 quadrillion/month Oct 2025 → May
  2026, is ~4.7×. Both under 5, both Google, one API-only — so 4 is a judgement
  between them. Forecasts to 2030 imply ~2.2×/yr. If the next disclosure annualises
  below 4, cut again.
- **`compute` rate — CUT 3.4× → 2.5× at the same re-anchor**, from Epoch's chip-sales
  CSV (`epoch.ai/data/ai_chip_sales_timelines_by_chip.csv`, sum `Compute estimate in
  H100e (median)` by `End date`, cumulative): 12.2M at 2025-06-30, 31.0M at
  2026-06-30. That is chips **sold**, not chips still running. Re-derive the same way
  next quarter; the latest quarter in the CSV is always incomplete.
- **No `unitCost` field, deliberately.** Epoch's ~40×/yr decline measures price at
  *fixed capability*; the per-unit panel measures blended spend per token — a
  different quantity, derived as spend ÷ tokens. `_meta.why_no_unit_cost_field`
  records this so it doesn't get re-added.

- **`spend` is mislabelled at source, and the level is still unfixed.**
  `spendPerYear` is anchored to MarketsandMarkets' *AI inference market* size, which
  that report scopes as infrastructure **vendor revenue** — accelerators, HBM/DDR,
  networking, cloud inference services. It therefore **overlaps `capexPerYear`**
  (the same silicon, counted from the other side of the transaction) rather than
  being "distinct from buildout capex", which is what `ai-clock.html` claimed until
  **2026-08-28**. Prose corrected then; the **level was left alone on purpose** —
  no better-sourced worldwide inference-opex figure was found, and inventing one is
  worse than a weak number that says it's weak. The per-unit cost line inherits the
  problem: infrastructure revenue ÷ *all* tokens, free-tier and internal included.
  The page now calls that directional only. **Next re-anchor, go looking for a real
  inference-opex total** and re-level, don't just re-label.

- **⚠️ UNVERIFIED SUPERLATIVE — flagged 2026-08-30, SOFTENED 2026-09-19.** `ai-clock.html`
  says of the prompts counter: *"The only official disclosure is still ChatGPT's ~2.5
  billion a day (18 billion messages a week)."* The **ChatGPT figure itself is
  sourced** (OpenAI "How People Use ChatGPT", NBER Sept 2025) and the page correctly
  says OpenAI has not refreshed it. **What is NOT established is the word "only."**
  Nobody has checked whether another assistant has since published a prompt or
  message volume — one search for Gemini app query volume returned nothing usable,
  which is not evidence of absence.

  This is the same shape as the two superlatives corrected on 2026-08-30 (E3a), and
  it is flagged rather than fixed because settling it means checking every major
  provider's disclosures, not one search. **Either verify it across providers or
  soften it to "the only one we have found."** Note the claim is load-bearing in the
  honest direction — it exists to tell the reader the counter rests on one old
  number — so it is not urgent, but it is exactly the class of sentence that rots.

  **Took the second option, which this entry authorised.** The page now reads *"The only
  official disclosure **we have found**…"*, and the `<dd>` says outright that we have not
  audited every provider for a prompt or message count — so the hedge is doing real work
  rather than being modesty. One provider WAS checked properly: **Google's I/O 2026 keynote
  reports _tokens_** — three trillion a day internally, 3.2 quadrillion a month across its
  surfaces — **and no prompt or message figure at all**, zero instances of either word.
  That supports the claim without proving it, which is exactly why it is hedged rather than
  asserted. **A token count is not a prompt count**, and the page now says so, because the
  two sit one counter apart on the same page and conflating them is the easiest error
  available here. Verifying it outright still means auditing every provider; softening cost
  nothing and removed a false certainty.

- **`index.html`'s "None of the major providers show you this" (water/energy) was
  read on 2026-08-30 and STANDS**, on the narrow reading that "show *you*" means
  surfacing your own usage's footprint in the product, which none of them do. It is
  close to the line: Google publishes a median per-prompt figure (0.26 ml) and
  Alibaba now publishes fleet PUE and WUE (F1d). **If that sentence is ever
  broadened to "publish", it becomes false.**

- **An external cross-check exists for the per-unit panel and we are not allowed to use it.**
  Ornn's Token Price Index — realized $/Mtok per lab, free no-key API at
  `api.ornnai.com`, one month of daily history — is the closest external reference to
  that panel, and reading it is what exposed the `spend` problem above. Their terms
  (https://data.ornn.com/terms) forbid republishing the data, separately forbid using
  it to "create, calculate, validate, benchmark" any index or derived product, and
  state that attribution and caching are not consent. So it cannot go in `clock.json`
  and it cannot go in `check-clock.js`. **Don't re-research this** —
  `_meta.why_no_external_token_price_index` records the whole finding. Written consent
  from Ornn is the only route in.

---

# E. Transparency Index and datacenters

> **RETIRED 2026-11-12, except E1f.** The Index page is a notice and `datacenters.json` is deleted. **E1f stays live:** the Auditor's privacy answer reads the data-practices grades, links each to its `source_url`, and `check-transparency.js` warns when they are 120 days old. Everything else in E is history; open no new grading work.

## E1. `transparency-index.json`

**Two cells changed 2026-08-28, both found by building on the numbers rather than
re-reading the reports** — `_meta.last_verified` moved to 2026-08-28, no grade moved:

- **Google / comparability** gained the finding that its per-prompt figures have
  **no published denominator**. Google reports 0.24 Wh and 0.26 mL for the *median*
  Gemini Apps text prompt but never says how many tokens a median prompt is, so the
  number cannot be turned into a rate, checked against a per-token benchmark, or
  applied to your own usage. Searched arXiv:2508.15734 directly; it is not there.
  **Mistral, publishing far less overall, states its figure per 400-token prompt and
  is therefore usable.** ⚠️ **RESOLVED 2026-08-29 — see E1m, and the answer is not
  what this entry assumed.** It is not a number Google holds and withholds: the
  metric is a volume-weighted median across MODELS, so no token count exists to
  publish. That also means it is **not** an error source the water model can close
  by getting the denominator — the two quantities are not comparable at all.
- **OpenAI / comparability** was **corrected**: it said OpenAI had published no water
  numbers, which overstated the case. Altman's 0.32 ml per query (Jun 2025) exists and
  is widely cited as if it were a disclosure. Still 🔴 — no methodology, boundary,
  token count or scope, and nothing to audit it against — but "no number" and "a
  number you cannot check" are different findings, and we were making the wrong one.
  Caught because `water.json` cites that figure while this file denied it existed:
  **two files in this repo disagreed about a fact.**

**Re-checked 2026-08-24, and the open question it raised was resolved the same day.
It produced the first grade movement this index has ever recorded:**

> **Microsoft does publish location-level water and power — itself.** Not in the
> flagship report, which is where the last pass looked, but in the companion
> **2026 Environmental Data Fact Sheet, Table 15, "FY25 Datacenter water and
> electricity use by location"**: electricity (MWh), water withdrawal (ML),
> non-potable share and replenishment volume for **29 named locations**.
> `site_level` 🔴→🟢, `replenishment` 🔴→🟡. **The blocker last time was tooling,
> not disclosure** — `pdftotext -layout` reads both PDFs fine; the Read tool cannot
> (this box has no `pdftoppm`). Reach for `pdftotext` first on any provider PDF.

**Four limits are recorded in the cell, and none should be smoothed away:**
metro-area/regional-cluster granularity, not per-building · **withdrawal, not
consumption** (consumption stays global/regional in Table 14) · Microsoft-*owned*
sites under its own operational control only, so leased colo is excluded · and
**Table 15 is in Section 2, which the fact sheet states was outside Deloitte's
limited-assurance review** — Microsoft's most granular figures are its least
assured.

**What to re-check next year:** whether consumption joins withdrawal per location,
and whether Section 2 ever comes into assurance scope. Look in the **fact sheet,
not the report**. URL pattern:
`cdn-dynmedia-1.microsoft.com/.../CSR/<YEAR>-Microsoft-Environmental-Data-Fact-Sheet-PDF.pdf`

**Contains:** page copy (`_meta`: lede, methodology, caveats), the disclosure
matrix (`columns`, `rows` — 7 providers), and the three axes.

**Axes state:** all three are `scored` in `_meta.axes` — and have been since
2026-08-25. **This entry used to say pricing and data practices were `pending`
("criteria not yet defined"), which was false for four days short of a year of
reading it.** The JSON was right; two of its three descriptions were not (the
other was PROJECT-CONTEXT §10). ⚪ is still not the same as 🔴 and the copy must
keep saying so — one ⚪ remains, Microsoft's API rate card, by design.

**Copy:** `transparency-index.html` → `FALLBACK` is deliberately minimal — it
renders an *error state*, not stale data. That's correct. Leave it.

### 2026-09-19 — E checked, not re-graded, and one ⚪ got a better reason

**The annual re-read (E1b) was done on 2026-08-25 and is not due again until August**,
so this pass did not repeat it. `datacenters.json` sits at a full 12-site pass from the
same date. Both were left alone deliberately rather than re-stamped — bumping a date
without re-reading is the thing rule 7 forbids.

**What did move: the DeepSeek `allowance` ⚪.** The cell's own note said *"to close this,
open chat.deepseek.com in a logged-in browser"*. Done as far as it can be without
credentials, and the result **retires the old excuse without changing the grade**:
deepseek.com is no longer a 599-character shell to us — it renders, and the entire site
carries **exactly one pricing link, "API Pricing"**, with no consumer plans page at all.
`chat.deepseek.com` returns a **completely empty document** without a login.

**The grade stays ⚪ and that is the correct outcome.** We can now say confidently that
DeepSeek publishes no consumer *pricing* page — but **an allowance can exist on a free
product**, and the only surface that would carry one is login-walled. *Not disclosed* and
*not readable* remain different findings, and this is still the second. Resist the pull to
call it 🔴 just because the evidence got better; it got better about the wrong question.

**Two grading calls in `datacenters.json` remain flagged and unresolved, deliberately** —
`google-the-dalles` and `aws-anthropic-new-carlisle` (see E2). Both are Rory's, both are
recorded in `_meta.verification_status`, and neither should be quietly decided by a pass
that was not looking at them.

⚠️ **One cross-file catch worth recording, because the guard earned it.** The allowance
column's prose quotes the plan tally from `plan-limits.json` in **three** cells. Section B
moved that tally 21 → 23 and `check-transparency.js` failed immediately, naming the ratio
as well as the count. Nobody would have found those by reading. Two further copies —
`PROJECT-CONTEXT.md` and E1's own "what rots here" list — were **not** guarded and had to
be grepped out by hand. That is the asymmetry E1k describes, still true.

## E1b. The annual provider-report re-read — do this every August

**Added 2026-08-25 after Google and Meta turned out to be a full reporting cycle
stale.** The Microsoft find made us check the others, and both were out of date:
we were citing Google's *2024* Environmental Report and Meta's *2024*
Sustainability Report while the 2026 and 2025 editions had shipped.

**The naming trap — this is what makes staleness invisible.** A provider's report
title is not its data year, and the offset is different per provider:

| Document | Title year | Data year |
|---|---|---|
| Google Environmental Report | 2026 | FY2025 |
| Microsoft Environmental Sustainability Report + Data Fact Sheet | 2026 | FY25 (to 2025-06-30) |
| Meta Sustainability Report + Environmental Data Index | 2025 | CY2024 |

So "Meta 2025" is **older data** than "Google 2026" by a year, and a row citing
"Meta 2024 Sustainability Report" is two cycles behind, not one. **Never compare
providers on title year.** Meta's comparability cell records this explicitly.

**The companion data document is where the granular tables live** — the flagship
report is narrative. This is the single most useful lesson from this pass:

- Google — **2026 Environmental Report**, "Water use by data center location"
  (withdrawal + discharge + consumption, 36 named locations, 8 countries, inside
  assurance scope). <https://sustainability.google/reports/google-2026-environmental-report/>
- Microsoft — **Environmental Data Fact Sheet**, Table 15 (withdrawal only,
  29 locations, **outside** assurance scope). Not the flagship report.
- Meta — **Environmental Data Index**, §2.1 per-facility electricity and §1.1
  per-facility emissions; **no per-facility water** (§3.1–3.4 are aggregate).
  <https://sustainability.atmeta.com/asset/2025-environmental-data-index/>

**Run it with `curl` + `pdftotext`,** not WebFetch — see the note in E1. Google's
report is 98 pages / 23MB; WebFetch will not read it.

**What moved on 2026-08-25:** Google `site_level` note corrected (24 → 36
locations, and it publishes consumption, which we had not recorded); `energy_source`
64% → 65% CFE and emissions ~51% → **62%** above the 2019 base year;
`replenishment` gained the 78%-of-consumption figure. Meta `site_level` rewritten
— it now reports **per-facility electricity and emissions**, which our note denied;
held 🟡 only because per-site *water* is still missing. No grade letter changed for
either provider, but four notes were materially wrong.

## E1c. The four rows finished on 2026-08-25

**Amazon was wrong in both directions.** Our note said "no site-level and no
historical tables"; AWS publishes a **public per-Region table** — PUE 2022–2025,
WUE 2024–2025, by named Region — and the report carries a five-year global WUE
series (0.25 → 0.12). Moved 🔴→🟡 on four cells. **The distinction that matters
and must not be lost:** what is public is *efficiency ratios*; absolute volumes
exist only as one global total (2.5B gal, 2025) or at Region/service/account
granularity **inside a paying customer's AWS Sustainability Console**. Granular
data that only customers can see is not public disclosure — that gap is the whole
reason this project exists, and the cell says so.

**xAI / OpenAI / Anthropic: re-verified, not assumed.** All three stay 🔴 across
all six dimensions, but the finding now rests on Aug 2026 reporting rather than
the Dec 2025 trackers. **A verified absence expires too** — same lesson as the
Google student offer (§C). Anthropic's Transparency Hub is linked directly so the
absence is checkable rather than asserted.

> **The date to watch: November 2026.** California's SB 253 requires Scope 1 and 2
> reporting from large companies operating in the state. If OpenAI and Anthropic
> comply, these rows move for the first time. Both may classify the bulk as
> Scope 3 and delay to **2027**; EU requirements follow by 2029. Re-check in
> November, not next August.

**Conflicting figures were shown as ranges, not picks,** per the standing rule:
xAI's Memphis aquifer draw is cited as ~1.3M–5M gal/day depending on source,
facility and period, and reported turbine counts differ across sources, so no
count is stated.

## E1d. `source_url` is 42/42 — keep it there

`_meta.methodology` says "Every grade links to its sources." Until 2026-08-25
that was **false** — 36 of 42 cells rendered as plain text. It is now true, and all
12 distinct URLs were HTTP-checked.

**If you add a provider or a dimension, add the link in the same commit.** The page
makes a promise about itself; breaking it is the exact failure this index grades
others for.

**Two sources 403 a bare `curl` but load fine in a browser** (Fortune, CNBC) — that
is bot-blocking, not a dead link. Where it happened the cell links to a reachable
equivalent: the syndicated Insurance Journal copy, and SELC's own page. Don't
"fix" those by swapping in the paywalled original.

**Three URL patterns fail a link-checker while being perfectly good links.** Do not
remove or "repair" these:
- **Fortune, CNBC** — 403 to a bare `curl` (bot-blocking). Cells link to reachable
  equivalents: the syndicated Insurance Journal copy, and SELC's own page.
- **`ai.google.dev/gemini-api/docs/*`** — returns a 302 chain into Google's
  silent-signin probe (`prompt=none&auto_signin=True`) that loops for a cookieless
  client and ends in `error=interaction_required`. **The pages are live and load
  normally in a browser.** Verified by reading their content directly.
- **Perplexity, x.ai** — 403 to WebFetch but fine to `curl` with a normal
  User-Agent. Reach for `curl -A "<browser UA>"` before concluding a page is gone.

**Link-check rule: a non-200 from `curl` is a hypothesis, not a finding.** Confirm
by loading the page before changing a cell.

## E1e. The pricing axis (added 2026-08-25)

**Where it lives:** top-level `pricing` key in `transparency-index.json` — NOT
`_meta.detail`, which is the environmental matrix. The section auto-hides if the
key is missing.

**What rots here, in order of speed:**

1. **`allowance` — fastest-moving thing on the page.** It is 🔴 × 8 today because
   26 of 39 plans publish nothing (25 of 33 on 2026-10-12, 24 of 32 on 2026-09-30, 25 of 27 in August; OpenAI and Microsoft both withdrew figures on 2026-09-19 — see B1, E1k). That count comes from `plan-limits.json`, so
   **re-count it whenever that file is verified** rather than trusting the prose.
   The trend is one-directional and hostile: OpenAI *deleted* its only general cap
   between two checks. A 🔴 here is not safe to assume permanent in either
   direction.
2. **`rate_card`** — tracks `prices.json`. Four providers moved prices in the 22
   days before 2026-08-24. If `check-prices.js` fires, this column may need a look.
3. **`context_window`** — **CORRECTED 2026-08-29. "OpenAI is currently alone" was
   never true**, and this entry said so for four days short of a year. Google
   publishes a per-plan table (no plan 32k / AI Plus 128k / AI Pro & Ultra 1M) on
   its Gemini Apps limits page, archived live on **2026-08-14**; Anthropic
   publishes per model (Opus 5 and Sonnet 5 1M on all paid plans, Opus 4.8/4.7/4.6
   and Sonnet 4.6 500K, otherwise 200K), with separate figures for Claude Code and
   Cowork. Both moved 🔴→🟢. **Microsoft, Mistral, DeepSeek and Perplexity were NOT
   re-checked in that pass** — two of the three that were checked turned out wrong,
   so treat those four as unverified rather than as findings.
4. **`price_change` / `model_retirement`** — slowest. These are contract terms and
   docs pages; annual is fine.

**Backlog cleared 2026-08-25 — all eight providers read from primary sources.**
No cell on this axis rests on a secondary source. One ⚪ remains **by design**:
Microsoft's API rate card, ungraded because Copilot is sold as a subscription with
no per-token price to publish. That is a business-model difference, not a
disclosure failure, and it should stay ⚪ rather than being "completed" to 🔴.

**The rule that produced the good outcome here: do not turn a cell 🔴 on a failed
web search.** Every ⚪ on this axis was resolved by reading the provider's own
terms, and two of them came back GREEN — grading on the search would have been
wrong in both directions.

**Verified 2026-08-25 on primary documents (quote-level):**
- OpenAI consumer ToU — "at least 30 days' notice … take effect on your next renewal so that you can cancel"
- OpenAI Services Agreement (business/dev only) — "Price changes on the Pricing Page will be effective fourteen days after they are posted"
- Anthropic Commercial Terms — "the earlier of 30 days after the updates are posted … or Customer otherwise receives Notice"; explicitly **not** consumer
- Anthropic Consumer Terms — 30 days, no change during a current term, increase applies at renewal
- OpenAI deprecations — ≥6 months GA, ≥3 months specialized variants
- Anthropic deprecations — ≥60 days, plus forward "not sooner than" dates for every active model
- Google deprecations — **no quantified commitment**; "earliest possible dates" only

**Four counter-findings are load-bearing — do not quietly drop them.** They are why
the axis is credible rather than a thesis in search of evidence:
1. Consumers get *more* price-change notice than developers — 30 days vs 14 at OpenAI.
2. **Price-change notice is the industry's most standardised disclosure.** Five of
   eight land on exactly **30 days** with a cancel-before-renewal right; Microsoft
   commits 15. Only Perplexity ("reasonable notice") and DeepSeek lack a number.
3. **Mistral, the smallest provider here, has among the best disclosure** — a
   lifecycle policy quantified per stage (GA 6 months) that equals OpenAI's.
4. **xAI is 🔴 on all six environmental dimensions and 🟢 on price-change notice.**
   The clearest proof in the repo that the axes are independent and must never be
   averaged into one "transparency score".

**Also verified directly, 2026-08-25:** Google One "at least 30 days' prior notice
of a price increase", plus a remedy clause for when it misses; xAI "30 days' notice
… applies at your next renewal"; Mistral 30 days in both ROW and EU consumer terms;
Microsoft Services Agreement §9.j 15 days; Perplexity only "reasonable notice";
Mistral lifecycle GA 6 months; xAI retirement pages carry redirect targets AND
billing impact; DeepSeek gave 3 months on its legacy model names; Perplexity and
Microsoft publish no model-lifecycle policy at all.

## E1f. The data-practices axis (added 2026-08-25)

**Where it lives:** top-level `data_practices` key. Rendered by the shared
`renderAxisMatrix(block, prefix)` — the same function that drives pricing.

⚠️ **It has a second reader since 2026-08-25: the Subscription Auditor.** Answering
"privacy" to *what matters most* renders this provider's `training_default` and
`optout` grades straight into the recommendation. Two consequences. **(1) The join
is by COMPANY DISPLAY NAME** — `data_practices.rows[].provider` has no `p` key,
unlike every other file here — so `audit.html` carries an explicit `PRACTICE_ROW`
map and `check-auditor.js` asserts both directions resolve. Renaming a row here
orphans the Auditor's privacy answer. **(2) The grades are now consumer-facing
advice, not just a table**, so this axis rotting has a second cost: the wording
must keep saying it grades *disclosure*, never conduct.

**This axis rots faster than the other two.** Defaults change with a policy update
that nobody announces: Anthropic moved consumer chats into training with an opt-out
during 2025. **Re-read the actual policies; do not trust these grades on sight.**

**Scope rule that decides most grades:** we grade the **consumer-facing** documents
— the privacy policy a normal user reaches, plus each provider's own data-use FAQ
where one exists. A practice disclosed only in an enterprise contract or a
developer changelog does **not** count as telling the consumer.

**A 🔴 on human review means the policy does not disclose it**, not that no human
review happens. We cannot observe the practice; we can observe the silence.

**Verified 2026-08-25, quote-level, on each provider's own pages:**
- OpenAI — consumer ChatGPT "improves by further training on the conversations people have with it, unless you opt out"; business "by default, we do not train on any inputs or outputs"
- Anthropic — "unless you opt out through your account settings"; deleted chats gone from back-end within **30 days**; training data kept de-identified **up to 5 years**; Commercial Terms: "Anthropic may not train models on Customer Content from Services"
- Google — human reviewers disclosed, and disclosed to continue **with Activity off**; auto-delete default **18 months** (3/36/indefinite options); feedback **3 years**
- **(2026-08-29) Anthropic — "Who can view my conversations?": data de-linked from the user ID "before any review", "access is limited to a small number of personnel involved in model training", with the flagged-conversation carve-out that survives opting out**
- Mistral — "your Input and Output, subject to your opt-out"; commercial processing "excludes model training"
- Microsoft — "in some markets, this data can help train our AI models … unless you opt out"; prompts used "including relevant advertising"; retention "can vary significantly" with no number
- DeepSeek — opt-out right asserted, default never stated, retention entirely qualitative
- xAI — **neither the privacy policy nor the consumer FAQ states the training default**; deletion within **30 days** is published
- Perplexity — "improve or create services and products, including our AI models"; precise only where it reassures ("we do not use the content of emails to … train")

**Three ⚪ cells, and they are honest gaps, not findings.** OpenAI retention (not in
the two documents read; a separate help article may carry it) and Perplexity
opt-out + retention (its data-use FAQ would not render). **Do not convert these to
🔴** — same rule that paid off on the pricing axis, where two ⚪ cells came back
green once the real terms were read.

## E1g. The 2026-08-29 re-read — six cells were wrong, five against the provider

**This is the worst error this index has recorded, and it is worth reading before
trusting any 🔴 on the data-practices axis.** Every corrected cell had been
published by the provider all along. Wayback confirms it: the sources were live,
in the exact wording now quoted, on the day we graded them.

| Cell | Was | Now | What it actually said |
|---|---|---|---|
| xAI `training_default` | 🔴 | 🟡 | "We may use your content and interactions with Grok … to train our models." |
| xAI `optout` | 🟡 | 🟢 | Settings → Data Controls → "Improve the model", with three limits stated |
| xAI `human_review` | 🔴 | 🟢 | "A limited number of our authorized personnel may review your conversations" |
| OpenAI `retention` | ⚪ | 🟢 | Privacy policy §4 "Retention": deleted data gone "within 30 days" |
| Perplexity `optout` | ⚪ | 🟡 | "AI Data Retention is enabled by default", Account settings → Preferences |
| Perplexity `retention` | ⚪ | 🟡 | "removed from our servers within 30 days" on account deletion |

**The xAI row is the one that should sting.** Three of four cells wrong, on the
provider this index is otherwise hardest on, in the row the Subscription Auditor
reads for its privacy answer — so it was wrong in user-facing advice, not just in
a table. `x.ai/legal/faq` archived on **2026-08-25 at 16:58** is
**character-for-character identical to today's**, 115 lines both, differing only
in a footer social handle's capitalisation. The old note said "we read both the
consumer privacy policy and the consumer FAQ … and neither states". The FAQ has a
heading that asks the exact question.

### The rule this produces

> **An asserted ABSENCE is only as good as the fetch behind it.** Perplexity and
> xAI failed the same way — a page that did not render. At Perplexity that was
> written down as ⚪ ("not graded 🔴 on a page we could not read") and the re-read
> produced two correct grades. At xAI the same non-render was written down as
> "we read it and it does not say", and three cells went wrong. **The ⚪
> discipline is not politeness; it is the only thing that distinguishes "they
> are silent" from "we could not hear."** When a fetch returns a shell, a
> challenge page, or a redirect to a help-centre index, record the fetch — never
> the silence.

**Tooling that worked, after the browser and plain fetches failed:**
`curl -sL -A "<browser UA>"`. help.openai.com serves a Cloudflare interstitial to
the in-app browser but 200s to curl; x.ai and perplexity.ai 403 a bare fetch and
200 to curl. One Perplexity article returned a challenge page on the first curl
and the real article on a retry — **a challenge page is not a finding, retry
before concluding anything.** Check `<title>` before trusting a body: "Just a
moment…" is Cloudflare, not the provider.

**To re-verify a correction, use Wayback with the `id_` modifier** —
`https://web.archive.org/web/<timestamp>id_/<url>` returns the original bytes
(gzipped; `zlib.gunzipSync`). Without `id_` you get the rewritten page, and
archive.org 429s readily, so pace the requests. This is what separates "the
provider improved" from "we got it wrong", and the two demand opposite write-ups.

### Advertising is no longer a Microsoft-only finding

**"Microsoft is the only one disclosing that consumer AI prompts feed
advertising" was repeated in four places and is now false.** OpenAI began testing
ads in ChatGPT on 2026-02-09 (US, Free and Go), and discloses more detail than
Microsoft does: selection uses "the context and intent of your current
conversation"; with personalisation on, "Past chats and memory"; ads data
"retained for up to 30 days" after clearing. Perplexity advertises too. Corrected
in the Microsoft cell, the axis note, PROJECT-CONTEXT §7 and here. **A candidate
fifth column is scoped in PROJECT-CONTEXT open thread 19** — it needs the other
five providers read first, and "we don't show ads" stated plainly is a 🟢,
not a 🔴.

### What to re-check next

- **OpenAI `human_review` is still 🔴 and that should be tested, not assumed.**
  The Data Controls FAQ says Temporary Chats "may be reviewed only to monitor for
  abuse" — adjacent to the question but it does not say *human*, so the 🔴 held
  this pass. A dedicated help article may answer it outright.
- **xAI is "SpaceXAI LLC" in its own policy** (effective 2026-08-24), separate
  from X Corp. Row key deliberately unchanged — see PROJECT-CONTEXT open thread 20.
- **Perplexity's training opt-out is absent from its privacy notice** (verified:
  zero occurrences). If it ever appears there, the cell moves 🟡→🟢.

## E1h. The 2026-08-29 environmental re-read — xAI is not silent

**Ran the same stress test on the environmental matrix that broke the
data-practices axis: go at the cells that assert a total absence, because those
are the claims a failed fetch can fake.** Three rows were 🔴 across all six
dimensions. One of them should not have been.

### xAI publishes a Memphis site, and two cells were wrong about it

`x.ai/memphis` — with `/fact-v-fiction`, `/our-commitment`, `/info`, `/updates` —
is xAI's own publication about Colossus. It states:

- **Water:** the Colossus Water Recycle Plant, "$80 million", processing "up to
  13 million gallons of wastewater daily", "scheduled to begin operations in
  2026", projected to "conserve approximately 4.745 billion gallons of water
  annually".
- **Power:** temporary turbines "permanently removed from the Electrolux site";
  15 permanent turbines applied for January 2025, approved by the Shelby County
  Health Department 2 July 2025; likely only 12 needed, "eventually only be used
  for backup power"; grid supply being secured.
- **Emissions kit:** SoLoNOx dry-low-emissions plus selective catalytic
  reduction, NOx "to 2 ppm".
- **Grid spend:** $35M substation built, $20M committed for a second.

| Cell | Was | Now | Why |
|---|---|---|---|
| `replenishment` | 🔴 | 🟡 | old note: xAI "has not even asserted a goal" — it had, with a volume |
| `energy_source` | 🔴 | 🟡 | old note: "xAI itself still discloses no energy mix" — it discloses what powers the site |
| `site_level` | 🔴 | 🔴 | grade right, **note wrong**: it claimed "no corporate environmental disclosure of any kind" |
| `comparability` | 🔴 | 🔴 | grade right, note said "no figures published" — there are figures, just uncheckable ones |

> **The distinction to hold on to, because it is the whole job here: a company
> can publish a great deal about a site and still disclose nothing the column
> grades.** xAI publishes infrastructure specs, permits and a projected saving.
> It publishes no figure for the water or electricity Colossus actually uses, so
> `site_level` stays 🔴 — but on the right ground. **Write the note so it says
> what the company does publish.** A cell that reads "discloses nothing" to a
> reader who has just visited the company's page destroys the index's
> credibility faster than a wrong grade does.

**Why 🟡 and not 🟢 on the two that moved:** the water figure is a projection for
a plant that was not yet operating, conserving water *others* would have drawn is
not replenishing what the datacenter consumes, and none of it carries a
methodology, boundary, period or assurance. It is published on a page whose
stated purpose is rebutting critics. Company-published and uncheckable is 🟡 here,
not 🟢.

### Anthropic: the absence is now a measurement

Instead of "we looked and it is not there", the cell now carries a **full-text
census of the Transparency Hub** (121,341 chars): **water 0, energy 0, carbon 0,
emissions 0, climate 0, electricity 0, sustainability 0.** The only "environment"
hits are model deployment environments. **Re-run it whenever you re-verify —
a counted absence is checkable and an asserted one is not.** This is the cheapest
available fix for the failure mode in E1g.

### OpenAI held, and that matters

Every OpenAI environmental cell was re-checked against the Stargate Community
page and survived. Two refinements only, both grade-neutral: `replenishment` now
names the Wisconsin "$175M in local infrastructure upgrades and water restoration
projects" and says why a partner's spend is not a replenishment volume; and
`comparability` now carries a **second** uncheckable OpenAI comparison alongside
Altman's 0.32 ml — the Stargate page relays that "the water use at the Abilene
site in a year will be half as much as Abilene uses in a single day", attributed
to the city's mayor, expressed as a ratio to a quantity the reader also does not
know. **The careful wording from 2026-08-28 held up. Cells written carefully
survive re-reads; cells written with a flourish ("has not even asserted a goal")
are the ones that break.**

### A second date to watch, and it is voluntary

**2026-06-23 — the UN Secretary-General launched the AI Environmental
Transparency Initiative**, asking every major AI company to disclose full carbon,
water and land footprints and to power data centres with renewables by 2030. It
followed the UNU-INWEH report *Environmental Cost of Artificial Intelligence:
Carbon, Water and Land Footprints*. **As of 2026-08-29, no provider on this table
is named as having signed up**, and no grade moved because of it. Recorded in
`_meta.detail.note` alongside SB 253.

**Re-check both together:** SB 253 (Scope 1 + 2 from November 2026, Scope 3
2027) is the legal deadline; the UN initiative is the voluntary one, and the
interesting question is which providers answer a request that carries no penalty.
A provider signing up would be the first movement on this axis driven by
something other than a regulator.

### Still open on this axis

- **Google's per-prompt denominator — RESOLVED later the same day, see E1m.**
  There is no token count because the metric is a volume-weighted median across
  MODELS, not a median prompt: no denominator exists to publish. It is therefore
  **not** an error source the water model can close. Mistral's 400-token figure
  remains the only usable anchor.
- **Colocation landlords** (Equinix, NTT, CyrusOne) still unscored — a decision,
  not a gap.
- **The two flagged `datacenters.json` grading calls** (The Dalles, New Carlisle)
  are untouched and still flagged — see E2.

## E1i. `check-transparency.js` — the guard the 2026-08-29 pass earned

**Eight wrong cells across two axes, and every one passed `validate-site.js`.**
That script checks form; these were failures of substance. The new one gates the
promises the index makes about itself, and it is in CI on every PR.

```bash
node scripts/check-transparency.js
```

| Gate | Why it exists |
|---|---|
| Every cell has a note and a `source_url`, and an "N of N" claim in `_meta.methodology` must still be true | The page promised this while **36 of 42 cells were plain text** (E1d) |
| No maintainer-speak in rendered copy | A `water_note` saying "Do not flip this grade on the strength of that row" **went live** |
| `PROJECT-CONTEXT.md` grade tables match the JSON | Its pricing table disagreed in **nine cells** and its §10 caveat called two scored axes ⚪, for months |
| "N sites across N providers" matches `datacenters.json` | E3 — the count is typed into prose in two files and derived in neither |

**Both destructive checks were validated by replaying the real bug**, the way
`check-clock.js` was: checking out the tree from before 2026-08-29 fails on four
pricing rows plus the "env-only" caveat, and injecting the Microsoft PR's exact
sentence into a `water_note` fails the maintainer-speak scan. **A guard nobody has
seen fail is a guess.**

**Two deliberate softenings, so the output stays worth reading:** a ⚪ whose note
says it is deliberate (Microsoft's rate card) is not warned about, and a doc line
that *quotes* stale wording while correcting it is not flagged as asserting it.
Both were added because the script fired on its own documentation first.

⚠️ **It cannot tell you a grade is wrong.** Every error found on 2026-08-29 was a
cell that would still pass this script today, because being wrong about what a
provider published is not detectable from inside the repo. The script buys
consistency and honest copy; only a re-read against primary sources buys
correctness. It warns at 120 days since `_meta.last_verified` and that is the
most it can do.

## E1j. The `advertising` column (added 2026-08-29)

**Fifth dimension on the data-practices axis. It exists because the old finding
"Microsoft is the only one disclosing that consumer AI prompts feed advertising"
stopped being true and, once all eight were read, advertising turned out to
separate them better than expected.**

| Provider | | What it says |
|---|---|---|
| OpenAI | 🟢 | Ads on Free and Go from **2026-02-09** (US test). Names the signals: "the context and intent of your current conversation", plus "Past chats and memory" with personalisation on. Advertisers get aggregated data only; ads data kept "up to 30 days" after clearing; no ads near "personal health, mental health, or politics" |
| Google | 🟢 | Question is its own FAQ heading: "Your Gemini Apps chats are not being used to show you ads. If this changes, we will clearly communicate it to you." Discloses the carve-out — Gemini shopping-cart and Google Pay data **is** used "for personalization and ads" |
| DeepSeek | 🟢 | In capitals in the original: "WE DO NOT ENGAGE IN TARGETED ADVERTISING, 'SELL' PERSONAL DATA OR USE PERSONAL DATA FOR 'PROFILING'" |
| Mistral | 🟢 | "has not 'sold,' 'shared,' or engaged in 'targeted advertising' … in the preceding 12 months" — US-state-law framing and a backward look, not a forward commitment |
| Microsoft | 🟡 | Copilot "uses prompts and related data to provide and improve services, including relevant advertising" — but inside an omnibus statement where "advertising" appears **85 times** about every Microsoft product. No Copilot-specific signals, controls, retention or markets |
| Perplexity | 🟡 | Advertises; "we do not sell your personal data or send your queries, prompts, or conversation content to advertisers"; three ad opt-outs. Never says whether prompts *select* the ads it serves |
| xAI | 🟡 | FAQ: "We do not sell your data or share it with third parties for marketing or advertising purposes." Only the sharing half. The policy's one advertising reference is a **cookie** purpose |
| Anthropic | 🟡 | Only targeted advertising **of its own products**, with an opt-out. Never says whether conversations could feed ads — it appears to have no ads product, but the document does not say so |

> **THE FINDING IS A SUBSTITUTION, and it is the reason the column earns its
> place.** Only two providers answer the question a consumer actually has — *are
> my conversations used to choose the ads I see?* The other six answer an easier,
> adjacent one: whether they **sell or share** your data with advertisers. Those
> are different, and the difference favours the provider: a company can
> truthfully say it never sends your prompts to an advertiser while still reading
> those prompts to pick the ad it serves you itself. **When re-reading this
> column, check which question the sentence answers before grading it.**

**Grade disclosure, never conduct.** OpenAI runs the most invasive ads product
here and gets 🟢 for describing it precisely; DeepSeek and Mistral get 🟢 for
saying plainly that they do not advertise. **Do not grade a provider 🔴 for having
no ads** — "we don't do this", stated, is a disclosure. Reversing that turns the
axis into a conduct score, which this index does not do.

**What rots here, fast.** This is now the second-fastest-moving column on the
page after `allowance`. OpenAI went from no ads product to a documented one
inside a year, and its test was still expanding at the time of writing
("availability may continue to evolve"). Google's 🟢 rests on a promise about the
future — "if this changes, we will clearly communicate it" — so **that cell is a
commitment to re-check, not a settled fact.** Anthropic's 🟡 flips to 🟢 the day
its policy says outright that conversations are not used for advertising.

**Sourcing count moved 114 → 122** (42 environmental, 40 pricing, 40 data
practices). `_meta.methodology` states that number out loud and
`check-transparency.js` fails if it stops matching, so adding a dimension means
updating that sentence in the same commit — see E1i.

## E1k. The `allowance` column — 7 of 8 🔴, and Perplexity is the exception

**Perplexity publishes an absolute consumer allowance, and has since at least
2026-08-06.** From its help centre, "How Credits Work on Perplexity":

> **"Consumer Max plans start with 10,000 credits a month."**

It goes further than any other allowance disclosure on the table:

- a published conversion — **"Today, 100 credits equals $1"**
- typical consumption **by task class**: light 100–350 credits, complex 350–950,
  heavy 875–2,275, mega 2,400–9,800
- and the absence stated for the tier below: **"Consumer Pro plans do not start
  with a set monthly amount"**

**It is the only allowance figure on this axis a reader can do arithmetic with.**
🟡 not 🟢 because it bounds **Computer**, Perplexity's agent product, not the plan —
Pro Search on Max is still marketed as unlimited with no number.

### ⚠️ The count in the cell prose went stale, and it came back to the right number by accident (2026-08-31)

Six of the eight allowance cells shared a lede: *"Across 27 consumer plans from 8
providers, 26 publish no usage allowance at all."* True when written on 2026-08-25.
**Then this entry happened.** Perplexity's own cell was corrected to 🟡 on 2026-08-29
and the other six were not — so for a day the table asserted a count that only holds
if Perplexity is still inside it. **One table disagreeing with itself.**

**Why it survived a second reading is the part worth remembering.** Adding Z.ai's
three tiers on 2026-08-30 took the data to 31 plans and 5 disclosed — and 31 − 5 = 26
made the number **accidentally correct again**, against a denominator that was still
wrong. A stale figure that has drifted back into coincidental correctness is the
hardest kind to catch by eye.

**The ratio is the finding, not the count: 96% → 84%**, while the sentence stating it
never changed. Quote the ratio.

**Both corrections came from looking harder. Neither came from a provider publishing
anything.** That is the honest framing for any future movement on this axis.

### ⚠️ Z.ai is not graded on this axis, and it is the strongest discloser in the dataset

The index covers eight providers; `plan-limits.json` tracks nine. **The missing one
publishes more about its allowance than anything on this table** — absolute credit
caps on two windows, the formula, the per-model multipliers and a token conversion
(B4, A11). An axis about non-disclosure that omits the best discloser is making the
omission it grades others for.

**Not fixed by inventing a row.** Grading Z.ai means reading its privacy, retention
and environmental disclosures, not assuming them — E1g is exactly what happens when
an absence is asserted on an inadequate look. **What shipped instead is the gap,
stated in `pricing.note`:** read "seven of eight" as a claim about these eight and
not about the market.

**To close it:** grade Z.ai on all five pricing dimensions plus data practices. Its
`allowance` cell is a 🟢 and would be the only one on the axis.

**Guard:** `check-transparency.js` §4b recomputes plans / providers / no-allowance
from `plan-limits.json` and fails on any of the three, fails if the claim is deleted
rather than corrected, and fails if a tracked provider is neither graded nor named as
a gap in the note. All five paths validated by reintroducing the bug — including a
replay of the 2026-08-29 failure itself. **The guard's own first version was broken
the same way it guards against:** `matrices()` yields tuples, not objects, so it
iterated nothing and passed on an empty set. Only the "claim not found at all" check
caught it.

### The other seven were read at source and confirmed 🔴

- **Google** — "Gemini Apps have compute-based usage limits … Your limit refreshes
  every 5 hours until you reach your weekly limit." No absolute number anywhere.
  Tiers are sold as 5× and 20× a base that is never quantified.
- **Anthropic** — "Think of this as your 'conversation budget' … affected by the
  length and complexity of your conversations, the features you use, which Claude
  model you're chatting with, and the effort level you've selected." No number.
  Its "usage credits" are pay-as-you-go top-ups **after** an unquantified limit,
  not an included allowance — a different thing from Perplexity's, and the
  distinction is what decides this column.
- **xAI** — the docs FAQ describes the mechanism in unusual detail (a **weekly**
  allowance, "shown as a percentage used", broken down by API / Build / Chat /
  Imagine / Voice, with a progress bar) and still publishes **no figure**. A
  percentage of an unstated total is not a disclosure. The closest any provider
  comes, and it still fails.

### How we got it wrong, because the lesson is the useful part

This column was checked by reading the three providers most likely to falsify it,
finding all three confirmed 🔴, and writing that up as a survival. **Three
confirmations of a universal claim is not a test of it.** The fourth provider was
never checked, and it was the one that disproved it.

> **Rule: to test "all N do X", the work is enumerating N, not collecting
> confirmations.** Stopping when the pattern is confirmed is how a universal claim
> survives contact with the evidence that disproves it. If a column is all one
> colour, check the cell you have least reason to suspect — it is carrying the
> whole claim.

Applied immediately afterwards to `human_review` (E1l), where enumerating five 🔴
cells instead of sampling them turned three of them.

### Pair this with `context_window`, because the two together say more

> **Providers are perfectly capable of quantifying a limit.** Three publish an
> exact context window — the size of ONE conversation (E1e). **Only one of eight
> will say how many conversations you get.** The capability is demonstrated and
> the allowance is still withheld, which is much harder to explain as technical
> difficulty than a blanket silence would have been.

### The cross-file work this triggered

The count lived in **six** places and every one was wrong:

| File | Was | Now |
|---|---|---|
| `plan-limits.json` `_meta.finding` | "exactly one absolute consumer usage figure … nothing else is quantified anywhere" | two figures, 25 of 27 not disclosed |
| `plan-limits.json` Perplexity Max | `not_disclosed`, "no figure published" | `disclosed`, with a `caps` entry |
| `pricing.html` inline `FALLBACK_LIMITS` | `not_disclosed` | `disclosed` + matching caps |
| `transparency-index.json` pricing note | "all eight publish no usage allowance" | seven of eight |
| `PROJECT-CONTEXT.md` §7 | "🔴 for all eight … 26 of 27" | seven of eight, 25 of 27 |
| `PROJECT-CONTEXT.md` §0 | "still 🔴 across all eight" | corrected in place |

⚠️ **`plan-limits.json` and `pricing.html` must move together** — `check-auditor.js`
asserts the inline fallback matches the file on `provenance`, cap `n`, `window`
and `scope_limited`. Changing one alone fails CI.

**The cap is `scope_limited: true`**, so `pricing.html` skips it when computing a
Ceiling (`if (c.scope_limited) continue;`). Deliberate: 10,000 credits bounds
Computer, and a ceiling derived from it would describe a fraction of what Max is
worth — the same reasoning as OpenAI Go's Thinking sub-limit. Both plans
consequently render "not disclosed" in the Ceiling column, which is verified
behaviour, not a bug.

**Edit `plan-limits.json` as TEXT, never via a JSON round-trip.** It uses a
hand-tuned compact style (`"p"` and `"m"` on one line, `value_models` inline) that
`JSON.stringify` destroys — it turns a three-field change into a 470-line diff.
Same trap as `transparency-index.json`, whose environmental matrix uses one-line
cells while the other two axes are expanded.

### Still open, and what to check first next time

**Google's per-plan context window (32k / 128k / 1M) is not in `plan-limits.json`
at all** — none of its five plans carries a `context_window`, where OpenAI's four
do. **`pricing.html`'s Ceiling column may therefore understate what Google
discloses.** Verified still open as of 2026-08-29.

Perplexity itself says its figure is unstable: **"credit pricing, task ranges, and
monthly allowances may change and can vary by promotion, region, or plan."** A
disclosure carrying its own expiry notice is the one to re-check first, and it is
the only 🟡 in this column.

## E1l. `human_review` enumerated — three of five 🔴 cells fell

**Ran E1k's rule on the next near-universal column: enumerate the set, do not
collect confirmations.** `human_review` was 🔴 for five of eight. Three were wrong.

| Provider | Was | Now | The sentence that decided it |
|---|---|---|---|
| Anthropic | 🔴 | 🟢 | "we automatically de-link your data from your user ID (like your email address) **before any review**" · "access is limited to a small number of personnel involved in model training" |
| OpenAI | 🔴 | 🟡 | "OpenAI uses automated systems and **human review** to identify harmful or policy-violating content" · "a trained team of experts to review these reports" |
| Microsoft | 🔴 | 🟡 | "our processing … involves both automated and **manual (human) methods** … we manually review some of the results against the underlying data" |
| DeepSeek | 🔴 | 🔴 | nothing, and no consumer help centre exists in which it could appear |
| Perplexity | 🔴 | 🔴 | nothing, across the notice **and all nine** Privacy & Data articles |

**Anthropic's article is titled with the question itself** — *"I would like to input
sensitive data into my chats with Claude. Who can view my conversations?"* — which
is the strongest form this disclosure takes anywhere on the table, and we had the
cell reading "no disclosure … in the consumer privacy policy or FAQ".

**The grading line that separates 🟢 from 🟡 here, and it is worth keeping:** 🟢
answers *who reads my conversations, and when*. 🟡 discloses that humans review
**something** without letting the reader place their own chats inside it — OpenAI
scopes it to reported content only; Microsoft states it for every Microsoft
product at once, so a Copilot user cannot tell if it means them.

**The claim that fell:** "Google is the only provider that tells consumers humans
read some conversations." Google is still best on this dimension, but for a
narrower reason — it is the only one tying review to a **retention period** (three
years, de-identified) and to the **state of your privacy settings** (review
continues with Activity off). Keep the narrow claim; the broad one was false.

### Running score for the 2026-08-29 pass

**Fourteen cells corrected across all three axes**, thirteen of them in the
provider's favour, and every one published before we graded it. The columns that
broke were the ones that looked most uniform: `human_review` (5×🔴 → 2×🔴),
`context_window` (7×🔴 → 5×🔴), `allowance` (8×🔴 → 7×🔴), and xAI's all-🔴
environmental row. **A column of one colour is not a finding until someone has
read every cell in it.**

## E1m. Google's "median prompt" — RESOLVED, and the answer is worse than a gap

**The open question was: Google publishes 0.24 Wh and 0.26 mL for the "median
Gemini Apps text prompt" but never says how many tokens that is, so the figure
cannot be turned into a rate. Recorded since 2026-08-28 as the largest error
source in the water model (F1c).**

**Resolved 2026-08-29 by reading Google's own methodology paper — arXiv
2508.15734, *Measuring the environmental impact of delivering AI at Google
Scale*. `curl` the PDF and `pdftotext -layout` it; it is 5 pages, not the 98-page
report.** The earlier pass searched this paper and concluded the token count "is
not there". That was right, and it missed why:

> **THERE IS NO DENOMINATOR BY CONSTRUCTION.** The paper defines the figure as:
> take the average energy per prompt **for each model**, rank the models by that
> value, build a cumulative distribution of prompts across that ranking, and find
> the model serving the 50th-percentile prompt. "The average energy/prompt is
> defined as the energy of the median Gemini Apps text prompt on that day."

**So "median" describes the MODEL, not the prompt.** The headline number is an
average over every prompt that one model served, and the size distribution of
those prompts is never characterised. **It cannot be converted to a per-token
rate even in principle** — there is nothing to divide by. A reader cannot apply
it to their own usage, and neither can we.

### What this changes for the water model (F1c)

**Stop treating Google's 0.26 mL as a fixed point our per-query model should
reconcile to.** It is not a measurement of a query of any particular size. Two
consequences:

1. Any residual between our modelled mL-per-query and Google's 0.26 mL is **not
   evidence our model is wrong**, because the two quantities are not the same
   kind of thing. Do not tune to close that gap.
2. **Mistral remains the only usable anchor** — its LCA states 45 mL and 1.14 g
   CO₂e for a **400-token response**, and Google's own paper cites it that way.
   A published figure with a stated token count is worth more than a bigger
   company's figure without one.

### Two things that are to Google's credit, and belong in the cell

- **It publishes the full methodology**, which is how this was diagnosable at all.
- **It reports both boundaries rather than the flattering one**: 0.10 Wh / 0.12 mL
  on the narrow "Existing Approach" against **0.24 Wh / 0.26 mL** on the
  "Comprehensive Approach" — a **2.4× spread from a single measurement** — and the
  figure Google quotes publicly is the **larger** one. That is the opposite of
  cherry-picking and is why the cell stays 🟡 rather than dropping to 🔴.

### The line worth quoting back

The same paper faults OpenAI's 0.34 Wh disclosure for providing **"no explanation
of the measurement boundary or methodology used to arrive at this number, making
it impossible to compare with other estimates"** — and notes that Mistral states
its figure per 400-token response. **Google identified the failure precisely, then
shipped a version of it.** That is the finding, and it is more useful than the
"no denominator" framing it replaces.

**Boundary spread is a re-usable comparability test.** Where a provider publishes
one number, ask what it would be under a narrower boundary. Google is the only
provider here that answers that question about itself.

## E2. `datacenters.json`

**Goes stale fast** — campuses get announced, capacity comes online, and grades
change when a watchdog or a utility publishes something the company won't.

**Per site:** `power_mw`, `power_mw_planned`, `water_grade`, `water_note`,
`sources[]`, `as_of`. Currently 12 sites across 7 providers.

> **FULL PASS 2026-08-25: all 12 sites re-verified, backlog cleared.**
> `last_updated` moved off 2026-07-13 for the first time, because the file-level
> claim is finally earned. Every `as_of` now reads `2026-08`. Rationale is in
> `_meta.verification_status` (renamed from `partial_verification`, which was
> spent). **No provider badge moved** — the two changes that could have move
> nothing on their own and are flagged below.
>
> **Microsoft's per-location table does NOT reach either Fairwater site.** Table 15
> covers Microsoft-**owned** datacenters under its own operational control for
> **FY25, ended 2025-06-30**. Fairwater Atlanta is QTS-leased *and* was not
> operational in FY25; there is no Mount Pleasant row at all.

### The two flagged grading calls — decide these deliberately or leave them

Both are genuinely ambiguous, both were left at the grade they already had, and
neither should be flipped as a side effect of some other change.

1. **`google-the-dalles` — partial, but arguably transparent now.** Google's 2026
   report publishes it in the same table and format as Council Bluffs (654.3 Mgal
   withdrawn / 185.3 discharged / 469.0 consumed, 2025). By the stated rule —
   *transparent means the company discloses it itself* — that is transparent. It is
   held **partial** to preserve the lede's other promise, *"who had to surface it"*:
   here, a newspaper and a lawsuit. **Grading it transparent erases the litigation
   history; grading it partial treats an identical disclosure differently from
   Council Bluffs.** No MW is published, so the choice does not move any badge.

2. **`aws-anthropic-new-carlisle` — partial, but arguably opaque.** There is **no
   operational water figure from anyone**; Indiana does not require reporting. By the
   Fairwater-Atlanta rule (*closed-loop site with no published number is opaque*)
   this is opaque. By the Abilene precedent (*a one-time initial-fill figure was
   enough for partial*) the county's 31M gal/day construction dewatering permit
   supports partial. **This one has teeth: at 1,100 MW, flipping it takes
   Amazon/Anthropic from 🟡 to 🔴** — the weighted score goes 2.00 → ~1.24.

**Site notes are PUBLIC copy.** They render on the page inside "show the math".
Write them for a reader: no maintainer instructions, no names, no "don't change
this". Maintainer guidance goes in `_meta.verification_status` (which does *not*
render) or here. A note shipped in the Microsoft PR saying "Do not flip this grade"
went live before this was caught — grep the notes before merging.

**Rules:**
- A few `power_mw` values are third-party estimates. **Don't move a badge on an estimate.**
- Early-stage campuses with no meaningful operating capacity are tracked but carry no capacity weight until they're running.
- Colocation landlords (Equinix, NTT, CyrusOne) aren't scored — they publish fleet-wide efficiency rather than per-AI-site figures, and need their own treatment. Adding them is a decision, not a gap to fill.
- Grades roll up **capacity-weighted**, so adding a large opaque site moves a provider's grade. Expect that, and re-read the provider row afterwards.

## E3. Hardcoded coverage counts

Adding or removing a site means editing prose in at least two places:
- `transparency-index.json` → `_meta.caveats` — "12 sites across 7 providers"
- `PROJECT-CONTEXT.md` §7 — "**12 sites / 7 providers**" plus the per-provider grade list

Same trap elsewhere: "5 of the 8 providers" (Auditor coverage), "26 plans", "all
56,250 answer combinations". Grep for digits in prose after any structural change.

### E3a. Stale superlatives — the class of bug counts don't cover (2026-08-30)

**Counts rot visibly. Superlatives rot silently, and two were found in one sweep.**
Both were prose asserting a ranking that the data had already contradicted, and in
both cases the *number* had been updated correctly while the *sentence it justified*
was not.

| Where | Claimed | Actually | Wrong since |
|---|---|---|---|
| `audit.html` DeepSeek caveat | "still the cheapest provider we track" | **third** — behind Mistral $0.262 and OpenAI $0.450, at $0.660 | 2026-08-24, the day the rise landed |
| `pricing.html` allowance callout | ChatGPT Go's is "the only absolute figure published anywhere" | **two** are disclosed; Perplexity Max publishes 10,000 credits/month | 2026-08-29, when Perplexity was added |

**The callout was contradicting itself inside one paragraph** — it computed
"2 have a usage cap the provider publishes" and then said "the only absolute figure"
two clauses later. **Both errors ran against a provider**, understating what DeepSeek
charges relative to rivals and understating what Perplexity discloses. That is the
direction E1g identifies as worst.

**The rule: when a number moves, re-run every ranking the old number justified.**
Recording the new value is half the job. Neither of these would have been caught by
re-reading the provider's page, because the provider had not changed anything — we had.

**Guards, both validated by reintroducing the bug:**
- `check-prices.js` §9 recomputes the per-provider price ranking and fails if the
  superlative returns, if DeepSeek stops being third, or if the `mistral < openai <
  deepseek` order the copy assumes flips.
- `check-prices.js` §10 fails if the callout calls an allowance "the only" while more
  than one plan is `disclosed`, if a disclosed plan lacks a nameable cap, or if the
  callout stops deriving its list from `plan-limits.json`. **The callout now enumerates
  the disclosed plans from the data, so that sentence cannot go stale again.**
- `test-auditor.js` asserts the DeepSeek caveat reaches `r.why` and says something
  true (65 → 69 checks). A string search proves the copy exists; only this proves it
  renders.

**Two traps worth remembering from writing those guards.** The first version of §10
failed on the clean file, because the explanatory comment describing the fix quoted
the superlative it had removed — **strip comments before grepping for prose.** And the
first version of the "still derives from data" check matched a string that appears
twice, so deleting the naming logic left it green; **anchor a guard on the construct
you actually care about, and verify it fails when you remove that construct, not a
lookalike.**

⚠️ **"8 providers" is now ambiguous and every instance needs reading before it is
changed.** Since 2026-08-29 `prices.json` carries **10** providers, but the
transparency index still grades **8** and the Auditor still covers **5**. Those are
now three different numbers that used to be two, and most existing prose saying
"eight providers" is about the *index*, where it remains correct. **Do not
bulk-replace.** The counts that did move: `prices.json` → `api` (7→10 in FRESHNESS
A1) and the pricing page's own ticker, which is computed live and needs no edit.

## E4. The two scales are deliberate

The page grades **public knowability** on a 4-state scale and nests the older
**disclosure matrix** beneath it. They are different questions and they will
disagree. **Don't "reconcile" xAI's 🟡-vs-🔴** — it's documented in
`_meta.detail.note`.

---

# F. Water intensity

## F1. `extension/water.json`

**Re-sourced 2026-08-28.** `_tiers_last_sourced` is now `2026-08`; `_last_updated`
tracks the file, `_tiers_last_sourced` tracks the research behind the numbers. The
split exists (since 2026-08-24) so routine model additions can't make the intensity
estimates look freshly verified. **Don't bump `_tiers_last_sourced` without actually
re-reading the primary sources** — that field is the whole point.

**What the 2026-08 re-source found: the anchors did not move.** Google's 0.26 ml per
median Gemini Apps text prompt and Altman's 0.32 ml per ChatGPT query are still the
only first-party per-prompt figures in existence, and **nobody publishes water per
token**. Verified against primary sources, not coverage: arXiv:2508.15734 is still
v1 (21 Aug 2025, never revised); Google's 2026 Environmental Report repeats the same
May-2025 measurement (independently confirmed by `transparency-index.json`'s direct
read on 2026-08-25); Anthropic still discloses nothing. Li et al. **has** since been
peer-reviewed — Communications of the ACM 68(7):54-63, July 2025, doi 10.1145/3724499
— with unchanged numbers; we had only ever cited the preprint, and now cite both.

**Six errors found in how the file described its own numbers.** None changed a tier
value; all six changed what we were *claiming*:

| Was | Now | Why it mattered |
|---|---|---|
| Google's 0.26 ml labelled "scope 1+2 on-site" | scope-1 on-site cooling only | Google's boundary excludes electricity-generation water — the exact gap the academic scope exists to fill. Wrong in the direction that flatters the provider. |
| "~500ml per 20-50 queries = ~10-25ml per query" | 10–50 ml per response | Halved the top of Li et al.'s own stated range. |
| "10-33x more water-efficient" | ~8.5× like-for-like, on-site | 33× is Google's **energy** cut and 44× is **carbon**; neither is water. `transparency-index.json` already labelled them correctly — the extension didn't. |
| "Varies 10-25x by location" | ~5× (Li et al.'s own spread) | Unsourceable; appears to be the 10–25 ml-per-query figure restated as a multiplier. |
| Academic tier "derived" as per-query ÷ 500 | stated as a judgement, with its bracket | 16.9 ml ÷ 500 = 0.0338, not the 0.020 in the file. **A reader checking our arithmetic could not reproduce our number from our stated method.** |
| `moduledge.com` in `_sources` (Apr 2026) | removed, with reason recorded | ModulEdge s.r.o. sells modular data centres and waterless cooling. A vendor blog, carrying the newest date in the list, so it read as our most current evidence. |

**Two of these were live in the UI** — `extension/sidepanel.html` repeated the scope
error and the "10–25×". Both fixed there in the same commit. **If you correct a
figure in `water.json`, grep `sidepanel.html` for it too.**

**`_open_questions` — needs Rory, don't resolve silently** (both researched in a second pass the same day — see **F1a**):

1. **`token_divisor`** — the 500-token divisor converting per-query anchors to
   per-token is unsourced, and *every* figure in the file scales inversely with it.
   Google's anchor is per prompt; Li et al.'s is per 150–300 word output (~200–400
   tokens); the extension multiplies by input+output combined.
2. **`academic_tier_value`** — 0.020 ml/token sits in a defensible 0.004–0.0338
   bracket. Moving it shifts user-facing full-scope numbers up to ~1.7×. Left alone
   because no new evidence justified moving it.

**The silent failure:** a model priced in `prices.json` with no `water.json` tier
renders **no water figure at all**, with no error. That gap had accumulated across
nine models before it was caught.

**Tiers:** `large` / `medium` / `small` / `tiny`, each with a conservative and an
academic ml-per-token figure. Adding an untracked model means **choosing** a tier —
that's a judgement about the model's size, and it's part of why some models are
deliberately untracked (A3).

**Goes stale when:** a provider publishes real per-token water data (nobody has
yet), or the underlying academic estimates are revised. Next re-source should
re-check the same four: arXiv:2508.15734 for a v2, Google's next Environmental
Report, Anthropic for any first disclosure, and Li et al. for a revision.

### 2026-09-19 re-source — the anchors held, and a load-bearing citation was a version behind

**All four things this section names as the next re-check were checked at source, and
none had moved.** arXiv:2508.15734 (Google's own measurement paper, origin of the 0.26 mL
anchor) is **still v1**, submitted 21 Aug 2025, never revised. Google has published **no
2027 Environmental Report** — sustainability.google still serves the 2026 edition we read
directly on 2026-08-25. **Anthropic still discloses nothing**: its Transparency Hub runs to
13,000 characters and contains the words *water* and *energy* **zero** times, with no
environmental link on it at all. Li et al. is **still at v5** (26 Mar 2025), CACM version
unchanged. No provider publishes water per **token**, which is still why this file models
rather than quotes. `_tiers_last_sourced` is now `2026-09`, honestly earned.

⚠️ **What this pass found instead: the benchmark every energy curve is fitted to had been
revised four times without us noticing.** Jegham et al. was cited here only as
*"arXiv:2505.09598, May 2025"* — which is **v1**. The paper now stands at **v6 (24 Nov
2025)**, and two of those revisions changed the PDF substantially in size. Nothing in this
repo compared our transcription against the paper: `test-water-model.js` checks our curves
against `derive-water-model.js`'s copy of Table 4, so a silent revision of the *source*
would have been invisible forever.

**Re-read from v6 and the transcription is CORRECT** — all 30 models across all three
prompt configurations, every value matching. So the model rests on current data and
nothing needed refitting. That is luck rather than process, and the process is now:

- **the version is pinned in both places** (`water.json` `_sources` and the comment above
  `MEASURED` in `derive-water-model.js`), so the next pass can see at a glance whether it
  has moved;
- **the pin is a two-copy fact and guarded** — `test-water-model.js` fails if the two
  citations disagree, verified by bumping one to v7 and watching it fire. It cannot check
  the paper itself from CI, but it can refuse to let someone update the citation without
  re-reading the table, or the reverse.

**Watch for:** the paper's own prose says DeepSeek-R1 (DS) is **29.075 Wh** at long context
while its Table 4 says **29.078**. We transcribe the table. Don't "fix" it to the prose.

**Two models added this pass** — Claude Fable 5.1 and Mythos 5.1 — both `large` on `aws`,
matching their 5.0 siblings, which is the judgement A3 warns is required rather than
automatic. The coverage tripwire in `test-water-model.js` moved 77 → 79 by hand.

**Guard:** `check-prices.js` — "priced, no water tier" is its first check. Nothing
guards the *figures* or their descriptions; only a re-source like this catches those.

### F1a. The two open questions, researched (2026-08-28, second pass)

Both were chased down the same day. **There is real evidence on both, and it points at
something bigger than either question: the constant-ml-per-token model is structurally
wrong, not merely mis-calibrated.** Numbers deliberately unchanged — this is a design
decision, not a data refresh.

**The divisor.** 500 has evidence against it now:

- **Li et al.'s own "medium-sized request"** — the thing the 16.9 ml figure describes —
  is ~800 words in plus 150–300 words out, i.e. **~1,300 tokens**. We divided the
  academic anchor by a number ~2.6× too small.
- **Google publishes no token count** for its median Gemini prompt (searched the paper
  directly), so the conservative divisor stays genuinely unsourceable.
- **OpenRouter's 100-trillion-token study** (arXiv:2601.10088) measures exactly what the
  extension multiplies — prompt+completion per request — at **over 5,400 by late 2025**,
  up from under 2,000 in late 2023. *Caveat: router/API traffic, skewed toward developer
  and agentic workloads; a proxy for chat usage, not a measurement of it.*

**The academic tier.** `Jegham et al.` (arXiv:2505.09598) answers this directly, and **we
were already citing it without using it.** It gives per-query energy for 30 models at three
*known* token configs, plus a water equation — `Water = E × PUE × WUE_site + E × WUE_source`
— that is precisely our conservative/academic split. Reconstructing water from its Table 4
energies and Table 1 multipliers **reproduces four figures the paper states in prose**
(219 mL vs "over 200", 34.7 vs "only 34", 2.4 and 3.9 vs "under 4"), so the reconstruction
holds. Measured against it, the shipped tiers are roughly right at short queries and
overestimate progressively as queries lengthen:

| Full scope, EcoMeter ÷ Jegham | 400 tok | 2,000 tok | 11,500 tok |
|---|---|---|---|
| o3 (large) | 1.5× over | 1.7× over | 4.0× over |
| GPT-4o (medium) | 2.6× over | 4.6× over | 11.1× over |
| Claude-3.7 Sonnet (medium) | 1.0× | 1.6× over | 5.0× over |
| GPT-4.1 nano (tiny) | 2.1× over | 3.7× over | 14.8× over |

**Why: per-token water isn't constant.** A 28× rise in tokens (400 → 11,500) raises energy
only ~5×, because latency-to-first-token, prefill and idle capacity don't scale with length.
A single ml/token figure can be right at one query size and nowhere else — **picking a better
divisor only moves where it's right.** This is the same direction and shape as the
prompt-caching bias already disclosed in `sidepanel.html` ("we overestimate, and the gap
widens as a chat gets longer"), from an independent cause, and it is **currently undisclosed**.

**Bonus: the "~40×" full-scope multiplier is outside the evidence range.** We ship 38×
(0.020/0.00052). Real infrastructure implies **Google 5.0×**, **Azure/OpenAI 13.9×**,
**AWS/Anthropic 25.9×**. It also isn't a constant: the *better* a provider's on-site cooling,
the *higher* its multiplier, because scope-2 stays put while scope-1 shrinks. A single global
multiplier is wrong in kind, not just in value.

**Three options, all of which move user-facing numbers.** Rory chose **(2)** — see **F1b** for what shipped:

1. Keep the linear model, re-centre the divisor on a defensible query size. Cheapest; still wrong at both ends.
2. Make water a function of query size, the way the cost model already handles context replay. Most accurate, most work.
3. Keep the numbers and disclose the bias, as the caching disclaimer already does.

Working scripts for the whole derivation are in the session scratchpad (`jegham-per-token.js`,
`error-profile.js`) — both are pure arithmetic over the two papers' published tables and can be
re-run against a newer benchmark.

### F1b. The query-size water model (shipped 2026-08-28)

**Option 2 from F1a was taken: water is now a function of query size.** The flat
ml-per-token constants are gone.

```
water_ml_per_request = base_ml_per_request
                     + ml_per_input_token  * input_tokens
                     + ml_per_output_token * output_tokens
```

per tier, per scope, summed over turns. **Deliberately the same shape as the cost
model** — fixed per-request cost, cheap input, expensive output — because the
physics matches: latency-to-first-token and idle capacity don't scale with length,
prefill is parallel and cheap, decode is sequential and bandwidth-bound.

**Fitted, not chosen.** `scripts/derive-water-model.js` fits the parameters to
Jegham et al. (arXiv:2505.09598) — 30 models at three known token configurations,
with their water equation `E × PUE × WUE_site + E × WUE_source`, which *is* our
conservative/academic split. Tier parameters are fitted across all models in a tier
at once, constrained non-negative, minimising relative error. **Re-run the script;
don't hand-edit `_model`.**

- An exact 3-point-per-model solve **overfits** — it returns negative bases and
  negative input rates, which would show water *falling* as you type. Hence the
  pooled, constrained fit. RMS relative error 17–43%; still order-of-magnitude.
- **Independent cross-check the fit was not tuned to:** the medium tier predicts
  **0.22 ml** for a 1k-in/300-out prompt against Google's measured **0.26 ml**
  (0.86×) — different provider, fleet, WUE and method.
- The full-scope multiplier is now **14–25×**, inside the range real infrastructure
  implies (Azure 13.9×, AWS 25.9×). The old shipped value was 38×, above everything.

**Water and cost make opposite caching assumptions, on purpose.** Cost uses the
replayed transcript, because billing really does re-charge the whole history each
turn. Water uses **only the visible new input**, because compute does *not*
re-spend a cached prefix — the KV cache is reused. Feeding the replayed figure into
water put a 20-turn chat at **1.29 ml per request against Google's measured 0.26**,
~5× too high. Residual risk runs the other way: where a provider doesn't cache, we
now understate prefill.

**Effect on users:** short turns barely move; long sessions fall substantially
(~4× on a 40k/10k session, full scope). The panel was overestimating long chats.

> **`_tier_inversion` — a live finding, shipped rather than smoothed.** The fitted
> output rates are **not monotonic**: `small` (6.32e-4 / 9.02e-3) sits above
> `medium` (4.81e-4 / 6.96e-3). In Jegham's data Claude-3.5 Haiku draws 8.010 Wh on
> a long query — more than Claude-3.7 Sonnet (5.671) and far more than GPT-4o
> (2.875) — and runs on AWS, whose off-site WUE is higher than Azure's. That matches
> the paper's own headline: infrastructure outweighs architecture. **It undercuts the
> premise of size-based tiers.** Deliberately *not* guarded — a monotonicity check
> would only force the data to be quiet. **Open for Rory:** accept non-monotonic
> tiers, or drop size tiers for per-model/per-host figures. **Rory took the second: see F1b was superseded within the hour by F1c**, which separates energy from infrastructure and removes the inversion entirely.

**Still true, and recorded in `_remaining_caveats`:** one benchmark, itself modelled
(inferred hardware, published multipliers, API latency) rather than metered; wide
tier spreads; and Google/xAI models assigned tiers by analogy since Jegham covers
OpenAI, Anthropic, Meta and DeepSeek only.

**Guards:** `check-prices.js` gained six water-model checks (shape, both scopes, all
four tiers, non-negative finite parameters, known tier names, academic > conservative)
— **each verified by injecting its fault**. `test-water-model.js` is new: it lifts
`waterForRequest` out of `sidepanel.js` rather than restating the formula, and pins
that the parameters still reproduce the source data, that the curve stays sublinear
and monotonic, that the Google cross-check holds, and that the specific regression
this replaced (4.0× over on a long query) stays fixed.

### F1c. Energy × infrastructure — the model that fits all the published data (2026-08-28)

**F1b's tier inversion wasn't a wart to accept; it was the model telling us size was
doing two jobs.** Water is now:

```
water_ml = energy_wh(model, in, out)  ×  water_rate(host, scope)
```

Model efficiency and infrastructure are **separated, because the evidence separates
them**: the same DeepSeek model uses **7–10× more water on DeepSeek's own data
centres than on Azure**. Once that's explicit, a "small" model on thirsty
infrastructure beating a "medium" one on efficient infrastructure is just a fact,
not a paradox — and adding a model and re-sourcing a host's WUE become independent
jobs. `_tier_inversion_resolved` keeps the history.

**Two corrections to how the water rate is computed**, both from primary definitions:

1. **WUE is defined per unit of IT energy** (The Green Grid), and Google applies it
   that way — `Water/prompt = (E_total − E_overhead) × WUE`, **no PUE multiplier**.
   Off-site generation water *does* carry PUE, since it tracks grid draw. Jegham has
   this the other way round. We follow the operator definition:
   `conservative = wh × wue_site`, `academic = wh × (wue_site + pue × wue_source)`.
2. **Host figures come from our own index, not the paper.** `transparency-index.json`
   has directly-read 2025 numbers that are newer: **AWS WUE 0.12 (2025), not 0.18
   (2023)**; Microsoft 0.27, not 0.30. Using the paper's would have overstated every
   AWS-hosted model by ~50%.

Energy — and *only* energy — comes from Jegham's Table 4, which is a measurement of
models, independent of anyone's cooling, so it survives host figures being re-sourced.

**Every published per-prompt figure now either feeds the model or tests it:**

| Published figure | Role | Result |
|---|---|---|
| Google 0.26 mL/prompt (arXiv:2508.15734) | **anchors Gemini's energy** | 0.26 mL ⇒ 0.226 Wh IT. Only first-party per-prompt energy anyone publishes |
| Jegham Table 4, 30 models | **fits every energy curve** | worst per-model error 29% |
| AWS / Microsoft / Google / Meta PUE + WUE | **sets the water rates** | all directly read, dated, sourced |
| Li et al. 16.9 mL (GPT-3, 2023) | validation | we give 9.32 mL — lower, as 2025 models should be |
| Altman 0.32 mL/query | validation | we give 0.11–0.15 mL for GPT-4o. **His figure has no methodology**; the gap is his to explain |
| Mistral 45 mL/400 tokens (LCA) | validation | we give ~8.7 mL **operational** — the ~5× gap is training + embodied hardware |

Anchoring Gemini mattered: on a cross-vendor class average it came out **2.3× over
Google's own measurement**. It now brackets it.

**16 of 68 models sit on a curve fitted to that exact model; 52 use a class
fallback.** Per-model fits carry ≤29% error, class fallbacks 39–74% — so a class
figure is a genuinely weaker claim, and **the panel says which on hover**. Only exact
id matches get a measured curve: a 2026 Sonnet does not borrow Claude-3.5 Sonnet's
numbers.

> **The one number that would most improve this model is one Google already has.**
> Gemini is anchored on their measurement, but they don't publish the token count of
> their median prompt, so mapping it to the 100-in/300-out config is our assumption.

**Still true:** all energy rests on one benchmark, itself modelled rather than
metered. xAI and Mistral publish no PUE or WUE and use the median of the four hosts
that do. Google publishes no fleet-wide WUE either. **Both scopes are operational
only** — no training amortisation, no embodied hardware; Mistral's LCA says that's a
~5× gap we don't model.

**Guards:** `check-prices.js` carries **ten** water checks (host numbers finite and
non-negative, every host sourced, `wue_source > 0`, curve shapes, all four class
fallbacks, non-zero output cost, and the model→host / model→curve joins) — **each
verified by injecting its fault, 10/10 caught**. `test-water-model.js` lifts
`waterForRequest` from `sidepanel.js` and pins the energy fit against Table 4, the
host rates against their sources, all six validation figures above, sublinearity,
monotonicity, and both historical regressions.

**Re-run `node scripts/derive-water-model.js --write` rather than hand-editing
`_hosts` or `_energy`.** It is idempotent and re-migrates the model entries.

### F1d. Two hosts added 2026-08-29 for the Chinese labs — one first-party, one not

**`alibaba`: PUE 1.187 and WUE 1.198 L/kWh, both FIRST-PARTY.** Alibaba Group's
**2026** ESG Report (PDF on `alibabagroup.com`, text-extracted 2026-08-29): PUE 1.187
across self-built data centres, down from 1.190 in FY2025; WUE published as a
three-year series — **FY2024 1.205, FY2025 1.144, FY2026 1.198**; clean electricity
73.6%. Only `wue_source` remains inferred (Jegham's off-site generation figure, which
Alibaba does not publish), so the entry is still mixed provenance but far less so.

**NOTABLE, and it belongs in the transparency index if Alibaba ever reaches it:
Alibaba publishes a fleet-wide WUE series for its self-built data centres and Google
does not.** The `google` host note in the same file records that gap. A Chinese
provider out-disclosing Google on a specific environmental metric is the kind of
finding that only survives if we keep grading the axis and not the flag.

#### ⚠️ This entry was WRONG for about an hour, and the failure is the lesson

The first version said **PUE 1.200 from the FY2024 report** and **"no Alibaba WUE
figure found"**, inheriting `china_avg`'s 1.2. **All three parts were wrong**: the
current PUE is 1.187, Alibaba does publish a WUE, and clean electricity is 73.6% not
56%.

**Cause: I stopped at a search snippet about a two-year-old report instead of opening
the ESG resource page, where the current PDF is two clicks away.** An asserted absence
resting on an inadequate search — **the exact failure this file documents at E1g, and
committed in the same change that cites it.** What makes it worse is that the entry
*itself* flagged "a newer ESG report almost certainly exists and was not looked for",
so the gap was known and the wording still described Alibaba's silence rather than my
search.

**`wue_site` barely moved (1.2 → 1.198). The number was never the problem; the
provenance claim was.** In a project whose product is knowing what is published and
what is guessed, a right number with a wrong label is still a defect.

**The rule, stated so it is reusable:** when a provider publishes annual reports, find
the *reports index* and take the newest. Never conclude "they don't publish X" from a
search snippet, a blog summary, or a single JS-rendered marketing page. `pdftotext` on
the actual PDF took one command and settled all three figures at once.

**`china_avg`: PUE 1.27, INFERRED**, used for Z.ai and Moonshot. Numerically identical
to the existing `deepseek` host — both are Jegham et al.'s average of the thirty most
efficient Chinese data centres — and deliberately kept as a separate key so DeepSeek's
published figures do not move. **The two could be merged; that is a judgement call for
Rory, not a silent tidy-up.**

**Its `note` is worded as a statement about us, not about them:** *we did not locate a
PUE or WUE disclosure for Z.ai or Moonshot.* That is not the same claim as "they
publish nothing", and only one of the two is supported by what was actually done. If
either lab ever reaches the transparency index, that cell starts at ⚪, not 🔴.

---

# G. Extension mechanics

## G0. ⛔ BLOCKER — the Chinese models cannot go in the extension picker yet

**This is a tokenizer problem, not a data problem, and it is the reason the
2026-08-29 work stopped at the price tracker.** Anyone tempted to "finish the job"
by adding Qwen/GLM/Kimi to `MODEL_CATALOG` must read this first.

`getEncodingForModel()` in `sidepanel.js` has no branch for any of them. Verified by
lifting the function and running it:

| key | encoding it gets |
|---|---|
| `qwen3.8-max`, `qwen3.8-27b` | `char-ratio` |
| `glm-5.3`, `glm-5.3-flash` | `char-ratio` |
| `kimi-k3`, `kimi-k2.7-code` | `char-ratio` |
| `mimo-v2.5`, `hy3` (if ever added) | `char-ratio` |
| `deepseek-v4-flash` | `cl100k_base` (explicit branch) |

**`char-ratio` divides prose by 4.0 characters per token. That is an English ratio,
and these are Chinese-first models.**

### Measured, 2026-08-30 — not asserted

Bundled `cl100k` vs `charRatioEstimate()`, both lifted from the shipped extension:

| sample | chars | cl100k | char-ratio | error |
|---|---|---|---|---|
| English prose | 184 | 33 | 46 | 1.4× **over**count |
| **Chinese prose** | 62 | 61 | 16 | **3.8× UNDER**count |
| Mixed CN/EN | 52 | 22 | 13 | 1.7× undercount |

**⚠️ Read the caveat before quoting 3.8×.** cl100k is *not* Qwen's tokenizer — Qwen,
GLM and Kimi all ship CJK-optimised vocabularies and will produce **fewer** tokens on
Chinese than cl100k does. So 3.8× is an **upper bound** on the error, measured against
the wrong tokenizer because it is the one we have. The true figure against Qwen's own
BPE is unmeasured. It is still certainly a large undercount, because no CJK tokenizer
comes close to 4 chars/token.

### Why this is disqualifying rather than merely imprecise

**It fails in the direction that flatters the provider.** A Qwen user typing Chinese
would see roughly a third of their real tokens, so a third of the real cost, water and
energy. The whole mission is closing exactly that asymmetry — shipping a counter that
under-reports Chinese usage by multiples would make the tool lie on the provider's
side, for precisely the users most likely to type Chinese.

Note the English row fails the *safe* way (overcount). This is not a general accuracy
complaint about `char-ratio`; it is specific to CJK.

### What unblocking actually needs

1. **Bundle real tokenizers.** `tokenizer_hf.js` and `scripts/fetch-tokenizers.js`
   already exist for this, but `fetch-tokenizers.js` knows **only `deepseek`** and
   `extension/tokenizers/` contains **nothing but a README**. Add Qwen / GLM / Kimi
   vocabularies there.
2. **Watch the bundle size.** `tokenizer_o200k.js` is 2.7MB and `cl100k` is 1.0MB
   against a ~1.6MB zip today. Three more full vocabularies would dominate the
   package — check whether the HF path can load them lazily rather than bundling.
3. **Re-run `scripts/calibrate-tokenizer.js`** — its corpus is built from this repo
   and is therefore all English. **Its measured ±10.5% band does not apply to CJK
   text and should not be shown next to a Chinese token count.**
4. Only then add a `getEncodingForModel` branch and the `MODEL_CATALOG` entries.

**Until all four are done, keep these models out of the picker.** They are correctly
absent today — `grep -c "qwen\|glm-\|kimi" extension/sidepanel.js` returns 0.

**`content.js` is a second, independent blocker:** its `PLATFORMS` list covers 12
hosts and **none is Chinese** — no `chat.qwen.ai`, `kimi.com`, or `chat.z.ai`. Adding
them means new DOM selectors, which G1 below calls the biggest unguarded risk in the
project.

## G1. Platform DOM selectors — the biggest unguarded risk

**`extension/content.js` → `PLATFORMS`**, 11 hosts, each with CSS selectors for
user and assistant messages.

**Nothing tests these.** When a platform ships a redesign the selectors stop
matching and EcoMeter silently counts nothing — no error, no zero, just a panel
that stops moving. No script can catch this; it needs a human or a browser.

| Host | Anchored on |
|---|---|
| claude.ai | `[data-testid="user-message"]`, `.prose`, plus a special scraper |
| chatgpt.com / chat.openai.com | `[data-message-author-role]` |
| gemini.google.com | `user-query` / `model-response` custom elements |
| grok.com | plus an `x.com` path guard and programmatic injection |
| chat.mistral.ai · perplexity.ai · copilot.microsoft.com · poe.com · chat.deepseek.com | per-platform selectors |

**Check:** open each platform, send a message, confirm the side panel's count
moves. `.prose` and the Gemini custom elements are the most fragile — a generic
class name and framework-specific tags respectively.

> **Not checked on the 2026-08-24 pass — needs Rory.** Verifying these requires
> being logged in to eleven consumer AI products and sending a real message in
> each. No script can substitute, and no agent can do it without your sessions.
> **This is the single largest unguarded risk in the repo**: the failure is
> silent, and the extension shows a panel that has simply stopped counting.

## G2. Host permissions

`extension/manifest.json` → `host_permissions` + `content_scripts[].matches` must
stay in step with `PLATFORMS` and with reality (domain moves, new platforms).

**Adding a host is not free:** it triggers store permission re-review and a
user-facing permission notice on update. The pending build already adds
`generativelanguage.googleapis.com` for the opt-in Gemini token count, so expect
that regardless.

**Knock-on:** any change here changes `STORE-SUBMISSION.md` (per-permission
justifications), `STORE-LISTING.md` (the platform list — see H1), and possibly
`privacy-policy.html`.

**Guard added 2026-09-19: `scripts/check-extension.js`, and it is in CI.** This was
unguarded, and the failure is silent in the worst way — a platform in `PLATFORMS` with no
`content_scripts` match never runs, so the panel simply stops counting there, which looks
exactly like the DOM-selector rot G1 warns about except that we caused it.

**The rule it encodes is deliberately not "every platform must be in `matches`".** `x.com`
*is* in `PLATFORMS` and is deliberately **not** in `matches`, because x.com is Twitter/X
and granting the whole domain to reach Grok would be a privacy regression; it is reached
by programmatic injection from `background.js` instead. Writing the naive rule would have
invited someone to "fix" x.com by adding it, quietly widening the extension's reach across
all of X while looking like tidying. So the guard carries an explicit programmatic-injection
list with the reason attached, **fails if x.com ever appears in `matches`**, fails if a
declared platform is missing one, fails on a match with no platform behind it, and fails if
`manifest.json` and `prices.json._meta.version` disagree. All four verified by injection.

## G3. Tokenizer accuracy bands

`extension/sidepanel.js` → `METHOD_ACCURACY`. These are user-facing claims about
how wrong we might be, so an optimistic band is a transparency failure, not a
rounding issue.

| Method | Band | State |
|---|---|---|
| `api-visible`, `exact-local`, `tiktoken-exact` | 0% | exact |
| `estimated` | ±11% | **measured** by `calibrate-tokenizer.js` |
| `claude-calibrated` | ±9% current Claude, ±11% older | **measured** 2026-12-18 (cl100k × 1.51 / 1.16; `calibrate-claude-tokenizer.js`) |
| `tiktoken-approx`, `sp-estimated` | ±10% | **unmeasured guesses** — don't quote as measured |

**A "±8%" claim sat in a comment for months and was false** — measured 12.9% MAE
with a −9.4% systematic undercount.

**Re-measure when a provider changes tokenizer.** Anthropic already has: Claude 4.7
and later produce ~30% more tokens for the same text than 4.6 and earlier, so
identical text is *not* an identical token count across generations, let alone
across providers. Any cross-model comparison built on a fixed token count
understates those models by roughly a third.

**Guard:** `calibrate-tokenizer.js` — fails if the UI band is optimistic.

**Open:** validating the two guessed bands needs the relevant tokenizers bundled.

**Claude calibration script added 2026-12-18: `scripts/calibrate-claude-tokenizer.js` — RUN 2026-12-18, result in `scripts/claude-tokenizer-measurement.json`.** The no-key Claude path counts with cl100k and shows `±10% · approx`, a band nobody measured, while Anthropic says Claude 4.7+ produces about 30% more tokens than earlier models and outside tests report 1.4–1.7x OpenAI's tokenizer. Nothing applies a correction, so Claude counts without a key, and every Claude break-even (sized with cl100k chars/token), are probably low. The script counts ~315 repo-built samples plus the 24 chat prompts on Opus 5.5, Sonnet 5.5 and Sonnet 4.6 through `count_tokens`, which Anthropic documents as **free**, and writes per-set Claude/cl100k ratios, chars/token and fit error to `scripts/claude-tokenizer-measurement.json`. Run `--dry-run` first (no key, no network). Tested against a mock server only. **Nothing reads the result yet**: turning it into a correction in `sidepanel.js`, a measured band in `METHOD_ACCURACY`, and Claude chars/token in `derive-archetypes.js` is the next, separate change. Re-run when Anthropic ships a new tokenizer generation.

**Measured 2026-12-18 (Rory's key, free count_tokens, ~300 samples per model):** Opus 5.5 and Sonnet 5.5 give **1.51x** the cl100k count (per set 1.48 prose – 1.62 URLs; the two models differ by 0.2%, so one tokenizer). Sonnet 4.6 gives 1.16x. 1.51/1.16 = 1.31, matching Anthropic's "about 30% more". So the no-key Claude path, labelled `±10%`, **undercounts current Claude by about 32–38%**. One factor of 1.51 would leave about 3% mean error on prose, 7% on code and links, 9% on short chat prompts (p95 up to ~19%). Claude 5.x text runs about 2.5 chars/token on this corpus (3.1 on chat prompts) against the 3.781 the archetypes assume for every provider. 9–22 samples per model failed (scattered, reason not recorded; probably rate limits) and were dropped. Corpus is technical English; no casual or non-English text. **Wired in 2026-12-18 (PR #100):** the extension counts Claude as cl100k × 1.51 (4.7+) or × 1.16 (4.6 and earlier), method `claude-calibrated`, band ±9% / ±11%; pricing.html and audit.html multiply a Claude model's archetype tokens by the same factors from plan-limits.json `_meta.tokenizer` (export-measured tokens are left alone). Claude Pro standard break-even went 27 → 18 msgs/day. The copies are pinned by `scripts/test-claude-tokenizer.js` (in CI). **Known gap:** EcoMeter exports made before this change counted Claude without the factor, so the Auditor underprices Claude for those by about a third; the export carries no marker to detect it. **Re-run** `calibrate-claude-tokenizer.js` when Anthropic ships a new tokenizer, then update the four copies (the guard names them).

## G4. Bundled tokenizers

`tokenizer_cl100k.js` / `tokenizer_o200k.js` (tiktoken, lazy-loaded),
`tokenizer_hf.js` (exact-local byte-BPE, self-verifying — DeepSeek), and the
`tokenizers/` assets staged by `fetch-tokenizers.js` at publish time.

**Goes stale when** a provider ships a new encoding. Symptom: a model routes to the
wrong encoder and its error band is silently wrong. (GPT-5 routing to the wrong
encoding was a real bug.) Re-check the model→encoding map after any A3 change.

## G5. Extension version

Three numbers that should agree: `extension/manifest.json` → `version` ·
`extension/prices.json` → `_meta.version` · what's actually in the store.

**Reactive versioning:** `publish.yml` bumps only when the store rejects the
current version as a duplicate, so manual bumps are respected and never
double-bumped. Don't pre-emptively bump.

**`bump-version.js` maintains the first two of those three** as of 2026-08-29. Before
that it rewrote `manifest.json` alone, so every reactive bump silently desynced
`prices.json._meta.version` — harmless only because nothing checked. It does now:
`build-extension.js` refuses to package the two out of step, so the old behaviour
would have hard-failed the Monday publish on its first retry. The bumper also refuses
to write anything if the two files disagree *before* it starts — fix that by hand
rather than letting a bump paper over it.

---

# H. Store listing and policy

## H0. Building the package — `scripts/build-extension.js`

**Packaging was a manual step until 2026-08-28**, which is why the v6.13 zip shipped
whatever happened to be sitting in the folder. It is now one command:

```
node scripts/build-extension.js          # build + verify
node scripts/build-extension.js --check  # verify only, writes nothing
node scripts/build-extension.js --force  # replace an existing same-version zip
```

**`release.yml` and `publish.yml` call this same script as of 2026-08-29.** Until then
both workflows zipped `extension/` inline with `zip -r . --exclude "*.DS_Store"
--exclude "*/.gitkeep"`, which meant three different definitions of "the package" and
two real consequences: the Release asset carried `STORE-LISTING.md` and
`STORE-SUBMISSION.md` (24 entries, not 22), and **the store upload ran none of the
checks below** — including the one guarding the field that got v6.12 rejected. If you
ever add a packaging rule, it goes in this script and CI inherits it. Don't reintroduce
an inline `zip`.

It writes `ecometer-ai-v<version>.zip` at the repo root (gitignored — packages are
build artifacts, not history) and **refuses to build** if any of these fail:

- `prices.json._meta.version` ≠ `manifest.json` version
- `manifest.description` names any of the nine products, exceeds 132 chars, or
  doesn't appear verbatim in `STORE-LISTING.md` — **this field IS the store's short
  description, and it is what got v6.12 rejected**
- a required file is missing, or `STORE-*.md` leaks into the package
- `ecometer-ai-v<version>.zip` already exists and `--force` wasn't passed. Zips are
  gitignored, so git can't give one back (2026-09-30: a `--help` "sanity check" rebuilt
  over the uploaded v6.15 zip). Any other argument is a usage error that builds nothing.

**Why it writes the zip itself:** there is no `zip` binary on this machine, and
PowerShell's `Compress-Archive` can emit entry names with **backslashes**, which
Chrome rejects. The script deflates through `zlib` and writes forward slashes.
Zero dependencies, like everything else here.

**"Reproducible" only became true on 2026-08-29.** The first version stamped each
entry with the file's own **mtime**, so the archive was a function of the checkout,
not the commit: `actions/checkout` rewrites every mtime to the moment it ran, so no CI
build could ever match a local one and two CI runs of the same commit differed from
each other. Entries now carry the **HEAD commit time, read in UTC** (so the builder's
timezone drops out too); `SOURCE_DATE_EPOCH` overrides it. Checked by building, running
`find extension -type f -exec touch {} +`, and rebuilding under `TZ=Pacific/Auckland` —
all three byte-identical. **If you ever reintroduce a per-file timestamp, this claim
dies with it.**

**Verify a build independently** — don't trust the writer just because it ran:

```
powershell -c "Add-Type -AssemblyName System.IO.Compression.FileSystem; \
  ([System.IO.Compression.ZipFile]::OpenRead('ecometer-ai-v6.14.zip')).Entries.Count"
```

v6.14 was checked this way: 22 entries, **zero backslash separators**, manifest reads
6.14 inside the archive, and all 22 files extract byte-identical to `extension/`.

**`tokenizers/.gitignore` and `tokenizers/README.md` ship on purpose.** `tokenizer_hf.js`
references the `tokenizers/` path, and a zip cannot carry an empty directory — those two
files are what keep it present. Don't "tidy" them out without checking that.

**The one thing the script cannot do is the smoke test.** Load-unpacked at the exact
version being uploaded is still manual, and it is the check that catches what static
verification can't.

## H1. `extension/STORE-LISTING.md`

**Standing rule, at the top of the file:** name supported platforms **at most once,
in prose, and never in the short description.** v6.12 was rejected 2026-07-29 under
*Spam and Placement in the Store* (ref **Yellow Argon**) for "excessive keywords",
quoting the nine-platform list. Code and permissions were never at issue.

**Goes stale when** G2 changes the platform list, or when the copy is edited. The
current description points at a screenshot ("The screenshots below show the full
list of supported platforms") — **if that screenshot isn't uploaded, that's its own
metadata problem, arguably worse than the original rejection.**

## H2. `extension/STORE-SUBMISSION.md`

Paste-ready answers: single purpose, per-permission justifications, the remote-code
answer, the data-usage disclosure (submitted as **"Website content" only**, with
reasoning in its §3), and the explanation that the Auditor export is a local file
save, not an upload.

**Must match the current manifest exactly.** A permission in the manifest with no
justification here is a rejection.

## H3. `extension/privacy-policy.html`

**Effective date: July 27, 2026.**

Must describe the actual data flows, which today are: nothing leaves the device
except the two **opt-in, off-by-default, key-gated** provider token-count calls
(Anthropic for Claude, Google for Gemini), sending only the user's own message
text to that provider's token-count endpoint.

**Redeploy the hosted policy in the same release as the zip** — the store checks
the URL resolves and that the policy matches the permissions requested.

If G2 or the token-count behaviour changes, this file and its effective date
change with it.

## H4. The shipped build vs `main`

### v6.20 BUILT 2026-11-26 — NOT uploaded yet (Rory uploads manually). Supersedes 6.19, which was never uploaded

**Why:** #96 and #97. Adds an opt-in OpenAI key that makes GPT-6 counts exact (`responses/input_tokens`, ChatGPT only), and gates the Anthropic and Google count calls to their own sites. It also carries everything 6.19 had (Gemini 4 Neon and Hydrogen). Bumped with `bump-version.js` at Rory's request, not reactively. `build-extension.js --check` passed, then it built to `ecometer-ai-v6.20.zip` (new file, nothing overwritten). The zip was opened: 22 entries, forward slashes, manifest at root, 6.20 in both the manifest and `prices.json`, `countTokensOpenAIAPI` and all three platform gates present.

**Permissions changed:** a new `optional_host_permissions: ["https://api.openai.com/*"]`. It is optional, so it isn't granted at install and Chrome shows no new-permission warning on update. Expect the store review to ask about it anyway. The justification text is in `STORE-SUBMISSION.md`. The privacy policy (effective 2026-11-26) went live with the #96/#97 merges.

**Not tested with real keys.** Before upload, load the zip unpacked and count one message each on Claude, Gemini and ChatGPT (GPT-6). The 6.19 note on holding until 2026-12-01 (the Gemini 2.5 Pro and Flash sunset) still applies to this build.

### v6.19 BUILT 2026-11-26 — NOT uploaded yet (Rory uploads manually)

**Why:** the extension picker gains Gemini 4 Neon and Gemini 4 Hydrogen, and the bundled `prices.json` carries both rates plus the re-anchored Google plans. Bumped with `bump-version.js` (manifest and `prices.json` together); `build-extension.js --check` passed, then built to `ecometer-ai-v6.19.zip` (new file, nothing overwritten). The zip was opened and both model keys confirmed in its `prices.json` and `sidepanel.js`. Permissions unchanged, so no privacy-policy redeploy. **The Argon/Carbon flip on 2026-12-01 needs no new build:** 6.18 and 6.19 both switch to `promo.standard` after the promo date. The flip PR changes `extension/prices.json` after this zip was built, but the zip's effective rates from 2026-12-01 are the same ($4/$20). **Consider holding the upload to 2026-12-01:** `gemini-2.5-pro` and `gemini-2.5-flash` hit their sunset that day and leave the picker, which is another extension change.

### v6.18 BUILT 2026-11-10 — published in the store by 2026-11-12 (Rory confirmed; upload date not recorded)

**Why:** v6.17 is in the store and `main` moved with #89. What 6.18 adds to the extension: Claude Fable 5.2, GPT-6.1 Terra, Gemini 4 Carbon and Mistral Large 4 in the picker (Mythos 5.2 and Kimi K3.1 Pro are priced and watered, not in the picker); o4-mini out of the picker after OpenAI shut it down; the Claude Max / Ultra and Grok plan renames in the shared `prices.json`. Bumped with `bump-version.js` (manifest and `prices.json` together); `build-extension.js --check` passed, then built to `ecometer-ai-v6.18.zip` (new file, nothing overwritten). The zip was opened and its `prices.json` confirmed to carry 6.18, Fable 5.2 and Terra. Permissions unchanged (the manifest diff is the version line only), so no privacy-policy redeploy.

**Provider pages were re-read the same day** for #89 — the ten API rate cards plus Anthropic, OpenAI, Google and xAI plan pages. NOT re-read: Perplexity, Poe, Microsoft, Le Chat and Z.ai plans, and every free tier.

✅ **6.18 switches promo prices itself — the first build that does.** Until now the extension used whatever rate it was built with, so every promo outlived its end date in the store (6.17 quotes Argon at $2/$10 for as long as it is live). From 6.18, `effectiveRate()` in `sidepanel.js` uses `promo.standard` once the user's local date is past `promo.until` (the last promo day, inclusive), and leaves the rate alone when `standard` is null. So 6.18 prices Argon and Carbon at $4/$20 from 2026-12-01 and the Gemini Flash models at $1.50/$7.50 from 2027-01-01 **with no re-upload**. Two limits: **GPT-5.6 Sol** has no published reverting rate, so it stays at $4/$20 until a later build (rule 3: never invent it); and the switch uses local time, so it can be off by a few hours at the boundary. Guarded by `test-cost-model.js` against the real bundled `prices.json`, both directions fault-injected (ignore the date; never switch). The zip was rebuilt with `--force` after this change and re-inspected.

🚨 **Dated risks shipping inside v6.18:**
- ~~Gemini 4 Argon and Gemini 4 Carbon at promo $2/$10~~ — switch to $4/$20 on their own on 2026-12-01.
- **GPT-5.6 Sol** at promo $4/$20 until 2026-11-30; OpenAI has not published what it reverts to, so 6.18 keeps $4/$20 after that date.
- ~~Gemini Flash promos (3.6 / 3.7 / 3.8, $0.75/$3.75)~~ — switch to $1.50/$7.50 on their own on 2027-01-01.
- **Claude Sonnet 4.5** still priced; retires 2026-11-30 (not in the picker).
- **Gemini 2.5 Pro / Flash** still in the picker; Google routes them to 3.8 Flash / 3.5 Flash-Lite from 2026-12-01.
- **o3** still in the picker; OpenAI shuts it down 2026-12-11.

**Published.** INFERRED, not checked against the store: the first 6.18 zip was overwritten by the `--force` rebuild that added the promo switch before Rory said it was published, and that rebuild is the only 6.18 zip left on disk. So the store build most likely includes `effectiveRate()`. To confirm, load the store copy and check that Gemini 4 Argon prices at $4/$20 after 2026-12-01. The store and `main` are level again once #90 merges.

### v6.17 BUMPED 2026-10-19 — APPROVED in the store by 2026-10-20 (Rory confirmed; upload date not recorded)

**Why:** v6.16 is in the store, and `main` has moved since it was built. Extension-side
changes since the 6.16 bump: Claude Haiku 5.5 and Gemini 4 Argon added to `prices.json`,
`sidepanel.js` and `water.json` (#83); Poe points plans and Microsoft 365 Pro in the shared
`prices.json` (#81, #79). Bumped manually 6.16 → 6.17 (G5 permits it; 6.16 would be rejected
as a duplicate).

**No release-day re-read of provider pages was done for this bump** — unlike 6.16. The
rates it carries are as last recorded in `prices.json`; `check-prices.js` passes on them.

🚨 **Three dated risks ship inside v6.17:**
- **Gemini 4 Argon is bundled at its promo $2/$10.** It goes to $4/$20 on 2026-12-01, so
  from then v6.17 understates Argon by 2× until a later build ships.
- **The Gemini Flash promos** (3.6 / 3.7 / 3.8, $0.75/$3.75) revert 2026-12-31 — same
  January re-upload as before.
- Claude Sonnet 4.5 retires 2026-11-30; v6.17 still prices it (not in the picker).

**Done (Rory, 2026-10-20):** uploaded and approved. Smoke-test result not recorded.
Permissions are unchanged since 6.16, so the privacy policy needs no redeploy.

⚠️ **v6.17 predates #84**, so its picker still lists Gemini 3.7 Flash and 3.5 Flash, both
deprecated 2026-10-08. 3.5 Flash shows $1.50/$9.00 while a call to it is served as 3.6 Flash
($0.75/$3.75), so a user who picks it sees an overstated cost until the next upload (A3).

### v6.16 BUILT 2026-10-01 — uploaded and in the store by 2026-10-19 (Rory confirmed; upload date not recorded)

**v6.15 in the store is now wrong in a way users can see.** Diffed its bundled `prices.json`
against `main`: it still lists **Sonar Pro, Sonar and Sonar Reasoning Pro** in the picker,
priced, four days after Perplexity shut that API down (2026-09-27); and it lacks the
**seven models added since** — Claude Sonnet 5.5 ($2/$10), Claude Opus 5.5 ($4/$20),
GPT-6.1 Sol, GPT-6 Sol ($2/$10), GPT-6 Luna ($0.10/$0.50), Gemini 3.8 Flash ($0.75/$3.75
promo) and Grok 4.7 ($2/$6). 79 → 83 models. No rate that v6.15 carries has moved, so its
existing figures are not wrong; it is missing and stale, not mispriced.

**v6.16 closes that.** Bumped manually 6.15 → 6.16 (G5 permits it; v6.15 is in the store, so
the same number would be rejected as a duplicate), built with `build-extension.js` from the
commit that carries the bump. Release-day check before building — not a full pass: Anthropic
release notes and pricing, OpenAI's full rate card, Google's changelog. One change, Sonnet
4.5's 2026-11-30 retirement, recorded as a `sunset` block; see the calendar. All ten guards
pass.

**Still needs Rory:** load-unpacked smoke test at 6.16, check the dashboard for v6.15's
review verdict (never recorded here — a pending version blocks the next upload), upload,
and record the outcome in this section.

🚨 **The January risk is unchanged, and v6.16 now carries it on THREE models**:
`gemini-3.8-flash` joined `gemini-3.7-flash` and `gemini-3.6-flash` at the promotional
$0.75/$3.75, all reverting on 2026-12-31. A build uploaded after the revert is still the
only fix.


### v6.15 UPLOADED 2026-09-19 — the store and `main` are level for the first time since 2026-08-28

**Rory uploaded it the same day it was built.** The drift table below is therefore CLOSED:
the store no longer carries the wrong DeepSeek rate or the eleven missing models. `main`,
the bundled package and the store all read **6.15**, so G5's three numbers agree — the
first time that has been true since v6.14 went up on 2026-08-28.

**Awaiting review.** Record the verdict here when it lands — v6.14's never was, which is
why this pass could not tell whether a new upload would even be accepted. Watch for the
`generativelanguage.googleapis.com` permission re-review.

🚨 **THE JANUARY RISK IS NOT CLOSED BY THIS UPLOAD, AND IT IS EASY TO THINK IT IS.**
The extension reads its OWN bundled copy — `fetch(chrome.runtime.getURL('prices.json'))`
in `sidepanel.js`, with a hardcoded `FALLBACK_API` behind it. **There is no remote price
fetch anywhere in the extension.** The website refreshes from `prices.json` on every load;
the extension cannot. So whatever ships is what users see until the next upload.

v6.15 bundles `gemini-3.7-flash` and `gemini-3.6-flash` at the promotional **$0.75/$3.75**,
which is correct *today* and reverts to **$1.50/$7.50 on 2026-12-31** (A6). **v6.15 goes
wrong on 1 January in exactly the way v6.14 would have.** Shipping it reset the drift on
everything else and moved this deadline not at all. Closing it needs a build uploaded
**after** the revert — no earlier build can carry a rate that does not exist yet.

**This is now the top dated item in the repo.** It is in the calendar at the top of this
file. `check-prices.js` will fail the moment the promo expires, so the repo will be
corrected within a day; the gap is entirely between the repo being right and the store
being re-uploaded, and that gap is manual.


**The package exists: `ecometer-ai-v6.15.zip`, 22 entries, 1.57 MB.** Built by
`build-extension.js` after a manual bump (6.14 → 6.15), which G5 permits — reactive
versioning respects manual bumps and will not double-bump. **The bump was necessary,
not pre-emptive:** v6.14 is already in the store, so re-uploading that version number
is rejected as a duplicate.

**Verified with an independent zip reader**, not by trusting the writer: 22 entries,
**zero backslash separators**, **one distinct timestamp** across all entries (so the
reproducibility claim in H0 still holds), manifest reading `6.15` / MV3 *inside* the
archive, and `prices.json`, `water.json` and `sidepanel.js` byte-identical to
`extension/`. Every entry exists on disk.

**It closes all four drifts** the table below measures: `deepseek-v4-flash` at the
corrected $0.30, the eight Chinese-lab models present, `gpt-6-astra` present, and Claude
Fable 5.1 / Mythos 5.1 present. The bundled `prices.json` carries `verified: 2026-09-19`
and 79 models against v6.14's seven providers.

⚠️ **THE JANUARY DEADLINE IS THE REASON TO ACTUALLY UPLOAD IT.** The risk in the table
below is not closed by building — only by shipping. v6.14 in the store bundles both
Gemini Flash promos at $0.75/$3.75, and those revert on **2026-12-31**. A store build
frozen at the promo rate understates Gemini by 2× from 1 January, in the direction that
costs the reader money.

⚠️ **Check the dashboard before uploading.** H4 records v6.14 as *awaiting review* on
2026-08-28 and never recorded a verdict. The store blocks a new upload while a prior
version is pending, so if v6.14 never cleared, v6.15 cannot go up until it does — and
if it was rejected, the rejection reason applies to this build too. Expect permission
re-review for `generativelanguage.googleapis.com` regardless.

### 2026-09-19 — the drift as measured before v6.15 shipped (CLOSED, kept as the record)

Diffed the shipped `ecometer-ai-v6.14.zip` bundle against `extension/prices.json` on
`main`. The store build carries `last_updated: 2026-08-24` and seven providers.

| | Store (v6.14) | `main` today |
|---|---|---|
| `deepseek-v4-flash` | **$0.44 / $1.32** | $0.30 / $1.20 |
| Chinese labs (Alibaba, Z.ai, Moonshot) | **absent** | 8 models |
| `gpt-6-astra` | **absent** | $10 / $50 |
| Claude Fable 5.1 / Mythos 5.1 | **absent** | $10 / $50 |

**One price wrong, eleven models missing.** The wrong one errs in the *safe* direction —
overstating DeepSeek's API cost makes "drop your plan and pay per token" look worse than
it is — but it is still a number we know to be wrong sitting in front of users.

⚠️ **The dated risk is the Gemini promos, and it turns harmful on 2027-01-01.** v6.14
bundles `gemini-3.7-flash` and `gemini-3.6-flash` at the promotional $0.75/$3.75. Those
revert to $1.50/$7.50 on **2026-12-31** (A6). A build frozen at the promo rate after that
date **understates Gemini cost by 2×** — the direction that costs the reader money.
`check-prices.js` now fails on this in the repo (and, since 2026-09-19, actually runs in
CI) but it cannot reach the store. **If no build ships before January, the live extension
becomes wrong in the harmful direction on a known date.**

**This is Rory's step and cannot be automated away from here** — the store upload is
manual. The standing fix H4 already names is the right one: exercise the weekly
`publish.yml` cadence instead of shipping every few months.

**This is a freshness item because what users have is not what this repo says.**

**v6.14 uploaded 2026-08-28**, built by `scripts/build-extension.js` (H0) and
verified with an independent implementation: 22 entries, zero backslash
separators, manifest reading 6.14 inside the zip, every file byte-identical to
`extension/`. It ships the rebuilt water model (F1a–F1c), so **users' water
figures move** — `water.json` `_model_history` explains why, in order.
**Awaiting review** — watch for a repeat of the Yellow Argon listing rejection,
and expect permission re-review for `generativelanguage.googleapis.com`
regardless.

**v6.13 (2026-08-24) appears to have cleared review**, because the store blocks a
new upload while a prior version is pending and 6.14 went up. Its verdict was
never recorded here before it was superseded — confirm in the dashboard rather
than assuming. It was the first build carrying the corrected cost model.

For the record, the store had been serving a pre-2026-08-02 build with billed
input charged ~2×, Claude image tokens ~51×, a false "±8%" band, stale prices, no
GPT-5.6 family, and export v1.

> ⚠️ **A shipped build freezes its prices, so this entry does not stay closed.**
> The extension reads `chrome.runtime.getURL('prices.json')` — the bundled copy —
> and never fetches remotely. Whatever shipped is what users see until the next
> upload. **`gemini-3.6-flash` and `gemini-3.7-flash` are on a promotional rate
> until 2026-12-31** (A6); if 6.14 is still live in January it understates Gemini
> cost by 2×, which is the harmful direction. `check-prices.js` catches this in the
> repo and cannot catch it in the store. **The real fix is exercising the weekly
> `publish.yml` cadence rather than shipping once every few months.**

**Every pass should re-ask:** what's the store status (dashboard → the item →
status + version), and has the fix gone up?

**Local state:** `manifest.json` and `prices.json._meta.version` agree at **6.14**
(`check-prices.js` enforces the match, and `build-extension.js` refuses to package
if they drift — bump both or neither).

**What a future pass should ask here**, in order:

| Question | Why it matters |
|---|---|
| Did 6.14 clear review, and did 6.13 ever publish? | If rejected on listing copy again, the fixed text is already in `STORE-LISTING.md` — don't recompose it. |
| Is it *submitted*, or a saved draft? | A draft sits in the dashboard forever and never reaches review. |
| How old are the shipped prices? | They're frozen at build time. Compare the live build's version against `prices.json._meta.last_updated`. |

Also worth asking after any submission: did it use the **old** description? If
pasted from the dashboard's existing text rather than `STORE-LISTING.md`, it
carries the nine-platform list and another Yellow Argon rejection is near-certain
regardless of code.

**Windows build traps are in `PROJECT-CONTEXT.md` §11** — there are two, and the
dangerous one *uploads successfully* and just ships broken icons and fonts. The
verified 6.14 build checked: 22 entries, manifest at root, no backslash
separators, `fonts/` (5) and `icons/` (4) present, store docs excluded, and the
version read back from *inside* the zip. Repeat all five next time.

---

# I. Copy and docs

## I1. `PROJECT-CONTEXT.md`

§0 is titled "as of `<date>`" and carries ship status, the last three sessions'
work, and 13 numbered open threads. **It is the file most likely to describe a
state that no longer exists.** Every pass: update §0's date, correct the ship
status, and close or re-rank the open threads.

## I2. `README.md`

Known stale and extension-focused. Doesn't describe the website, the four site
tools, or the guard scripts.

## I3. Comments that describe the code wrongly

Rule 4 applies to code as much as data.

**Worked example, fixed 2026-08-24:** `pricing.html`'s header comment said
*"Subscription prices are NOT in prices.json, so the SUBSCRIPTIONS array below is
still maintained by hand. Verified June 2026"* — while the fetch handler further
down assigns `SUBSCRIPTIONS = data.subscriptions` from `prices.json`. Two facts out
of date, and the kind of thing that sends the next person editing the wrong file.
Now corrected, with a line recording what it used to claim.

The 2× billed-input and 51× image-token bugs both sat in **well-commented functions
whose comments confidently described the wrong behaviour.** Treat a confident
comment as a claim to check, not as documentation.

## I4. `index.html`

Tool cards, claims, and the EcoMeter store link. Check the store link resolves, and
that each card's copy still matches what the tool does — the Auditor gained student
routes and a break-even figure since those cards were written.

## I5. Google Fonts

Site pages load fonts from `fonts.googleapis.com`. **This is the one privacy wart**,
and it's an open item to fix, not a precedent to extend. `pricing.html` already has
commented-out self-hosted `@font-face` blocks and the extension already ships its
own fonts in `extension/fonts/` — the pattern exists, it just hasn't been applied
site-wide. Don't add a second remote asset.

---

# J. Repo hygiene

## J1. Stale branches

**Cleared 2026-08-26: 25 remote and 24 local branches deleted, all verified merged
first.** The repo went from 27 remote branches to 2. Two survive, and they are the
only part of this entry worth reading again.

**Don't keep a list here — the list is what rots.** The 2026-08-24 pass named "16
branches provably merged"; two days later it was 25, because every merged PR adds
one. Run the check instead:

```bash
git branch --merged main                          # LOCAL only
git rev-list --count origin/main..origin/<branch> # REMOTE — 0 means merged
```

⚠️ **`git branch --merged` does not see remote branches**, which is how the remote
list grew to 27 while the local check looked clean. Check both, and prefer
`git branch -d` (it refuses to delete anything unmerged) over `-D`.

⚠️ **A zero-commit diff is not the same as zero commits.** `feat/pricing-axis`
carried one commit not in `main` — a merge commit whose three-dot diff
(`git diff main...branch`) was empty. Content already in main, topology not. Safe
to delete, but only because the diff was checked, not the count.

**The two that are NOT merged, and must not be deleted blind:**

| Branch | Unmerged | What's on it |
|---|---|---|
| `feat/subscription-auditor` (remote + local) | 3 commits | "Add Meta Muse Spark 1.1 across pricing, auditor, and the model picker" · "Add the GPT-5.6 family (Sol / Terra / Luna)…" · "Improve Auditor cost logic…" |
| `docs/project-context-2026-07` (local only) | 1 commit | "docs: refresh PROJECT-CONTEXT for the Transparency Index + validate-site" (+100/−55) |

**The open question is Meta Muse Spark 1.1.** The GPT-5.6 family and the cost-logic
work both reached `main` by other routes, so those two commits are redundant. Muse
Spark did not: **it appears nowhere in `prices.json`, `audit.html` or the extension
picker.** Either it was dropped deliberately or a provider addition got stranded on
a branch — this file cannot tell which, and the answer decides whether the branch is
deletable or a to-do. **Decide it, then delete the branch either way.**
`docs/project-context-2026-07` is very probably superseded (PROJECT-CONTEXT has been
rewritten several times since July) but it is unmerged, so the same rule applies:
read it, then delete it.

**Restoring a deleted branch** is trivial while the commit is still reachable —
`git push origin <sha>:refs/heads/<name>`. For everything deleted on this pass there
is nothing to recover: all of it is in `main`.

## J2. Committed build artifacts

`ecometer-ai-v6.13.zip` sits at the repo root (1.7 MB) — the build uploaded on 2026-08-24. The stale v6.12 artifact was deleted the same day, because two similarly-named zips in the upload dialog is how the wrong one gets shipped. `.gitignore` has `*.zip` and
`git ls-files` shows nothing tracked, so it's an untracked local leftover — safe to
delete locally. Just don't commit one.

---

# Verification suite — run all of them, last

```bash
node scripts/check-transparency.js && node scripts/check-prices.js && node scripts/check-auditor.js && node scripts/test-auditor.js && node scripts/test-cost-model.js && node scripts/calibrate-tokenizer.js && node scripts/validate-site.js
```

| Script | Covers | Doesn't cover |
|---|---|---|
| `check-prices.js` | 5 files agree on every price; water-tier parity; displayed-but-unpriced models; (2026-08-28) the water `_model` shape, both scopes, all four tiers, non-negative parameters, known tier names, ten water checks incl. host sourcing and the model→host/model→curve joins | **Never opens `audit.html`**; not the water *values* — that is `test-water-model.js` |
| `check-auditor.js` | `audit.html` + `pricing.html`'s `FALLBACK_LIMITS`, against `prices.json` / `plan-limits.json` / `student-access.json` / `transparency-index.json`; plus (2026-08-25) every paid tier being selectable, feature labels, the practices join, the frontier examples, no hand-typed dates in the student copy, expired `claim_by`, and the extension button names | `pricing.html` prices — that's `check-prices.js` |
| `test-auditor.js` | Sweeps all 56,250 answer combinations + the EcoMeter import | Whether the underlying data is *true* |
| ~~`check-clock.js`~~ | Deleted 2026-11-12 with the AI Clock | — |
| `test-cost-model.js` | 44 assertions: billed input, image tokens, long-context tiers, export v2 | — |
| `test-water-model.js` | Water model: energy fit vs Jegham Table 4, host rates vs their sources, six published-figure validations, sublinearity, monotonicity, both historical regressions | Whether the benchmark itself is right |
| `derive-water-model.js` | Fits `water.json` `_energy` + writes `_hosts`, and re-migrates all 68 model entries (`--write`, idempotent) | Not a guard — run it when the benchmark or a host’s WUE changes |
| `calibrate-tokenizer.js` | Measures the estimator; fails if the UI band is optimistic | The two guessed bands (G3) |
| `build-extension.js` | Packages extension/ for the store; blocks on version mismatch, brand names in the short description, missing files, and overwriting an existing same-version zip (`--force` overrides) | Not a guard — and it cannot smoke-test |
| `validate-site.js` | HTML/JSON well-formedness, page references | **Plausibility of any number** |
| `check-transparency.js` | (cut down 2026-11-12) Only what the Auditor shows: every data-practices cell graded, noted and sourced (https for `training_default` and `optout`); every `PRACTICE_ROW` provider has a row; no live page links to a retired one; warns once `last_verified` is over 120 days old | The environmental and pricing axes, which are frozen history now |

**In CI** (`validate-site.yml`, on PRs into `main` and pushes to `main`):
`validate-site.js`, `check-prices.js`, `test-cost-model.js`, `test-water-model.js`, `check-extension.js`, `check-auditor.js`, `test-auditor.js`, `check-transparency.js`, `test-limit-ticks.js`, `test-limit-envelope.js`. Updated 2026-11-12 from the workflow itself. The
rest (`calibrate-tokenizer.js`, the derive scripts) are manual — running them is part of a freshness pass.

**Data checks and behaviour checks catch different things.** `check-auditor.js`
would never have found the downgrade bug that told 450 of 56,250 answer
combinations to drop to a free tier that throttles image generation — every file
was internally consistent. Sweeping the answer space found it in seconds. When a
change touches what the engine *decides* rather than what the data *says*,
`test-auditor.js` is the one that matters.

---

# What a pass should report

Per entry, one line: **current** / **fixed (what changed)** / **needs Rory (why)**.

"Needs Rory" is the right answer for anything requiring a login (Google's student
page), a browser (G1 selectors), the store dashboard (H4), an EcoMeter export (B3),
or a scope judgement (B4, E2 colo landlords). Don't guess past a blocker — flag it
and finish everything else.

End with: the seven scripts' output, and a one-line update to the **Last full pass**
date at the top of this file.
