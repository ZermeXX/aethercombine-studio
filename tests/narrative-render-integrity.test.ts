import {expect,test} from 'bun:test';
import {actualVisualName,narrativeAssetIssues,validateScenarioInput,validNarrativeStart,redactManifestCredentials,createRenderRequest,validateManifestSubtitles} from '../src/utils/narrativeRenderIntegrity';
import {serializeCompactDispatchJson} from '../src/utils/manifestDispatch';
test('no fabricated media and optional inventory verifies references',()=>{
 expect(actualVisualName({file_name:''})).toBe('');
 expect(narrativeAssetIssues({timeline:[{assets:{video_file:''}}]}).length).toBeGreaterThan(0);
 expect(narrativeAssetIssues({timeline:[{assets:{video_file:'../x.mp4'}}]}).length).toBeGreaterThan(0);
 const m={timeline:[{assets:{video_file:'clip.mp4'}}]};
 expect(narrativeAssetIssues(m,new Set(['clip.mp4']))).toEqual([]);
 expect(narrativeAssetIssues(m,new Set()).length).toBeGreaterThan(0);
 expect(redactManifestCredentials({metadata:{custom:true,bot_token:'secret'},gh_token:'x'})).toEqual({metadata:{custom:true}});
 expect(()=>validateManifestSubtitles({subtitles_burn_in:{srt_content:'invalid'}})).toThrow();
 console.log('CI323_MANIFEST_ASSET_PREFLIGHT_PASS');
});
test('invalid import rejected before mutation',()=>{
 expect(()=>validateScenarioInput({scenes:[{scene_id:'a',duration:3},{scene_id:'a',duration:2}]})).toThrow();
 expect(()=>validateScenarioInput({scenes:[{duration:-1}]})).toThrow();
 expect(()=>validateScenarioInput({scenes:[null]})).toThrow();
 expect(()=>validateScenarioInput({scenes:[{start_time:'00:99:00'}]})).toThrow();
 expect(validNarrativeStart('00:01:02.123')).toBe(true);
 expect(validNarrativeStart(-1)).toBe(false);
 expect(()=>validateScenarioInput({scenes:[{scene_id:'a',start_time:0,duration:3}]})).not.toThrow();
 console.log('CI323_IMPORT_VALIDATION_PASS');
});
test('UTF8 byte size and Unicode roundtrip',()=>{
 const m={text:'Троя 🏛️ 日本語'};
 const result=serializeCompactDispatchJson(m);
 expect(result.finalLength).toBe(new TextEncoder().encode(result.payload).length);
 expect(result.finalLength).toBeGreaterThan(result.payload.length);
 expect(JSON.parse(result.payload)).toEqual(m);
 expect(serializeCompactDispatchJson(m,result.finalLength-1).exceedsLimit).toBe(true);
 expect(serializeCompactDispatchJson(m,result.finalLength).exceedsLimit).toBe(false);
 console.log('CI323_UTF8_DISPATCH_PASS');
});
test('unique local dispatch tickets and independent cancellation',()=>{
 const a=createRenderRequest(),b=createRenderRequest();
 expect(a.requestId).not.toBe(b.requestId);
 a.cancel();expect(a.signal.aborted).toBe(true);expect(b.signal.aborted).toBe(false);
 console.log('CI323_RENDER_LOCAL_LIFECYCLE_PASS');
});
