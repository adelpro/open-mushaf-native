import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Local patch for open-quran-view@1.0.0-rc.4 RN view.
 *
 * 1. Line metrics: the library computes lineHeight from the page height and
 *    then shrinks only the glyph fontSize with the width fitScale (MeasureLines).
 *    On narrow screens that leaves the printed 15-line grid spaced ~1.7/fitScale
 *    times the glyph size, so text looks small with huge gaps and fixed leading.
 *    This patch scales line y positions and line heights by the same fitScale
 *    used for fontSize (centered on the page), restoring the printed line-height
 *    ratio (1.7x) per page. When ratio is false (tall phone panes that fill the
 *    full height), line heights already fill the page, so the scaling is skipped
 *    to keep the page full-height instead of shrinking it back to the width.
 *    Base font size uses the actual text-line height (pages with surah headers
 *    compress all line heights, so metrics.lineHeight would leave too little
 *    leading and clip glyphs). MeasureLines still receives the unmodified layout.
 *
 * 2. Shared fit scale: fitScale depends on each page's widest line, so pages in
 *    a two-page spread can end up with different text heights. The patch adds
 *    optional fitScaleOverride / onFitScale props so a spread can measure both
 *    pages and render them at the same (minimum) scale.
 */

const RN_VIEW_PATH = path.join(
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

const LINE_HEIGHT_MARKER = 'const displayLayout = useMemo3(';
const FONT_LINE = '  const fontSize = baseFontSize * fitScale;\n';

const DISPLAY_LAYOUT_OLD =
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

const DISPLAY_LAYOUT =
  [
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
  ].join('\n') + '\n';

const PAGE_TARGET =
  '          Page,\n          {\n            layout: pageLayout,\n';
const PAGE_REPLACEMENT =
  '          Page,\n          {\n            layout: displayLayout,\n';

const BASE_FONT_LINE =
  '  const baseFontSize = (pageLayout?.metrics.lineHeight ?? 24) / 1.7;\n';
const BASE_FONT_REPLACEMENT =
  '  const baseFontSize = (pageLayout?.lines.find((line) => line.lineType === "text" && line.words.length > 0)?.height ?? pageLayout?.metrics.lineHeight ?? 24) / 1.7;\n';

const FIT_SCALE_PATCHES = [
  {
    name: 'base-font-from-text-line-height',
    target: BASE_FONT_LINE,
    replacement: BASE_FONT_REPLACEMENT,
    sentinel:
      'line.lineType === "text" && line.words.length > 0)?.height ?? pageLayout?.metrics.lineHeight',
  },
  {
    name: 'fit-scale-floor',
    target: '  return Math.max(0.5, Math.min(1, min * 0.99));',
    replacement: '  return Math.max(0.2, Math.min(1, min * 0.99));',
    sentinel: '  return Math.max(0.2, Math.min(1, min * 0.99));',
  },
  {
    name: 'fit-scale-override-props',
    target: '  fontVariant,\n  surahNameFont\n}) => {',
    replacement:
      '  fontVariant,\n  surahNameFont,\n  fitScaleOverride,\n  onFitScale\n}) => {',
    sentinel: '  fitScaleOverride,\n  onFitScale\n}) => {',
  },
  {
    name: 'fit-scale-override-state',
    target: '  const [fitScale, setFitScale] = useState3(1);\n',
    replacement:
      '  const [measuredFitScale, setMeasuredFitScale] = useState3(1);\n  const fitScale = typeof fitScaleOverride === "number" ? fitScaleOverride : measuredFitScale;\n',
    sentinel: 'const [measuredFitScale, setMeasuredFitScale] = useState3(1);',
  },
  {
    name: 'fit-scale-override-callback',
    target: [
      '  const handleFitScale = useCallback3(',
      '    (scale) => {',
      '      setFitScale(scale);',
      '      setFitKey(measureKey);',
      '    },',
      '    [measureKey]',
      '  );',
    ].join('\n'),
    replacement: [
      '  const handleFitScale = useCallback3(',
      '    (scale) => {',
      '      setMeasuredFitScale(scale);',
      '      setFitKey(measureKey);',
      '      onFitScale?.(scale);',
      '    },',
      '    [measureKey, onFitScale]',
      '  );',
    ].join('\n'),
    sentinel: 'onFitScale?.(scale);',
  },
  {
    name: 'line-overflow-visible',
    target: [
      '        left: line.x,',
      '        top: line.y - line.height / 2,',
      '        width: line.width,',
      '        height: line.height,',
      '        justifyContent: "center",',
      '        overflow: "hidden"',
    ].join('\n'),
    replacement: [
      '        left: line.x,',
      '        top: line.y - line.height / 2,',
      '        width: line.width,',
      '        height: line.height,',
      '        justifyContent: "center",',
      '        overflow: "visible"',
    ].join('\n'),
    sentinel: '        justifyContent: "center",\n        overflow: "visible"',
  },
];

const TYPES_MARKER = 'fitScaleOverride?: number;';
const TYPES_TARGET =
  '    /** Surah-header face id. Omit for v4, the legacy family and code. */\n    surahNameFont?: SurahNameFontId;\n};\n';
const TYPES_REPLACEMENT =
  "    /** Surah-header face id. Omit for v4, the legacy family and code. */\n    surahNameFont?: SurahNameFontId;\n    /** Optional shared fit scale used to keep spread pages the same text height. */\n    fitScaleOverride?: number;\n    /** Reports this page's measured fit scale before any override. */\n    onFitScale?: (scale: number) => void;\n};\n";

function fail(message) {
  throw new Error(message + ' Update scripts/patch-open-quran-view.mjs.');
}

function applyLineHeightPatch(source) {
  if (source.includes(DISPLAY_LAYOUT)) {
    return { source, changed: false };
  }
  if (source.includes(DISPLAY_LAYOUT_OLD)) {
    return {
      source: source.replace(DISPLAY_LAYOUT_OLD, DISPLAY_LAYOUT),
      changed: true,
    };
  }
  if (source.includes(LINE_HEIGHT_MARKER)) {
    fail('open-quran-view RN bundle has an unknown displayLayout patch.');
  }
  if (!source.includes(FONT_LINE)) {
    fail('open-quran-view RN bundle no longer matches the fontSize target.');
  }
  if (!source.includes(PAGE_TARGET)) {
    fail('open-quran-view RN bundle no longer matches the Page layout target.');
  }
  return {
    source: source
      .replace(FONT_LINE, DISPLAY_LAYOUT)
      .replace(PAGE_TARGET, PAGE_REPLACEMENT),
    changed: true,
  };
}

function applyFitScalePatches(source) {
  let output = source;
  let changed = false;

  for (const patch of FIT_SCALE_PATCHES) {
    if (output.includes(patch.sentinel)) continue;
    if (!output.includes(patch.target)) {
      fail(
        'open-quran-view RN bundle no longer matches the "' +
          patch.name +
          '" target.',
      );
    }
    output = output.replace(patch.target, patch.replacement);
    changed = true;
  }

  return { source: output, changed };
}

export function patchOpenQuranView(rootDir = process.cwd()) {
  const filePath = path.join(rootDir, RN_VIEW_PATH);
  if (!fs.existsSync(filePath)) {
    throw new Error('open-quran-view RN bundle not found at ' + filePath);
  }

  let changed = false;
  const original = fs.readFileSync(filePath, 'utf8');
  const lineHeight = applyLineHeightPatch(original);
  const fitScale = applyFitScalePatches(lineHeight.source);
  if (lineHeight.changed || fitScale.changed) {
    fs.writeFileSync(filePath, fitScale.source, 'utf8');
    changed = true;
  }

  const typesPath = path.join(rootDir, RN_TYPES_PATH);
  if (fs.existsSync(typesPath)) {
    const types = fs.readFileSync(typesPath, 'utf8');
    if (!types.includes(TYPES_MARKER)) {
      const eol = types.includes('\r\n') ? '\r\n' : '\n';
      const target = TYPES_TARGET.replace(/\n/g, eol);
      const replacement = TYPES_REPLACEMENT.replace(/\n/g, eol);
      if (!types.includes(target)) {
        fail(
          'open-quran-view type definitions no longer matches the props target.',
        );
      }
      fs.writeFileSync(typesPath, types.replace(target, replacement), 'utf8');
      changed = true;
    }
  }

  return { changed, filePath };
}

const isEntrypoint =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const result = patchOpenQuranView(process.cwd());
  console.log(
    (result.changed ? 'Patched ' : 'Already patched ') + result.filePath,
  );
}
