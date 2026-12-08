import { z } from 'zod';
import { dateSchema, money } from './engine';

export const assetSchema = z.object({
  id: z.string().uuid().optional(),
  asset_tag: z.string().trim().min(2).max(80),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(100),
  acquisition_date: dateSchema,
  in_service_date: dateSchema,
  cost: z.coerce.number().positive().max(1e12),
  residual_value: z.coerce.number().min(0).max(1e12),
  useful_life_months: z.coerce.number().int().min(1).max(1200),
  tax_treatment: z.enum(['review_required', 'capital_allowance', 'non_qualifying']),
  initial_allowance_rate: z.coerce.number().min(0).max(100),
  annual_allowance_rate: z.coerce.number().min(0).max(100),
  notes: z.string().trim().max(5000),
}).refine(a => a.in_service_date >= a.acquisition_date, 'In-service date must not precede acquisition')
  .refine(a => a.residual_value <= a.cost, 'Residual value cannot exceed cost');
export type AssetInput = z.infer<typeof assetSchema>;

/** Monthly straight-line book policy, starting in the in-service month; never a tax allowance. */
export function assetSchedule(asset: unknown, asOf: string) {
  const a = assetSchema.parse(asset);
  const start = new Date(`${a.in_service_date}T00:00:00Z`);
  const end = new Date(`${dateSchema.parse(asOf)}T00:00:00Z`);
  const elapsed = end < start ? 0 : (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + end.getUTCMonth() - start.getUTCMonth() + 1;
  const months = Math.min(a.useful_life_months, Math.max(0, elapsed));
  const monthly = (a.cost - a.residual_value) / a.useful_life_months;
  const accumulated = money(Math.min(a.cost - a.residual_value, monthly * months));
  const annual: { Year: number; Months: number; Depreciation: number; Closing_book_value: number }[] = [];
  let charged = 0;
  for (let i = 0; i < months; i++) {
    const year = start.getUTCFullYear() + Math.floor((start.getUTCMonth() + i) / 12);
    let row = annual.find(r => r.Year === year);
    if (!row) { row = { Year: year, Months: 0, Depreciation: 0, Closing_book_value: a.cost }; annual.push(row); }
    row.Months++;
    const next = money(Math.min(a.cost - a.residual_value, monthly * (i + 1)));
    row.Depreciation = money(row.Depreciation + next - charged);
    charged = next;
    row.Closing_book_value = money(a.cost - charged);
  }
  return { months, monthly: money(monthly), accumulated, bookValue: money(a.cost - accumulated), annual };
}

export const reviewSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['draft', 'ready_for_review', 'changes_requested', 'signed_off']),
  notes: z.string().trim().max(5000),
  accountant_name: z.string().trim().max(160),
  accountant_reference: z.string().trim().max(160),
}).refine(r => r.status !== 'signed_off' || (r.accountant_name.length >= 2 && r.accountant_reference.length >= 2 && r.notes.length >= 10), 'Sign-off requires accountant name, professional reference and review evidence');

export function payoutEligibility({ connected, enabled, accrued, verified }: { connected: boolean; enabled: boolean; accrued: boolean; verified: boolean }) {
  return connected && enabled && accrued && verified;
}