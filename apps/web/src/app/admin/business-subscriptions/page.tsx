'use client';
import {useEffect,useState} from 'react';
import {Workspace,Metrics} from '@/components/workspaces';
type Row={id:string;status:string;createdAt:string;startsAt?:string|null;endsAt?:string|null;activationNote?:string|null;plan:{code:string;name:string;tier:string;interval:string;priceMinor:string|null;currency:string};business:{id:string;displayName:string;legalName:string;status:string;email?:string|null;phone?:string|null;city:{name:string};members:{user:{id:string;email?:string|null;status:string}}[]}};
type ApiError={message?:string|string[]};
const money=(row:Row)=>row.plan.priceMinor===null?'Price not configured':row.plan.currency+' '+Number(row.plan.priceMinor).toLocaleString('en-UG');
async function responseData<T>(response:Response):Promise<T>{
 const raw=await response.text();
 let data:unknown=null;
 if(raw){try{data=JSON.parse(raw);}catch{data={message:raw.slice(0,500)||'The server returned an unreadable response.'};}}
 if(!response.ok){const message=(data as ApiError|null)?.message;throw new Error(Array.isArray(message)?message.join(', '):(message??'The server rejected the request (HTTP '+response.status+').'));}
 return data as T;
}
export default function Page(){
 const [rows,setRows]=useState<Row[]>([]);const [filter,setFilter]=useState('PENDING_REVIEW');const [notes,setNotes]=useState<Record<string,string>>({});const [busy,setBusy]=useState('');const [message,setMessage]=useState('');
 async function load(view=filter){const r=await fetch('/api/admin/business-subscriptions'+(view==='ALL'?'':'?status='+encodeURIComponent(view)),{credentials:'include',cache:'no-store'});const d=await responseData<Row[]>(r);setRows(Array.isArray(d)?d:[]);return Array.isArray(d)?d:[];}
 useEffect(()=>{load().catch(e=>setMessage(e instanceof Error?e.message:'Unable to load subscriptions.'));},[filter]);
 async function activate(id:string){
  const note=(notes[id]??'').trim();
  if(note.length<3){setMessage('Enter an approval note of at least 3 characters.');return;}
  setBusy(id);setMessage('');
  try{
   const r=await fetch('/api/admin/business-subscriptions/'+id+'/activate',{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({note})});
   const d=await responseData<{status:string;business?:{id:string;status:string}}>(r);
   if(d.status!=='ACTIVE'||d.business?.status!=='VERIFIED')throw new Error('The server did not confirm both subscription activation and business verification. No success was reported.');
   setFilter('ACTIVE');
   const activeRows=await load('ACTIVE');
   const persisted=activeRows.find(row=>row.id===id);
   if(!persisted||persisted.status!=='ACTIVE'||persisted.business.status!=='VERIFIED'){
    setMessage('The API confirmed activation, but the refreshed active queue did not return the saved VERIFIED business. Refresh the page and check Business Management before proceeding.');
    return;
   }
   setMessage('Confirmed: subscription is ACTIVE and the business is VERIFIED in the refreshed database-backed queue. Owner account onboarding remains a separate step.');
  }catch(e){setMessage(e instanceof Error?e.message:'Activation failed. The subscription was not confirmed as saved.');}
  finally{setBusy('');}
 }
 return <Workspace kind="admin" active="Subscriptions" eyebrow="COMMERCIAL ONBOARDING" title="Business subscriptions" description="Review new business applications, contact applicants, approve subscription plans and coordinate owner onboarding. Applications submitted without an account appear here automatically."><Metrics items={ [['Requests',String(rows.length),'In selected view'],['Awaiting review',String(rows.filter(r=>r.status==='PENDING_REVIEW').length),'Not yet activated'],['Active',String(rows.filter(r=>r.status==='ACTIVE').length),'Current subscriptions']] }/><section className="workspace-panel"><label>Filter<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="PENDING_REVIEW">Awaiting review</option><option value="ACTIVE">Active</option><option value="EXPIRED">Expired</option><option value="CANCELLED">Cancelled</option><option value="ALL">All statuses</option></select></label>{message&&<p className="form-message" role="status" aria-live="polite">{message}</p>}<div className="workspace-table-wrap"><table><thead><tr><th>Business / owner</th><th>Subscription plan</th><th>Business verification</th><th>Subscription status</th><th>Manual activation</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td><strong>{r.business.displayName}</strong><small>{r.business.city.name} · {r.business.email??r.business.members[0]?.user.email??'No email'}{r.business.phone&&<small>{r.business.phone}</small>}</small></td><td><strong>{r.plan.tier} · {r.plan.interval}</strong><small>{money(r)}</small></td><td>{r.business.status==='VERIFIED'?'Verified automatically':r.business.status}</td><td>{r.status}{r.endsAt&&<small>Until {new Date(r.endsAt).toLocaleDateString()}</small>}</td><td>{r.status==='PENDING_REVIEW'?<><input value={notes[r.id]??''} onChange={e=>setNotes(v=>({...v,[r.id]:e.target.value}))} placeholder="Approval / offline payment note" aria-label={'Approval note for '+r.business.displayName}/><button disabled={busy===r.id||(notes[r.id]??'').trim().length<3} onClick={()=>activate(r.id)}>{busy===r.id?'Activating…':'Activate for plan term'}</button></>:'—'}</td></tr>)}</tbody></table></div>{rows.length===0&&<p>No subscription requests in this view.</p>}</section></Workspace>
}
