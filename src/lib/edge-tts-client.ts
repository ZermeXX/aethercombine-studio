import type { VoiceSegmentAudio } from './voice-sequential';
export interface EdgeVoice { ShortName: string; Locale: string; Gender: string }
export async function fetchEdgeVoices(signal?: AbortSignal, accessToken = ''): Promise<EdgeVoice[]> {
  const response = await fetch('/api/tts/edge/voices', {signal, credentials:'same-origin', cache:'no-store', headers:{Authorization:'Bearer '+accessToken}});
  if (!response.ok) throw new Error('Edge catalog HTTP ' + response.status);
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.length || !data.every(v => v && typeof v.ShortName === 'string' && typeof v.Locale === 'string' && typeof v.Gender === 'string')) throw new Error('Invalid Edge catalog');
  return data;
}
export async function generateEdgeAudio(text: string, voiceId: string, signal?: AbortSignal, accessToken = ''): Promise<VoiceSegmentAudio> {
  const response = await fetch('/api/tts/edge/synthesize', {method:'POST', credentials:'same-origin', signal, headers:{'Content-Type':'application/json',Accept:'audio/mpeg',Authorization:'Bearer '+accessToken},body:JSON.stringify({text,voiceId})});
  if (!response.ok) throw new Error('Edge synthesis HTTP ' + response.status);
  const blob = await response.blob();
  if (!blob.size || !/^audio\/(mpeg|mp3)(?:;|$)/i.test(blob.type)) throw new Error('Invalid Edge audio');
  const context = new AudioContext();
  try {
    const duration = (await context.decodeAudioData(await blob.arrayBuffer())).duration;
    signal?.throwIfAborted();
    if (!Number.isFinite(duration) || duration <= 0) throw new Error('Invalid Edge duration');
    return {blob,duration};
  } finally { await context.close(); }
}
