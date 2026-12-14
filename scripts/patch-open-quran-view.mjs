import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TARGET =
  'const text = isAyahEnd ? `\\uFD3E${formatVerseNumber(word.verse, numberingSystem)}\\uFD3F` : word.text || `[${word.id}]`;';
export const REPLACEMENT =
  'const text = isAyahEnd ? formatVerseNumber(word.verse, numberingSystem) : word.text || `[${word.id}]`;';

const RN_JS_PATH = 'node_modules/open-quran-view/dist/view/rn/index.js';
const RN_DTS_PATH = 'node_modules/open-quran-view/dist/view/rn/index.d.ts';

const V1_WORD_HIGHLIGHT_TARGET = [
  '  const isWordHighlighted = interactive && (word.id === selectedWordId || (highlightedWords?.some((hw) => hw.surah === word.surah && hw.verse === word.verse && hw.position === word.position) ?? false));',
  '  const isVerseHighlighted = interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;',
  '  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? "rgba(255, 215, 0, 0.5)" } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? "rgba(135, 206, 250, 0.25)" } : void 0;',
].join('\n');

const V2_WORD_HIGHLIGHT_TARGET = [
  '  const ayahWordPos = word.charType === "word" ? (word.ayahWordPosition ?? word.position) : 0;',
  '  const isWordHighlighted = interactive && (word.id === selectedWordId || (ayahWordPos > 0 && (highlightedWords?.some((hw) => hw.surah === word.surah && hw.verse === word.verse && hw.position === ayahWordPos) ?? false)));',
  '  const isVerseHighlighted = interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;',
  '  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? "rgba(255, 215, 0, 0.5)" } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? "rgba(135, 206, 250, 0.25)" } : void 0;',
].join('\n');

