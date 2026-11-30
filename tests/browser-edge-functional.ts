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
  const bytes = new Uint8Array(await master.blob.arrayBuffer());
  return {voices:catalog.length,segments:plan.length,duration:master.duration,bytes:Array.from(bytes)};
}});
