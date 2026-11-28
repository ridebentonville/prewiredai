# Live read-only pilot report (one page)

Fill in after the first live read-only run (see `SETUP-live-readonly-pilot.md`). Use fictional/redacted names if this is shared. **Do not paste tokens, client secrets or customer personal data.**

| Field | Entry |
| --- | --- |
| Pack version / workflow file | v0.2.0 / workflow.n8n.json |
| Run date, time, time zone | |
| Who ran it / whose Jobber account (shop name only) | |
| Jobber plan tier; could it authorize the Draft app? | |
| n8n version; Cloud or self-hosted | |
| Config: source / testMode / delivery | jobber / on / |
| Version sent | 2026-09-25 |
| **Effective version in response (`extensions.versioning.version`)** | |
| Version `warning` text, if any | |
| Scopes granted (labels as shown on Allow Access) | |
| Was a separate Visits permission needed? | |

## Per root

| Root | Requests made | Records read | Last page hasNextPage? | Errors / rejected fields | Query cost (requested / actual) | Lowest `currentlyAvailable` |
| --- | --- | --- | --- | --- | --- | --- |
| jobs | | | | | | |
| invoices | | | | | | |
| quotes | | | | | | |

## Reconciliation against Jobber (same moment)

| Metric | Digest | Jobber | Match? | Notes |
| --- | --- | --- | --- | --- |
| Jobs: Late | | | | |
| Jobs: Unscheduled / Action Required | | | | |
| Jobs: Requires Invoicing | | | | |
| Invoices past due (count) | | | | |
| Past-due outstanding balance (sum) | | | | |
| Quotes awaiting response over cutoff (count) | | | | |
| Quote total (sum) | | | | |

## Checks

- [ ] Amount fields accepted as selected (`amounts.total`, `amounts.invoiceBalance`): yes / no / replaced by a confirmed field (name: ____)
- [ ] `invoiceBalance` means outstanding balance, not invoice total
- [ ] Status values seen (jobs / invoices / quotes): ____ ; any not recognized by the pack?
- [ ] Job with more than 20 visits tested; Heads-up shown, dates suppressed
- [ ] Page cap (20) reached anywhere? Heads-up shown?
- [ ] Token refresh worked after 60 minutes; rotated refresh token persisted (if enabled)
- [ ] Nothing was written to Jobber; no customer was contacted
- [ ] Credential disconnected / app access revoked after the pilot (if not continuing)

## Decision

Pilot result (pass / pass with changes / fail): ____
Changes needed (field names confirmed in Jobber's schema, status map, filters, nested visit paging): ____
Signed off by (owner): ____ Date: ____
