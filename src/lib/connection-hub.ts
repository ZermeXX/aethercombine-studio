export const PROVIDERS = Object.freeze({
 elevenlabs: Object.freeze({auth:'api-key',billing:'metered',capabilities:Object.freeze(['tts'] as const)}),
 edgetts: Object.freeze({auth:'server-token',billing:'unknown',capabilities:Object.freeze(['tts'] as const)}),
 gemini: Object.freeze({auth:'server-managed',billing:'unknown',capabilities:Object.freeze(['text','image'] as const)}),
} as const);
export type ProviderId = keyof typeof PROVIDERS;
export type ProjectIdentity = Readonly<{workspaceId:string;projectId:string;revision:string}>;
type Account = {id:string;provider:ProviderId;secret:string;expiresAt:number;instance:number};
type Operation = {controller:AbortController;accountId:string;scope:string};
const scopeKey = (s:ProjectIdentity) => {
 if (![s.workspaceId,s.projectId,s.revision].every(v=>typeof v==='string' && v.trim())) throw new Error('Invalid project scope');
 return JSON.stringify([s.workspaceId,s.projectId,s.revision]);
};
export class ConnectionHub {
 #serial=0;
 #accounts = new Map<string,Account>();
 #grants = new Map<string,Map<string,number>>();
 grantIdentity(scope:ProjectIdentity,id:string){return this.hasGrant(scope,id)?this.#grants.get(scopeKey(scope))?.get(id):undefined;}
 #listeners=new Set<()=>void>();
 subscribe(listener:()=>void){this.#listeners.add(listener);return ()=>{this.#listeners.delete(listener);};}
 #notify(){for(const listener of [...this.#listeners]){try{listener();}catch{/* observer cannot interrupt revocation */}}}
 #operations = new Set<Operation>();
 #scope: string | null = null;
 deactivate(){this.#scope=null;this.#cancel(()=>true);this.#notify();}
 hasGrant(scope:ProjectIdentity,id:string){const key=scopeKey(scope);const a=this.#accounts.get(id);return this.#scope===key&&!!a&&a.expiresAt>Date.now()&&!!this.#grants.get(key)?.has(id);}
 activate(scope:ProjectIdentity) {
  const key=scopeKey(scope);
  if(key!==this.#scope){this.#scope=key;this.#cancel(()=>true);this.#notify();}
 }
 addAccount(id:string,provider:ProviderId,secret:string,expiresAt:number) {
  if(!Object.hasOwn(PROVIDERS,provider)||PROVIDERS[provider].auth==='server-managed'||!id.trim()||!secret.trim()||!Number.isFinite(expiresAt)||expiresAt<=Date.now()) throw new Error('Invalid account');
  this.revoke(id);
  this.#accounts.set(id,{id,provider,secret,expiresAt,instance:++this.#serial});this.#notify();
 }
 listAccounts(){return [...this.#accounts.values()].map(({id,provider,expiresAt,instance})=>({id,provider,expiresAt,instance,expired:expiresAt<=Date.now()}));}
 grant(scope:ProjectIdentity,id:string){
  const key=scopeKey(scope);
  if(key!==this.#scope) throw new Error('Inactive project');
  this.#account(id);
  const grants=this.#grants.get(key)??new Map<string,number>();if(!grants.has(id))grants.set(id,++this.#serial);this.#grants.set(key,grants);this.#notify();
 }
 deny(scope:ProjectIdentity,id:string){
  const key=scopeKey(scope);this.#grants.get(key)?.delete(id);
  this.#cancel(o=>o.scope===key&&o.accountId===id);this.#notify();
 }
 revoke(id:string){
  this.#accounts.delete(id);for(const grants of this.#grants.values())grants.delete(id);
  this.#cancel(o=>o.accountId===id);this.#notify();
 }
 clear(){this.#accounts.clear();this.#grants.clear();this.#scope=null;this.#cancel(()=>true);this.#notify();}
 #cancel(predicate:(o:Operation)=>boolean){for(const o of this.#operations)if(predicate(o))o.controller.abort();}
 #account(id:string){const a=this.#accounts.get(id);if(!a||a.expiresAt<=Date.now())throw new Error('Account unavailable');return a;}
 async execute<T>(scope:ProjectIdentity,id:string,provider:ProviderId,transport:(secret:string,signal:AbortSignal)=>Promise<T>,publish:(result:T)=>void):Promise<void>{
  const key=scopeKey(scope),account=this.#account(id);
  const check=()=>{if(this.#scope!==key||!this.#grants.get(key)?.has(id)||this.#account(id)!==account||account.provider!==provider)throw new Error('Operation unauthorized');};
  check();
  const controller=new AbortController(),op={controller,accountId:id,scope:key};
  this.#operations.add(op);
  const timer=setTimeout(()=>controller.abort(),Math.min(account.expiresAt-Date.now(),2147483647));
  try{
   const result=await transport(account.secret,controller.signal);
   controller.signal.throwIfAborted();check();publish(result);
  }finally{clearTimeout(timer);this.#operations.delete(op);}
 }
}
