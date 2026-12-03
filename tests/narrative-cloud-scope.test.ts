import {expect,test} from 'bun:test';
import {parseTracking,trackingValue,trackingKey,verifyNarrativeDriveFolder} from '../src/utils/narrativeCloudScope';
import {NARRATIVE_RENDER_SHA} from '../src/utils/narrativeRemoteDispatch';
const scope={workspaceId:'histoviva',projectId:'11111111-1111-4111-8111-111111111111',revision:'1'};
const other={...scope,projectId:'22222222-2222-4222-8222-222222222222'};
test('tracking records contain only scoped identity and cannot cross projects or revisions',()=>{
 const r={requestId:'33333333-3333-4333-8333-333333333333',runId:19,rendererSha:NARRATIVE_RENDER_SHA};
 const value=trackingValue(scope,{...r,...{secret:'never-store'}});
 expect(parseTracking(value,scope)).toEqual(r);
 expect(parseTracking(value,other)).toBeNull();expect(parseTracking(value,{...scope,revision:'2'})).toBeNull();
 expect(trackingKey(scope)).not.toBe(trackingKey(other));
 expect(JSON.stringify(value)).not.toContain('never-store');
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
