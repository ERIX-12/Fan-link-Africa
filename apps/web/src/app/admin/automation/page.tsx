'use client';

import { useEffect, useState } from 'react';
import { Workspace } from '@/components/workspaces';

type TaskType = 'BUSINESS_ONBOARDING_REVIEW' | 'CUSTOMER_JOURNEY_QA' | 'ADMIN_REVIEW_ASSISTANCE' | 'SUPPORT_RESPONSE_DRAFT';
type Job = { id:string; taskType:TaskType; status:string; resultSummary?:string|null; failureReason?:string|null; createdAt:string; startedAt?:string|null; finishedAt?:string|null };
type FeatureStatus = { enabled:boolean; mode:string; workflows:TaskType[] };
const tasks:{type:TaskType;title:string;detail:string}[] = [
 {type:'BUSINESS_ONBOARDING_REVIEW',title:'Business onboarding review',detail:'Inspect the public registration form and prepare a checklist. No application is submitted.'},
 {type:'CUSTOMER_JOURNEY_QA',title:'Supporter journey QA',detail:'Check sign-in, registration and password-reset navigation. No credentials or bookings are used.'},
 {type:'ADMIN_REVIEW_ASSISTANCE',title:'Admin access review',detail:'Verify the admin access boundary only. Private customer records and approval actions are excluded.'},
 {type:'SUPPORT_RESPONSE_DRAFT',title:'Customer support draft',detail:'Read public Help information and draft a generic business-onboarding response. Nothing is sent.'},
];

async function readJson<T>(response:Response):Promise<T>{
 const raw=await response.text();let data:unknown=null;
 if(raw){try{data=JSON.parse(raw);}catch{data={message:raw.slice(0,400)};}}
 if(!response.ok){const message=(data as {message?:string|string[]}|null)?.message;throw new Error(Array.isArray(message)?message.join(', '):(message??'Request failed with HTTP '+response.status));}
 return data as T;
}

export default function AutomationPage(){
 const [status,setStatus]=useState<FeatureStatus|null>(null);
 const [jobs,setJobs]=useState<Job[]>([]);
 const [busy,setBusy]=useState<TaskType|null>(null);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 async function load(){
  const [s,j]=await Promise.all([
   fetch('/api/admin/automation/status',{credentials:'include',cache:'no-store'}).then(readJson<FeatureStatus>),
   fetch('/api/admin/automation/jobs',{credentials:'include',cache:'no-store'}).then(readJson<Job[]>),
  ]);
  setStatus(s);setJobs(Array.isArray(j)?j:[]);
 }
 useEffect(()=>{load().catch(e=>setError(e instanceof Error?e.message:'Unable to load automation workspace.'));},[]);
 async function run(type:TaskType){
  setBusy(type);setError('');setNotice('');
  try{
   const response=await fetch('/api/admin/automation/jobs',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({taskType:type})});
   const created=await readJson<Job & {message?:string}>(response);
   await load();
   setNotice(created.status==='BLOCKED'?(created.message??'Automation is disabled until the private worker is configured.'):'Automation job recorded with status '+created.status+'.');
  }catch(e){setError(e instanceof Error?e.message:'The automation job could not be started.');}
  finally{setBusy(null);}
 }
 return <Workspace kind="admin" active="Automation" eyebrow="CONTROLLED BROWSER AUTOMATION" title="Automation workspace" description="Staff-only browser assistance for onboarding, customer journey QA, admin access checks and support drafting.">
  <section className="workspace-panel">
   <h2>Execution status</h2>
   {status?<><p><strong>{status.enabled?'Enabled':'Disabled'}</strong> · {status.mode}</p>{!status.enabled&&<p role="status">Execution is intentionally disabled. Jobs can be recorded for audit, but no browser agent will run until the private worker, restricted Browser Use key, network isolation and explicit feature flag are configured.</p>}</>:<p>Checking configuration…</p>}
   <p>Safety: the agent cannot submit forms, create bookings, send messages, approve businesses, activate subscriptions, change roles or process payments.</p>
  </section>
  {error&&<p className="form-message" role="alert">{error}</p>}
  {notice&&<p className="form-message" role="status">{notice}</p>}
  <div className="workspace-panel"><h2>Available workflows</h2><div className="metric-grid">
   {tasks.map(task=><article className="metric-card" key={task.type}><strong>{task.title}</strong><small>{task.detail}</small><button className="primary-button" type="button" disabled={!status?.enabled||busy!==null} onClick={()=>run(task.type)}>{busy===task.type?'Starting…':'Run review'}</button></article>)}
  </div></div>
  <section className="workspace-panel"><h2>Recent automation jobs</h2><div className="workspace-table-wrap"><table><thead><tr><th>Workflow</th><th>Status</th><th>Created</th><th>Result</th></tr></thead><tbody>
   {jobs.map(job=><tr key={job.id}><td>{tasks.find(t=>t.type===job.taskType)?.title??job.taskType}</td><td>{job.status}</td><td>{new Date(job.createdAt).toLocaleString()}</td><td>{job.resultSummary??job.failureReason??'No result yet'}</td></tr>)}
  </tbody></table></div>{jobs.length===0&&<p>No automation jobs have been recorded.</p>}</section>
 </Workspace>;
}
