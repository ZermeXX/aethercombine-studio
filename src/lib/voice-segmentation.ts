export const VOICE_SEGMENT_LIMIT = 4000;

/** Preserve every UTF-16 code unit, including whitespace, in original order. */
export function splitVoiceScript(text: string, limit = VOICE_SEGMENT_LIMIT): string[] {
  if (!Number.isSafeInteger(limit) || limit < 2 || limit > VOICE_SEGMENT_LIMIT) {
    throw new RangeError('Invalid voice segment limit');
  }
  const segments: string[] = [];
  let offset = 0;
  while (offset < text.length) {
    let end = Math.min(offset + limit, text.length);
    if (end < text.length) {
      // Never cut a surrogate pair.
      const code = text.charCodeAt(end);
      if (code >= 0xdc00 && code <= 0xdfff && text.charCodeAt(end - 1) >= 0xd800 && text.charCodeAt(end - 1) <= 0xdbff) end--;
      const window = text.slice(offset, end);
      const minimum = Math.floor(limit * 0.5);
      for (const pattern of [/\r?\n[\t ]*\r?\n/g, /[.!?。！？…]+["'»”’)]*\s+/gu, /\s+/gu]) {
        let boundary = 0;
        for (const match of window.matchAll(pattern)) boundary = (match.index ?? 0) + match[0].length;
        if (boundary >= minimum && boundary > 0) { end = offset + boundary; break; }
      }
    }
    segments.push(text.slice(offset, end));
    offset = end;
  }
  return segments;
}

export function prepareVoiceScript(text: string): string {
  return text.trim().replace(/\[[^\]]*\]/g, ' ... ').trim();
}
