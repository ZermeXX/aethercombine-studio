import type { VoiceSegmentAudio } from './voice-sequential';

export interface PcmMp3Encoder {
  encode(samples: Int16Array): Uint8Array;
  flush(): Uint8Array;
}

/** Decode in one context to normalize sample rates, downmix and encode in order. */
export async function assembleVoiceAudio(
  segments: readonly VoiceSegmentAudio[],
  createEncoder: (sampleRate: number) => PcmMp3Encoder,
): Promise<VoiceSegmentAudio> {
  if (!segments.length) throw new Error('No audio segments');
  if (segments.length === 1) return segments[0];
  const context = new AudioContext({sampleRate: 44100});
  try {
    const encoder = createEncoder(context.sampleRate);
    const chunks: ArrayBuffer[] = [];
    let frames = 0;
    const append = (bytes: Uint8Array) => {
      if (bytes.length) chunks.push(Uint8Array.from(bytes).buffer);
    };
    for (const segment of segments) {
      const decoded = await context.decodeAudioData(await segment.blob.arrayBuffer());
      if (!decoded.length || !decoded.numberOfChannels || decoded.sampleRate !== context.sampleRate) throw new Error('Invalid decoded segment');
      const channels = Array.from({length: decoded.numberOfChannels}, (_, i) => decoded.getChannelData(i));
      for (let start = 0; start < decoded.length; start += 1152) {
        const pcm = new Int16Array(Math.min(1152, decoded.length - start));
        for (let i = 0; i < pcm.length; i++) {
          const sample = channels.reduce((sum, channel) => sum + channel[start+i], 0) / channels.length;
          const value = Math.max(-1, Math.min(1, sample));
          pcm[i] = Math.round(value * (value < 0 ? 32768 : 32767));
        }
        append(encoder.encode(pcm));
      }
      frames += decoded.length;
    }
    append(encoder.flush());
    const blob = new Blob(chunks, {type:'audio/mpeg'});
    if (!blob.size) throw new Error('Empty MP3 assembly');
    const duration = (await context.decodeAudioData(await blob.arrayBuffer())).duration;
    if (!Number.isFinite(duration) || duration <= 0 || Math.abs(duration - frames / context.sampleRate) > 0.25) throw new Error('Assembled audio duration mismatch');
    return {blob, duration};
  } finally {
    await context.close();
  }
}
