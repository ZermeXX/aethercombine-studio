/** CI323: source fidelity; no translation provider is implied. */
export const MAX_SUBTITLE_BYTES = 2 * 1024 * 1024;

export function sourceSubtitleText(value: string): string {
  return value.trim();
}

function timestampMs(value: string): number {
  const match = /^(\d{2,}):([0-5]\d):([0-5]\d),(\d{3})$/.exec(value);
  if (!match) throw new Error('Invalid SRT timestamp');
  const ms = ((Number(match[1])*60+Number(match[2]))*60+Number(match[3]))*1000+Number(match[4]);
  if (!Number.isSafeInteger(ms)) throw new Error('Invalid SRT timestamp range');
  return ms;
}

/** Validate cues without changing text, numbering, line endings or timestamps. */
export function preserveSrt(input: string): string {
  if (new TextEncoder().encode(input).length > MAX_SUBTITLE_BYTES) throw new Error('Subtitle file too large');
  const normalized = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) throw new Error('Empty SRT');
  const ids = new Set<string>();
  for (const block of normalized.split(/\n[ \t]*\n+/)) {
    const [id, timing, ...body] = block.split('\n');
    if (!/^\d+$/.test(id) || ids.has(id) || !body.join('\n').trim()) throw new Error('Invalid SRT cue');
    ids.add(id);
    const match = /^(\d{2,}:[0-5]\d:[0-5]\d,\d{3})[ \t]+-->[ \t]+(\d{2,}:[0-5]\d:[0-5]\d,\d{3})(?:[ \t]+[^\r\n]+)?$/.exec(timing ?? '');
    if (!match || timestampMs(match[2]) <= timestampMs(match[1])) throw new Error('Invalid SRT cue timing');
  }
  return input;
}
