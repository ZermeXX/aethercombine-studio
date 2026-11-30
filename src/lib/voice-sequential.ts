import { splitVoiceScript } from './voice-segmentation';

export interface VoiceSegmentAudio { blob: Blob; duration: number }
export async function generateVoiceSegments(
  text: string,
  generate: (segment: string, index: number) => Promise<VoiceSegmentAudio>,
  completed: VoiceSegmentAudio[],
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal,
): Promise<VoiceSegmentAudio[]> {
  const segments = splitVoiceScript(text);
  if (!segments.length || completed.length > segments.length) throw new Error('Invalid segment plan');
  onProgress(completed.length, segments.length);
  for (let i = completed.length; i < segments.length; i++) {
    signal?.throwIfAborted();
    const audio = await generate(segments[i], i);
    signal?.throwIfAborted();
    if (!audio.blob.size || !Number.isFinite(audio.duration) || audio.duration <= 0) throw new Error('Invalid segment audio');
    completed.push(audio);
    onProgress(completed.length, segments.length);
    signal?.throwIfAborted();
  }
  return completed;
}
