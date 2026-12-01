import {test,expect} from 'bun:test';
import {diagnoseProvider} from '../src/lib/connection-diagnostics';
const signal=new AbortController().signal;
test('subscription diagnostics retain only numeric usage',async()=>{
 const mock= (async (url:unknown,init:RequestInit)=>{expect(url).toBe('https://api.elevenlabs.io/v1/user/subscription');expect(init.method).toBe('GET');expect(init.redirect).toBe('error');return Response.json({character_count:12,character_limit:100,secret:'fixture-secret'});}) as typeof fetch;
 const r=await diagnoseProvider('elevenlabs','fixture-secret',signal,mock);expect(r.status).toBe('verified');expect(r.usage).toEqual({used:12,limit:100});expect(JSON.stringify(r)).not.toContain('fixture-secret');
});
test('Edge catalog only returns count',async()=>{
 const mock=(async(url:unknown,init:RequestInit)=>{expect(url).toBe('/api/tts/edge/voices');expect(init.method).toBe('GET');return Response.json([{name:'fixture-secret'}]);}) as typeof fetch;
 const r=await diagnoseProvider('edgetts','token',signal,mock);expect(r.voiceCount).toBe(1);expect(JSON.stringify(r)).not.toContain('fixture-secret');
});
test('HTTP failures are classified without body disclosure',async()=>{
 for(const [code,status] of [[401,'unauthorized'],[403,'unauthorized'],[429,'limited'],[500,'unavailable']] as const){
 const mock=(async()=>new Response('fixture-secret',{status:code})) as typeof fetch;
 const r=await diagnoseProvider('elevenlabs','token',signal,mock);expect(r.status).toBe(status);expect(JSON.stringify(r)).not.toContain('fixture-secret');
 }
});
test('aborted diagnostics cannot publish successful results',async()=>{
 const c=new AbortController();const mock=(async()=>{c.abort();return Response.json({character_count:1,character_limit:2});}) as typeof fetch;
 await expect(diagnoseProvider('elevenlabs','token',c.signal,mock)).rejects.toThrow();
});
