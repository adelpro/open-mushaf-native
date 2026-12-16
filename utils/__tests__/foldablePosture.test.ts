import { describe, expect, it } from 'vitest';

import {
  getFoldablePosture,
  normalizeFoldablePosture,
} from '../foldablePosture';

describe('foldablePosture', () => {
  it('falls back gracefully when no hinge or native module is available', () => {
    expect(normalizeFoldablePosture(null)).toEqual({
      available: false,
      status: 'unknown',
      posture: 'unknown',
      angle: null,
      isPartiallyOpen: false,
    });
    expect(normalizeFoldablePosture(undefined)).toMatchObject({
      available: false,
      status: 'unknown',
      posture: 'unknown',
      angle: null,
      isPartiallyOpen: false,
    });
  });

  it('maps hinge statuses to reading postures', () => {
    expect(getFoldablePosture('partiallyOpen')).toBe('tabletop');
    expect(getFoldablePosture('fullyOpen')).toBe('flat');
    expect(getFoldablePosture('closed')).toBe('closed');
    expect(getFoldablePosture('unknown')).toBe('unknown');
  });

  it('normalizes live hinge values for the tabletop cue and reverts when flat', () => {
    expect(
      normalizeFoldablePosture({ angle: 120, status: 'partiallyOpen' }),
    ).toEqual({
      available: true,
      status: 'partiallyOpen',
      posture: 'tabletop',
      angle: 120,
      isPartiallyOpen: true,
    });
    expect(
      normalizeFoldablePosture({ angle: 180, status: 'fullyOpen' }),
    ).toEqual({
      available: true,
      status: 'fullyOpen',
      posture: 'flat',
      angle: 180,
      isPartiallyOpen: false,
    });
    expect(
      normalizeFoldablePosture({ angle: Number.NaN, status: 'bogus' as never }),
    ).toEqual({
      available: true,
      status: 'unknown',
      posture: 'unknown',
      angle: null,
      isPartiallyOpen: false,
    });
  });
});
