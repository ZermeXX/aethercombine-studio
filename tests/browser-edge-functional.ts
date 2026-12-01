import {ConnectionHub} from '../src/lib/connection-hub';
import {executeProjectVoice} from '../src/lib/connection-voice';
import {openProjectDatabase,ProjectStorage} from '../src/utils/projectStorage';
import {createProject} from '../src/design-system/projectRegistry';
import {fetchEdgeVoices, generateEdgeAudio} from '../src/lib/edge-tts-client';
import {executeTtsRun, type TtsRun} from '../src/lib/voice-provider';
import {createVoiceMp3Encoder} from '../src/lib/voice-mp3-encoder';
import {splitVoiceScript} from '../src/lib/voice-segmentation';
const assert = (ok: unknown, message: string) => {if (!ok) throw new Error(message);};
Object.assign(window, {runEdgeAcceptance: async (token: string) => {
  const catalog = await fetchEdgeVoices(undefined, token);
  const voice = catalog.find(v => v.ShortName === 'en-US-AriaNeural');
  if (!voice) throw new Error('Expected neural voice absent');
  const preview = await generateEdgeAudio('History holds remarkable discoveries.', voice.ShortName, undefined, token);
  const url = URL.createObjectURL(preview.blob);
  const audio = new Audio(url);
  try {
    await audio.play();
    await new Promise(r => setTimeout(r, 350));
    assert(audio.currentTime > 0, 'Preview did not advance');
    audio.pause();
    assert(audio.paused, 'Pause failed');
    await audio.play();
    audio.pause();
  } finally {audio.pause(); audio.removeAttribute('src'); audio.load(); URL.revokeObjectURL(url);}
  const text = ('History preserves remarkable discoveries. ').repeat(105).trim();
  const plan = splitVoiceScript(text);
  assert(text.length > 4000 && plan.length > 1, 'Not a long script');
  const controller = new AbortController();
  let calls = 0;
  const run: TtsRun = {voiceId:voice.ShortName,text,completed:[],provider:{id:'edgetts',billing:'unknown',synthesize:(segment,id,signal)=>{calls++;return generateEdgeAudio(segment,id,signal,token);}}};
  let cancelled = false;
  try {await executeTtsRun(run,done=>{if(done===1) controller.abort();},createVoiceMp3Encoder,controller.signal);}
  catch(e) {if (!controller.signal.aborted) throw e; cancelled=true;}
  assert(cancelled && run.completed.length===1 && calls===1,'Cancellation boundary failed');
  const master = await executeTtsRun(run,()=>{},createVoiceMp3Encoder);
  assert(calls===plan.length && run.completed.length===plan.length,'Resume repeated or skipped segments');
  const expected = run.completed.reduce((n,s)=>n+s.duration,0);
  assert(Math.abs(master.duration-expected)<0.25 && master.blob.size>0,'Master duration mismatch');
  const project=createProject('histoviva','CI301 live voice'),other=createProject('the_whisker_trio','CI301 isolation');
  const storage=new ProjectStorage(await openProjectDatabase());
  const hub=new ConnectionHub();
  const scope={workspaceId:project.workspaceId,projectId:project.projectId,revision:String(project.revision)};
  hub.activate(scope);hub.addAccount('live','edgetts',token,Date.now()+180000);hub.grant(scope,'live');
  const grant=hub.grantIdentity(scope,'live');
  const authorized=()=>hub.grantIdentity(scope,'live')===grant&&hub.hasGrant(scope,'live');
  let generated!:Awaited<ReturnType<typeof executeTtsRun>>;
  try{
   await storage.createProject(project);await storage.createProject(other);
   await executeProjectVoice(hub,scope,'live','edgetts',async(secret,signal)=>{
    const scopedRun:TtsRun={voiceId:voice.ShortName,text:'History preserves remarkable discoveries.',completed:[],provider:{id:'edgetts',billing:'unknown',synthesize:(segment,id,s)=>generateEdgeAudio(segment,id,s,secret)}};
    return executeTtsRun(scopedRun,()=>{},createVoiceMp3Encoder,signal);
   },value=>{generated=value;});
   await storage.saveMasterVoiceover(project.workspaceId,project.projectId,project.revision,generated.blob,authorized,{provider:'edgetts',duration:generated.duration,createdAt:Date.now(),sourceRevision:project.revision});
   const backup=await storage.exportProject(project.workspaceId,project.projectId,project.revision);
   assert(!JSON.stringify(backup).includes(token),'Credential leaked into backup');
   const copy=await storage.importProject(project.workspaceId,JSON.parse(JSON.stringify(backup)));
   hub.deny(scope,'live');hub.grant(scope,'live');
   assert(!authorized(),'Old grant revived');
   let rejected=false;try{await storage.saveMasterVoiceover(project.workspaceId,project.projectId,project.revision,master.blob,authorized,{provider:'edgetts',duration:master.duration,createdAt:Date.now(),sourceRevision:project.revision});}catch{rejected=true;}
   assert(rejected,'Stale publication accepted');
   const reopened=new ProjectStorage(await openProjectDatabase());
   try{
    const expectedBytes=new Uint8Array(await generated.blob.arrayBuffer());
    for(const id of [project.projectId,copy.projectId]){
     const asset=await reopened.getAsset(project.workspaceId,id,'master-voiceover');
     if(!asset)throw new Error('Voice asset missing');
     const actual=new Uint8Array(await asset.blob.arrayBuffer());
     assert(actual.length===expectedBytes.length&&actual.every((b,i)=>b===expectedBytes[i]),'Recovered MP3 mismatch');
     assert(asset.voice?.provider==='edgetts'&&asset.voice.duration===generated.duration,'Recovered metadata mismatch');
     const ctx=new AudioContext();try{const decoded=await ctx.decodeAudioData(await asset.blob.arrayBuffer());assert(decoded.duration>0,'Recovered MP3 not decodable');}finally{await ctx.close();}
    }
    assert(!await reopened.getAsset(other.workspaceId,other.projectId,'master-voiceover'),'Cross project leak');
    assert(!await reopened.getAsset(other.workspaceId,project.projectId,'master-voiceover'),'Cross workspace leak');
   }finally{reopened.close();}
  }finally{hub.clear();storage.close();}
  const bytes = new Uint8Array(await master.blob.arrayBuffer());
  return {assetAcceptance:'CI301_LIVE_VOICE_ASSET_PASS',voices:catalog.length,segments:plan.length,duration:master.duration,bytes:Array.from(bytes)};
}});
