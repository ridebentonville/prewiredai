# Changelog

## Unreleased after v0.2.1 (test-only), 2026-11-30 (America/Chicago)

- Tests only; no generator, workflow, or behavior change. `mock_jobber_test.cjs` 177 -> 183 checks: rejected amount leaf skips the root, missing or null balance stays unknown, HTTP 429 and GraphQL THROTTLED fail the root closed, empty/null/partial payloads, data-plus-errors responses, merge-versus-single-page equivalence, and no inline Authorization or token literals.
- **[TBD]** automatic retry or Retry-After handling is not implemented. The pack fails the affected root closed and says so in a Heads-up. A test pins that the HTTP nodes do not retry blindly.
- The public Jobber docs host refused automated fetches on 2026-11-30 (HTTP 403), so the 2026-09-25 pin was not re-verified against the live changelog. It stays as recorded on 2026-11-27.

## v0.2.1 (draft), 2026-11-28 (America/Chicago)

Fixes from the adversarial review of v0.2.0. Still untested against a live Jobber account; nothing pushed or deployed.

- **P1 pagination metadata: fixed.** `mergeJobberPages` and `normalizeJobberGraphql` validate `pageInfo` on every page (`jobberPageInfoProblem`): `hasNextPage` must be boolean, `endCursor` a string or null. A malformed page rejects the whole root. A page that reports more results without a cursor is a distinct "missing cursor" failure, and a repeated cursor is detected. Previously `pageInfo: {}` on a later page silently produced a partial digest with no Heads-up. The pilot guide now explains these messages separately from the page-cap warning.
- **P2 version guard: fixed.** Impossible dates such as `2026-09-31` or `2027-02-29` are rejected (live branch only). Active-version verification stays manual.
- **P2 PKCE wording: fixed.** Setup guide now says to enable S256 PKCE from the start per Jobber's authorization guide; only the n8n credential behavior stays [TBD live].
- **P2 amount leaf replacement: documented.** Replacing a confirmed leaf also needs a GraphQL alias or a mapper update plus test.
- **P2 draft prices: left as-is** on purpose (internal draft, not approved for the site); listed as an open item for Bryce in the build summary.
- Tests: 177 passed (was 173). Both workflow JSONs regenerated.

## v0.2.0 (draft), 2026-11-28 (America/Chicago)

"Audit fixes + live read-only pilot kit". Applies the 2026-11-27 Codex audit of the pack against Jobber's public developer docs. Still NOT tested against a live Jobber account; nothing deployed; both workflows still import inactive with testMode on, fictional sample data and PLACEHOLDER_* credentials. Still zero write-back (queries only).

Audit findings and status (fixed / mitigated / deferred-to-live-test):

