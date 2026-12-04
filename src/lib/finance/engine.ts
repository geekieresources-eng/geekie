import { z } from 'zod';

export const RULE_VERSION = 'NG-2026-v1';
export const TAX_SOURCES = [
  { label: 'Nigeria Tax Act 2025 · sections 56, 58, 59 and Fourth Schedule', url: 'https://tat.gov.ng/NIGERIA-TAX-ADMINISTRATION-ACT-2025.pdf' },
  { label: '2026 tax reform overview · PwC', url: 'https://taxsummaries.pwc.com/nigeria/individual/significant-developments' },
  { label: 'NSITF employer contributions', url: 'https://nsitf.gov.ng/inspection/' },
];
export const money = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const naira = (n: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 2 }).format(n);
const amount = z.coerce.number().finite().min(0).max(1_000_000_000_000).refine(n => Math.abs(n * 100 - Math.round(n * 100)) < 0.01, 'Use at most two decimal places');
export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s => !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s, 'Enter a valid date');
export const taxTypes = ['CIT','PAYE','VAT','WHT','CGT','EDT','NSITF','NHF','Pension'] as const;
export const taxSchema = z.object({ tax_type: z.enum(taxTypes), period: dateSchema.refine(s => s >= '2026-01-01', 'This profile supports 2026 onward only'), base: amount, deduction: amount.default(0), turnover: amount.default(0), fixed_assets: amount.default(0), rate: z.coerce.number().min(0).max(10).default(5), exempt_confirmed: z.boolean().default(false), context: z.string().trim().min(5).max(2000) });
export type TaxInput = z.infer<typeof taxSchema>;
export type TaxResult = { amount: number; basis: number; rate: number | null; steps: string[]; rule_version: string; status: 'estimate' };
export function annualPaye(taxable: number) {
  let remaining = Math.max(0, taxable), total = 0;
  const bands = [[800_000, 0], [2_200_000, .15], [9_000_000, .18], [13_000_000, .21], [25_000_000, .23], [Infinity, .25]];
  for (const [width, rate] of bands) { const slice = Math.min(remaining, width); total += slice * rate; remaining -= slice; if (remaining <= 0) break; }
  return money(total);
}
export function computeTax(raw: TaxInput): TaxResult {
  const d = taxSchema.parse(raw); let basis = d.base, rate: number | null = 0, result = 0;
  const steps: string[] = [];
  switch(d.tax_type) {
    case 'PAYE': basis = Math.max(0, d.base - d.deduction); rate = null; result = d.exempt_confirmed ? 0 : annualPaye(basis); steps.push('Annual chargeable income after documented allowable deductions.', 'Bands: first ₦800,000 0%; next ₦2.2m 15%; next ₦9m 18%; next ₦13m 21%; next ₦25m 23%; remainder 25%.'); break;
    case 'CIT': case 'CGT': case 'EDT': {
      const small = d.turnover <= 100_000_000 && d.fixed_assets <= 250_000_000 && d.exempt_confirmed;
      rate = small ? 0 : d.tax_type === 'EDT' ? 4 : 30; result = money(basis * rate / 100);
      steps.push(d.tax_type === 'EDT' ? '2026 Development Levy on assessable profits; legacy education tax is not added separately.' : d.tax_type === 'CGT' ? 'Company chargeable capital gains only; individual gains use PIT bands.' : 'Total taxable company profits, not revenue or accounting profit.', small ? 'Small-company exemption expressly confirmed; turnover ≤ ₦100m and fixed assets ≤ ₦250m.' : 'No exemption applied. Verify company status and any reliefs with your accountant.', 'Large-company/group minimum effective tax and specialist regimes require separate assessment.'); break;
    }
    case 'VAT': rate=7.5; result = money(Math.max(0, basis * .075 - d.deduction)); steps.push('Standard-rated taxable sales × 7.5%, less eligible input VAT.', 'Exempt/zero-rated supplies, VAT credits carried forward and registration status require review.'); break;
    case 'WHT': rate=d.rate; result=money(basis*rate/100); steps.push('Rate expressly selected for the documented payment class and recipient.', 'WHT is an advance tax credit, not an additional corporate income tax.'); break;
    case 'NSITF': rate=1; result=money(basis*.01); steps.push('Employer-funded contribution on total monthly emoluments.'); break;
    case 'NHF': rate=2.5; result=money(basis*.025); steps.push('Basic monthly salary basis; confirm applicability and current assessment before remittance.'); break;
    case 'Pension': rate=8; result=money(basis*.08); steps.push('Employee minimum: 8% of pensionable emoluments.', `Employer minimum: 10% = ${naira(money(basis*.1))}. Confirm covered employees and agreed pensionable basis.`); break;
  }
  if(d.exempt_confirmed && d.tax_type==='PAYE') steps.push('Documented minimum-wage/other lawful exemption expressly confirmed.');
  return {amount: result, basis, rate, steps, rule_version: RULE_VERSION, status: 'estimate'};
}
export const employeeSchema = z.object({ id:z.string().uuid().optional(), full_name: z.string().trim().min(2).max(120), email: z.string().email(), user_id: z.union([z.string().uuid(),z.literal('')]).default(''), basic: amount, housing: amount.default(0), transport: amount.default(0), annual_rent: amount.default(0), paye_state: z.string().trim().min(2).max(80), pension_enabled: z.boolean().default(true), nhf_enabled: z.boolean().default(false) });
export type EmployeeInput = z.infer<typeof employeeSchema>;
export function payrollEmployee(e: EmployeeInput & {id?: string}) {
  const gross=money(e.basic+e.housing+e.transport), pension=e.pension_enabled?money(gross*.08):0, employer_pension=e.pension_enabled?money(gross*.1):0, nhf=e.nhf_enabled?money(e.basic*.025):0, nsitf=money(gross*.01);
  const rent_relief=money(Math.min(e.annual_rent*.2,500_000));
  const taxable=money(Math.max(0,gross*12-(pension+nhf)*12-rent_relief));
  const paye=money(annualPaye(taxable)/12), net=money(gross-pension-nhf-paye);
  return {id:e.id??'',name:e.full_name,email:e.email,state:e.paye_state,gross,pension,employer_pension,nhf,nsitf,rent_relief,taxable,paye,net,employer_cost:money(gross+employer_pension+nsitf),rule_version:RULE_VERSION};
}
export const journalSchema = z.object({ reference: z.string().trim().min(2).max(100), entry_date: dateSchema, description: z.string().trim().min(2).max(1000), cash_category: z.enum(['operating','investing','financing']).default('operating'), lines: z.array(z.object({account_id:z.string().uuid(),debit:amount,credit:amount}).refine(l=>(l.debit>0&&l.credit===0)||(l.credit>0&&l.debit===0),'Each line must have a debit or credit, not both')).min(2).max(100) }).refine(d=>Math.round(d.lines.reduce((s,l)=>s+l.debit,0)*100)===Math.round(d.lines.reduce((s,l)=>s+l.credit,0)*100),'Debits must equal credits');
export const invoiceSchema = z.object({invoice_number:z.string().trim().min(2).max(80),customer:z.string().trim().min(2).max(160),customer_email:z.union([z.string().email(),z.literal('')]),issue_date:dateSchema,due_date:dateSchema,description:z.string().trim().min(2).max(1000),subtotal:amount.refine(n=>n>0),vat_rate:z.union([z.literal(0),z.literal(7.5)])}).refine(d=>d.due_date>=d.issue_date,'Due date must not precede issue date');
export const stockSchema = z.object({id:z.string().uuid().optional(),sku:z.string().trim().min(2).max(80),name:z.string().trim().min(2).max(160),quantity:amount,unit_cost:amount,reorder_level:amount});
export const accountSchema=z.object({code:z.string().regex(/^\d{4,8}$/),name:z.string().trim().min(2).max(160),kind:z.enum(['asset','liability','equity','income','expense']),is_cash:z.boolean()});
export const noteSchema=z.object({title:z.string().trim().min(2).max(160),period:dateSchema,body:z.string().trim().min(5).max(20000)});
export const bankSchema=z.object({account_name:z.string().trim().min(2).max(160),bank_name:z.string().trim().min(2).max(100),account_number:z.string().regex(/^\d{10}$/, 'Enter a 10-digit Nigerian account number')});
export type BalanceRow={id:string;code:string;name:string;kind:string;is_cash:boolean;debit:number;credit:number};
export function statements(rows: BalanceRow[]) {
  const sum=(kind:string)=>money(rows.filter(r=>r.kind===kind).reduce((s,r)=>s+(['income','liability','equity'].includes(kind)?r.credit-r.debit:r.debit-r.credit),0));
  const income=sum('income'),expenses=sum('expense'),profit=money(income-expenses),assets=sum('asset'),liabilities=sum('liability'),equity=sum('equity');
  return {income,expenses,profit,assets,liabilities,equity,retained:profit,balanceDifference:money(assets-liabilities-equity-profit),cash:money(rows.filter(r=>r.is_cash).reduce((s,r)=>s+r.debit-r.credit,0)),debits:money(rows.reduce((s,r)=>s+r.debit,0)),credits:money(rows.reduce((s,r)=>s+r.credit,0))};
}
export function csvDownload(name:string, rows:Record<string,unknown>[]) {
  const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  const cell=(v:unknown)=>{let s=typeof v==='object'?JSON.stringify(v):String(v??''); if(/^[=+\-@\t\r]/.test(s)) s="'"+s; return '"'+s.replaceAll('"','""')+'"';};
  const blob=new Blob(['\uFEFF'+[keys.map(cell).join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name+'.csv';a.click();URL.revokeObjectURL(url);
}
