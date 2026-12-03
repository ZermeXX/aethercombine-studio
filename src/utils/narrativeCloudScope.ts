import type {ProjectIdentity} from '../lib/connection-hub';
import {NARRATIVE_RENDER_SHA} from './narrativeRemoteDispatch';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const driveId=/^[A-Za-z0-9_-]{10,200}$/;
export type TrackingRecord={requestId:string;runId?:number;rendererSha:string};
const identity=(scope:ProjectIdentity)=>JSON.stringify([scope.workspaceId,scope.projectId,scope.revision]);
const key=(scope:ProjectIdentity)=>'nexus.narrative.tracking.v1:'+identity(scope);
export function readTracking(storage:Storage,scope:ProjectIdentity):TrackingRecord|null{
 try{
  const r=JSON.parse(storage.getItem(key(scope))??'null');
  if(!r||!uuid.test(r.requestId)||r.rendererSha!==NARRATIVE_RENDER_SHA||r.scope!==identity(scope)||(r.runId!==undefined&&(!Number.isSafeInteger(r.runId)||r.runId<=0)))return null;
  return {requestId:r.requestId,runId:r.runId,rendererSha:r.rendererSha};
 }catch{return null;}
}
export function writeTracking(storage:Storage,scope:ProjectIdentity,record:TrackingRecord){
 if(!uuid.test(record.requestId)||record.rendererSha!==NARRATIVE_RENDER_SHA||(record.runId!==undefined&&(!Number.isSafeInteger(record.runId)||record.runId<=0)))throw new Error('Invalid tracking identity');
 storage.setItem(key(scope),JSON.stringify({scope:identity(scope),requestId:record.requestId,runId:record.runId,rendererSha:record.rendererSha}));
}
export function clearTracking(storage:Storage,scope:ProjectIdentity,requestId:string){
 if(readTracking(storage,scope)?.requestId===requestId)storage.removeItem(key(scope));
}
/** Browser-side metadata evidence only. Server authorization and runner access are separate. */
export async function verifyNarrativeDriveFolder(scope:ProjectIdentity,folder:string,token:string,signal:AbortSignal,request:typeof fetch=fetch){
 if(!driveId.test(folder)||!token.trim()||/[\r\n]/.test(token)||!uuid.test(scope.projectId))throw new Error('Invalid Drive authorization');
 const url='https://www.googleapis.com/drive/v3/files/'+encodeURIComponent(folder)+'?fields=id,mimeType,trashed,appProperties,capabilities(canListChildren)&supportsAllDrives=true';
 const response=await request(url,{headers:{Authorization:'Bearer '+token.trim()},signal,redirect:'error',cache:'no-store',credentials:'omit'});
 signal.throwIfAborted();
 if(!response.ok)throw new Error('Drive access not verified');
 const data=await response.json();signal.throwIfAborted();
 if(data.id!==folder||data.mimeType!=='application/vnd.google-apps.folder'||data.trashed!==false||data.capabilities?.canListChildren!==true||data.appProperties?.nexusProjectId!==scope.projectId||data.appProperties?.nexusWorkspaceId!==scope.workspaceId)throw new Error('Drive folder scope mismatch');
 return {folderId:folder,projectId:scope.projectId,workspaceId:scope.workspaceId,runnerVerified:false as const};
}
