import type {ProviderId} from './connection-hub';
export type HealthStatus='verified'|'unauthorized'|'limited'|'unavailable'|'timeout'|'unsupported';
export type HealthResult={status:HealthStatus;elapsedMs:number;checkedAt:number;usage?:{used:number;limit:number};voiceCount?:number};
export async function diagnoseProvider(provider:ProviderId,secret:string,signal:AbortSignal,request:typeof fetch=fetch):Promise<HealthResult>{
 const start=Date.now();
 const result=(status:HealthStatus,extra:Partial<HealthResult>={}):HealthResult=>({status,elapsedMs:Date.now()-start,checkedAt:Date.now(),...extra});
 if(provider==='gemini')return result('unsupported');
 const timeout=AbortSignal.timeout(15000);
 const combined=AbortSignal.any([signal,timeout]);
 try{
  const response=await request(provider==='elevenlabs'?'https://api.elevenlabs.io/v1/user/subscription':'/api/tts/edge/voices',{method:'GET',signal:combined,redirect:'error',cache:'no-store',credentials:'omit',headers:provider==='elevenlabs'?{'xi-api-key':secret}:{Authorization:'Bearer '+secret}});
  combined.throwIfAborted();
  if(response.status===401||response.status===403)return result('unauthorized');
  if(response.status===429)return result('limited');
  if(!response.ok)return result('unavailable');
  const data=await response.json();combined.throwIfAborted();
  if(provider==='edgetts')return Array.isArray(data)&&data.length>0?result('verified',{voiceCount:data.length}):result('unavailable');
  const used=data?.character_count,limit=data?.character_limit;
  return Number.isSafeInteger(used)&&used>=0&&Number.isSafeInteger(limit)&&limit>=0?result('verified',{usage:{used,limit}}):result('unavailable');
 }catch{signal.throwIfAborted();return result(timeout.aborted?'timeout':'unavailable');}
}
