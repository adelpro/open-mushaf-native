import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Local patch for open-quran-view@1.0.0-rc.4 RN view.
 *
 * The library computes lineHeight from the page height and then shrinks only
 * the glyph fontSize with the width fitScale (MeasureLines). On narrow screens
 * that leaves the printed 15-line grid spaced ~1.7/fitScale times the glyph
 * size, so text looks small with huge gaps and fixed leading.
 *
 * This patch scales line y positions and line heights by the same fitScale
 * used for fontSize (centered on the page), restoring the printed line-height
 * ratio (1.7x) per page. MeasureLines still receives the unmodified layout.
 */

const RN_VIEW_PATH = path.join(
  'node_modules',
  'open-quran-view',
  'dist',
  'view',
  'rn',
  'index.js',
);

const MARKER = 'const displayLayout = useMemo3(';

const FONT_LINE = '  const fontSize = baseFontSize * fitScale;\n';

const DISPLAY_LAYOUT =
  [
    '  const fontSize = baseFontSize * fitScale;',
    '  const displayLayout = useMemo3(() => {',
    '    if (!pageLayout || fitScale >= 0.999) return pageLayout;',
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
    '  }, [pageLayout, fitScale]);',
  ].join('\n') + '\n';

const PAGE_TARGET =
  '          Page,\n          {\n            layout: pageLayout,\n';
const PAGE_REPLACEMENT =
  '          Page,\n          {\n            layout: displayLayout,\n';

export function patchOpenQuranView(rootDir = process.cwd()) {
  const filePath = path.join(rootDir, RN_VIEW_PATH);
  if (!fs.existsSync(filePath)) {
    throw new Error('open-quran-view RN bundle not found at ' + filePath);
  }
  const source = fs.readFileSync(filePath, 'utf8');
  if (source.includes(MARKER)) {
    return { changed: false, filePath };
  }
  if (!source.includes(FONT_LINE)) {
    throw new Error(
      'open-quran-view RN bundle no longer matches the fontSize target. Update scripts/patch-open-quran-view.mjs.',
    );
  }
  if (!source.includes(PAGE_TARGET)) {
    throw new Error(
      'open-quran-view RN bundle no longer matches the Page layout target. Update scripts/patch-open-quran-view.mjs.',
    );
  }
  const patched = source
    .replace(FONT_LINE, DISPLAY_LAYOUT)
    .replace(PAGE_TARGET, PAGE_REPLACEMENT);
  fs.writeFileSync(filePath, patched, 'utf8');
  return { changed: true, filePath };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { changed, filePath } = patchOpenQuranView(process.cwd());
  console.log((changed ? 'Patched ' : 'Already patched ') + filePath);
}
