import {test,expect} from 'bun:test';
import {ConnectionHub} from '../src/lib/connection-hub';
import {listProjectVoiceAccounts,executeProjectVoice} from '../src/lib/connection-voice';
const scope={workspaceId:'w',projectId:'p',revision:'1'};
function setup(){const hub=new ConnectionHub();hub.activate(scope);hub.addAccount('a','elevenlabs','fixture',Date.now()+60000);hub.addAccount('b','edgetts','fixture2',Date.now()+60000);return hub;}
test('voice accounts require explicit grant and matching provider',()=>{
 const hub=setup();expect(listProjectVoiceAccounts(hub,scope,'elevenlabs')).toHaveLength(0);hub.grant(scope,'a');expect(listProjectVoiceAccounts(hub,scope,'elevenlabs').map(a=>a.id)).toEqual(['a']);expect(listProjectVoiceAccounts(hub,scope,'edgetts')).toHaveLength(0);expect(listProjectVoiceAccounts(hub,{...scope,revision:'2'},'elevenlabs')).toHaveLength(0);
});
test('revoked voice request cannot publish',async()=>{
 const hub=setup();hub.grant(scope,'a');let finish!:(v:number)=>void;let observed!:AbortSignal;let published=false;
 const run=executeProjectVoice(hub,scope,'a','elevenlabs',(_,s)=>{observed=s;return new Promise<number>(r=>finish=r);},()=>{published=true;});
 hub.deny(scope,'a');expect(observed.aborted).toBe(true);finish(1);await expect(run).rejects.toThrow();expect(published).toBe(false);
});
test('caller cancellation prevents publication',async()=>{
 const hub=setup();hub.grant(scope,'b');const c=new AbortController();let published=false;
 await expect(executeProjectVoice(hub,scope,'b','edgetts',async(_,s)=>{c.abort();expect(s.aborted).toBe(true);return 1;},()=>{published=true;},c.signal)).rejects.toThrow();expect(published).toBe(false);
});

test('replacement account cannot inherit resume identity or grant',()=>{
 const hub=setup();hub.grant(scope,'a');const old=hub.listAccounts().find(a=>a.id==='a')!;
 hub.addAccount('a','elevenlabs','replacement',old.expiresAt);expect(hub.hasGrant(scope,'a')).toBe(false);hub.grant(scope,'a');expect(hub.listAccounts().find(a=>a.id==='a')!.instance).not.toBe(old.instance);
});

test('deny and regrant cannot revive old permission or in-flight synthesis',async()=>{
 const hub=setup();hub.grant(scope,'b');const old=hub.grantIdentity(scope,'b');let finish!:(v:number)=>void;let published=false;
 const run=executeProjectVoice(hub,scope,'b','edgetts',()=>new Promise<number>(r=>finish=r),()=>{published=true;});
 hub.deny(scope,'b');hub.grant(scope,'b');expect(hub.grantIdentity(scope,'b')).not.toBe(old);finish(1);await expect(run).rejects.toThrow();expect(published).toBe(false);
});

test('permission observers see revocation synchronously and cannot revive old grant',()=>{
 const hub=setup();hub.grant(scope,'a');const old=hub.grantIdentity(scope,'a');let stopped=false;
 const unsubscribe=hub.subscribe(()=>{if(hub.grantIdentity(scope,'a')!==old)stopped=true;});
 hub.deny(scope,'a');expect(stopped).toBe(true);hub.grant(scope,'a');expect(hub.grantIdentity(scope,'a')).not.toBe(old);unsubscribe();
});
