import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';
import { readFile } from 'node:fs/promises';
const url=process.env['VITE_SUPABASE_URL']??process.env['SUPABASE_URL'];
const key=process.env['VITE_SUPABASE_PUBLISHABLE_KEY']??process.env['SUPABASE_PUBLISHABLE_KEY'];
if(!url||!key)throw new Error('Backend configuration missing');
const visitor=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_'))headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
for(const table of ['finance_accounts','finance_journals','finance_journal_lines','finance_invoices','finance_inventory','finance_employees','finance_bank_profiles','finance_payroll_runs','finance_tax_computations','finance_notes','finance_audit_log','finance_company_profile']){
 const {data}=await visitor.from(table).select('*').limit(1);assert.equal(data?.length??0,0,`Visitors must not read ${table}`);console.log(`✔ visitor cannot read ${table}`);
}
for(const [name,args] of [['finance_post_journal',{p_reference:'QA-UNAUTHORISED',p_date:'2026-12-03',p_description:'Must be rejected',p_category:'operating',p_lines:[]}],['finance_invoice_action',{p_id:'00000000-0000-4000-8000-000000000000',p_action:'issue'}],['finance_approve_payroll',{p_id:'00000000-0000-4000-8000-000000000000'}]]){
 const {error}=await visitor.rpc(name,args);assert.ok(error,`Visitor must not call ${name}`);console.log(`✔ visitor cannot call ${name}`);
}
console.log('15 visitor finance-access checks passed');
// Optional: run with a temporary signed-in NON-admin session; never print credentials.
const sessionPath=process.env['FINANCE_AUTH_SESSION_FILE'];
if(sessionPath){
 const stored=JSON.parse(await readFile(sessionPath,'utf8'));
 const session=stored.session??stored;
 assert.ok(session.access_token&&session.refresh_token,'A valid test session is required');
 const member=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {error:sessionError}=await member.auth.setSession({access_token:session.access_token,refresh_token:session.refresh_token});
 assert.ifError(sessionError);
 const {data:userData}=await member.auth.getUser();assert.ok(userData.user,'Test must be signed in');
 const {data:isAdmin}=await member.rpc('has_role',{_user_id:userData.user.id,_role:'admin'});assert.equal(isAdmin,false,'Test account must not be admin');
 const {data:accounts,error:readError}=await member.from('finance_accounts').select('id').limit(1);assert.ifError(readError);assert.equal(accounts.length,0,'Non-admin must not see the chart of accounts');
 const {error:postError}=await member.rpc('finance_post_journal',{p_reference:'QA-UNAUTHORISED',p_date:'2026-12-03',p_description:'Must be rejected',p_category:'operating',p_lines:[]});assert.ok(postError,'Non-admin must not post journals');
 const {error:bankError}=await member.from('finance_bank_profiles').insert({user_id:'00000000-0000-4000-8000-000000000000',account_name:'Must be rejected',bank_name:'QA bank',account_number:'0000000000'});assert.ok(bankError,'Cannot save another user bank profile');
 const {error:auditError}=await member.from('finance_audit_log').insert({entity:'QA-forged-record',record_id:'00000000-0000-4000-8000-000000000000',action:'INSERT',actor_id:userData.user.id});assert.ok(auditError,'Users cannot forge audit history');
 console.log('✔ Signed-in non-admin financial access, mutation, bank ownership and audit protections passed');
}
