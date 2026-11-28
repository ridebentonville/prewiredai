# CSV-first quickstart (DRAFT v0.2.0)

This is the recommended way to start. It uses **no OAuth, no Jobber API access and no App Review**, and works on every Jobber plan. The workflow only reads files you give it. All messages are labeled **[TEST]** and go only to your own address.

## What you need
- Your own n8n (Cloud or self-hosted).
- The workflow `jobber-csv-fallback-triage.json` (or the CSV route inside `workflow.n8n.json`).
- A few minutes in Jobber to export reports.

## Steps
1. **Import** `jobber-csv-fallback-triage.json` into n8n. It imports inactive, with every Schedule, webhook and email trigger disabled.
2. **Dry run on the sample.** Leave `source` on `test` and execute **Manual Test Run**. Compare with `sample_morning_digest.md` (fictional data). Set `ownerEmail` in Config to your address; the placeholder address is blocked from sending.
3. **Export three reports from Jobber as CSV**: Jobs, Invoices, Quotes. Use Jobber's Reports area and its export option **[confirm current menu names in your account; the pack matches columns by name, not by file name]**. Include the columns listed in the main README's header tables. Any one report is enough to start; a missing one becomes a Heads-up in the digest.
4. **Upload.** Use whichever route you set up: the webhook upload, an email attachment from a sender you trust, or by dropping the files in the watch folder (`csvFolder`) for the main workflow with `source` = `csv`. If the export is not from today set `asOfOverride` to the export time.
5. **Set the quote cutoff** (`quoteStalledDays`) just past your last enabled Jobber quote follow-up, and `quoteMinValue` if 1000 is not right for your shop. Without a cutoff the quote queue is skipped and says so.
6. **Read the digest.** Three sections: Unscheduled / Late / Action Required jobs; Requires Invoicing and past-due invoices; stalled high-value quotes. Anything the data could not support appears as a Heads-up instead of a guessed number.
7. **Spot-check by hand** several numbers against Jobber before relying on it. Keep `testMode` on until you have done so and signed off in writing.

## What it will not do
It will not contact customers, send reminders or write anything back to Jobber. The stalled-quote list is for a person to call.

When you are comfortable and want live data, see `SETUP-live-readonly-pilot.md`.
