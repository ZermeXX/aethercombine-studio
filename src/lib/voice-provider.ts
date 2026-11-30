import { generateVoiceSegments, type VoiceSegmentAudio } from './voice-sequential';
import { assembleVoiceAudio, type PcmMp3Encoder } from './voice-assembly';

export type TtsProviderId = 'elevenlabs' | 'edgetts';
export interface TtsProvider {
  readonly id: TtsProviderId;
  readonly billing: 'metered' | 'unmetered' | 'unknown';
  synthesize(text: string, voiceId: string, signal?: AbortSignal): Promise<VoiceSegmentAudio>;
}
export interface TtsRun {
  readonly provider: TtsProvider;
  readonly voiceId: string;
  readonly text: string;
  readonly completed: VoiceSegmentAudio[];
}
export async function executeTtsRun(
  run: TtsRun,
  onProgress: (done: number, total: number) => void,
  createEncoder: (sampleRate: number) => PcmMp3Encoder,
  signal?: AbortSignal,
): Promise<VoiceSegmentAudio> {
  signal?.throwIfAborted();
  const segments = await generateVoiceSegments(
    run.text,
    (text) => run.provider.synthesize(text, run.voiceId, signal),
    run.completed,
    onProgress,
    signal,
  );
  signal?.throwIfAborted();
  const master = await assembleVoiceAudio(segments, createEncoder);
  signal?.throwIfAborted();
  return master;
}
