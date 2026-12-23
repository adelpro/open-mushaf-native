import { describe, expect, it, vi } from 'vitest';

import { DEFAULT_PAPER } from '@/constants/Colors';

import {
  CURRENT_STATE_SCHEMA_VERSION,
  type KeyValueStorageAdapter,
  runStateMigrations,
  STATE_SCHEMA_VERSION_KEY,
  type StateMigration,
} from '../migrations';

function createMemoryStorage(
  initial: Record<string, string> = {},
): KeyValueStorageAdapter {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

describe('runStateMigrations', () => {
  it('sets StateSchemaVersion to current schema version on a fresh install', () => {
    const storage = createMemoryStorage();

    const finalVersion = runStateMigrations(storage);

    expect(finalVersion).toBe(CURRENT_STATE_SCHEMA_VERSION);
    expect(storage.getItem(STATE_SCHEMA_VERSION_KEY)).toBe(
      String(CURRENT_STATE_SCHEMA_VERSION),
    );
  });

  it('preserves existing v6 user state across 0 -> current migration', () => {
    const storage = createMemoryStorage({
      CurrentSavedPage: '42',
      MushafRiwaya: '"warsh"',
      Bookmarks:
        '[{"id":"1","page":42,"label":"Test","createdAt":"2026-01-01"}]',
      ReadingHistory:
        '[{"hizbsCompleted":1,"pagesRead":10,"date":"2026-01-01"}]',
      TafseerTab: '"katheer"',
    });

    const finalVersion = runStateMigrations(storage);

    expect(finalVersion).toBe(CURRENT_STATE_SCHEMA_VERSION);
    expect(storage.getItem(STATE_SCHEMA_VERSION_KEY)).toBe(
      String(CURRENT_STATE_SCHEMA_VERSION),
    );
    expect(storage.getItem('CurrentSavedPage')).toBe('42');
    expect(storage.getItem('MushafRiwaya')).toBe('"warsh"');
    expect(storage.getItem('TafseerTab')).toBe('"katheer"');
    expect(storage.getItem('Bookmarks')).toBe(
      '[{"id":"1","page":42,"label":"Test","createdAt":"2026-01-01"}]',
    );
    expect(storage.getItem('ReadingHistory')).toBe(
      '[{"hizbsCompleted":1,"pagesRead":10,"date":"2026-01-01"}]',
    );
  });

  it('resets invalid CurrentSavedPage values to 1 during 0 -> 1 migration', () => {
    const invalidJsonStorage = createMemoryStorage({
      CurrentSavedPage: '{not-valid-json',
    });
    runStateMigrations(invalidJsonStorage);
    expect(invalidJsonStorage.getItem('CurrentSavedPage')).toBe('1');

    const nanStorage = createMemoryStorage({
      CurrentSavedPage: 'null',
    });
    runStateMigrations(nanStorage);
    expect(nanStorage.getItem('CurrentSavedPage')).toBe('1');
  });

  it('remaps legacy TafseerTab keys during 1 -> 2 migration and preserves valid ones', () => {
    const wahidyStorage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '1',
      TafseerTab: '"wahidy"',
    });
    expect(runStateMigrations(wahidyStorage)).toBe(
      CURRENT_STATE_SCHEMA_VERSION,
    );
    expect(wahidyStorage.getItem('TafseerTab')).toBe('"nozool-wahidy"');
    expect(wahidyStorage.getItem(STATE_SCHEMA_VERSION_KEY)).toBe(
      String(CURRENT_STATE_SCHEMA_VERSION),
    );

    const waseetStorage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '1',
      TafseerTab: '"waseet"',
    });
    expect(runStateMigrations(waseetStorage)).toBe(
      CURRENT_STATE_SCHEMA_VERSION,
    );
    expect(waseetStorage.getItem('TafseerTab')).toBe('"muyassar"');

    const validStorage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '1',
      TafseerTab: '"saady"',
    });
    expect(runStateMigrations(validStorage)).toBe(CURRENT_STATE_SCHEMA_VERSION);
    expect(validStorage.getItem('TafseerTab')).toBe('"saady"');
  });

  it('maps legacy AppTheme/ReadingTheme to paper stocks during 2 -> 3 migration', () => {
    const emeraldStorage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '2',
      AppTheme: '"emerald"',
      ReadingTheme: '"sepia"',
    });
    expect(runStateMigrations(emeraldStorage)).toBe(
      CURRENT_STATE_SCHEMA_VERSION,
    );
    expect(emeraldStorage.getItem('AppearancePaper')).toBe(
      JSON.stringify(DEFAULT_PAPER),
    );
    expect(emeraldStorage.getItem('AppearanceHighContrast')).toBeNull();

    const emeraldOnlyStorage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '2',
      AppTheme: '"emerald"',
    });
    expect(runStateMigrations(emeraldOnlyStorage)).toBe(
      CURRENT_STATE_SCHEMA_VERSION,
    );
    expect(emeraldOnlyStorage.getItem('AppearancePaper')).toBe(
      JSON.stringify(DEFAULT_PAPER),
    );

    const contrastStorage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '2',
      AppTheme: '"minimal"',
      ReadingTheme: '"highContrast"',
    });
    expect(runStateMigrations(contrastStorage)).toBe(
      CURRENT_STATE_SCHEMA_VERSION,
    );
    expect(contrastStorage.getItem('AppearancePaper')).toBe('"white"');
    expect(contrastStorage.getItem('AppearanceHighContrast')).toBeNull();
  });

  it('clears persisted opt-in appearance and live-reading flags during 3 -> 4 migration', () => {
    const storage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '3',
      AppearanceHighContrast: 'true',
      LiveReadingEnabled: 'true',
    });

    expect(runStateMigrations(storage)).toBe(CURRENT_STATE_SCHEMA_VERSION);
    expect(storage.getItem('AppearanceHighContrast')).toBeNull();
    expect(storage.getItem('LiveReadingEnabled')).toBeNull();
  });

  it('promotes legacy BottomMenuState=false to ReaderDisplayMode=fullscreen during 4 -> 5 migration', () => {
    const storage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '4',
      BottomMenuState: 'false',
    });

    expect(runStateMigrations(storage)).toBe(CURRENT_STATE_SCHEMA_VERSION);
    expect(storage.getItem('ReaderDisplayMode')).toBe('"fullscreen"');
  });

  it('is idempotent when already at CURRENT_STATE_SCHEMA_VERSION', () => {
    const storage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: String(CURRENT_STATE_SCHEMA_VERSION),
      CurrentSavedPage: '15',
    });
    const spyMigration = vi.fn();

    const finalVersion = runStateMigrations(storage, {
      1: spyMigration,
      2: spyMigration,
    });

    expect(finalVersion).toBe(CURRENT_STATE_SCHEMA_VERSION);
    expect(spyMigration).not.toHaveBeenCalled();
    expect(storage.getItem('CurrentSavedPage')).toBe('15');
  });

  it('runs sequential multi-step migrations and persists version after each step', () => {
    const storage = createMemoryStorage({
      CurrentSavedPage: '10',
    });
    const order: number[] = [];
    const migrations: Record<number, StateMigration> = {
      1: (s) => {
        order.push(1);
        s.setItem('Step1', 'done');
      },
      2: (s) => {
        order.push(2);
        expect(s.getItem(STATE_SCHEMA_VERSION_KEY)).toBe('1');
        s.setItem('Step2', 'done');
      },
    };

    const finalVersion = runStateMigrations(storage, migrations, 2);

    expect(finalVersion).toBe(2);
    expect(order).toEqual([1, 2]);
    expect(storage.getItem('Step1')).toBe('done');
    expect(storage.getItem('Step2')).toBe('done');
    expect(storage.getItem(STATE_SCHEMA_VERSION_KEY)).toBe('2');
  });

  it('never downgrades or overwrites a higher stored schema version', () => {
    const storage = createMemoryStorage({
      [STATE_SCHEMA_VERSION_KEY]: '99',
      CurrentSavedPage: '77',
    });
    const spyMigration = vi.fn();

    const finalVersion = runStateMigrations(storage, {
      1: spyMigration,
      2: spyMigration,
    });

    expect(finalVersion).toBe(99);
    expect(spyMigration).not.toHaveBeenCalled();
    expect(storage.getItem(STATE_SCHEMA_VERSION_KEY)).toBe('99');
    expect(storage.getItem('CurrentSavedPage')).toBe('77');
  });
});
