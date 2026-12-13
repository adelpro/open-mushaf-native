import { createJSONStorage } from 'jotai/utils';
import { MMKV } from 'react-native-mmkv';

import { runStateMigrations } from './migrations';

const mmkv = new MMKV();

const storage = {
  getItem: (key: string): string | null => mmkv.getString(key) ?? null,
  setItem: (key: string, value: string): void => mmkv.set(key, value),
  removeItem: (key: string): void => mmkv.delete(key),
  subscribe: (
    key: string,
    callback: (value: string | null) => void,
  ): (() => void) => {
    const listener = (changedKey: string) => {
      if (changedKey === key) callback(storage.getItem(key));
    };
    const { remove } = mmkv.addOnValueChangedListener(listener);
    return () => remove();
  },
};

runStateMigrations(storage);

/**
 * Creates an MMKV-backed JSON storage adapter for Jotai atoms on native platforms.
 * Wraps MMKV methods with Jotai-compatible signatures.
 *
 * @returns A configured JSON storage object using MMKV.
 */
export function createStorage<T>() {
  return createJSONStorage<T>(() => storage);
}
