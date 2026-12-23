import { DEFAULT_PAPER } from '@/constants/Colors';

export const STATE_SCHEMA_VERSION_KEY = 'StateSchemaVersion';
export const CURRENT_STATE_SCHEMA_VERSION = 5;

export interface KeyValueStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type StateMigration = (storage: KeyValueStorageAdapter) => void;

export const DEFAULT_MIGRATIONS: Record<number, StateMigration> = {
  // v0 -> v1: Preserve all existing v6 keys while validating CurrentSavedPage.
  1: (storage) => {
    const rawPage = storage.getItem('CurrentSavedPage');
    if (rawPage === null) return;

    try {
      const parsed: unknown = JSON.parse(rawPage);
      if (
        typeof parsed !== 'number' ||
        !Number.isFinite(parsed) ||
        parsed < 1
      ) {
        storage.setItem('CurrentSavedPage', '1');
      }
    } catch {
      storage.setItem('CurrentSavedPage', '1');
    }
  },
  // v1 -> v2: Remap legacy bundled tafseer tab IDs to CDN tafseer keys.
  2: (storage) => {
    const rawTab = storage.getItem('TafseerTab');
    if (rawTab === null) return;

    try {
      const parsed: unknown = JSON.parse(rawTab);
      if (parsed === 'wahidy') {
        storage.setItem('TafseerTab', JSON.stringify('nozool-wahidy'));
      } else if (parsed === 'waseet') {
        storage.setItem('TafseerTab', JSON.stringify('muyassar'));
      }
    } catch {
      // Leave unparseable value untouched.
    }
  },
  // v2 -> v3: map legacy AppTheme/ReadingTheme to the paper-stock appearance
  // system (T27). Legacy keys are kept so a downgrade loses nothing.
  3: (storage) => {
    const readString = (key: string): string | null => {
      const raw = storage.getItem(key);
      if (raw === null) return null;
      try {
        const parsed: unknown = JSON.parse(raw);
        return typeof parsed === 'string' ? parsed : null;
      } catch {
        return null;
      }
    };

    let paper: string | null = null;
    const legacyAppTheme = readString('AppTheme');
    if (legacyAppTheme === 'emerald') paper = DEFAULT_PAPER;
    else if (legacyAppTheme === 'minimal') paper = 'white';

    let highContrast = false;
    const legacyReadingTheme = readString('ReadingTheme');
    if (legacyReadingTheme === 'sepia') paper = 'paper';
    else if (legacyReadingTheme === 'highContrast') highContrast = true;

    if (paper !== null && storage.getItem('AppearancePaper') === null) {
      storage.setItem('AppearancePaper', JSON.stringify(paper));
    }
    if (highContrast && storage.getItem('AppearanceHighContrast') === null) {
      storage.setItem('AppearanceHighContrast', JSON.stringify(true));
    }
  },
  // v3 -> v4: high contrast and live-reading notification are opt-in and off
  // by default. Clear flags persisted by the initial T27/widgets rollout so
  // existing installs start neutral; the user can enable them again
  // explicitly from Settings.
  4: (storage) => {
    storage.removeItem('AppearanceHighContrast');
    storage.removeItem('LiveReadingEnabled');
  },
  // v4 -> v5: promote legacy boolean BottomMenuState into the 3-state
  // ReaderDisplayMode ('normal' | 'fullscreen' | 'immersive').
  5: (storage) => {
    if (storage.getItem('ReaderDisplayMode') !== null) return;
    const rawBottomMenu = storage.getItem('BottomMenuState');
    if (rawBottomMenu === null) return;
    try {
      const parsed: unknown = JSON.parse(rawBottomMenu);
      if (parsed === false) {
        storage.setItem('ReaderDisplayMode', JSON.stringify('fullscreen'));
      }
    } catch {
      // Leave default 'normal' when unparseable.
    }
  },
};

function parseSchemaVersion(raw: string | null): number {
  if (!raw) return 0;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return 0;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) ? parsed : 0;
}

/**
 * Runs sequential state schema migrations synchronously up to `targetVersion`.
 * Persists `StateSchemaVersion` after each step and never downgrades higher versions.
 */
export function runStateMigrations(
  storage: KeyValueStorageAdapter,
  migrations: Record<number, StateMigration> = DEFAULT_MIGRATIONS,
  targetVersion: number = CURRENT_STATE_SCHEMA_VERSION,
): number {
  const currentVersion = parseSchemaVersion(
    storage.getItem(STATE_SCHEMA_VERSION_KEY),
  );

  if (currentVersion >= targetVersion) {
    return currentVersion;
  }

  for (let version = currentVersion + 1; version <= targetVersion; version++) {
    const migrate = migrations[version];
    if (migrate) {
      migrate(storage);
    }
    storage.setItem(STATE_SCHEMA_VERSION_KEY, String(version));
  }

  return targetVersion;
}
