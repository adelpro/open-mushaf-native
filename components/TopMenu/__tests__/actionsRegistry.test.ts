import { describe, expect, it } from 'vitest';

import {
  DEFAULT_PINNED_TOP_MENU_ACTIONS,
  MAX_PINNED_TOP_MENU_ACTIONS,
  sanitizePinnedActions,
  togglePinnedAction,
  TOP_MENU_ACTIONS,
} from '../actionsRegistry';

describe('TopMenu actionsRegistry', () => {
  it('exposes all 7 reader actions including ahkam', () => {
    expect(TOP_MENU_ACTIONS.map((a) => a.id)).toEqual([
      'fullscreen',
      'tracker',
      'search',
      'navigation',
      'audio',
      'ahkam',
      'bookmarks',
    ]);
  });

  it('allows pinning ahkam while enforcing the max 3 limit', () => {
    expect(sanitizePinnedActions(['ahkam', 'audio', 'search'])).toEqual([
      'ahkam',
      'audio',
      'search',
    ]);
    expect(
      sanitizePinnedActions(['fullscreen', 'tracker', 'search', 'ahkam']),
    ).toHaveLength(MAX_PINNED_TOP_MENU_ACTIONS);
  });

  it('sanitizes corrupt, duplicate, and oversized pinned action arrays', () => {
    expect(sanitizePinnedActions(null)).toEqual(
      DEFAULT_PINNED_TOP_MENU_ACTIONS,
    );
    expect(sanitizePinnedActions([])).toEqual([]);
    expect(
      sanitizePinnedActions([
        'invalid',
        'audio',
        'audio',
        'navigation',
        'bookmarks',
        'search',
      ]),
    ).toEqual(['audio', 'navigation', 'bookmarks']);
    expect(
      sanitizePinnedActions(['fullscreen', 'tracker', 'search', 'audio']),
    ).toHaveLength(MAX_PINNED_TOP_MENU_ACTIONS);
  });

  it('toggles pinned actions and enforces the max 3 pinned limit', () => {
    const afterUnpin = togglePinnedAction(
      ['fullscreen', 'tracker', 'search'],
      'tracker',
    );
    expect(afterUnpin).toEqual({
      next: ['fullscreen', 'search'],
      limitReached: false,
    });

    const afterPin = togglePinnedAction(afterUnpin.next, 'navigation');
    expect(afterPin).toEqual({
      next: ['fullscreen', 'search', 'navigation'],
      limitReached: false,
    });

    const blocked = togglePinnedAction(afterPin.next, 'audio');
    expect(blocked).toEqual({
      next: ['fullscreen', 'search', 'navigation'],
      limitReached: true,
    });
  });
});
