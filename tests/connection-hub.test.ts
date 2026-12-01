import {test,expect} from 'bun:test';
import {ConnectionHub,PROVIDERS} from '../src/lib/connection-hub';
const A={workspaceId:'w',projectId:'a',revision:'1'},B={...A,projectId:'b'};
function setup(){const h=new ConnectionHub();h.activate(A);h.addAccount('one','edgetts','secret-value',Date.now()+60000);return h;}
test('explicit grants and provider match required',async()=>{
 const h=setup();let calls=0;const transport=async()=>++calls;
 await expect(h.execute(A,'one','edgetts',transport,()=>{})).rejects.toThrow();
 h.grant(A,'one');
 await expect(h.execute(A,'one','elevenlabs',transport,()=>{})).rejects.toThrow();
 await expect(h.execute(B,'one','edgetts',transport,()=>{})).rejects.toThrow();
 expect(calls).toBe(0);
 await h.execute(A,'one','edgetts',transport,v=>expect(v).toBe(1));
});
test('metadata and serialization omit secret',()=>{
 const h=setup();expect(JSON.stringify(h)).not.toContain('secret-value');
 expect(JSON.stringify(h.listAccounts())).not.toContain('secret-value');
 expect(Object.isFrozen(PROVIDERS.edgetts.capabilities)).toBe(true);
 expect(()=>h.addAccount('bad','edgetts','x',Date.now()-1)).toThrow();
});
for(const action of ['switch','revision','revoke','deny','replace','clear'] as const){
 test('reject late result after '+action,async()=>{
  const h=setup();h.grant(A,'one');let published=false;let signal!:AbortSignal;let finish!:(v:string)=>void;
  const run=h.execute(A,'one','edgetts',(_,s)=>{signal=s;return new Promise<string>(r=>finish=r);},()=>{published=true;});
  if(action==='switch')h.activate(B);
  if(action==='revision')h.activate({...A,revision:'2'});
  if(action==='revoke')h.revoke('one');
  if(action==='deny')h.deny(A,'one');
  if(action==='replace')h.addAccount('one','edgetts','new',Date.now()+60000);
  if(action==='clear')h.clear();
  expect(signal.aborted).toBe(true);finish('late');
  await expect(run).rejects.toThrow();expect(published).toBe(false);
 });
}
test('expiry invalidates in-flight publication',async()=>{
 const h=new ConnectionHub();h.activate(A);h.addAccount('one','edgetts','x',Date.now()+100);h.grant(A,'one');
 await expect(h.execute(A,'one','edgetts',async()=>{await new Promise(r=>setTimeout(r,150));return 1;},()=>{throw new Error('unexpected publication');})).rejects.toThrow();
 expect(h.listAccounts()[0].expired).toBe(true);
});

test('deactivation cancels operation and retains only scoped permission metadata',async()=>{
 const h=setup();h.grant(A,'one');let finish!:(v:number)=>void;let signal!:AbortSignal;let published=false;
 const run=h.execute(A,'one','edgetts',(_,s)=>{signal=s;return new Promise<number>(r=>finish=r);},()=>{published=true;});
 h.deactivate();expect(signal.aborted).toBe(true);expect(h.hasGrant(A,'one')).toBe(false);expect(h.listAccounts()).toHaveLength(1);
 h.activate({...A,workspaceId:'other'});expect(h.hasGrant({...A,workspaceId:'other'},'one')).toBe(false);
 h.activate(A);expect(h.hasGrant(A,'one')).toBe(true);finish(1);await expect(run).rejects.toThrow();expect(published).toBe(false);
});
