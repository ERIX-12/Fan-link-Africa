'use client';
import {useEffect,useState} from 'react';
import {Workspace,Metrics} from '@/components/workspaces';

type Subscription={id:string;status:string;startsAt:string|null;endsAt:string|null;plan:{code:string;tier:string;interval:string;currency:string}};
type Business={id:string;legalName:string;displayName:string;status:string;email?:string|null;phone?:string|null;city:{name:string;district?:{name:string}|null;country:{name:string}};createdAt:string;members:{role:string;user:{email?:string|null}}[];subscriptions:Subscription[];_count:{listings:number}};
type Feedback={kind:'success'|'error';title:string;detail:string};
const nextActions:Record<string,string[]>={PENDING_VERIFICATION:['VERIFIED','REJECTED'],REJECTED:['PENDING_VERIFICATION'],VERIFIED:['SUSPENDED'],SUSPENDED:['VERIFIED'],DRAFT:['PENDING_VERIFICATION']};

async function readResponse<T>(response:Response):Promise<T>{
 const raw=await response.text();
 let data:unknown=null;
 if(raw){try{data=JSON.parse(raw);}catch{data={message:raw.slice(0,500)};}}
 if(!response.ok){
  const message=(data as {message?:string|string[]}|null)?.message;
  throw new Error(Array.isArray(message)?message.join(', '):(message??'Request failed with HTTP '+response.status+'.'));
 }
 return data as T;
}