const AHKAM_COLOR_HELPER = `const AHKAM_COLORS = {
  madd_2: "#0b8043",
  madd_246: "#e37400",
  madd_6: "#0b8043",
  madd_muttasil: "#e37400",
  madd_munfasil: "#e37400",
  ghunnah: "#1e8e3e",
  qalqalah: "#d01884",
  idghaam_ghunnah: "#c5221f",
  idghaam_no_ghunnah: "#c5221f",
  idghaam_shafawi: "#b06000",
  idghaam_mutajanisayn: "#b06000",
  idghaam_mutaqaribayn: "#b06000",
  ikhfa: "#8430ce",
  ikhfa_shafawi: "#8430ce",
  iqlab: "#1967d2",
  madd_lazim: "#e0a63c",
  madd_arid_lissukun: "#e0a63c",
  madd_leen: "#e0a63c",
  madd_silah: "#e0a63c",
  madd_badal: "#e0a63c",
  madd_mim_al_jam: "#e0a63c",
  madd_leen_mahmuz: "#e0a63c",
  madd_yaa_zawaid: "#e0a63c",
  ghunnah_mushaddadah: "#58b4ae",
  qalqala_sughra: "#d96a6a",
  qalqala_kubra: "#d96a6a",
  qalqala_akbar: "#d96a6a",
  idgham_bi_ghunnah: "#8f7fd4",
  idgham_bila_ghunnah: "#8f7fd4",
  idgham_shafawi: "#8f7fd4",
  idgham_mutajanisayn_kamil: "#8f7fd4",
  idgham_mutajanisayn_naqis: "#8f7fd4",
  idgham_mutaqaribayn: "#8f7fd4",
  ikhfaa: "#6a9fd9",
  ikhfaa_shafawi: "#6a9fd9",
  naql: "#357a1c",
  ibdal_hamza: "#357a1c",
  tashil: "#357a1c",
  taqlil: "#b84a0c",
  imala: "#b84a0c",
  warsh_lam_taghliz: "#1d4f91",
  warsh_raa_tarqeeq: "#1d4f91"
};
const AHKAM_GROUPS = {
  taqlil: ["taqlil", "imala"],
  hamz: ["naql", "ibdal_hamza", "tashil"],
  lam_raa: ["warsh_lam_taghliz", "warsh_raa_tarqeeq"],
  qalqalah: ["qalqala_sughra", "qalqala_kubra", "qalqala_akbar"],
  iqlab: ["iqlab"],
  ikhfa: ["ikhfaa", "ikhfaa_shafawi"],
  idgham: [
    "idgham_bi_ghunnah",
    "idgham_bila_ghunnah",
    "idgham_shafawi",
    "idgham_mutajanisayn_kamil",
    "idgham_mutajanisayn_naqis",
    "idgham_mutaqaribayn"
  ],
  ghunnah: ["ghunnah_mushaddadah"],
  madd: [
    "madd_muttasil",
    "madd_munfasil",
    "madd_lazim",
    "madd_arid_lissukun",
    "madd_leen",
    "madd_silah",
    "madd_badal",
    "madd_mim_al_jam",
    "madd_leen_mahmuz",
    "madd_yaa_zawaid"
  ]
};
const ahkamRanksCache = /* @__PURE__ */ new WeakMap();
function wordAhkamColor(word, precedence) {
  const chars = Array.from(word.text ?? "");
  const runs = word.tajweed;
  if (!chars.length || !runs || runs.length === 0) return null;
  let ranks = precedence ? ahkamRanksCache.get(precedence) : void 0;
  if (precedence && !ranks) {
    ranks = /* @__PURE__ */ new Map();
    precedence.forEach((group, index) => {
      for (const rule of AHKAM_GROUPS[group] ?? []) {
        if (!ranks.has(rule)) ranks.set(rule, index);
      }
    });
    ahkamRanksCache.set(precedence, ranks);
  }
  const ungrouped = precedence?.length ?? 0;
  const owner = new Array(chars.length).fill(null);
  const rank = new Array(chars.length).fill(Number.POSITIVE_INFINITY);
  for (const [start, end, rule] of runs) {
    const value = ranks ? ranks.get(rule) ?? ungrouped : 0;
    for (let i = Math.max(0, start); i < Math.min(end, chars.length); i++) {
      if (value <= rank[i]) {
        owner[i] = rule;
        rank[i] = value;
      }
    }
  }
  const counts = /* @__PURE__ */ new Map();
  const ranksByRule = /* @__PURE__ */ new Map();
  for (let i = 0; i < owner.length; i++) {
    const rule = owner[i];
    if (!rule || !AHKAM_COLORS[rule]) continue;
    counts.set(rule, (counts.get(rule) ?? 0) + 1);
    ranksByRule.set(rule, rank[i]);
  }
  if (counts.size === 0) return null;
  let best = null;
  let bestCount = 0;
  let bestRank = Number.POSITIVE_INFINITY;
  for (const [rule, count] of counts) {
    const ruleRank = ranksByRule.get(rule) ?? ungrouped;
    if (count > bestCount || count === bestCount && ruleRank < bestRank) {
      best = rule;
      bestCount = count;
      bestRank = ruleRank;
    }
  }
  return best ? AHKAM_COLORS[best] ?? null : null;
}
`;

