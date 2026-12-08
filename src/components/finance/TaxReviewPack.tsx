import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { getTaxReviewPack } from '@/lib/finance/finance.functions';
import { assetSchedule } from '@/lib/finance/assets';
import { csvDownload, statements } from '@/lib/finance/engine';
import logo from '@/assets/geekie-logo.png.asset.json';

export function TaxReviewPack({from,to}:{from:string;to:string}) {
 const load=useServerFn(getTaxReviewPack);
 const [busy,setBusy]=useState(false),[file,setFile]=useState<Blob|null>(null),[error,setError]=useState('');
 async function prepare(){setBusy(true);setError('');try{
   const data=await load({data:{from,to}});const pdf=await import('@/lib/finance/pdf');
   const balance=statements(data.balance.map(r=>({...r,debit:Number(r.debit),credit:Number(r.credit)})));
   const sections=[
     {title:'Assessment identity and period',rows:[{Company:'GEEKIE I-SOLUTIONS LIMITED',RC:data.profile?.rc_number,Tax_ID:data.profile?.tax_id,Address:data.profile?.registered_address,Tax_office:data.profile?.tax_office,Period_from:from,Period_to:to,Generated_at:data.generated_at,PAYE_jurisdiction:data.profile?.paye_state,Status:'Accountant review pack — not filed'}]},
     {title:'Filing preparation checklist · NTAA 2025 section 11',rows:[{Requirement:'Prescribed NRS self-assessment return',Status:'Complete in the tax authority’s current filing system; this PDF is supporting documentation only'},{Requirement:'Financial statements',Status:'Attach audited financial statements, or taxpayer-attested accounts if small-company treatment is confirmed'},{Requirement:'Tax and capital allowance computations',Status:'Review schedules below; book depreciation is not capital allowance'},{Requirement:'Payment evidence, applicable effective tax rate and principal officer attestation',Status:'Attach verified receipts, applicable calculations and signed declarations separately'}]},
     {title:'Tax computations and review decisions',rows:data.taxes},
     {title:'Fixed asset and book depreciation schedule',rows:data.assets.map(a=>({...a,book_depreciation:assetSchedule(a,to).accumulated,net_book_value:assetSchedule(a,to).bookValue,Tax_note:'Capital allowance rates are accountant-entered estimates; no allowance is automatically deducted from CIT'}))},
     {title:'Cumulative trial balance',rows:data.balance},
     {title:'Balance reconciliation',rows:[balance]},
     {title:'Supporting posted journals',rows:data.journals},
     {title:'Accounting notes',rows:data.notes},
     {title:'Audit history recorded during the selected period',rows:data.audit},
     {title:'Sign-off and submission',rows:[{Principal_officer_name:'____________________',Signature:'____________________',Date:'____________________',Tax_authority_receipt:'Not submitted by this application',Statutory_basis:'Nigeria Tax Administration Act 2025, section 11',Source:'https://tat.gov.ng/Nigeria-Tax-Act-2025.pdf'}]},
   ];
   setFile(pdf.buildReportPdf('Tax computation and accountant review pack',sections,data.profile??{},await pdf.reportLogo(logo.url),data.generated_at));
 }catch(e){setError(e instanceof Error?e.message:'Unable to prepare review pack.');}finally{setBusy(false);}}
 async function csv(){setBusy(true);try{const d=await load({data:{from,to}});csvDownload('tax-review-evidence',[...d.taxes.map(r=>({Record_type:'Tax computation',...r})),...d.journals.map(r=>({Record_type:'Posted journal',...r})),...d.audit.map(r=>({Record_type:'Audit event',...r}))]);}catch{setError('Unable to export review evidence.');}finally{setBusy(false);}}
 return <div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={()=>void prepare()} variant="outline">{busy?'Preparing…':'Prepare full tax pack PDF'}</Button>{file&&<Button onClick={async()=>{const pdf=await import('@/lib/finance/pdf');pdf.downloadReport(file,`geekie-tax-review-${from}-${to}`);}}>Download tax pack PDF</Button>}<Button disabled={busy} variant="outline" onClick={()=>void csv()}>Full review evidence CSV</Button>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</div>;
}