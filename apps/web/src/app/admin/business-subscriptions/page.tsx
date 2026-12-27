'use client';
import {useEffect,useState} from 'react';
import {Workspace,Metrics} from '@/components/workspaces';

type Row={
 id:string;status:string;createdAt:string;startsAt?:string|null;endsAt?:string|null;activationNote?:string|null;
 plan:{code:string;name:string;tier:string;interval:string;priceMinor:string|null;currency:string};
 business:{id:string;displayName:string;legalName:string;status:string;email?:string|null;phone?:string|null;city:{name:string;district?:{name:string}|null};members:{user:{id:string;email?:string|null;status:string}}[]}
};
type ApiError={message?:string|string[]};
type Feedback={kind:'success'|'error';title:string;detail:string};

const money=(row:Row)=>row.plan.priceMinor===null?'Price not configured':row.plan.currency+' '+Number(row.plan.priceMinor).toLocaleString('en-UG');

async function responseData<T>(response:Response):Promise<T>{
 const raw=await response.text();
 let data:unknown=null;
 if(raw){try{data=JSON.parse(raw);}catch{data={message:raw.slice(0,500)||'The server returned an unreadable response.'};}}
 if(!response.ok){
  const message=(data as ApiError|null)?.message;
  throw new Error(Array.isArray(message)?message.join(', '):(message??'The server rejected the request (HTTP '+response.status+').'));
 }
 return data as T;
}

