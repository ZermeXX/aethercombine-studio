import {expect,test} from 'bun:test';
import {exactNarrativeRun,lookupNarrativeRun,cancelExactNarrativeRun,dispatchNarrativeCandidate,NARRATIVE_RENDER_SHA,NARRATIVE_RENDER_REF} from '../src/utils/narrativeRemoteDispatch';
const id='11111111-1111-4111-8111-111111111111';
const run={id:19,display_title:'Nexus narrative '+id,head_sha:NARRATIVE_RENDER_SHA,head_branch:NARRATIVE_RENDER_REF,event:'workflow_dispatch',status:'in_progress'};
test('exact identity and cancellation only target matching run',async()=>{
 expect(exactNarrativeRun([{...run,id:20,head_sha:'wrong'},run],id)?.id).toBe(19);
 expect(()=>exactNarrativeRun([run,{...run,id:21}],id)).toThrow();
 expect(exactNarrativeRun([{...run,display_title:'unrelated'}],id)).toBeNull();
 const calls:string[]=[];
 const request=(async(url:any,init:any)=>{calls.push(String(url));return init.method==='POST'?new Response(null,{status:202}):Response.json({workflow_runs:[{...run,id:20,head_sha:'wrong'},run]});}) as typeof fetch;
 expect((await lookupNarrativeRun(id,'fixture',undefined,request))?.id).toBe(19);
 expect(await cancelExactNarrativeRun(id,'fixture',undefined,request)).toEqual({accepted:true,runId:19,cancelled:false});
 expect(calls.at(-1)).toEndWith('/19/cancel');
 console.log('CI323_RENDER_IDENTITY_PASS');
});
test('pinned candidate preflight only and fail closed',async()=>{
 const calls:any[]=[];
 const request=(async(url:any,init:any)=>{calls.push([url,init]);return init.method==='POST'?new Response(null,{status:204}):Response.json({object:{sha:NARRATIVE_RENDER_SHA}});}) as typeof fetch;
 const signal=new AbortController().signal;
 expect(await dispatchNarrativeCandidate('{}','preview',id,'fixture',signal,request)).toEqual({accepted:true,requestId:id,runConfirmed:false});
 expect(JSON.parse(calls[1][1].body).inputs.expected_renderer_sha).toBe(NARRATIVE_RENDER_SHA);
 expect(JSON.parse(calls[1][1].body).inputs.preflight_only).toBe('true');
 await expect(dispatchNarrativeCandidate('{}','master',id,'fixture',signal,request,false)).rejects.toThrow();
 expect(calls.filter(x=>x[1].method==='POST').length).toBe(1);
 console.log('CI323_REMOTE_PREFLIGHT_CONTRACT_PASS');
});