export default function Page(){
 const [rows,setRows]=useState<Business[]>([]);
 const [filter,setFilter]=useState('ALL');
 const [busy,setBusy]=useState('');
 const [feedback,setFeedback]=useState<Feedback|null>(null);

 async function load(){
  const r=await fetch('/api/admin/businesses',{credentials:'include',cache:'no-store'});
  const d=await readResponse<Business[]>(r);
  setRows(Array.isArray(d)?d:[]);
  return Array.isArray(d)?d:[];
 }

 useEffect(()=>{
  load().catch(e=>setFeedback({kind:'error',title:'Unable to load business applications',detail:e instanceof Error?e.message:'Refresh the page and try again.'}));
 },[]);

 async function change(id:string,status:string){
  const business=rows.find(row=>row.id===id);
  setBusy(id);
  setFeedback(null);
  try{
   const r=await fetch('/api/admin/businesses/'+id+'/status',{
    method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})
   });
   await readResponse<unknown>(r);
   const refreshed=await load();
   const saved=refreshed.find(row=>row.id===id);
   if(!saved||saved.status!==status){
    throw new Error('The server accepted the request, but the refreshed business list did not confirm the saved '+status+' status. Check the subscription and refresh before trying again.');
   }
   if(status==='VERIFIED'){
    const active=saved.subscriptions[0]?.status==='ACTIVE';
    setFeedback({
     kind:'success',
     title:'Business successfully verified',
     detail:(saved.displayName||business?.displayName||'The business')+' is now marked VERIFIED in the refreshed business records.'+(active?' Its subscription is ACTIVE.':'')+' The saved status has been confirmed.'
    });
   }else{
    setFeedback({kind:'success',title:'Business status updated',detail:(saved.displayName||business?.displayName||'The business')+' is now '+status+'. The saved status has been confirmed after refreshing the records.'});
   }
  }catch(e){
   setFeedback({kind:'error',title:status==='VERIFIED'?'Business verification was not confirmed':'Business status update failed',detail:e instanceof Error?e.message:'The update could not be confirmed. Refresh the page and check the saved status.'});
  }finally{
   setBusy('');
  }
 }

 // Verifying a new application and activating its subscription are one server action.
 async function verifyBusiness(b:Business,subscriptionId:string){
  const note=window.prompt('Verify '+b.displayName+'? This also activates its subscription and starts the paid term.\n\nEnter an approval or payment note:')?.trim();
  if(note===undefined)return;
  if(note.length<3){setFeedback({kind:'error',title:'Business not verified',detail:'Enter a note of at least 3 characters.'});return;}
  setBusy(b.id);setFeedback(null);
  try{
   const result=await readResponse<{emailNotification?:{status:string;message:string}}>(await fetch('/api/admin/business-subscriptions/'+subscriptionId+'/activate',{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({note})}));
   const saved=(await load()).find(row=>row.id===b.id);
   if(saved?.status!=='VERIFIED')throw new Error('The refreshed records do not show this business as VERIFIED.');
   setFilter('ALL');
   const email=result.emailNotification;
   setFeedback({kind:'success',title:'Business verified',detail:b.displayName+' is now VERIFIED and its subscription is ACTIVE.'+(email&&email.status!=='sent'?' Approval email not sent: '+email.message:'')});
  }catch(e){
   setFeedback({kind:'error',title:'Business not verified',detail:e instanceof Error?e.message:'Please try again.'});
  }finally{setBusy('');}
 }

 async function linkOwner(b:Business){
  const email=window.prompt('Email of the registered account that owns '+b.displayName,b.email??'')?.trim();
  if(!email)return;
  setBusy(b.id);setFeedback(null);
  try{
   await readResponse<unknown>(await fetch('/api/admin/businesses/'+b.id+'/owner',{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})}));
   await load();
   setFeedback({kind:'success',title:'Owner linked',detail:email+' now manages '+b.displayName+'. They must sign in again.'});
  }catch(e){
   setFeedback({kind:'error',title:'Owner was not linked',detail:e instanceof Error?e.message:'Please try again.'});
  }finally{setBusy('');}
 }

 const visible=rows.filter(r=>filter==='ALL'||r.status===filter);
 return <Workspace kind="admin" active="Businesses" eyebrow="PROVIDER GOVERNANCE" title="Business verification" description="Review partner applications and maintain marketplace trust. Subscription activation automatically verifies eligible businesses; this page displays the saved business and subscription states.">
  <Metrics items={[
   ['Applications',String(rows.length),'All provider businesses'],
   ['Pending review',String(rows.filter(r=>r.status==='PENDING_VERIFICATION').length),'Awaiting decision'],
   ['Verified',String(rows.filter(r=>r.status==='VERIFIED').length),'Approved businesses']
  ]}/>
  <section className="workspace-panel">
   <label>Show businesses with status<select value={filter} onChange={e=>setFilter(e.target.value)}>
    <option value="ALL">All statuses</option>{['PENDING_VERIFICATION','VERIFIED','REJECTED','SUSPENDED'].map(s=><option key={s}>{s}</option>)}
   </select></label>
   {feedback&&<div className={'verification-feedback '+feedback.kind} role={feedback.kind==='success'?'status':'alert'} aria-live={feedback.kind==='success'?'polite':'assertive'}>
    <strong>{feedback.title}</strong><p>{feedback.detail}</p>
   </div>}
   <div className="workspace-table-wrap"><table><thead><tr><th>Business</th><th>Location</th><th>Owner</th><th>Subscription</th><th>Listings</th><th>Verification</th><th>Decision</th></tr></thead><tbody>
    {visible.map(b=>{const sub=b.subscriptions[0];return <tr key={b.id}>
     <td><strong>{b.displayName}</strong><small>{b.legalName}</small></td>
     <td>{b.city.name}, {b.city.district?.name??'District not assigned'} District, {b.city.country.name}</td>
     <td>{b.members.find(m=>m.role==='OWNER')?.user.email??<button disabled={busy===b.id} onClick={()=>linkOwner(b)}>Link owner</button>}</td>
     <td>{sub?<><strong>{sub.status}</strong><small>{sub.plan.tier} · {sub.plan.interval}{sub.endsAt?' · until '+new Date(sub.endsAt).toLocaleDateString():''}</small></>:'No subscription'}</td>
     <td>{b._count.listings}</td>
     <td><strong>{b.status==='VERIFIED'?'VERIFIED ✓':b.status}</strong>{b.status==='VERIFIED'&&sub?.status==='ACTIVE'&&<small>Verified through active subscription</small>}</td>
     <td>{b.status==='PENDING_VERIFICATION'&&sub&&sub.status!=='CANCELLED'&&<button disabled={busy===b.id} onClick={()=>verifyBusiness(b,sub.id)}>{busy===b.id?'Working…':'Verify business'}</button>}<select aria-label={'Other actions for '+b.displayName} disabled={busy===b.id} value="" onChange={e=>{if(e.target.value)change(b.id,e.target.value);}}><option value="">Other actions…</option>{(nextActions[b.status]??[]).filter(s=>s!=='VERIFIED'||sub?.status==='ACTIVE').filter(s=>!(b.status==='PENDING_VERIFICATION'&&s==='VERIFIED')).map(s=><option key={s} value={s}>{s}</option>)}</select></td>
    </tr>})}
   </tbody></table></div>
   {visible.length===0&&<p>No businesses have the status {filter}.{rows.length>0&&<> <button onClick={()=>setFilter('ALL')}>Show all {rows.length}</button></>}</p>}
  </section>
 </Workspace>;
}
