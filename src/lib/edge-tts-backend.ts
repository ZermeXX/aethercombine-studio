export interface EdgeTtsTransport {
  synthesize(text: string, voiceId: string, signal: AbortSignal): Promise<Uint8Array>;
}

export async function synthesizeEdgeSegment(
  transport: EdgeTtsTransport,
  text: string,
  voiceId: string,
  allowedVoices: ReadonlySet<string>,
  signal?: AbortSignal,
): Promise<Uint8Array> {
  if (!text.trim() || text.length > 4000) throw new Error('Invalid Edge TTS segment');
  if (!allowedVoices.has(voiceId)) throw new Error('Unknown Edge TTS voice');
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(60000)]) : AbortSignal.timeout(60000);
  requestSignal.throwIfAborted();
  const bytes = await transport.synthesize(text, voiceId, requestSignal);
  requestSignal.throwIfAborted();
  if (bytes.length < 4 || bytes.length > 16 * 1024 * 1024) throw new Error('Invalid Edge TTS audio size');
  const id3 = bytes[0] === 73 && bytes[1] === 68 && bytes[2] === 51;
  const frame = bytes[0] === 255 && (bytes[1] & 224) === 224;
  if (!id3 && !frame) throw new Error('Expected MP3 audio');
  return bytes;
}
