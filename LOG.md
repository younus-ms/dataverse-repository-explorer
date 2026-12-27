# Project log — Dataverse repository explorer (Open Data)

**Date:** 26 December 2026
**Requested by:** Mohamed, via Instinct: one full bilingual analysis-and-simulation app per open-data source, matching the shape of the WHO pilot in the same Drive folder.
**Delivered:** `Dataverse.html`, source zip, README (AR/EN), this log, CODE-GUIDE, and 12 screenshots, in a new folder inside «Open Data — بيانات مفتوحة».

## 1. Source check (before building)
- `https://dataverse.org/explore/` answered on 26 Dec 2026 and carries the full registry server-side: 152 installations, 45 countries, 6 continents, launch years 2008–2026, each with country, launch year, description and URL.
- The page also states Harvard Dataverse's published figures (121,613 datasets, 2,935,397 linked citations, 16,923,047 unique views since 2020).
- Each installation runs the Dataverse API. A first probe answered on 97 of 152 hosts; the rest refused automated access (403, bot walls), did not resolve, or timed out.
- Licence: the software is Apache as the project states on its home page. The site states no licence for its page text or for the repository list; each dataset carries its own licence. Stated in the app and the README; no dataset content is redistributed.

## 2. What was pulled, and how
For every installation, from its own host, once each:
`/api/info/version`, `/api/info/metrics/datasets`, `/metrics/files`, `/metrics/downloads`, `/metrics/datasets/monthly`, `/api/search` with `fq=country:<C>` for Egypt, Saudi Arabia, Morocco, Jordan, Turkey, South Africa and Lebanon, and a text search `q=Egypt`.
Some hosts use a JavaScript cookie redirect (CIRAD) or a proof-of-work bot wall (HeiDATA, e-cienciaDatos). The cookie redirect was followed; the proof-of-work wall was not attacked and those repositories are recorded as unmeasured.

Egypt: 130 datasets name Egypt in 10 repositories. The details of 125 were pulled (subjects, publication year, file count, country list, dataverse); 5 sit in two protected repositories.

## 3. The data error caught (important)
The published monthly series rises 31.4% in 2026. The first reading looked like a boom. Checking month by month per repository showed three single-month jumps:
- ARP: 283 → 60,363 in 2026-12 (+60,080)
- bonndata: 384 → 10,381 in 2026-10 (+9,997)
- AUSSDA: 299 → 1,602 in 2026-01 (+1,303)

These are re-counts (migration or backfill), not deposits: each is larger than the repository's own size before the jump. Fix: the app detects any monthly rise above 30% and above 200 datasets, lists every one of the 20 detected jumps by repository and month, and computes growth from deposits only — 7.04% a year instead of 31.4%. Both figures are shown, and the removed total (87,881 datasets) is named on the sources screen and in the simulation.

## 4. Build
- Single self-contained HTML (~895 KB): shell + engine + 105 analyses + snapshot embedded as JSON.
- Same visual language as the WHO pilot (cards, analysis cards, explanation blocks), with the pilot's six screens plus a scenario table on the simulation screen.
- Arabic and English, configurable saved default language, full RTL.
- Every screen, chart, table, control and analysis carries a collapsed plain explanation.
- Missing months and years are gaps and are named; no interpolation anywhere.
- Simulations print the formula with real numbers and are labelled projections; the default rate comes from the last twelve months of deposits.
- CSV export on the series screen, the comparison screen, and the full repository list.

## 5. Checks performed
1. **Self-test in headless Chrome:** 0 JavaScript errors; 6 screens × 2 languages; 105 analyses; 105 explanation blocks; 9 sections; every control exercised.
2. **Independent figure check:** 25 figures recomputed from the raw API responses by `verify.py`, which shares no code with the app, then compared with the numbers the rendered page prints in a real browser. 25/25 match.
3. **Live re-check:** 9 repositories re-queried at verification time; 6 matched the stored figure; 3 were protected at that moment (403, connection reset) and are recorded as unverifiable, not as mismatches.
4. **Visual check:** 12 screenshots inspected. Fixed: Latin country names on the Arabic page, number/note ordering in charts (bidi), the first row's percentage change, and the per-10,000 column where a country has no repository.
5. **Text check:** every figure in every analysis is computed at render time from the snapshot, and every analysis ends with a conclusion drawn from those numbers. No causal claim is made anywhere.

## 6. Known limits (stated in the app too)
- 55 of 152 repositories were not measured on the retrieval day; the total is a documented minimum, not a network total.
- A dataset attributed to a country is one naming it in geographic coverage; a dataset covering fifty countries counts in all fifty, so country figures must not be added.
- The monthly series counts by the publication month in metadata, and some archives backdate older material, so their series begin before 2006 (the oldest is 1864).
- There is no Dataverse repository in Egypt: everything here about Egypt is data about Egypt held elsewhere.
- The figures belong to 2026-12-26 and move daily.

## 7. Files
`Dataverse.html`, `README.md`, `LOG.md`, `CODE-GUIDE.md`, `shots/` (12 PNG), `build/` (shell, app.js, ana/*.js, build.py), `probe.py`, `egypt_detail.py`, `build_snapshot.py`, `verify.py`, `data/snapshot.json`, `data/verification.json`, `data/registry.json`, `data/egypt_detail.json`, `data/probe_cache/` (the raw responses).

## 8. Next
- Mohamed to open the file and confirm the shape carries the raised standard (100+ analyses, a conclusion on each).
- If approved: the same treatment for the remaining sources in the hundred, one folder each inside «Open Data».
