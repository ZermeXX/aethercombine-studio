import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { EdgeTtsTransport } from './edge-tts-backend';

export const edgeTtsTransport: EdgeTtsTransport = {
  async synthesize(text, voiceId, signal) {
    signal.throwIfAborted();
    const directory = await mkdtemp(join(tmpdir(), 'nexus-edge-'));
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      signal.throwIfAborted();
      await tts.toFile(directory, text);
      signal.throwIfAborted();
      const files = (await readdir(directory)).filter(name => name.endsWith('.mp3'));
      if (files.length !== 1) throw new Error('Unexpected Edge audio output');
      const file = join(directory, files[0]);
      if ((await stat(file)).size > 16 * 1024 * 1024) throw new Error('Edge audio too large');
      return await readFile(file);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  },
};
