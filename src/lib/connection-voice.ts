import type {ConnectionHub,ProjectIdentity} from './connection-hub';
import type {TtsProviderId} from './voice-provider';
export function listProjectVoiceAccounts(hub:ConnectionHub,scope:ProjectIdentity,provider:TtsProviderId){
 return hub.listAccounts().filter(a=>a.provider===provider&&!a.expired&&hub.hasGrant(scope,a.id));
}
export async function executeProjectVoice<T>(hub:ConnectionHub,scope:ProjectIdentity,id:string,provider:TtsProviderId,transport:(secret:string,signal:AbortSignal)=>Promise<T>,publish:(value:T)=>void,signal?:AbortSignal){
 signal?.throwIfAborted();
 await hub.execute(scope,id,provider,async(secret,hubSignal)=>{
  const combined=signal?AbortSignal.any([signal,hubSignal]):hubSignal;
  combined.throwIfAborted();
  const value=await transport(secret,combined);
  combined.throwIfAborted();
  return value;
 },value=>{signal?.throwIfAborted();publish(value);});
}
