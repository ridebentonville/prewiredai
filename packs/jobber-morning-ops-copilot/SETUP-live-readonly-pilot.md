# Setup: live read-only pilot (DRAFT v0.2.0)

Goal: run the live GraphQL path **once, read-only, on one owner's own Jobber account**, check it against Jobber's own numbers, and write down what happened. This is a pilot, not go-live. Nothing here has been run against a live account yet; every item marked **[TBD]** must be confirmed by whoever runs the pilot. The CSV route (`CSV-first-quickstart.md`) is the recommended way for buyers to start and does not need any of this.

**Ground rules.** Queries only, never a mutation. No write scopes. `testMode` stays on. Messages go only to the owner (or nowhere: `delivery` = `none`). No credentials are stored in this pack; do not paste real ones into the workflow Config node or into any file you share.

## 1. Create a Developer Center draft app (owner action)

1. Sign in to the Jobber Developer Center with the account that will own the app. Creating the app needs a human with an account: **[TBD: confirm Developer Center account requirements and whether a Core-tier Jobber account can authorize a Draft app]**.
2. Create an app and keep it in **Draft**. Jobber's public docs say a Draft app can connect to up to five paying accounts before App Review is required, which is enough for a one-shop pilot.
3. Scopes (permissions): request the **minimum read-only** access for Jobs, Invoices, Quotes and linked Clients. **[TBD in Developer Center: the exact permission labels and any dependencies, and whether Visits needs its own read permission.]** Request no write permissions. Jobber advises granting only what is needed; extra scopes can also cause Marketplace rejection later.
4. Set the OAuth redirect (callback) URL to the one n8n shows on the credential screen (step 2 below). Enable refresh-token rotation only if you are prepared to verify that n8n persists the new refresh token **[TBD live]**.
5. Copy the Client ID and Client Secret **directly into the n8n credential**, nowhere else. Never commit them, never email them.
6. A company admin of the Jobber account must authorize the app (Allow Access screen). If you later reduce scopes, reconnect on a fresh authorization and check the consent screen, because earlier grants can linger on existing tokens.

## 2. Configure the n8n credential

1. In n8n create a credential of type **OAuth2 API** named like `PLACEHOLDER_JOBBER` (rename to taste; rebind it on the three HTTP nodes, which ship pointing at the placeholder id).
2. Grant type: Authorization Code. Authorization URL `https://api.getjobber.com/api/oauth/authorize`. Access token URL `https://api.getjobber.com/api/oauth/token`. Client ID and Secret from step 1. Scope: the minimum read scopes from step 1 **[TBD: slugs]**. Authentication: send credentials in the way the Jobber token endpoint expects (body) **[TBD live]**. PKCE: Jobber's authorization guide recommends S256 PKCE for every app-initiated authorization, so **enable n8n's PKCE option (S256) from the start**; do not wait for a rejection. Jobber documents form-encoded client credentials for the token exchange and requires the original code verifier when PKCE was used. What remains **[TBD live]** is only whether n8n's OAuth2 credential completes that exchange correctly against Jobber (including the verifier and body-style credentials).
3. Click Connect, sign in as a company admin, allow access. Save.
4. Open `workflow.n8n.json`, and on **Jobber: Jobs query**, **Jobber: Invoices query** and **Jobber: Quotes query** select this credential. Confirm all three use the same one and that the node still sends only a `query` body.

## 3. Set the version

