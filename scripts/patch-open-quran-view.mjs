import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// open-quran-view@1.0.0-rc.7 introduced two mobile regressions in its RN view:
// 1. INK_PADDING_EM (0.2em) added paddingVertical to WordRun (without setting
//    includeFontPadding: false) and centered Line Text, clipping the bottom
//    half of Arabic words on Android justified lines and bottom dots/kasras
//    on Page 1.
// 2. baseFontSize reverted to metrics.lineHeight instead of the actual text
//    line height, oversizing glyphs on compressed multi-surah pages (50,
//    603, 604).
// 3. scaleFromLineWidths used a 0.99 safety factor, leaving too little room on
//    Android centered lines (e.g., Al-Masad line 1 on page 603) and causing
//    tail ellipsis truncation under numberOfLines: 1.
// 4. HEADER_LINE_HEIGHT_MULTIPLIER (1.8) vertically stretched surah ornaments
//    and compressed text rows on multi-surah pages; 1.35 matches their natural
//    aspect ratio and restores vertical breathing room.
// 5. Horizontal page padding (0.08 per side) squeezed width-bound pages like
//    page 50; 0.065 gives slightly larger text with safe side margins.
//
// Runs from postinstall so every install/CI build gets the fix. The pinned
// version is asserted; update or remove this patch when upgrading.

const EXPECTED_VERSION = '1.0.0-rc.7';
const PKG_REL_PATH = 'node_modules/open-quran-view/package.json';
const TARGET_REL_PATH = 'node_modules/open-quran-view/dist/view/rn/index.js';

const REPLACEMENTS = [
  [
    'WordRun drop paddingVertical and disable Android font padding',
    '        fontSize ? { fontSize, paddingVertical: fontSize * INK_PADDING_EM } : null,',
    '        fontSize ? { fontSize, includeFontPadding: false } : null,',
  ],
  [
    'WordRow overflow visible',
    '        width: justify ? "100%" : void 0,\n        flexDirection: "row-reverse",\n        alignItems: "center",\n        justifyContent: justify ? "space-between" : "flex-start"',
    '        width: justify ? "100%" : void 0,\n        flexDirection: "row-reverse",\n        alignItems: "center",\n        justifyContent: justify ? "space-between" : "flex-start",\n        overflow: "visible"',
  ],
  [
    'Line centered Text drop paddingVertical',
    '          style: {\n            fontFamily: textFamily,\n            fontSize,\n            paddingVertical: fontSize * INK_PADDING_EM,\n            color,\n            includeFontPadding: false,\n            textAlign: centered ? "center" : "right"\n          },',
    '          style: {\n            fontFamily: textFamily,\n            fontSize,\n            color,\n            includeFontPadding: false,\n            textAlign: centered ? "center" : "right"\n          },',
  ],
  [
    'OpenQuranViewRN restore textLineHeight for baseFontSize',
    '  const baseFontSize = (pageLayout?.metrics.lineHeight ?? 24) / 1.42;',
    '  const textLineHeight = pageLayout?.lines.find(\n    (line) => line.lineType === "text" && line.words.length > 0\n  )?.height;\n  const baseFontSize = (textLineHeight ?? pageLayout?.metrics.lineHeight ?? 24) / 1.42;',
  ],
  [
    'MeasureLines horizontal fit safety margin',
    '  return Math.max(0.2, Math.min(1, min * 0.99));',
    '  return Math.max(0.2, Math.min(1, min * 0.96));',
  ],
  [
    'LayoutCalculator reduce surah header height multiplier',
    'var HEADER_LINE_HEIGHT_MULTIPLIER = 1.8;',
    'var HEADER_LINE_HEIGHT_MULTIPLIER = 1.35;',
  ],
  [
    'LayoutCalculator tighten horizontal page padding',
    '  const paddingLeft = pageWidth * 0.08;\n  const paddingRight = pageWidth * 0.08;',
    '  const paddingLeft = pageWidth * 0.065;\n  const paddingRight = pageWidth * 0.065;',
  ],
];

export function patchOpenQuranView(rootDir = process.cwd()) {
  const pkgPath = resolve(rootDir, PKG_REL_PATH);
  const filePath = resolve(rootDir, TARGET_REL_PATH);

  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  if (pkg.version !== EXPECTED_VERSION) {
    throw new Error(
      `patch-open-quran-view expects open-quran-view@${EXPECTED_VERSION}, found ${pkg.version}. Check whether the fixes are upstream, then update or remove this patch.`,
    );
  }

  let source = readFileSync(filePath, 'utf8');
  let appliedCount = 0;

  for (const [label, from, to] of REPLACEMENTS) {
    if (source.includes(to)) {
      continue;
    }
    const matches = source.split(from).length - 1;
    if (matches !== 1) {
      throw new Error(
        `open-quran-view patch failed at "${label}": expected 1 match, found ${matches}.`,
      );
    }
    source = source.replace(from, to);
    appliedCount += 1;
  }

  if (appliedCount > 0) {
    writeFileSync(filePath, source, 'utf8');
  }

  return { changed: appliedCount > 0, appliedCount, filePath };
}

const isEntrypoint =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntrypoint) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const { changed, appliedCount } = patchOpenQuranView(root);
  if (changed) {
    console.log(
      `Patched open-quran-view RN view (${appliedCount} change(s)): removed INK_PADDING_EM padding, disabled WordRun font padding, enabled WordRow overflow, restored textLineHeight, adjusted horizontal fit margin, tuned header height and horizontal padding.`,
    );
  } else {
    console.log('open-quran-view already patched.');
  }
}
