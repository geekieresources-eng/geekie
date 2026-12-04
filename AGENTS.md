<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Use the shared ErrorRecoveryScreen for root, default, and explicit route error boundaries; it hides internal errors and retries loaders before resetting.
- Keep finance mutations authenticated and admin-authorised, and post journals through the atomic database functions; this prevents partial or unbalanced ledger entries.
- Derive financial statements from all posted journal lines, not recent-list snapshots; this keeps totals accurate as records grow.
- Keep Nigerian tax calculations versioned and shared between server handlers and tests, and label results as estimates; company-specific reliefs and filing require review.
- Store staff bank details separately with owner-scoped access and redact account numbers from company audit logs; salary details must not leak into general activity feeds.
- Never represent a payroll accrual as a completed payment; the available Paystack connector excludes payouts and cannot be bypassed with a direct secret-key integration.
- Size the public mobile menu below its sticky header with viewport-relative height, not fixed bottom positioning inside a backdrop-filtered ancestor; filtered headers otherwise collapse its visible area.
- Exclude private finance and staff pages from service-worker caches; financial and bank records must not remain readable offline after sign-out.
