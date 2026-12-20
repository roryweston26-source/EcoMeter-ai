# HANDOFF

Short status for the next session. Deep context lives in `PROJECT-CONTEXT.md` and `FRESHNESS.md`.

## Now (2026-12-18)
- **Claude tokenizer correction — measured and applied 2026-12-18, PR #100 open.** Current Claude (Opus/Sonnet 5.5) = **1.51x** cl100k; Sonnet 4.6 = 1.16x (Rory ran `calibrate-claude-tokenizer.js`, free). Applied in the extension (`claude-calibrated`, ±9%/±11%, replaces the unmeasured ±10%; the unmeasured "~97%"/"~85%" footer labels are gone too) and in Claude break-even on pricing.html and audit.html (factors in plan-limits.json `_meta.tokenizer`). Claude Pro standard break-even 27 → 18 msgs/day; Max 68 → 45; Ultra 137 → 91. New guard `test-claude-tokenizer.js` in CI. The extension stays v6.20 (never uploaded) — **rebuild the zip** before uploading so it carries this. Known gap: old EcoMeter exports counted Claude without the factor. Other research findings from 2026-12-18, not started: break-even ignores prompt caching (moves break-even 1.6–2.7x on standard/heavy chats, pulling the other way), GPT-6 could route to o200k, and the "standard" archetype's 6-turn history may be high.
- **Expired prices fixed ** — merged as #99 (#94 closed as superseded). `check-prices.js` had been failing on `main` since 2026-12-01 and nothing noticed, because it only runs on a PR or a push. Gemini 4 Carbon/Argon are $4/$20, GPT-5.6 Sol is $5/$30, o3 / Gemini 2.5 Pro / Gemini 2.5 Flash / Gemini 4 Argon are out of the picker and the Price Tracker, and Sonnet 4.5 is removed. Details in FRESHNESS (top banner, dated calendar).
- **v6.20 was merged (#98) but is still not uploaded.** This branch changes the bundled `prices.json` and the picker, so the existing `ecometer-ai-v6.20.zip` is stale: rebuild it after this merges, before uploading. The version can stay 6.20 because the store never had it.
- **Due 2026-12-31:** the three Gemini Flash promos revert, Kimi K2.7 Code retires, and Google's student offer closes. From this PR the guards run **daily at 07:00 UTC** (`validate-site.yml`), and a failed daily run opens or comments on a "Daily guard run failed" issue, so 2027-01-01 will be caught on the day. Close that issue once the guards pass again.
- **Needs a model sweep:** OpenAI now lists gpt-6.3-astra, gpt-6.2-sol and gpt-6.2-astra, and o3's retirement note names gpt-6.2-sol as the successor. Check whether GPT-5.6 Sol still powers ChatGPT's reasoning modes, since every ChatGPT break-even anchors on it. Anthropic deprecated claude-opus-4-5 (retires 2027-01-22).
- **Audit findings from 2026-12-18** (not acted on yet): the Auditor dead-ends Grok / Perplexity / Mistral / Poe users; the weekly `publish.yml` "price refresh" is a hardcoded table; stale copy on `pricing.html` ("We refresh weekly", "June 2026", "As of August 2026 not one plan…"); the homepage ticker is an unguarded price copy; x.com Grok injection probably never fires (no x.com host or `tabs` permission). Ask the session for the full list if needed.
- Still open: Rory's call on Poe/Copilot (below).

## 2026-11-26 (late) — status at the time
- **#96 and #97 are merged to `main`.** The branch notes below are history.
- **v6.20 is built** (`ecometer-ai-v6.20.zip` in the repo root, gitignored) and **not uploaded**. It supersedes 6.19, which was never uploaded. The version bump is on branch `ecometer-v6.20` (PR open). Details are in FRESHNESS H4.
- Before uploading: load the zip unpacked and try one message each on Claude, Gemini and ChatGPT (GPT-6) with real keys. Consider waiting until 2026-12-01 (the Gemini 2.5 sunset).
- Still open: Rory's call on Poe/Copilot (below).

## 2026-11-26 — Anthropic and Google counts gated to their own site (branch `gate-anthropic-google-platform`, stacked on `openai-count-tokens`)

**What changed**
- `countTokens()` in `extension/sidepanel.js` now calls Anthropic only when `currentPlatformName === 'Claude'` and Google only when it's `'Gemini'`, as well as checking the model pick. Before this, the check was the model pick alone. A Claude pick left over on chatgpt.com, Poe, Copilot or Gemini sent that site's text to Anthropic, and a Gemini pick did the same with Google. That broke the promise that we send only "the same text you're already sending to that AI".
- **Poe and Copilot are strict for now: they never qualify,** even with a Claude or Gemini model picked. Those messages fall back to the labelled local estimate. This is the conservative default, pending Rory's call (see Open).
- The privacy policy now names the site for each key (claude.ai, gemini.google.com, ChatGPT) and says Claude/Gemini models reached through Poe or Copilot are counted locally. The effective date was already 2026-11-26. The panel, store listing and submission text already said "each key affects only its own platform", so the code now matches them. They needed no edit.
- Checked by lifting `countTokens` and the three API functions into a vm with a mocked `fetch`: 15 cases (platform × model × role, plus a no-keys case) all pass. The same test on the pre-fix code shows 9 leaks. The script is in the side-session notes folder (`route-test-platform-gates.js`), not the repo.

**Open**
- **Rory to decide: Poe and Copilot.** Should a Claude/Gemini pick on Poe or Copilot use the user's key? The case for yes: the text does go to Anthropic or Google in the end. The case for no: the extension can't see which model Poe or Copilot actually used, only the picker, which can be stale. The text is also sent to Poe or Microsoft first, so "the AI you're sending it to" is the middleman. Loosening it is a one-line change to each gate, plus the policy sentence.
- Merge `openai-count-tokens` (#96) first. This branch is built on it.

## 2026-11-26 — opt-in OpenAI token counts for GPT-6 (branch `openai-count-tokens`)

**What changed**
- EcoMeter can now count GPT-6 messages exactly through OpenAI's `POST /v1/responses/input_tokens`, if the user adds an optional OpenAI key in the 🎯 Exact token counts panel.
- It's only called on ChatGPT and only for OpenAI models with no exact local tokenizer (today that's GPT-6.x). GPT-4o, 4.1 and 5 stay on bundled o200k, so their text is never sent.
- `api.openai.com` is an `optional_host_permissions` entry. Chrome asks for it on Save and Clear removes it.
- The privacy principle in CLAUDE.md now names three providers, with Rory's OK. The privacy policy (effective date now 2026-11-26), store listing and submission text, README, PROJECT-CONTEXT and FRESHNESS are updated to match.
- Footer fix: it no longer says "Exact" when only your own messages are exact and the replies are estimated.

**Open**
- **Not tested with a real OpenAI key.** The request shape is unit-checked against a mocked `fetch`, and the endpoint returns 401 without a key, but nothing shows OpenAI accepts the picker ids (`gpt-6-astra`, `gpt-6.1-sol` …). Before uploading to the store, load the extension unpacked, add a key, and count one GPT-6 message on chatgpt.com.
- The panel shows "✓ GPT-6 — exact" for any `sk-…` string; a bad key quietly falls back to the labelled estimate.
- OpenAI's docs don't say whether counting calls are billed. The UI and privacy policy say exactly that.
- The Anthropic and Google paths had the same platform hole. Fixed on branch `gate-anthropic-google-platform` (see the entry above).
- The manifest version wasn't bumped (reactive versioning). The store upload is manual.
