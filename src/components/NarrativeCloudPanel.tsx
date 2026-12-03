import {useEffect,useRef,useState} from 'react';
import type {ProjectIdentity} from '../lib/connection-hub';
import {dispatchNarrativeCandidate,lookupNarrativeRun,cancelExactNarrativeRun,type NarrativeRun} from '../utils/narrativeRemoteDispatch';
type Task={requestId:string;scope:string;state:string;run:NarrativeRun|null};
const active=(r:NarrativeRun|null)=>!!r&&['queued','in_progress','waiting','pending','requested'].includes(r.status);
/** Session-only explicit authorization. Never use legacy credentials or automatically dispatch. */
export function NarrativeCloudPanel({scope,prepare}:{scope:ProjectIdentity;prepare:(folder:string)=>string}){
 const identity=JSON.stringify([scope.workspaceId,scope.projectId,scope.revision]);
 const token=useRef<HTMLInputElement>(null),folder=useRef<HTMLInputElement>(null);
 const session=useRef<{secret:string;identity:string;requestId:string;controller:AbortController;runId?:number}|null>(null);
 const lock=useRef(false),mounted=useRef(false);
 const [task,setTask]=useState<Task|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;session.current?.controller.abort();session.current=null;lock.current=false;};},[identity]);
 const current=(s:NonNullable<typeof session.current>)=>mounted.current&&session.current===s&&!s.controller.signal.aborted&&s.identity===identity;
 function detach(){
  session.current?.controller.abort();session.current=null;lock.current=false;setBusy(false);setTask(null);setMessage('Local tracking cleared. Remote task may still exist.');
  if(token.current)token.current.value='';
 }
 async function start(){
  if(lock.current||session.current)return;
  const secret=token.current?.value.trim()??'',root=folder.current?.value.trim()??'';
  if(token.current)token.current.value='';
  if(!secret||!(/^[A-Za-z0-9_-]{10,200}$/.test(root))){setMessage('Session token and explicit Drive folder ID required');return;}
  let payload:string;
  try{payload=prepare(root);}catch{setMessage('Manifest or asset references rejected');return;}
  const s={secret,identity,requestId:crypto.randomUUID(),controller:new AbortController()};
  session.current=s;lock.current=true;setBusy(true);setMessage('');
  setTask({requestId:s.requestId,scope:identity,state:'Submitting',run:null});
  try{
   await dispatchNarrativeCandidate(payload,'preview',s.requestId,s.secret,s.controller.signal);
   if(current(s))setTask({requestId:s.requestId,scope:identity,state:'Accepted; run not confirmed',run:null});
  }catch{if(current(s))setTask({requestId:s.requestId,scope:identity,state:'Dispatch uncertain; look up exact request',run:null});}
  finally{if(current(s)){lock.current=false;setBusy(false);}}
 }
 async function poll(){
  const s=session.current;if(!s||!current(s)||lock.current)return;
  lock.current=true;setBusy(true);
  try{
   const r=await lookupNarrativeRun(s.requestId,s.secret,s.controller.signal);
   if(!current(s))return;
   if(r&&s.runId!==undefined&&r.id!==s.runId)throw new Error('Run identity changed');
   if(r)s.runId=r.id;
   setTask(old=>old&&old.requestId===s.requestId?{...old,run:r??old.run,state:r?r.status==='completed'?'Completed: '+(r.conclusion??'unknown'):'Confirmed: '+r.status:old.run?'Confirmed run temporarily unavailable':'Awaiting exact run'}:old);
  }catch{if(current(s))setMessage('Exact lookup failed; no unrelated task selected');}
  finally{if(current(s)){lock.current=false;setBusy(false);}}
 }
 useEffect(()=>{
  if(!task||task.run?.status==='completed')return;
  const timer=setInterval(()=>void poll(),5000);
  return()=>clearInterval(timer);
 },[task?.requestId,task?.run?.status,identity]);
 async function cancel(){
  const s=session.current;if(!s||!current(s)||lock.current||!active(task?.run??null)||s.runId===undefined)return;
  lock.current=true;setBusy(true);
  try{
   const result=await cancelExactNarrativeRun(s.requestId,s.secret,s.controller.signal,fetch,s.runId);
   if(current(s)&&result.runId===s.runId)setTask(old=>old?{...old,state:'Cancellation accepted; awaiting confirmation'}:old);
  }catch{if(current(s))setMessage('Cancellation not confirmed');}
  finally{if(current(s)){lock.current=false;setBusy(false);}}
 }
 return <section aria-label="Nexus Cloud preflight" className="rounded-xl border border-indigo-500/40 p-4 space-y-3">
 <h3 className="font-semibold">Nexus Cloud Render — preflight only</h3>
 <p>Explicit session authorization for this project revision. No production render or upload. Closing this module clears local tracking; remote tasks may continue.</p>
 <label>GitHub session token<input ref={token} aria-label="Narrative session token" type="password" autoComplete="off" spellCheck={false} disabled={!!task}/></label>
 <label>Project Drive folder ID<input ref={folder} aria-label="Narrative Drive folder" autoComplete="off" disabled={!!task}/></label>
 <button type="button" disabled={busy||!!task} onClick={()=>void start()}>Start narrative preflight</button>
 <button type="button" disabled={busy||!task||task.run?.status==='completed'} onClick={()=>void poll()}>Refresh exact run</button>
 <button type="button" disabled={busy||!active(task?.run??null)||task?.state.startsWith('Cancellation accepted')} onClick={()=>void cancel()}>Cancel exact run</button>
 <button type="button" disabled={!task} onClick={detach}>Clear local tracking</button>
 {task&&<div aria-label="Narrative task"><p aria-label="Narrative request ID">{task.requestId}</p><p aria-label="Narrative task state">{task.state}</p>{task.run&&<a href={'https://github.com/ZermeXX/story-nexus-render/actions/runs/'+task.run.id} target="_blank" rel="noopener noreferrer">Run {task.run.id}</a>}</div>}
 <p role="status">{message}</p>
 </section>;
}
