import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { patchOpenQuranView } from '../patch-open-quran-view.mjs';

const PKG_PATH = path.join('node_modules', 'open-quran-view', 'package.json');
const RN_PATH = path.join(
  'node_modules',
  'open-quran-view',
  'dist',
  'view',
  'rn',
  'index.js',
);

const FIXTURE = [
  'var HEADER_LINE_HEIGHT_MULTIPLIER = 1.8;',
  'function createLayoutCalculator(options) {',
  '  const paddingLeft = pageWidth * 0.08;',
  '  const paddingRight = pageWidth * 0.08;',
  '}',
  'function WordRun() {',
  '      style: [',
  '        family ? { fontFamily: family } : null,',
  '        fontSize ? { fontSize, paddingVertical: fontSize * INK_PADDING_EM } : null,',
  '        { color: color ?? void 0 },',
  '        highlight',
  '      ],',
  '}',
  'function WordRow() {',
  '      style: {',
  '        width: justify ? "100%" : void 0,',
  '        flexDirection: "row-reverse",',
  '        alignItems: "center",',
  '        justifyContent: justify ? "space-between" : "flex-start"',
  '      },',
  '}',
  'function scaleFromLineWidths() {',
  '  return Math.max(0.2, Math.min(1, min * 0.99));',
  '}',
  'var Line = () => {',
  '          style: {',
  '            fontFamily: textFamily,',
  '            fontSize,',
  '            paddingVertical: fontSize * INK_PADDING_EM,',
  '            color,',
  '            includeFontPadding: false,',
  '            textAlign: centered ? "center" : "right"',
  '          },',
  '};',
  'var OpenQuranViewRN = () => {',
  '  const baseFontSize = (pageLayout?.metrics.lineHeight ?? 24) / 1.42;',
  '  const fontSize = baseFontSize * fitScale;',
  '};',
  '',
].join('\n');

const tempDirs = [];

function makeFixture(version = '1.0.0-rc.7', source = FIXTURE) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oqv-patch-'));
  tempDirs.push(dir);
  const pkgFile = path.join(dir, PKG_PATH);
  const rnFile = path.join(dir, RN_PATH);
  fs.mkdirSync(path.dirname(rnFile), { recursive: true });
  fs.writeFileSync(pkgFile, JSON.stringify({ version }), 'utf8');
  fs.writeFileSync(rnFile, source, 'utf8');
  return { dir, pkgFile, rnFile };
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('patch-open-quran-view', () => {
  it('applies all seven RN view fixes to rc.7', () => {
    const { dir, rnFile } = makeFixture();
    const result = patchOpenQuranView(dir);

    expect(result.changed).toBe(true);
    expect(result.appliedCount).toBe(7);

    const patched = fs.readFileSync(rnFile, 'utf8');
    expect(patched).not.toContain('paddingVertical: fontSize * INK_PADDING_EM');
    expect(patched).toContain(
      'fontSize ? { fontSize, includeFontPadding: false } : null,',
    );
    expect(patched).toContain(
      'justifyContent: justify ? "space-between" : "flex-start",\n        overflow: "visible"',
    );
    expect(patched).toContain(
      'const textLineHeight = pageLayout?.lines.find(\n    (line) => line.lineType === "text" && line.words.length > 0\n  )?.height;',
    );
    expect(patched).toContain(
      'const baseFontSize = (textLineHeight ?? pageLayout?.metrics.lineHeight ?? 24) / 1.42;',
    );
    expect(patched).toContain('min * 0.96');
    expect(patched).not.toContain('min * 0.99');
    expect(patched).toContain('var HEADER_LINE_HEIGHT_MULTIPLIER = 1.35;');
    expect(patched).not.toContain('var HEADER_LINE_HEIGHT_MULTIPLIER = 1.8;');
    expect(patched).toContain('const paddingLeft = pageWidth * 0.065;');
    expect(patched).toContain('const paddingRight = pageWidth * 0.065;');
    expect(patched).not.toContain('pageWidth * 0.08');
  });

  it('is idempotent on subsequent runs', () => {
    const { dir } = makeFixture();
    expect(patchOpenQuranView(dir).appliedCount).toBe(7);

    const second = patchOpenQuranView(dir);
    expect(second.changed).toBe(false);
    expect(second.appliedCount).toBe(0);
  });

  it('throws when open-quran-view version does not match rc.7', () => {
    const { dir } = makeFixture('1.0.0-rc.8');
    expect(() => patchOpenQuranView(dir)).toThrow(/1\.0\.0-rc\.7/);
  });

  it('throws when an expected target snippet is missing', () => {
    const { dir } = makeFixture('1.0.0-rc.7', '// unexpected bundle contents');
    expect(() => patchOpenQuranView(dir)).toThrow(/expected 1 match, found 0/);
  });
});
