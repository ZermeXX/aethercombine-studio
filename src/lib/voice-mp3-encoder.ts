import { Mp3Encoder } from '@breezystack/lamejs';
import type { PcmMp3Encoder } from './voice-assembly';

export function createVoiceMp3Encoder(sampleRate: number): PcmMp3Encoder {
  const encoder = new Mp3Encoder(1, sampleRate, 128);
  return {
    encode: samples => Uint8Array.from(encoder.encodeBuffer(samples)),
    flush: () => Uint8Array.from(encoder.flush()),
  };
}