export default function Page(){
 const [rows,setRows]=useState<Row[]>([]);
 const [filter,setFilter]=useState('PENDING_REVIEW');
 const [notes,setNotes]=useState<Record<string,string>>({});
 const [busy,setBusy]=useState('');
 const [feedback,setFeedback]=useState<Feedback|null>(null);

 async function fetchRows(view=filter){
  const r=await fetch('/api/admin/business-subscriptions'+(view==='ALL'?'':'?status='+encodeURIComponent(view)),{credentials:'include',cache:'no-store'});
  const d=await responseData<Row[]>(r);
  return Array.isArray(d)?d:[];
 }
 async function load(view=filter){
  const next=await fetchRows(view);
  setRows(next);
  return next;
 }

 useEffect(()=>{
  load().catch(e=>setFeedback({kind:'error',title:'Unable to load subscriptions',detail:e instanceof Error?e.message:'Please refresh and try again.'}));
 },[filter]);

 async function activate(id:string){
  const note=(notes[id]??'').trim();
  if(note.length<3){
   setFeedback({kind:'error',title:'Approval note required',detail:'Enter an approval note of at least 3 characters before activating this subscription.'});
   return;
  }
  const originalFilter=filter;
  setBusy(id);
  setFeedback(null);
  try{
   const r=await fetch('/api/admin/business-subscriptions/'+id+'/activate',{
    method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({note})
   });
   const d=await responseData<{status:string;business?:{id:string;status:string};emailNotification?:{status:string;recipient?:string;message:string}}>(r);
   if(d.status!=='ACTIVE'||d.business?.status!=='VERIFIED'){
    throw new Error('The server did not confirm both an ACTIVE subscription and a VERIFIED business. The application has been retained for review.');
   }

   // Fetch into a local variable first. Never replace the visible pending queue
   // until the database read confirms that both persisted statuses are correct.
   const activeRows=await fetchRows('ACTIVE');
   const persisted=activeRows.find(row=>row.id===id);
   if(!persisted||persisted.status!=='ACTIVE'||persisted.business.status!=='VERIFIED'){
    throw new Error('The activation response was received, but the database refresh did not confirm ACTIVE and VERIFIED. The application remains in the review queue.');
   }

   setRows(activeRows);
   setFilter('ACTIVE');
   const emailDetail=d.emailNotification?.status==='sent'
    ? ' Approval email accepted by Resend for '+(d.emailNotification.recipient??'the business contact')+'.'
    : ' Approval email was not confirmed: '+(d.emailNotification?.message??'The API did not return an email delivery result.');
   setFeedback({
    kind:d.emailNotification?.status==='sent'?'success':'error',
    title:d.emailNotification?.status==='sent'?'Business successfully verified':'Business verified; approval email needs attention',
    detail:persisted.business.displayName+' is now VERIFIED and its '+persisted.plan.tier+' '+persisted.plan.interval+' subscription is ACTIVE. Both saved statuses were confirmed by a fresh database-backed list request.'+emailDetail+' Owner account activation remains a separate onboarding step.'
   });
  }catch(e){
   // Restore the original view from the server. A failed verification must never
   // leave the UI showing an empty queue because an ACTIVE-only refresh ran.
   try{setRows(await fetchRows(originalFilter));}catch{/* retain the last known rows and show the original failure */}
   setFeedback({kind:'error',title:'Verification was not confirmed',detail:(e instanceof Error?e.message:'Activation failed. Refresh the page and check the business status before retrying.')+' No application has been removed from the review queue by this page.'});
  }finally{
   setBusy('');
  }
 }

 return <Workspace kind="admin" active="Subscriptions" eyebrow="COMMERCIAL ONBOARDING" title="Business subscriptions" description="Review new business applications, contact applicants, approve subscription plans and coordinate owner onboarding. Applications submitted without an account appear here automatically.">
  <Metrics items={[
   ['Requests',String(rows.length),'In selected view'],
   ['Awaiting review',String(rows.filter(r=>r.status==='PENDING_REVIEW').length),'Not yet activated'],
   ['Active',String(rows.filter(r=>r.status==='ACTIVE').length),'Current subscriptions']
  ]}/>
  <section className="workspace-panel">
   <label>Filter<select value={filter} onChange={e=>setFilter(e.target.value)}>
    <option value="PENDING_REVIEW">Awaiting review</option><option value="ACTIVE">Active</option><option value="EXPIRED">Expired</option><option value="CANCELLED">Cancelled</option><option value="ALL">All statuses</option>
   </select></label>
   {feedback&&<div className={'verification-feedback '+feedback.kind} role={feedback.kind==='success'?'status':'alert'} aria-live={feedback.kind==='success'?'polite':'assertive'}>
    <strong>{feedback.title}</strong><p>{feedback.detail}</p>
   </div>}
   <div className="workspace-table-wrap"><table><thead><tr><th>Business / owner</th><th>Subscription plan</th><th>Business verification</th><th>Subscription status</th><th>Manual activation</th></tr></thead><tbody>
    {rows.map(r=><tr key={r.id}>
     <td><strong>{r.business.displayName}</strong><small>{r.business.city.name} · {r.business.city.district?.name??'District not assigned'} District · {r.business.email??r.business.members[0]?.user.email??'No email'}{r.business.phone&&<small>{r.business.phone}</small>}</small></td>
     <td><strong>{r.plan.tier} · {r.plan.interval}</strong><small>{money(r)}</small></td>
     <td><span className={r.business.status==='VERIFIED'?'verification-status verified':'verification-status'}>{r.business.status==='VERIFIED'?'VERIFIED ✓':r.business.status}</span></td>
     <td><span className={r.status==='ACTIVE'?'verification-status verified':'verification-status'}>{r.status}</span>{r.endsAt&&<small>Until {new Date(r.endsAt).toLocaleDateString()}</small>}</td>
     <td>{r.status==='PENDING_REVIEW'||r.status==='EXPIRED'?<><input value={notes[r.id]??''} onChange={e=>setNotes(v=>({...v,[r.id]:e.target.value}))} placeholder="Approval / offline payment note" aria-label={'Approval note for '+r.business.displayName}/><button disabled={busy===r.id||(notes[r.id]??'').trim().length<3} onClick={()=>activate(r.id)}>{busy===r.id?'Activating…':r.status==='EXPIRED'?'Renew for plan term':'Activate for plan term'}</button></>:'—'}</td>
    </tr>)}
   </tbody></table></div>
   {rows.length===0&&<p>No subscription requests in this view.</p>}
  </section>
 </Workspace>;
}