- **JG-01 (P0) version header placeholder: fixed.** `jobberGraphqlVersion` now defaults to `2026-09-25` (newest Active Version on Jobber's public changelog as of 2026-11-27) in Config, the generator and all three HTTP node headers. `prepareSettings` rejects blank or non-`YYYY-MM-DD` values when `source` = `jobber` (live branch only). Whether the version is still active remains a manual check; the effective version is verified in the pilot from the response.
- **JG-02 (P1) amount leaf fields unverified: mitigated, verification deferred-to-live-test.** Selections unchanged (no guessed schema). The normalizer Heads-up and README/setup docs state the gap, say a rejected leaf must be omitted (never guessed) and that invoice total must never stand in for outstanding balance.
- **JG-03 (P1) first page only: fixed.** HTTP nodes paginate by cursor (`after: endCursor`) while `hasNextPage` is true, capped at 20 requests per root, stopping on errors; pages are merged (`mergeJobberPages`) before normalization; a Heads-up appears if the cap is reached, and a page error makes that root unusable rather than partial. Exact n8n pagination behavior and root argument support are deferred-to-live-test.
- **JG-04 (P1) nested visit truncation: mitigated.** The jobs query now selects `visits { pageInfo { hasNextPage endCursor } }`; for jobs with more visits, visit-derived dates, counts and flags are suppressed with a Heads-up. Full nested visit paging is deferred-to-live-test.
- **JG-05 (P1) status maps and filters: deferred-to-live-test.** No map or filter edits (values unverifiable from public docs except invoice `voided`, already handled); README and pilot checklist add a status-value verification step.
- **JG-06 (P1) OAuth scopes and refresh: mitigated (docs), deferred-to-live-test.** New setup doc covers minimum read-only scopes (labels/slugs marked [TBD] in Developer Center), the n8n OAuth2 credential, refresh and rotation checks.
- **JG-07 (P2) mock fixture gaps: fixed.** Fictional visit IDs, terminal nested `pageInfo`, invoice and quote numbers as JSON strings. A null job total and date-only due dates stay as intentional normalization cases; amount leaf names stay provisional.

Other changes:

- New docs: `SETUP-live-readonly-pilot.md`, `CSV-first-quickstart.md`, `PILOT-REPORT-TEMPLATE.md`. README updated (config table, live path, schema status, files).
- Both workflow JSON files regenerated from the generators (`build_workflow.cjs`, `build_csv_fallback_workflow.cjs`, `build_lib.cjs`); sticky notes updated. Node counts unchanged (21 + 7 and 18 + 6).
- `mock_jobber_test.cjs` extended (version guard, pagination config, multi-page merge, page cap and page errors, visit truncation, fixture shape).
- The site catalog entry (`src/templates.ts`) was not touched and still says v0.1.0.

## v0.1.0 (draft)

- First draft of the Jobber Morning Ops Triage Copilot: a read-only weekday-morning digest for the owner that unifies (1) Unscheduled / Late / Action Required jobs, (2) Requires Invoicing jobs and past-due invoices, and (3) high-value quotes still awaiting a response after Jobber's native follow-ups, ranked by dollar value for a human call. This is a different pack from Jobber Connector, which drafts customer follow-ups.
- Two importable n8n workflows, built from `jobber_logic.cjs` by `build_workflow.cjs` and `build_csv_fallback_workflow.cjs`: `workflow.n8n.json` (21 executable nodes, 7 sticky notes; built-in sample, CSV, and a live read-only GraphQL path) and `jobber-csv-fallback-triage.json` (18 executable nodes, 6 sticky notes; webhook upload, inbound Gmail attachment, or watch folder; no HTTP Request node). Imported inactive; every Schedule, webhook, and Gmail trigger disabled; testMode on; source defaults to fictional sample data; owner-only delivery; placeholder credentials only.
- Zero write-back. The live path sends GraphQL queries only (GraphQL travels over HTTP POST; there is no mutation). No customer SMS, email, review request, On-My-Way text, or reminder blast. Deliberate Deletes: automated quote/invoice reminders, review requests, route-lock or schedule write-back, receptionist, QuickBooks Online sync, Zapier replacement.
- CSV mapper for Jobs, Invoices, and Quotes report exports: case/punctuation/space/underscore/hyphen-insensitive header aliases built from the column names on Jobber's help-center report pages, required-column validation with a plain-language Heads-up that lists the headers seen, and report detection by columns so file names do not matter. Malformed quoting and duplicate headers reject the whole file. Empty, incomplete, or competing snapshots get a Heads-up.
- Dates are shop-local (default America/Chicago) and validated against the calendar (2026-02-30 is rejected). Daylight-saving policy: a nonexistent spring-forward time moves forward by the gap, and an ambiguous fall-back time uses the first occurrence; both are counted in a Heads-up.
- Boundaries: an invoice is past due when today is at least `pastDueMinDays` (default 1) after the due date, so due today is not past due; a quote needs a real send date, a configured calendar-day cutoff beyond native follow-ups (fictional sample uses 14), and a value at or above `quoteMinValue` (default 1000). Drafts, approved, declined, converted, archived, and changes-requested quotes are ignored.
- GraphQL normalizer for jobs (including visits with null `startAt`/`endAt`), invoices, and quotes. Core object fields were checked against public documentation. The full queries, status values, connection behavior, and selected API version remain unverified in a live account; errors and missing data become Heads-up lines.
- Fictional fixtures ("Bluestem Home Services"): three sample CSV exports (32 rows), a mock GraphQL payload, a fixed reference time, and a generated `sample_morning_digest.md`.
- `mock_jobber_test.cjs` with 150+ assertions (workflow safety, CSV mapper, dates and DST, thresholds, queues, GraphQL, digest formatting, and the Code nodes run from the workflow JSON).
- Draft internal price recommendation (not approved for the site): $799 fixed install, optional $149/month retainer. The public site shows "Pricing coming soon".
- Still NOT tested against a live Jobber, Gmail, or Slack account. Some n8n parameters were cross-checked against upstream source. The JSON and Code nodes were tested locally, with runtime import and delivery unverified.
