# Finance workstation and site refinement
- [x] Fix the missing public mobile navigation first and verify menu access across pages.
- [x] Add admin-only financial records, atomic double-entry posting, and immutable audit history.
- [x] Build finance overview, chart of accounts, income/expenses, journals, reports, notes, invoices, inventory, payroll, tax computations, and audit views.
- [x] Add employee-owned bank details and payroll preparation without live transfers.
- [x] Test financial calculations, access controls, and an authenticated record-to-report workflow.
- [ ] Remove decorative icon clutter while preserving useful control icons; refine cinematic presentation and responsive layouts across public pages and admin views.
- [ ] Resolve the active CV upload security finding and all actionable deep-scan findings, then rerun scans.
- [ ] Add an admin fixed-asset register with acquisition dates, book depreciation schedules, capital-allowance fields, tests, and audit history.
- [ ] Add tax review statuses, company filing identifiers, accountant sign-off details, and exportable supporting journals and audit evidence.
- [ ] Add branded PDF downloads alongside CSV for financial lists, statements, payroll, assets, audit, and tax review packs; visually inspect generated PDFs.
- [ ] Verify official Nigerian filing requirements and clearly distinguish review packs from authority-submitted returns.
- [ ] Add payout-provider connection, dual approval, payee verification, and payment-status tracking; keep live salary transfers disabled until provider payout support and safeguards are verified.
- [ ] Run focused rule/security tests, verify the main finance and public-page flows, and inspect mobile layouts.

# Existing blockers
- Live bank transfers via Paystack: the available Paystack connector excludes transfer and transfer-recipient endpoints; no workaround or secret-key bypass will be implemented.
- Company-specific tax sign-off: annual sales confirmed below ₦25 million; staff residence confirmed as Ebonyi State; RC 7184460 and TIN 2621194750403 confirmed; fixed-asset register and accountant review are being added.
