import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TARGET =
  'const text = isAyahEnd ? `\\uFD3E${formatVerseNumber(word.verse, numberingSystem)}\\uFD3F` : word.text || `[${word.id}]`;';
export const REPLACEMENT =
  'const text = isAyahEnd ? formatVerseNumber(word.verse, numberingSystem) : word.text || `[${word.id}]`;';

const RN_JS_PATH = 'node_modules/open-quran-view/dist/view/rn/index.js';
const RN_DTS_PATH = 'node_modules/open-quran-view/dist/view/rn/index.d.ts';

const RN_JS_PATCHES = [
  {
    target: TARGET,
    replacement: REPLACEMENT,
  },
  {
    target: `function WordRun({
  word,
  mushafLayout,
  fontVariant,
  selectedWordId,
  onWordPress,
  interactive,
  color,
  fontSize,
  numberingSystem = "auto"
}) {`,
    replacement: `function WordRun({
  word,
  mushafLayout,
  fontVariant,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  onWordPress,
  interactive,
  color,
  fontSize,
  numberingSystem = "auto"
}) {`,
  },
  {
    target:
      '  const highlight = interactive && word.id === selectedWordId ? { backgroundColor: "rgba(255,215,0,0.5)" } : void 0;',
    replacement: `  const isWordHighlighted = interactive && (word.id === selectedWordId || (highlightedWords?.some((hw) => hw.surah === word.surah && hw.verse === word.verse && hw.position === word.position) ?? false));
  const isVerseHighlighted = interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;
  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? "rgba(255, 215, 0, 0.5)" } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? "rgba(135, 206, 250, 0.25)" } : void 0;`,
  },
  {
    target: `function LineContent({
  words,
  mushafLayout,
  fontVariant,
  selectedWordId,
  onWordPress,
  interactive = false,
  color,
  fontSize,
  numberingSystem
}) {
  return /* @__PURE__ */ jsx(Fragment, { children: words.map((word, index) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
    /* @__PURE__ */ jsx(
      WordRun,
      {
        word,
        mushafLayout,
        fontVariant,
        selectedWordId,
        onWordPress,
        interactive,
        color,
        fontSize,
        numberingSystem
      }
    ),`,
    replacement: `function LineContent({
  words,
  mushafLayout,
  fontVariant,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  onWordPress,
  interactive = false,
  color,
  fontSize,
  numberingSystem
}) {
  return /* @__PURE__ */ jsx(Fragment, { children: words.map((word, index) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
    /* @__PURE__ */ jsx(
      WordRun,
      {
        word,
        mushafLayout,
        fontVariant,
        selectedWordId,
        highlightedWords,
        highlightedVerse,
        wordHighlightColor,
        verseHighlightColor,
        onWordPress,
        interactive,
        color,
        fontSize,
        numberingSystem
      }
    ),`,
  },
  {
    target: `function WordRow({
  words,
  mushafLayout,
  fontVariant,
  selectedWordId,
  onWordPress,
  interactive = false,
  color,
  fontSize,
  numberingSystem,
  justify = true,
  onLayout
}) {
  return /* @__PURE__ */ jsx(
    View,
    {
      testID: "mushaf-line-row",
      onLayout,
      style: {
        // A measuring row sizes to its content (justify=false), so its laid-out
        // width is the sum of the words at the current font size.
        width: justify ? "100%" : void 0,
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: justify ? "space-between" : "flex-start"
      },
      children: words.map((word, index) => /* @__PURE__ */ jsx(
        WordRun,
        {
          word,
          mushafLayout,
          fontVariant,
          selectedWordId,
          onWordPress,
          interactive,
          color,
          fontSize,
          numberingSystem
        },
        \`\${word.id}:\${index}\`
      ))
    }
  );
}`,
    replacement: `function WordRow({
  words,
  mushafLayout,
  fontVariant,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  onWordPress,
  interactive = false,
  color,
  fontSize,
  numberingSystem,
  justify = true,
  onLayout
}) {
  return /* @__PURE__ */ jsx(
    View,
    {
      testID: "mushaf-line-row",
      onLayout,
      style: {
        // A measuring row sizes to its content (justify=false), so its laid-out
        // width is the sum of the words at the current font size.
        width: justify ? "100%" : void 0,
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: justify ? "space-between" : "flex-start"
      },
      children: words.map((word, index) => /* @__PURE__ */ jsx(
        WordRun,
        {
          word,
          mushafLayout,
          fontVariant,
          selectedWordId,
          highlightedWords,
          highlightedVerse,
          wordHighlightColor,
          verseHighlightColor,
          onWordPress,
          interactive,
          color,
          fontSize,
          numberingSystem
        },
        \`\${word.id}:\${index}\`
      ))
    }
  );
}`,
  },
  {
    target: `  mushafLayout,
  selectedWordId,
  fontVariant,
  centered: forceCenter,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
    replacement: `  mushafLayout,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  fontVariant,
  centered: forceCenter,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
  },
  {
    target: `          mushafLayout,
          fontVariant,
          selectedWordId,
          onWordPress,
          color,
          fontSize,
          numberingSystem,
          interactive: true`,
    replacement: `          mushafLayout,
          fontVariant,
          selectedWordId,
          highlightedWords,
          highlightedVerse,
          wordHighlightColor,
          verseHighlightColor,
          onWordPress,
          color,
          fontSize,
          numberingSystem,
          interactive: true`,
  },
  {
    target: `              mushafLayout,
              fontVariant,
              selectedWordId,
              onWordPress,
              color,
              numberingSystem,
              interactive: line.lineType === "text"`,
    replacement: `              mushafLayout,
              fontVariant,
              selectedWordId,
              highlightedWords,
              highlightedVerse,
              wordHighlightColor,
              verseHighlightColor,
              onWordPress,
              color,
              numberingSystem,
              interactive: line.lineType === "text"`,
  },
  {
    target: `  bismillahWords,
  selectedWordId,
  fontVariant,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
    replacement: `  bismillahWords,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  fontVariant,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
  },
  {
    target: `          mushafLayout,
          selectedWordId,
          fontVariant,
          centered: line.isCentered || pageCentered,`,
    replacement: `          mushafLayout,
          selectedWordId,
          highlightedWords,
          highlightedVerse,
          wordHighlightColor,
          verseHighlightColor,
          fontVariant,
          centered: line.isCentered || pageCentered,`,
  },
  {
    target: `  onWordPress,
  onLoad,
  fontVariant,
  surahNameFont
}) => {`,
    replacement: `  onWordPress,
  onLoad,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  fontVariant,
  surahNameFont
}) => {`,
  },
  {
    target: `            bismillahWords,
            selectedWordId,
            fontVariant: effectiveVariant,
            numberingSystem,`,
    replacement: `            bismillahWords,
            selectedWordId,
            highlightedWords,
            highlightedVerse,
            wordHighlightColor,
            verseHighlightColor,
            fontVariant: effectiveVariant,
            numberingSystem,`,
  },
];

