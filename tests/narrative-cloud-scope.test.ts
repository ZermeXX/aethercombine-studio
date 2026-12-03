import {expect,test} from 'bun:test';
import {readTracking,writeTracking,clearTracking,verifyNarrativeDriveFolder} from '../src/utils/narrativeCloudScope';
import {NARRATIVE_RENDER_SHA} from '../src/utils/narrativeRemoteDispatch';
const scope={workspaceId:'histoviva',projectId:'11111111-1111-4111-8111-111111111111',revision:'1'};
const other={...scope,projectId:'22222222-2222-4222-8222-222222222222'};
test('tracking records contain only scoped identity and cannot cross projects or revisions',()=>{
 const data=new Map<string,string>();
 const storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)} as unknown as Storage;
 const r={requestId:'33333333-3333-4333-8333-333333333333',runId:19,rendererSha:NARRATIVE_RENDER_SHA};
 writeTracking(storage,scope,{...r,...{secret:'never-store'}});expect(readTracking(storage,scope)).toEqual(r);
 expect(readTracking(storage,other)).toBeNull();expect(readTracking(storage,{...scope,revision:'2'})).toBeNull();
 expect(JSON.stringify([...data.values()])).not.toContain('never-store');
 clearTracking(storage,scope,other.projectId);expect(readTracking(storage,scope)).toEqual(r);
 clearTracking(storage,scope,r.requestId);expect(readTracking(storage,scope)).toBeNull();
 console.log('CI323_CLOUD_TRACKING_SCOPE_PASS');
});
test('Drive metadata requires exact project and workspace and list access',async()=>{
 const data={id:'fixture_folder_12345',mimeType:'application/vnd.google-apps.folder',trashed:false,capabilities:{canListChildren:true},appProperties:{nexusProjectId:scope.projectId,nexusWorkspaceId:scope.workspaceId}};
 const mock=(d:unknown,status=200)=>(async()=>Response.json(d,{status})) as typeof fetch;
 const signal=new AbortController().signal;
 expect((await verifyNarrativeDriveFolder(scope,data.id,'fixture',signal,mock(data))).runnerVerified).toBe(false);
 await expect(verifyNarrativeDriveFolder(other,data.id,'fixture',signal,mock(data))).rejects.toThrow();
 await expect(verifyNarrativeDriveFolder(scope,data.id,'fixture',signal,mock(data,403))).rejects.toThrow();
 await expect(verifyNarrativeDriveFolder(scope,data.id,'fixture',signal,mock({...data,capabilities:{canListChildren:false}}))).rejects.toThrow();
 console.log('CI323_DRIVE_SCOPE_AUTH_PASS');
});
