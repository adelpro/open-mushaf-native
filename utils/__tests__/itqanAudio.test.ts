import { describe, expect, it } from 'vitest';

import {
  FALLBACK_ITQAN_RECITATIONS,
  findActiveAyahAtPosition,
  ItqanAyahTiming,
  parseAyahKey,
} from '../itqanAudio';

const SAMPLE_TIMINGS: ItqanAyahTiming[] = [
  { ayahKey: '1:1', startMs: 5610, endMs: 9570, durationMs: 3960 },
  { ayahKey: '1:2', startMs: 10500, endMs: 14720, durationMs: 4220 },
  { ayahKey: '1:3', startMs: 15450, endMs: 18530, durationMs: 3080 },
];

describe('Itqan audio helpers', () => {
  it('parses valid ayah keys and rejects malformed ones', () => {
    expect(parseAyahKey('2:255')).toEqual({ surah: 2, aya: 255 });
    expect(parseAyahKey(' 112:1 ')).toEqual({ surah: 112, aya: 1 });
    expect(parseAyahKey('0:1')).toBeNull();
    expect(parseAyahKey('1:0')).toBeNull();
    expect(parseAyahKey('invalid')).toBeNull();
  });

  it('finds the active ayah across boundaries and gaps', () => {
    expect(findActiveAyahAtPosition(SAMPLE_TIMINGS, 0)).toBeNull();
    expect(findActiveAyahAtPosition(SAMPLE_TIMINGS, 5609)).toBeNull();

    const first = findActiveAyahAtPosition(SAMPLE_TIMINGS, 5610);
    expect(first).toMatchObject({ surah: 1, aya: 1, ayahKey: '1:1', index: 0 });

    const mid = findActiveAyahAtPosition(SAMPLE_TIMINGS, 12000);
    expect(mid).toMatchObject({ surah: 1, aya: 2, ayahKey: '1:2', index: 1 });

    // Gap between 9570 and 10500
    expect(findActiveAyahAtPosition(SAMPLE_TIMINGS, 9570)).toBeNull();
    expect(findActiveAyahAtPosition(SAMPLE_TIMINGS, 20000)).toBeNull();
  });

  it('provides verified offline fallback recitations', () => {
    expect(FALLBACK_ITQAN_RECITATIONS.length).toBeGreaterThanOrEqual(3);
    expect(FALLBACK_ITQAN_RECITATIONS[0]?.id).toBe(11);
  });
});
