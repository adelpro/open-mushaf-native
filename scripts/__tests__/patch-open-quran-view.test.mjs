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
const RN_TYPES_PATH = path.join(
  'node_modules',
  'open-quran-view',
  'dist',
  'view',
  'rn',
  'index.d.ts',
);

const FIXTURE = [
  'function scaleFromLineWidths(lines, widths, allowPartial = false) {',
  '  return Math.max(0.5, Math.min(1, min * 0.99));',
  '}',
  'var OpenQuranViewRN = ({',
  '  page = 1,',
  '  fontVariant,',
  '  surahNameFont',
  '}) => {',
  '  const [fitScale, setFitScale] = useState3(1);',
  '  const baseFontSize = (pageLayout?.metrics.lineHeight ?? 24) / 1.7;',
  '  const fontSize = baseFontSize * fitScale;',
  '  const measureKey = "x";',
  '  const handleFitScale = useCallback3(',
  '    (scale) => {',
  '      setFitScale(scale);',
  '      setFitKey(measureKey);',
  '    },',
  '    [measureKey]',
  '  );',
  '  return jsx(',
  '          Page,',
  '          {',
  '            layout: pageLayout,',
  '            fontSize,',
  '          }',
  '  );',
  '}',
  'const lineStyle = {',
  '      style: {',
  '        position: "absolute",',
  '        left: line.x,',
  '        top: line.y - line.height / 2,',
  '        width: line.width,',
  '        height: line.height,',
  '        justifyContent: "center",',
  '        overflow: "hidden"',
  '      },',
  '};',
  '',
].join('\n');

const TYPES_FIXTURE = [
  'type OpenQuranViewRNProps = {',
  '    fontVariant?: string;',
  '    /** Surah-header face id. Omit for v4, the legacy family and code. */',
  '    surahNameFont?: SurahNameFontId;',
  '};',
  '',
].join('\n');

const tempDirs = [];

function makeFixture(source = FIXTURE, typesSource = TYPES_FIXTURE) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'oqv-patch-'));
  tempDirs.push(dir);
  const file = path.join(dir, RN_PATH);
  const typesFile = path.join(dir, RN_TYPES_PATH);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, source, 'utf8');
  fs.writeFileSync(typesFile, typesSource, 'utf8');
  return { dir, file, typesFile };
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('patch-open-quran-view', () => {
  it('keeps the full-height line grid and passes the display layout to Page', () => {
    const { dir, file } = makeFixture();
    const first = patchOpenQuranView(dir);
    expect(first.changed).toBe(true);
    const patched = fs.readFileSync(file, 'utf8');
    expect(patched).toContain('const displayLayout = pageLayout;');
    expect(patched).not.toContain('height: line.height * fitScale');
    expect(patched).toContain('layout: displayLayout,');
    expect(patched).not.toContain('layout: pageLayout,');
  });

  it('adds shared fit-scale override props to the RN view and its types', () => {
    const { dir, file, typesFile } = makeFixture();
    expect(patchOpenQuranView(dir).changed).toBe(true);
    const patched = fs.readFileSync(file, 'utf8');
    expect(patched).toContain('fitScaleOverride,');
    expect(patched).toContain('onFitScale');
    expect(patched).toContain(
      'const [measuredFitScale, setMeasuredFitScale] = useState3(1);',
    );
    expect(patched).toContain(
      'const fitScale = typeof fitScaleOverride === "number" ? fitScaleOverride : measuredFitScale;',
    );
    expect(patched).toContain('onFitScale?.(scale);');
    expect(patched).toContain('[measureKey, onFitScale]');
    expect(patched).toContain('overflow: "visible"');
    expect(patched).not.toContain('overflow: "hidden"');
    expect(patched).toContain(
      'line.lineType === "text" && line.words.length > 0)?.height ?? pageLayout?.metrics.lineHeight',
    );
    expect(patched).not.toContain(
      'const baseFontSize = (pageLayout?.metrics.lineHeight ?? 24) / 1.7;',
    );
    expect(patched).toContain('return Math.max(0.2, Math.min(1, min * 0.99));');

    const patchedTypes = fs.readFileSync(typesFile, 'utf8');
    expect(patchedTypes).toContain('fitScaleOverride?: number;');
    expect(patchedTypes).toContain('onFitScale?: (scale: number) => void;');

    expect(patchOpenQuranView(dir).changed).toBe(false);
  });

  it('migrates older displayLayout patches in place', () => {
    const { dir, file } = makeFixture();
    patchOpenQuranView(dir);
    const current = [
      '  const fontSize = baseFontSize * fitScale;',
      '  const displayLayout = pageLayout;',
    ].join('\n');
    const legacy = [
      '  const fontSize = baseFontSize * fitScale;',
      '  const displayLayout = useMemo3(() => {',
      '    if (!pageLayout || ratio === false || fitScale >= 0.999) return pageLayout;',
      '    const centerY = pageLayout.metrics.pageHeight / 2;',
      '    const lines = pageLayout.lines.map((line) => ({',
      '      ...line,',
      '      y: centerY + (line.y - centerY) * fitScale,',
      '      height: line.height * fitScale',
      '    }));',
      '    return {',
      '      ...pageLayout,',
      '      lines,',
      '      metrics: { ...pageLayout.metrics, lineHeight: pageLayout.metrics.lineHeight * fitScale }',
      '    };',
      '  }, [pageLayout, fitScale, ratio]);',
    ].join('\n');
    fs.writeFileSync(
      file,
      fs.readFileSync(file, 'utf8').replace(current, legacy),
      'utf8',
    );

    expect(patchOpenQuranView(dir).changed).toBe(true);
    expect(fs.readFileSync(file, 'utf8')).toContain(
      'const displayLayout = pageLayout;',
    );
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

  it('fails loudly when the type declarations no longer match', () => {
    const { dir } = makeFixture(FIXTURE, 'export type Nothing = true;\n');
    expect(() => patchOpenQuranView(dir)).toThrow(/no longer matches/);
  });
});