const RN_JS_PATCHES = [
  {
    target: TARGET,
    replacement: REPLACEMENT,
  },
  {
    target: `function firstVerseLocation(page) {
  const firstLine = page.lines.find((line) => line.words.length > 0);
  if (!firstLine) return null;
  const { surah, verse } = parseVerseKeyFromLine(firstLine);
  return {
    surah,
    verse,
    pageNumber: page.pageNumber,
    lineNumber: firstLine.lineNumber,
    wordPosition: firstLine.words[0].position
  };
}`,
    replacement: `function firstVerseLocation(page) {
  const firstLine = page.lines.find((line) => line.words.length > 0);
  if (!firstLine) return null;
  const firstWord = firstLine.words.find((w) => w.charType === "word") ?? firstLine.words[0];
  const fallback = parseVerseKeyFromLine(firstLine);
  const surah = Number.isInteger(firstWord?.surah) ? firstWord.surah : fallback.surah;
  const verse = Number.isInteger(firstWord?.verse) ? firstWord.verse : fallback.verse;
  return {
    surah,
    verse,
    pageNumber: page.pageNumber,
    lineNumber: firstLine.lineNumber,
    wordPosition: firstWord && firstWord.position > 1 ? firstWord.position : 1
  };
}`,
  },
  {
    target: [
      `function WordRun({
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
      `function WordRun({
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
    ],
    replacement: `${AHKAM_COLOR_HELPER}function WordRun({
  word,
  mushafLayout,
  fontVariant,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  ahkam = true,
  onWordPress,
  interactive,
  color,
  fontSize,
  numberingSystem = "auto"
}) {`,
  },
  {
    target: [
      '  const highlight = interactive && word.id === selectedWordId ? { backgroundColor: "rgba(255,215,0,0.5)" } : void 0;',
      V1_WORD_HIGHLIGHT_TARGET,
      V2_WORD_HIGHLIGHT_TARGET,
    ],
    replacement: `  const ayahWordPos = word.charType === "word" ? (word.ayahWordPosition ?? word.position) : 0;
  const isWordHighlighted = interactive && (word.id === selectedWordId || (ayahWordPos > 0 && (highlightedWords?.some((hw) => hw.surah === word.surah && hw.verse === word.verse && hw.position === ayahWordPos) ?? false)));
  const isVerseHighlighted = interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;
  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? "rgba(255, 215, 0, 0.5)" } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? "rgba(135, 206, 250, 0.25)" } : void 0;
  const ahkamColor = ahkam && !isAyahEnd ? wordAhkamColor(word, getLayout(mushafLayout)?.ahkamPrecedence) : null;`,
  },
  {
    target: `        // Ink only: an ahkam pack's ranges are drawn per letter on the web,
        // but React Native shapes each styled nested Text on its own, so any
        // per-letter split fragments the word. The RN view stays uncoloured.
        { color: color ?? void 0 },`,
    replacement: `        { color: ahkamColor ?? color ?? void 0 },`,
  },
  {
    target: [
      `function LineContent({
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
      `function LineContent({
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
    ],
    replacement: `function LineContent({
  words,
  mushafLayout,
  fontVariant,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  ahkam,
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
        ahkam,
        onWordPress,
        interactive,
        color,
        fontSize,
        numberingSystem
      }
    ),`,
  },
  {
    target: [
      `function WordRow({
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
      `function WordRow({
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
    ],
    replacement: `function WordRow({
  words,
  mushafLayout,
  fontVariant,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  ahkam,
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
          ahkam,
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
    target: [
      `  mushafLayout,
  selectedWordId,
  fontVariant,
  centered: forceCenter,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
      `  mushafLayout,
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
    ],
    replacement: `  mushafLayout,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  ahkam,
  fontVariant,
  centered: forceCenter,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
  },
  {
    target: [
      `          mushafLayout,
          fontVariant,
          selectedWordId,
          onWordPress,
          color,
          fontSize,
          numberingSystem,
          interactive: true`,
      `          mushafLayout,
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
    ],
    replacement: `          mushafLayout,
          fontVariant,
          selectedWordId,
          highlightedWords,
          highlightedVerse,
          wordHighlightColor,
          verseHighlightColor,
          ahkam,
          onWordPress,
          color,
          fontSize,
          numberingSystem,
          interactive: true`,
  },
  {
    target: [
      `              mushafLayout,
              fontVariant,
              selectedWordId,
              onWordPress,
              color,
              numberingSystem,
              interactive: line.lineType === "text"`,
      `              mushafLayout,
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
    ],
    replacement: `              mushafLayout,
              fontVariant,
              selectedWordId,
              highlightedWords,
              highlightedVerse,
              wordHighlightColor,
              verseHighlightColor,
              ahkam,
              onWordPress,
              color,
              numberingSystem,
              interactive: line.lineType === "text"`,
  },
  {
    target: [
      `  bismillahWords,
  selectedWordId,
  fontVariant,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
      `  bismillahWords,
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
    ],
    replacement: `  bismillahWords,
  selectedWordId,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  ahkam,
  fontVariant,
  numberingSystem,
  surahNameFont,
  onWordPress
}) => {`,
  },
  {
    target: [
      `          mushafLayout,
          selectedWordId,
          fontVariant,
          centered: line.isCentered || pageCentered,`,
      `          mushafLayout,
          selectedWordId,
          highlightedWords,
          highlightedVerse,
          wordHighlightColor,
          verseHighlightColor,
          fontVariant,
          centered: line.isCentered || pageCentered,`,
    ],
    replacement: `          mushafLayout,
          selectedWordId,
          highlightedWords,
          highlightedVerse,
          wordHighlightColor,
          verseHighlightColor,
          ahkam,
          fontVariant,
          centered: line.isCentered || pageCentered,`,
  },
  {
    target: [
      `  onWordPress,
  onLoad,
  fontVariant,
  surahNameFont
}) => {`,
      `  onWordPress,
  onLoad,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  fontVariant,
  surahNameFont
}) => {`,
    ],
    replacement: `  onWordPress,
  onLoad,
  highlightedWords,
  highlightedVerse,
  wordHighlightColor,
  verseHighlightColor,
  ahkam = true,
  fontVariant,
  surahNameFont
}) => {`,
  },
  {
    target: [
      `            bismillahWords,
            selectedWordId,
            fontVariant: effectiveVariant,
            numberingSystem,`,
      `            bismillahWords,
            selectedWordId,
            highlightedWords,
            highlightedVerse,
            wordHighlightColor,
            verseHighlightColor,
            fontVariant: effectiveVariant,
            numberingSystem,`,
    ],
    replacement: `            bismillahWords,
            selectedWordId,
            highlightedWords,
            highlightedVerse,
            wordHighlightColor,
            verseHighlightColor,
            ahkam,
            fontVariant: effectiveVariant,
            numberingSystem,`,
  },
  {
    target: `  const pageLayout = useMemo3(() => {
    if (!pageData.data) return null;
    return calculator.calculatePageLayout(pageData.data);
  }, [pageData.data, calculator]);`,
    replacement: `  const pageLayout = useMemo3(() => {
    if (!pageData.data) return null;
    const computed = calculator.calculatePageLayout(pageData.data);
    const verseWordCounts = /* @__PURE__ */ new Map();
    for (const line of computed.lines) {
      for (const word of line.words) {
        if (word.charType !== "word") {
          word.ayahWordPosition = 0;
          continue;
        }
        const key = \`\${word.surah}:\${word.verse}\`;
        const prev = verseWordCounts.get(key);
        const next = prev === void 0 ? (word.position > 1 ? word.position : 1) : prev + 1;
        verseWordCounts.set(key, next);
        word.ayahWordPosition = next;
      }
    }
    return computed;
  }, [pageData.data, calculator]);`,
  },
];

const RN_DTS_PATCHES = [
  {
    target: [
      `    onLoad?: (pageNumber: number) => void;
    /**`,
      `    onLoad?: (pageNumber: number) => void;
    highlightedWords?: { surah: number; verse: number; position: number }[];
    highlightedVerse?: { surah: number; verse: number } | null;
    wordHighlightColor?: string;
    verseHighlightColor?: string;
    /**`,
    ],
    replacement: `    onLoad?: (pageNumber: number) => void;
    highlightedWords?: { surah: number; verse: number; position: number }[];
    highlightedVerse?: { surah: number; verse: number } | null;
    wordHighlightColor?: string;
    verseHighlightColor?: string;
    ahkam?: boolean;
    /**`,
  },
];

function applyPatchSet(source, patches) {
  let content = source;
  let changed = false;
  let allReplaced = true;

  for (const { target, replacement } of patches) {
    if (content.includes(replacement)) {
      continue;
    }
    const candidates = Array.isArray(target) ? target : [target];
    const matched = candidates.find((candidate) => content.includes(candidate));
    if (matched) {
      content = content.replaceAll(matched, replacement);
      changed = true;
    } else {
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
