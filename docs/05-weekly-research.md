# 05. Weekly research pass

A scheduled Claude Code task runs this procedure every Monday morning (Asia/Kathmandu). It is also the manual
procedure: a human doing the pass by hand follows the same steps.

## Goal

Keep every provider in `src/data/providers.ts` and the cards in `src/data/research.ts` true as of the run date,
then stamp `LAST_RESEARCHED`. Every date shown on the site derives from that one constant.

## Hard rules

1. **No fabricated numbers.** Every price, WER, ELO, latency, language count, funding figure or date you write must
   come from a page you fetched during this run. If a source can't be reached, leave the existing value alone.
2. **Cite sources** in a `// Sources checked YYYY-MM-DD: <urls>` comment directly above each provider you changed
   (the `gradium` entry is the pattern).
3. **Primary sources first:** the provider's own pricing page, changelog, docs, blog or status page. Secondary
   sources (press, X, Reddit) only for funding/acquisition news, and only when two independent outlets agree.
   Leaderboards: Artificial Analysis Speech Arena (TTS ELO), Hugging Face Open ASR Leaderboard (WER).
4. **Do not change code** beyond `src/data/providers.ts`, `src/data/research.ts`, and dated copy in
   `src/app/page.tsx` (the EU AI Act callout). No dependency bumps, no refactors.
5. **Don't stamp what you didn't check.** Bump `LAST_RESEARCHED` only if every active provider was checked. If some
   could not be, still commit the verified changes, leave the date, and list the gaps in the PR body.
6. `npm run check && npm run build` must pass before committing. Never edit or skip a test to get green.

## Checklist per provider

For each entry in `providers.ts` (status not `discontinued`):

- Pricing tiers: price, unit, unitType still match the pricing page. Update `pricingNote`/`pricingUrl` if moved.
- New or retired models (e.g. a model GA, a deprecation date passing). Rewrite `description` / `features` to match.
- `eloScore`, `latencyMs`, `wer` against the leaderboards above.
- `languages`, `compliance` (only certifications the provider states itself).
- Status: shut down → `status: 'discontinued'`; keep the entry so the shutdown card still makes sense.
- `benchmarks` (1–5 editorial scores): change only when a measured input above moved materially; say why in the PR.

## Market scan (new entrants)

Search for TTS/STT launches, price changes, deprecations, acquisitions and shutdowns since `LAST_RESEARCHED`.
Add a new provider only if it has a public API or open weights, a public pricing page or licence, and appears on a
leaderboard or in two independent reports. Follow the shape rules in `docs/04-operations.md` (a `BOTH` provider
needs a `char` tier and a `min`/`sec` tier). New providers get `isNew: true` and `status: 'new'`.

## research.ts

- `marketUpdates`: newest first, max 6 cards; replace the oldest. Each card states a dated, sourced fact.
- `HEADLINE_CHANGES`: the 2–3 biggest changes of this pass, `·`-separated.
- `LAST_RESEARCHED`: the run date (`YYYY-MM-DD`, Asia/Kathmandu), subject to rule 5.
- Also refresh the EU AI Act callout in `src/app/page.tsx` so it never shows a stale countdown.

## Delivering

The owner chose direct pushes to `main` (decided 2026-12-14); Vercel deploys `main` on push.

- Work on the latest `main`. Git author: `karkinirajan <kneeraazon@gmail.com>`.
- Run `npm ci && npm run check && npm run build`. If either fails, **do not push to main**: push the work to
  `research/YYYY-MM-DD` instead and report the failure.
- One commit: `data: weekly research pass YYYY-MM-DD`. Its body is the change log: one line per change
  (provider, field, old → new, source URL), then the providers that could not be verified, then anything that needs
  a human call. Push to `main`; if rejected because main moved, `git pull --rebase` once and retry.
- If nothing changed, still commit the `LAST_RESEARCHED` bump with "no changes found" in the body.
