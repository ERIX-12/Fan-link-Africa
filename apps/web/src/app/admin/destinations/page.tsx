'use client';
import { useEffect, useState } from 'react';
import { Workspace } from '@/components/workspaces';
import { directories } from '@/data/destinations';

type Section = 'stay'|'move'|'eat'|'experience'|'shop';
type Entry = {id:string;section:Section;name:string;city:string;detail:string;href:string;action:string;kind:string;status:string};
const sections:Section[]=['stay','move','eat','experience','shop'];
const seed=Object.entries(directories).flatMap(([section,directory])=>directory.places.map(place=>({section,name:place.name,city:place.city,detail:place.detail,href:place.href,action:place.action,kind:place.kind})));
export default function DestinationsAdminPage(){
 const [rows,setRows]=useState<Entry[]>([]);
 const [filter,setFilter]=useState('PENDING_REVIEW');
 const [busy,setBusy]=useState('');
 const [error,setError]=useState('');
 const [message,setMessage]=useState('');
 async function load(status=filter){
  const r=await fetch('/api/admin/destinations'+(status==='ALL'?'':'?status='+status),{credentials:'include',cache:'no-store'});
  const d=await r.json();if(!r.ok)throw new Error(d.message??'Unable to load destination entries.');
  setRows(d);
 }
 useEffect(()=>{(async()=>{try{
  const imported=await fetch('/api/admin/destinations/import',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({entries:seed})});
  const result=await imported.json();if(!imported.ok)throw new Error(result.message??'Unable to import the existing destination guide.');
  setMessage('Existing destination guide synchronised. Review entries below and approve the ones ready for supporters.');
  await load();
 }catch(e){setError(e instanceof Error?e.message:'Destination directory could not be loaded.');}})();},[]);
 function changeField(id:string,key:keyof Entry,value:string){setRows(old=>old.map(row=>row.id===id?{...row,[key]:value}:row));}
 async function save(row:Entry,status?:string){
  setBusy(row.id);setError('');setMessage('');
  try{const r=await fetch('/api/admin/destinations/'+row.id,{method:'PATCH',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({section:row.section,name:row.name,city:row.city,detail:row.detail,href:row.href,action:row.action,kind:row.kind,status:status??row.status})});const d=await r.json();if(!r.ok)throw new Error(d.message??'Unable to save destination entry.');setMessage(status==='APPROVED'?'Destination approved and now visible to supporters.':'Destination changes saved.');await load();}
  catch(e){setError(e instanceof Error?e.message:'Unable to save destination.');}finally{setBusy('');}
 }
 return <Workspace kind="admin" active="Destinations" eyebrow="SUPPORTER DIRECTORY" title="Destination management" description="Review, approve and edit every curated hotel, attraction, restaurant, transport provider and shop shown to supporters.">
  <section className="workspace-panel">
   <p>All existing guide entries are imported automatically into this review queue. Only approved entries appear in supporter directories. Business-submitted offers remain in Listing moderation.</p>
   <label>Review queue<select value={filter} onChange={e=>{setFilter(e.target.value);load(e.target.value).catch(err=>setError(err.message));}}><option value="PENDING_REVIEW">Awaiting approval</option><option value="APPROVED">Approved / live</option><option value="REJECTED">Rejected</option><option value="HIDDEN">Hidden</option><option value="ALL">All entries</option></select></label>
   {message&&<p className="form-message" role="status">{message}</p>}{error&&<p className="form-message" role="alert">{error}</p>}
   <div className="workspace-table-wrap"><table><thead><tr><th>Section</th><th>Place / provider</th><th>Location</th><th>Description</th><th>Link</th><th>Type / button</th><th>Status & actions</th></tr></thead><tbody>
   {rows.map(row=><tr key={row.id}>
    <td><select value={row.section} onChange={e=>changeField(row.id,'section',e.target.value)}>{sections.map(s=><option key={s} value={s}>{s}</option>)}</select></td>
    <td><input value={row.name} onChange={e=>changeField(row.id,'name',e.target.value)}/></td>
    <td><input value={row.city} onChange={e=>changeField(row.id,'city',e.target.value)}/></td>
    <td><textarea value={row.detail} onChange={e=>changeField(row.id,'detail',e.target.value)}/></td>
    <td><input value={row.href} onChange={e=>changeField(row.id,'href',e.target.value)}/></td>
    <td><input value={row.kind} onChange={e=>changeField(row.id,'kind',e.target.value)}/><input value={row.action} onChange={e=>changeField(row.id,'action',e.target.value)}/></td>
    <td><strong>{row.status}</strong><p><button disabled={busy===row.id} onClick={()=>save(row)}>{busy===row.id?'Saving…':'Save edits'}</button></p>{row.status!=='APPROVED'&&<button disabled={busy===row.id} onClick={()=>save(row,'APPROVED')}>Approve & publish</button>}{row.status==='APPROVED'&&<button disabled={busy===row.id} onClick={()=>save(row,'HIDDEN')}>Hide</button>}<p><button disabled={busy===row.id} onClick={()=>save(row,'REJECTED')}>Reject</button></p></td>
   </tr>)}
   </tbody></table></div>
   {rows.length===0&&<p>No destination entries in this queue.</p>}
  </section>
 </Workspace>;
}
