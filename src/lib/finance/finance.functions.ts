import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { setResponseHeader } from '@tanstack/react-start/server';
import { accountSchema, bankSchema, computeTax, dateSchema, employeeSchema, invoiceSchema, journalSchema, money, noteSchema, payrollEmployee, RULE_VERSION, stockSchema, taxSchema, type BalanceRow } from './engine';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { assetSchema, reviewSchema } from './assets';

async function admin(db:SupabaseClient<Database>,id:string) {
  setResponseHeader('Cache-Control','private, no-store');
  const {data,error}=await db.rpc('has_role',{_user_id:id,_role:'admin'});
  if(error||data!==true) throw new Error('Access restricted to company administrators.');
}
function checked<T>(r:{data:T;error:unknown}) { if(r.error) throw new Error('Unable to save or load financial records. Check the values and try again.'); return r.data; }
export const financeQuerySchema=z.object({from:dateSchema,to:dateSchema}).refine(d=>d.from<=d.to,'Start date must not follow end date');
export const getFinance=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(financeQuerySchema).handler(async({data,context})=>{
  const db=context.supabase;await admin(db,context.userId);
  const [accounts,journals,invoices,inventory,employees,payroll,taxes,notes,audit,balance,period,cashflow,banks,profile,assets,payouts]=await Promise.all([
    db.from('finance_accounts').select('*').order('code').limit(1000),
    db.from('finance_journals').select('*,finance_journal_lines(*)').gte('entry_date',data.from).lte('entry_date',data.to).order('entry_date',{ascending:false}).limit(200),
    db.from('finance_invoices').select('*').order('created_at',{ascending:false}).limit(200),
    db.from('finance_inventory').select('*').order('sku').limit(1000),
    db.from('finance_employees').select('*').order('full_name').limit(1000),
    db.from('finance_payroll_runs').select('*').order('period',{ascending:false}).limit(100),
    db.from('finance_tax_computations').select('*').order('created_at',{ascending:false}).limit(200),
    db.from('finance_notes').select('*').order('period',{ascending:false}).limit(200),
    db.from('finance_audit_log').select('*').order('created_at',{ascending:false}).limit(200),
    db.rpc('finance_trial_balance',{p_from:'1900-01-01',p_to:data.to}),db.rpc('finance_trial_balance',{p_from:data.from,p_to:data.to}),
    db.rpc('finance_cashflow',{p_from:data.from,p_to:data.to}),
    db.from('finance_bank_profiles').select('user_id,bank_name,account_number,account_name').order('updated_at',{ascending:false}).limit(1000),
    db.from('finance_company_profile').select('*').eq('id',true).single(),
    db.from('finance_fixed_assets').select('*').order('asset_tag').limit(1000),
    db.from('finance_payout_requests').select('*').order('created_at',{ascending:false}).limit(200),
  ]);
  const mapBalance=(r:typeof balance):BalanceRow[]=>checked(r)?.map(x=>({...x,debit:Number(x.debit),credit:Number(x.credit)}))??[];
  return {accounts:checked(accounts)??[],journals:checked(journals)??[],invoices:checked(invoices)??[],inventory:checked(inventory)??[],employees:checked(employees)??[],payroll:checked(payroll)??[],taxes:checked(taxes)??[],notes:checked(notes)??[],audit:checked(audit)??[],balance:mapBalance(balance),period:mapBalance(period),cashflow:checked(cashflow)??[],banks:(checked(banks)??[]).map(b=>({user_id:b.user_id,bank_name:b.bank_name,account_name:b.account_name,last_four:b.account_number.slice(-4)})),profile:checked(profile),assets:checked(assets)??[],payouts:checked(payouts)??[]};
});
export const saveAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(accountSchema).handler(async({data,context})=>{await admin(context.supabase,context.userId);return checked(await context.supabase.from('finance_accounts').insert(data).select('id').single());});
export const postJournal=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(journalSchema).handler(async({data,context})=>{await admin(context.supabase,context.userId);return checked(await context.supabase.rpc('finance_post_journal',{p_reference:data.reference,p_date:data.entry_date,p_description:data.description,p_category:data.cash_category,p_lines:data.lines}));});
export const saveInvoice=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(invoiceSchema).handler(async({data,context})=>{await admin(context.supabase,context.userId);return checked(await context.supabase.from('finance_invoices').insert(data).select('id').single());});
export const invoiceAction=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid(),action:z.enum(['issue','paid'])})).handler(async({data,context})=>{await admin(context.supabase,context.userId);return checked(await context.supabase.rpc('finance_invoice_action',{p_id:data.id,p_action:data.action}));});
export const saveStock=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(stockSchema).handler(async({data,context})=>{await admin(context.supabase,context.userId);const {id,...row}=data;return checked(id?await context.supabase.from('finance_inventory').update(row).eq('id',id).select('id').single():await context.supabase.from('finance_inventory').insert(row).select('id').single());});
export const saveEmployee=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(employeeSchema).handler(async({data,context})=>{await admin(context.supabase,context.userId);const {id,...values}=data;const row={...values,user_id:data.user_id||null};return checked(id?await context.supabase.from('finance_employees').update(row).eq('id',id).select('id').single():await context.supabase.from('finance_employees').insert(row).select('id').single());});
export const preparePayroll=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({period:dateSchema.refine(s=>s>='2026-01-01'&&s.endsWith('-01'),'Select a month in 2026 or later')})).handler(async({data,context})=>{
  await admin(context.supabase,context.userId);
  const rows=checked(await context.supabase.from('finance_employees').select('*',{count:'exact'}).eq('active',true).order('id').limit(1000));
  if(!rows?.length||rows.length>=1000) throw new Error('Payroll requires 1–999 active employee records.');
  const employees=rows.map(e=>payrollEmployee({...e,user_id:e.user_id??''}));
  if(employees.some(e=>e.net<0)) throw new Error('Review salary deductions before preparing payroll.');
  const total=(key:'gross'|'net'|'employer_cost')=>money(employees.reduce((s,e)=>s+e[key],0));
  return checked(await context.supabase.from('finance_payroll_runs').insert({period:data.period,employees,gross:total('gross'),net:total('net'),employer_cost:total('employer_cost')}).select('id').single());
});
export const approvePayroll=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.string().uuid()})).handler(async({data,context})=>{await admin(context.supabase,context.userId);return checked(await context.supabase.rpc('finance_approve_payroll',{p_id:data.id}));});
export const saveTax=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(taxSchema).handler(async({data,context})=>{await admin(context.supabase,context.userId);const result=computeTax(data);return checked(await context.supabase.from('finance_tax_computations').insert({tax_type:data.tax_type,period:data.period,input:data,result,rule_version:RULE_VERSION,created_by:context.userId}).select('id').single());});
export const saveNote=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(noteSchema).handler(async({data,context})=>{await admin(context.supabase,context.userId);return checked(await context.supabase.from('finance_notes').insert(data).select('id').single());});
export const getMyBank=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{setResponseHeader('Cache-Control','private, no-store');return checked(await context.supabase.from('finance_bank_profiles').select('account_name,bank_name,account_number').eq('user_id',context.userId).maybeSingle());});
export const saveMyBank=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(bankSchema).handler(async({data,context})=>{setResponseHeader('Cache-Control','private, no-store');return checked(await context.supabase.from('finance_bank_profiles').upsert({...data,user_id:context.userId,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select('id').single());});

export const saveAsset=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(assetSchema).handler(async({data,context})=>{
  await admin(context.supabase,context.userId);
  const {id,...row}=data;
  return checked(id?await context.supabase.from('finance_fixed_assets').update({...row,updated_at:new Date().toISOString()}).eq('id',id).select('id').single():await context.supabase.from('finance_fixed_assets').insert(row).select('id').single());
});
export const reviewTax=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(reviewSchema).handler(async({data,context})=>{
  await admin(context.supabase,context.userId);
  return checked(await context.supabase.rpc('finance_review_tax',{p_id:data.id,p_status:data.status,p_notes:data.notes,p_accountant_name:data.accountant_name,p_accountant_reference:data.accountant_reference}));
});
export const saveCompanyProfile=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({rc_number:z.string().trim().min(2).max(80),tax_id:z.string().trim().regex(/^\d{8,20}$/),registered_address:z.string().trim().max(500),tax_office:z.string().trim().max(160)})).handler(async({data,context})=>{
  await admin(context.supabase,context.userId);
  return checked(await context.supabase.from('finance_company_profile').update({...data,updated_at:new Date().toISOString()}).eq('id',true).select('id').single());
});
export const getTaxReviewPack=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(financeQuerySchema).handler(async({data,context})=>{
  await admin(context.supabase,context.userId);
  const db=context.supabase;
  const taxes=[],journals=[],audit=[],assets=[],notes=[];
  for(let offset=0;;offset+=500){const rows=checked(await db.from('finance_tax_computations').select('*').gte('period',data.from).lte('period',data.to).order('id').range(offset,offset+499))??[];taxes.push(...rows);if(rows.length<500)break;}
  for(let offset=0;;offset+=500){const rows=checked(await db.from('finance_journals').select('*,finance_journal_lines(*)').gte('entry_date',data.from).lte('entry_date',data.to).order('entry_date').order('id').range(offset,offset+499))??[];journals.push(...rows);if(rows.length<500)break;}
  for(let offset=0;;offset+=500){const rows=checked(await db.from('finance_audit_log').select('*').gte('created_at',data.from+'T00:00:00Z').lt('created_at',new Date(Date.parse(data.to+'T00:00:00Z')+86400000).toISOString()).order('id').range(offset,offset+499))??[];audit.push(...rows);if(rows.length<500)break;}
  for(let offset=0;;offset+=500){const rows=checked(await db.from('finance_fixed_assets').select('*').lte('acquisition_date',data.to).order('id').range(offset,offset+499))??[];assets.push(...rows);if(rows.length<500)break;}
  for(let offset=0;;offset+=500){const rows=checked(await db.from('finance_notes').select('*').gte('period',data.from).lte('period',data.to).order('id').range(offset,offset+499))??[];notes.push(...rows);if(rows.length<500)break;}
  const profile=checked(await db.from('finance_company_profile').select('*').eq('id',true).single());
  const balance=checked(await db.rpc('finance_trial_balance',{p_from:'1900-01-01',p_to:data.to}))??[];
  return {taxes,journals,audit,assets,notes,profile,balance,from:data.from,to:data.to,generated_at:new Date().toISOString()};
});
