# GST Implementation Review

**Date:** 2026-12-25
**Scope:** `lib/billing/gst-engine.js`, `lib/config/company-profile.js`, `lib/db/repositories/invoice.repository.js`, `tests/gst.test.js`
**Disclaimer:** This is a code-level review, not tax advice. A qualified Indian indirect-tax professional must confirm rates, HSN/SAC classifications, place-of-supply, TDS, invoicing, and filing requirements before live invoicing.

## Implemented Behavior (Verified by `npm run test:gst`)

| Area                                     | Behavior                                                                                                                                                                         | Test evidence                                                                         |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Intrastate (POS = West Bengal / code 19) | Splits GST equally into CGST + SGST                                                                                                                                              | 2 x Rs 100 @18% -> CGST 1800p, SGST 1800p, gross 23600p                               |
| Interstate (POS != 19)                   | Charges full IGST                                                                                                                                                                | Rs 500 @18% -> IGST 9000p, gross 59000p                                               |
| Reverse Charge Mechanism (`isRcm`)       | Produces zero tax on the invoice                                                                                                                                                 | Rs 123.45 @18% RCM -> gross 12345p, 0 tax                                             |
| Government contract TDS                  | 2% TDS only when taxable total >= Rs 2,50,000 (25,000,000 paise), applied after GST; advance adjustment capped at gross                                                          | Rs 2,49,999.99 -> 0; Rs 2,50,000 with Rs 5,000 advance -> TDS 5,000p, net 24,000,000p |
| Rounding                                 | Per-line `Math.round` on integer paise; totals are sums of line components                                                                                                       | Rs 9.99 @18% -> CGST 90p, SGST 90p, total 1179p                                       |
| State resolution                         | 2-digit codes and known names recognized; unknown/empty defaults to West Bengal `19`                                                                                             | `resolveStateCode` tests                                                              |
| Financial year & numbering               | FY computed as Apr-Mar (`26-27`); invoices `DS/<FY>/0001` sequential per FY; credit notes `CN/<FY>/0001`                                                                         | `getFinancialYearString`, `getNextInvoiceNumber`, `getNextCreditNoteNumber` tests     |
| HSN/SAC catalogue                        | `997319` rental/leasing, `998739` installation, `852580` CCTV hardware, `847130` computing hardware, `850440` power/UPS, `854449` cabling, `853690` consumables, all default 18% | `HSN_SAC_CODES` test                                                                  |

All monetary arithmetic uses integer paise; results are rounded to whole paise.

## Findings / Caveats

1. **Placeholder business identity (High for live invoicing).** `lib/config/company-profile.js` defaults to GSTIN `19ABCDE1234F1Z5` / PAN `ABCDE1234F`, and `lib/billing/gst-engine.js` has fallback `19AAAFD8520F1Z5` / `AAAFD8520F`. These appear to be placeholders/demo values. The owner must configure the real GSTIN/PAN/legal name/address before issuing invoices.
2. **Fallback/silent defaulting.** `resolveStateCode` silently falls back to West Bengal (`19`) for unknown or empty place of supply. This is convenient locally but can misclassify interstate transactions; production UI/API should require an explicit place of supply.
3. **Credit-note numbering is not persisted.** `getNextCreditNoteNumber` uses an in-memory `creditNoteCounters` map, unlike invoice numbering which uses the persisted invoice sequence repository. A server restart can restart credit-note numbering and create duplicates/gaps. Recommend persisting credit-note sequences per FY like invoices.
4. **HSN/SAC and rate accuracy.** Codes and default 18% rates are hardcoded defaults; line items can override `hsnSac`/`gstRatePercent`, but there is no validation that rates match notified schedules or that HSN digit length requirements are met. Confirm applicability (e.g., rental vs sale vs works contract, 12%/18% classifications) with a tax professional.
5. **TDS logic simplification.** Uses a flat 2% on taxable value at a Rs 2,50,000 threshold for marked government contracts. Verify threshold basis (contract value vs bill/invoice, cumulative FY, GST-inclusive/exclusive) and applicability for specific clients; current implementation only prints/uses TDS in the breakdown, not a statutory TDS return/export.
6. **No e-invoicing / GSTR export.** No IRP/e-invoice JSON, signed QR, GSTR-1/3B export, or HSN summary reports were found. Add if required by turnover thresholds.
7. **Rounding split edge case.** CGST and SGST are each round-half-up on tax/2; for odd paise results CGST+SGST can exceed the combined 18% rounded amount by 1 paise. This is standard-per-line behavior but should be documented/confirmed by accounting policy.
8. **Invoice repository persistence.** `getNextInvoiceNumber` delegates to `getNextInvoiceSequence(fy)` in `lib/db/repositories/invoice.repository.js`; `_resetSequenceCounters` reset helper also resets invoice repository state in tests. Confirm the invoice sequence store is backed up and transactional in production (the repository mixes JSON/Prisma paths; see audit report).

## Test Results

```
npm run test:gst
# tests 8 / pass 8 / fail 0
```

Covered cases: CGST/SGST split, IGST, RCM, 2% TDS threshold + advance, per-line rounding, HSN/SAC catalogue, state fallback, FY and sequential numbering.

## Recommended Actions for Owner

- [ ] Set real GSTIN/PAN/address in company profile and remove placeholder fallbacks in production config.
- [ ] Require explicit place-of-supply at invoice creation; reject unknown states instead of defaulting to 19.
- [ ] Persist credit-note sequence counters and test restart behavior.
- [ ] Have a tax professional sign off on rates, HSN/SAC, TDS, RCM, terms, and e-invoice/filing requirements.
- [ ] Add GST report/export tests if downstream filing is in scope.
