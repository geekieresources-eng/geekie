import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { FinanceWorkspace,views,financeOptions,defaultDates } from '@/components/finance/FinanceWorkspace';
export const Route=createFileRoute('/_authenticated/admin/finance')({
 validateSearch:z.object({view:z.enum(views).optional()}),
 head:()=>({meta:[{title:'Finance workstation | Geekie I-Solutions Limited'},{name:'description',content:'Private company accounting, inventory, payroll preparation and Nigerian tax estimates.'},{property:'og:title',content:'Geekie finance workstation'},{property:'og:description',content:'Private company financial administration.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex,nofollow'}]}),
 loader:({context})=>{const {from,to}=defaultDates();return context.queryClient.ensureQueryData(financeOptions(from,to));},
 component:FinancePage,
});
function FinancePage(){const {view}=Route.useSearch();return <FinanceWorkspace view={view??'overview'}/>;}
