import { describe, expect, test } from 'bun:test';
import { splitVoiceScript } from './voice-segmentation';
import { generateVoiceSegments, type VoiceSegmentAudio } from './voice-sequential';

describe('Long Script Engine', () => {
  test('preserves long multilingual text and segment limits', () => {
    const text = ('История. Ancient history. 歴史 😀\n\n').repeat(600);
    const segments = splitVoiceScript(text);
    expect(segments.length).toBeGreaterThan(1);
    expect(segments.join('')).toBe(text);
    expect(segments.every(s => s.length <= 4000 && !/[\uD800-\uDBFF]$/.test(s))).toBe(true);
  });
  test('resumes without requesting completed segments', async () => {
    const text = 'a'.repeat(9000);
    const completed: VoiceSegmentAudio[] = [];
    const calls: number[] = [];
    const audio = {blob: new Blob(['mock']), duration: 1};
    try {
      await generateVoiceSegments(text, async (_, i) => {
        calls.push(i);
        if (i === 1) throw new Error('network');
        return audio;
      }, completed, () => {});
      throw new Error('expected failure');
    } catch (error) {
      expect((error as Error).message).toBe('network');
    }
    expect(completed.length).toBe(1);
    await generateVoiceSegments(text, async (_, i) => {
      calls.push(i);
      return audio;
    }, completed, () => {});
    expect(calls).toEqual([0,1,1,2]);
    expect(completed.length).toBe(3);
  });
  test('assembly retry needs no new generation when all segments exist', async () => {
    const audio = {blob: new Blob(['mock']), duration: 1};
    const completed = [audio,audio];
    const result = await generateVoiceSegments('a'.repeat(5000), async () => {
      throw new Error('unexpected paid request');
    }, completed, () => {});
    expect(result).toEqual(completed);
  });
});
