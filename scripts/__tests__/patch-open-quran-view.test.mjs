import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { patchOpenQuranView } from '../patch-open-quran-view.mjs';

const RN_PATH = path.join(
  'node_modules',
  'open-quran-view',
  'dist',
  'view',
  'rn',
  'index.js',
);

const FIXTURE = [
  'function View() {',
  '  const fontSize = baseFontSize * fitScale;',
  '  const measureKey = "x";',
  '  return jsx(',
  '          Page,',
  '          {',
  '            layout: pageLayout,',
  '            fontSize,',
  '          }',
  '  );',
  '}',
  '',
].join('\n');

const tempDirs = [];

function makeFixture(source = FIXTURE) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oqv-patch-'));
  tempDirs.push(dir);
  const file = path.join(dir, RN_PATH);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, source, 'utf8');
  return { dir, file };
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('patch-open-quran-view', () => {
  it('scales line metrics by fitScale and passes the display layout to Page', () => {
    const { dir, file } = makeFixture();
    const first = patchOpenQuranView(dir);
    expect(first.changed).toBe(true);
    const patched = fs.readFileSync(file, 'utf8');
    expect(patched).toContain('const displayLayout = useMemo3(');
    expect(patched).toContain('height: line.height * fitScale');
    expect(patched).toContain('layout: displayLayout,');
    expect(patched).not.toContain('layout: pageLayout,');
  });

  it('is idempotent', () => {
    const { dir } = makeFixture();
    expect(patchOpenQuranView(dir).changed).toBe(true);
    expect(patchOpenQuranView(dir).changed).toBe(false);
  });

  it('fails loudly when the dependency bundle no longer matches', () => {
    const { dir } = makeFixture('export const nothing = true;\n');
    expect(() => patchOpenQuranView(dir)).toThrow(/no longer matches/);
  });
});