const RN_DTS_PATCHES = [
  {
    target: `    onLoad?: (pageNumber: number) => void;
    /**`,
    replacement: `    onLoad?: (pageNumber: number) => void;
    highlightedWords?: { surah: number; verse: number; position: number }[];
    highlightedVerse?: { surah: number; verse: number } | null;
    wordHighlightColor?: string;
    verseHighlightColor?: string;
    /**`,
  },
];

function applyPatchSet(source, patches) {
  let content = source;
  let changed = false;
  let allReplaced = true;

  for (const { target, replacement } of patches) {
    if (content.includes(target)) {
      content = content.replaceAll(target, replacement);
      changed = true;
    } else if (!content.includes(replacement)) {
      allReplaced = false;
    }
  }

  if (changed) {
    return { content, status: 'patched' };
  }
  return {
    content,
    status: allReplaced ? 'already-patched' : 'skipped',
  };
}

/**
 * Strips the extra U+FD3E / U+FD3F ornamental parentheses around ayah numbers
 * and adds verse/word highlight prop support in `open-quran-view`'s RN bundle.
 */
export function patchOpenQuranViewRnSource(source) {
  return applyPatchSet(source, RN_JS_PATCHES);
}

/**
 * Applies the ayah-marker spacing and highlight-prop patch to the installed
 * `open-quran-view` RN bundle and type definitions if present.
 */
export function patchOpenQuranViewRnFile(rootDir = process.cwd()) {
  const jsPath = path.resolve(rootDir, RN_JS_PATH);
  if (!fs.existsSync(jsPath)) {
    return 'missing';
  }
  const jsResult = applyPatchSet(
    fs.readFileSync(jsPath, 'utf8'),
    RN_JS_PATCHES,
  );
  if (jsResult.status === 'patched') {
    fs.writeFileSync(jsPath, jsResult.content, 'utf8');
  }

  let dtsStatus = 'already-patched';
  const dtsPath = path.resolve(rootDir, RN_DTS_PATH);
  if (fs.existsSync(dtsPath)) {
    const dtsResult = applyPatchSet(
      fs.readFileSync(dtsPath, 'utf8'),
      RN_DTS_PATCHES,
    );
    if (dtsResult.status === 'patched') {
      fs.writeFileSync(dtsPath, dtsResult.content, 'utf8');
    }
    dtsStatus = dtsResult.status;
  }

  if (jsResult.status === 'patched' || dtsStatus === 'patched') {
    return 'patched';
  }
  if (jsResult.status === 'already-patched') {
    return 'already-patched';
  }
  return 'skipped';
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const status = patchOpenQuranViewRnFile();
    console.log(`[patch-open-quran-view] ${status}`);
  } catch (error) {
    console.warn('[patch-open-quran-view] skipped:', error);
  }
}
