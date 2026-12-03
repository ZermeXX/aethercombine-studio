import { expect, test } from 'bun:test';
import { MAX_SUBTITLE_BYTES, preserveSrt, sourceSubtitleText } from '../src/utils/subtitleIntegrity';

test('source text never substituted or invented', () => {
  for (const text of ['Троя существовала', 'Troy existed', 'Troya existió', 'Troja existierte', 'Troie existait', '古代の都市', '']) {
    expect(sourceSubtitleText(text)).toBe(text);
  }
  console.log('CI323_SUBTITLE_CONTENT_PASS');
});
test('SRT import preserves exact multiline text, CRLF, BOM, cue numbers and irregular timestamps', () => {
  const input = '\uFEFF7\r\n00:00:01,123 --> 00:00:03,456\r\nТроя\r\nTroy\r\n\r\n9\r\n00:00:10,001 --> 00:00:12,999\r\nTroie\r\n';
  expect(preserveSrt(input)).toBe(input);
  expect(() => preserveSrt('1\n00:00:04,000 --> 00:00:02,000\ntext')).toThrow();
  expect(() => preserveSrt('1\n00:61:00,000 --> 00:62:00,000\ntext')).toThrow();
  expect(() => preserveSrt('')).toThrow();
  expect(() => preserveSrt('x'.repeat(MAX_SUBTITLE_BYTES + 1))).toThrow();
  console.log('CI323_SRT_TIMING_PASS');
});
