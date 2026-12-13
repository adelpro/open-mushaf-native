import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  patchOpenQuranViewRnFile,
  patchOpenQuranViewRnSource,
  REPLACEMENT,
  TARGET,
} from '../patch-open-quran-view.mjs';

describe('patchOpenQuranViewRnSource', () => {
  it('removes U+FD3E and U+FD3F wrapping around ayah verse numbers', () => {
    const input = `function WordRun() {\n  ${TARGET}\n  return text;\n}`;
    const result = patchOpenQuranViewRnSource(input);

    expect(result.status).toBe('patched');
    expect(result.content).toContain(REPLACEMENT);
    expect(result.content).not.toContain('\\uFD3E');
    expect(result.content).not.toContain('\\uFD3F');
  });

  it('skips unrecognized source without modifying it', () => {
    const input = 'const text = word.text;';
    const result = patchOpenQuranViewRnSource(input);

    expect(result.status).toBe('skipped');
    expect(result.content).toBe(input);
  });

  it('keeps the installed open-quran-view RN bundle patched and idempotent', () => {
    const rnBundlePath = path.resolve(
      process.cwd(),
      'node_modules/open-quran-view/dist/view/rn/index.js',
    );
    if (!fs.existsSync(rnBundlePath)) {
      return;
    }

    const content = fs.readFileSync(rnBundlePath, 'utf8');
    expect(content).not.toContain(TARGET);
    expect(content).toContain(REPLACEMENT);
    expect(content).toContain('highlightedVerse');
    expect(content).toContain('highlightedWords');
    expect(patchOpenQuranViewRnFile(process.cwd())).toBe('already-patched');
  });
});