In the **Config** node set `jobberGraphqlVersion` to `2026-09-25` (the default; the newest version listed under Active Versions on Jobber's public changelog as of 2026-11-27). Re-check Jobber's changelog on the day of the pilot: a removed version is silently upgraded to the oldest supported one, so the version you get may differ from the one you sent. With `source` = `jobber` the workflow refuses to run unless the value is `YYYY-MM-DD`; it also rejects impossible calendar dates such as `2026-09-31`, but it cannot tell whether the date is still active.

## 4. First-run checklist

Work in n8n with **Execute workflow** from **Manual Test Run**. Keep the workflow inactive.

1. Config: `source` = `jobber`, `testMode` = on, `delivery` = `none` for the very first run (read the output in n8n), then `email` to `ownerEmail` only (an address you control) for the second run. Leave Slack blank unless it is a private channel you alone read.
2. Run. Open the output of each **Jobber:** HTTP node and look at `extensions.versioning.version` in the response: that is the **effective version**. Record it. If it differs from `2026-09-25`, note any `warning` text and use the version Jobber recommends only after re-reading its changelog.
3. Look for `errors` in each response. A schema error such as an unknown field on `amounts` means that selection was rejected. See section 5.
4. Check pagination: the HTTP node returns one item per page (up to 20 requests per root). In the digest's Heads-up lines look for "stopped with more pages available" (cap reached: counts are incomplete), "have more than 20 visits" (visit data suppressed for those jobs), and any page error. A pagination Heads-up that says "Malformed pagination", "missing cursor" or "Repeated cursor" is a different problem from the cap: Jobber (or n8n) returned page metadata the workflow cannot trust, so that whole root is skipped rather than shown partial. Record the exact text and the raw `pageInfo` of the last page, and do not use that root's numbers. Find, or temporarily use, a job with more than 20 visits to confirm the nested pageInfo behaves as expected **[TBD live]**.
5. Check the cost: in the response `extensions.cost` shows `requestedQueryCost`, `actualQueryCost` and `throttleStatus`. Note the cost of each query and the lowest `currentlyAvailable` seen across pages.
6. Reconcile against Jobber (see `PILOT-REPORT-TEMPLATE.md`): counts of jobs per status, open invoices, past-due invoices and their outstanding balances, awaiting-response quotes and their totals. Compare with Jobber's own reports or list views for the same moment. Do not accept a number you cannot reproduce in Jobber.
7. Confirm the returned status strings (job, invoice, quote) and compare them with what the queues expect, especially Requires Invoicing, which uses an exact match. If values differ, record them; map changes are a separate reviewed edit, not a live tweak.
8. Confirm amounts mean what the digest says: invoice **outstanding balance** vs invoice **total**, and the quote total.
9. Confirm refresh: let the 60-minute access token expire (or run again after an hour) and verify the credential refreshes without re-authorizing, and, if rotation is on, that the new refresh token was stored **[TBD live]**.
10. Fill in `PILOT-REPORT-TEMPLATE.md`.

## 5. If a field is rejected

- **Omit it. Never guess a replacement.** Edit the query in the generator source (`jobber_logic.cjs`, `JOBBER_QUERIES`) and regenerate with `node build_workflow.cjs`, or edit the HTTP node body and the identical `query` in its pagination parameter by hand, keeping both in sync.
- Replace a leaf only with a field name you have read in Jobber's own schema (for example in GraphiQL while signed in to your account) and whose meaning you have confirmed.
- **A replacement leaf needs a response-mapping update too.** The normalizer reads the response keys `amounts.total`, `amounts.invoiceBalance` (and `amounts.balance`) in `normalizeJobberGraphql` (`jobber_logic.cjs`). If you select a differently named leaf, either keep the old response key with a GraphQL alias (for example `invoiceBalance: <confirmedField>`) or change the mapper to read the new key, and extend `mock_jobber_test.cjs` to check it. Otherwise the query succeeds but the metric stays unavailable.
- If no outstanding-balance field is confirmed, drop the balance selection. The digest then reports the missing metric in a Heads-up and keeps unpaid invoices out of the balance ranking. **Do not substitute the invoice total for the outstanding balance.**
- If a root query is rejected, that section is skipped with a Heads-up. The CSV path remains available.

## 6. Rate limits

Jobber's public docs describe two limits: **2,500 requests per 5 minutes** per app/account, and a **query-cost bucket** (the docs' example shows a maximum of 10,000 points, restoring at 500 points per second). A response with code `THROTTLED` means the bucket was too low for the requested cost; the workflow treats it as an error, skips that root and says so. A normal run is three roots, each at most 20 requests, so at most 60 requests, far under the request limit; the cost bucket is what to watch. Do not run the pilot repeatedly in a tight loop.

## 7. Stopping and cleanup

When the pilot is done, deactivate/disconnect the credential in n8n and revoke the app's access from the Jobber account if you do not plan to continue. The workflow was never active and never wrote to Jobber.
