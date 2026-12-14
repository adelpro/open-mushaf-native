import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RN_JS_PATH = 'node_modules/open-quran-view/dist/view/rn/index.js';

const FONT_LOADER_TARGET = `var loaded = /* @__PURE__ */ new Map();
function loadOnce(family, asset) {
  const cached = loaded.get(family);
  if (cached) return cached;
  const pending = Promise.resolve().then(() => Font.loadAsync({ [family]: asset() })).catch((error) => {
    if (loaded.get(family) === pending) loaded.delete(family);
    throw error;
  });
  loaded.set(family, pending);
  return pending;
}`;

const FONT_LOADER_REPLACEMENT = `var loaded = /* @__PURE__ */ new Map();
var loadedReady = /* @__PURE__ */ new Set();
function loadOnce(family, asset) {
  const cached = loaded.get(family);
  if (cached) return cached;
  const pending = Promise.resolve().then(() => Font.loadAsync({ [family]: asset() })).then(() => {
    loadedReady.add(family);
  }).catch((error) => {
    if (loaded.get(family) === pending) loaded.delete(family);
    throw error;
  });
  loaded.set(family, pending);
  return pending;
}
function areFontsLoaded(layout, page, variant, surahNameFont) {
  const fonts = getLayout(layout)?.fonts;
  if (!fonts) return false;
  if (fonts.text.strategy === "single") {
    const textFamily = getFontVariant(fonts.text.id, variant ?? fonts.text.variant, fonts.text.variant).family;
    if (!loadedReady.has(textFamily)) return false;
    if (fonts.ayah) {
      const ayahFamily = getFontVariant(fonts.ayah.id, fonts.ayah.variant, fonts.ayah.variant).family;
      if (!loadedReady.has(ayahFamily)) return false;
    }
  } else {
    if (!loadedReady.has(\`QuranFont-\${layout}-p\${page}\`)) return false;
    if (!loadedReady.has(\`QuranFont-\${layout}-p1\`)) return false;
    if (fonts.ayah) {
      const ayahFamily = getFontVariant(fonts.ayah.id, fonts.ayah.variant, fonts.ayah.variant).family;
      if (!loadedReady.has(ayahFamily)) return false;
    }
  }
  const surahFont = getSurahNameFont(surahNameFont);
  if (!loadedReady.has(surahFont.family)) return false;
  return true;
}`;

const USE_FONTS_TARGET = `function useFonts(layout, page, variant, surahNameFont) {
  const [state, setState] = useState2({
    ready: false,
    error: null
  });
  useEffect2(() => {
    let cancelled = false;
    setState({ ready: false, error: null });`;

const USE_FONTS_REPLACEMENT = `function useFonts(layout, page, variant, surahNameFont) {
  const [state, setState] = useState2(() => ({
    ready: areFontsLoaded(layout, page, variant, surahNameFont),
    error: null
  }));
  useEffect2(() => {
    let cancelled = false;
    if (areFontsLoaded(layout, page, variant, surahNameFont)) {
      setState((prev) => prev.ready && !prev.error ? prev : { ready: true, error: null });
      return;
    }
    setState({ ready: false, error: null });`;

const WORD_SEGMENTS_TARGETS = [
  `  return best ? TAJWEED_COLORS[best] ?? null : null;
}
function wordSegments(word, precedence) {
  const chars = Array.from(word.text ?? "");
  const runs = word.tajweed;
  if (!chars.length) return [];
  if (!runs || runs.length === 0) {
    return [{ text: word.text, rule: null, color: null }];
  }
  const ranks = precedence ? ranksFor(precedence) : void 0;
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
  const segments = [];
  let index = 0;
  while (index < chars.length) {
    const rule = owner[index];
    let end = index;
    while (end < chars.length && owner[end] === rule) end++;
    segments.push({
      text: chars.slice(index, end).join(""),
      rule,
      color: rule ? TAJWEED_COLORS[rule] ?? null : null
    });
    index = end;
  }
  return segments;
}`,
  `  return best ? TAJWEED_COLORS[best] ?? null : null;
}`,
];

const WORD_SEGMENTS_REPLACEMENT = `  return best ? TAJWEED_COLORS[best] ?? null : null;
}
var DUAL_JOINING = /* @__PURE__ */ new Set(Array.from("ئبتثجحخسشصضطظعغفقكلمنهىيـٮٯپچکگی"));
var RIGHT_JOINING = /* @__PURE__ */ new Set(Array.from("اأإآٱةدذرزوؤےٲٳٵۀۃۓ"));
var ALIF_CHARS = /* @__PURE__ */ new Set(Array.from("اأإآٱ"));
function isArabicMark(ch) {
  const cp = ch.codePointAt(0);
  if (cp === void 0) return false;
  return cp >= 1552 && cp <= 1562 || cp >= 1611 && cp <= 1631 || cp === 1648 || cp >= 1750 && cp <= 1756 || cp >= 1759 && cp <= 1764 || cp >= 1767 && cp <= 1768 || cp >= 1770 && cp <= 1773 || cp >= 2259 && cp <= 2303;
}
function isDualJoining(ch) {
  return DUAL_JOINING.has(ch);
}
function isRightJoining(ch) {
  if (RIGHT_JOINING.has(ch)) return true;
  const cp = ch.codePointAt(0);
  return cp !== void 0 && cp >= 2160 && cp <= 2190;
}
function isAlif(ch) {
  return ALIF_CHARS.has(ch);
}
function wordSegments(word, precedence) {
  const chars = Array.from(word.text ?? "");
  const runs = word.tajweed;
  if (!chars.length) return [];
  if (!runs || runs.length === 0) {
    return [{ text: word.text, rule: null, color: null }];
  }
  const ranks = precedence ? ranksFor(precedence) : void 0;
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
  const clusters = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (isArabicMark(ch) && clusters.length > 0) {
      const current = clusters[clusters.length - 1];
      current.end = i + 1;
      if (owner[i] && (!current.rule || rank[i] < current.rank)) {
        current.rule = owner[i];
        current.rank = rank[i];
      }
    } else {
      clusters.push({
        start: i,
        end: i + 1,
        base: ch,
        rule: owner[i],
        rank: rank[i]
      });
    }
  }
  for (let k = 0; k < clusters.length - 1; k++) {
    if (clusters[k].base === "ل" && isAlif(clusters[k + 1].base) && clusters[k].rule !== clusters[k + 1].rule) {
      const first = clusters[k];
      const second = clusters[k + 1];
      const winner = !first.rule ? second : !second.rule ? first : second.rank < first.rank ? second : first;
      first.rule = winner.rule;
      first.rank = winner.rank;
      second.rule = winner.rule;
      second.rank = winner.rank;
    }
  }
  const segments = [];
  for (const cluster of clusters) {
    const text = chars.slice(cluster.start, cluster.end).join("");
    const prev = segments[segments.length - 1];
    if (prev && prev.rule === cluster.rule) {
      prev.text += text;
      prev.lastBase = cluster.base;
    } else {
      segments.push({
        text,
        rule: cluster.rule,
        color: cluster.rule ? TAJWEED_COLORS[cluster.rule] ?? null : null,
        firstBase: cluster.base,
        lastBase: cluster.base
      });
    }
  }
  if (segments.length > 1) {
    for (let i = 0; i < segments.length - 1; i++) {
      if (isDualJoining(segments[i].lastBase) && (isDualJoining(segments[i + 1].firstBase) || isRightJoining(segments[i + 1].firstBase))) {
        segments[i].text += "\\u200D";
        segments[i + 1].text = "\\u200D" + segments[i + 1].text;
      }
    }
  }
  return segments.map(({ text, rule, color }) => ({ text, rule, color }));
}`;

const WORD_RUN_TARGETS = [
  `function WordRun({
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
  onWordLongPress,
  interactive,
  color,
  fontSize,
  numberingSystem = "auto"
}) {
  const isAyahEnd = word.charType === "end";
  const family = wordFamily(
    mushafLayout,
    word.pageNumber,
    isAyahEnd,
    fontVariant
  );
  const text = isAyahEnd ? formatVerseNumber(word.verse, numberingSystem) : word.text || \`[\${word.id}]\`;
  const isWordHighlighted = interactive && (word.id === selectedWordId || (highlightedWords?.some(
    (hw) => hw.id != null ? hw.id === word.id : hw.surah === word.surah && hw.verse === word.verse && // The pack position, the same key the React and web views match and
    // the one \`onWordPress\` reports back, so a tap round-trips.
    hw.position === word.position
  ) ?? false));
  const isVerseHighlighted = interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;
  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? DEFAULT_WORD_HIGHLIGHT } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT } : void 0;
  const ahkamPrecedence = getLayout(mushafLayout)?.ahkamPrecedence;
  const ahkamColor = ahkam && !isAyahEnd ? wordAhkamColor(word, ahkamPrecedence) : null;
  const payload = {
    id: word.id,
    surahNumber: word.surah,
    ayahNumber: word.verse,
    position: word.position,
    text: word.text,
    charType: word.charType
  };
  return /* @__PURE__ */ jsx(
    Text,
    {
      allowFontScaling: false,
      suppressHighlighting: true,
      onPress: interactive && onWordPress ? () => onWordPress(payload) : void 0,
      onLongPress: interactive && onWordLongPress ? () => onWordLongPress(payload) : void 0,
      style: [
        family ? { fontFamily: family } : null,
        fontSize ? { fontSize } : null,
        { color: ahkamColor ?? color ?? void 0 },
        highlight
      ],
      children: text
    }
  );
}`,
  `function WordRun({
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
  onWordLongPress,
  interactive,
  color,
  fontSize,
  numberingSystem = "auto"
}) {
  const isAyahEnd = word.charType === "end";
  const family = wordFamily(
    mushafLayout,
    word.pageNumber,
    isAyahEnd,
    fontVariant
  );
  const text = isAyahEnd ? formatVerseNumber(word.verse, numberingSystem) : word.text || \`[\${word.id}]\`;
  const isWordHighlighted = interactive && (word.id === selectedWordId || (highlightedWords?.some(
    (hw) => hw.id != null ? hw.id === word.id : hw.surah === word.surah && hw.verse === word.verse && // The pack position, the same key the React and web views match and
    // the one \`onWordPress\` reports back, so a tap round-trips.
    hw.position === word.position
  ) ?? false));
  const isVerseHighlighted = interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;
  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? DEFAULT_WORD_HIGHLIGHT } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT } : void 0;
  const ahkamPrecedence = getLayout(mushafLayout)?.ahkamPrecedence;
  const ahkamSegments = ahkam && !isAyahEnd && word.tajweed && word.tajweed.length > 0 ? wordSegments(word, ahkamPrecedence) : null;
  const hasPerLetterAhkam = ahkamSegments != null && ahkamSegments.some((seg) => seg.color != null);
  const payload = {
    id: word.id,
    surahNumber: word.surah,
    ayahNumber: word.verse,
    position: word.position,
    text: word.text,
    charType: word.charType
  };
  return /* @__PURE__ */ jsx(
    Text,
    {
      allowFontScaling: false,
      suppressHighlighting: true,
      onPress: interactive && onWordPress ? () => onWordPress(payload) : void 0,
      onLongPress: interactive && onWordLongPress ? () => onWordLongPress(payload) : void 0,
      style: [
        family ? { fontFamily: family } : null,
        fontSize ? { fontSize } : null,
        { color: color ?? void 0 },
        highlight
      ],
      children: hasPerLetterAhkam ? ahkamSegments.map((seg, idx) => seg.color ? /* @__PURE__ */ jsx(Text, { style: { color: seg.color }, children: seg.text }, idx) : seg.text) : text
    }
  );
}`,
  `function WordRun({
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
  onWordLongPress,
  interactive,
  color,
  fontSize,
  numberingSystem = "auto",
  suppressVerseHighlight = false,
  onLayout
}) {
  const isAyahEnd = word.charType === "end";
  const family = wordFamily(
    mushafLayout,
    word.pageNumber,
    isAyahEnd,
    fontVariant
  );
  const text = isAyahEnd ? formatVerseNumber(word.verse, numberingSystem) : word.text || \`[\${word.id}]\`;
  const isWordHighlighted = interactive && (word.id === selectedWordId || (highlightedWords?.some(
    (hw) => hw.id != null ? hw.id === word.id : hw.surah === word.surah && hw.verse === word.verse && // The pack position, the same key the React and web views match and
    // the one \`onWordPress\` reports back, so a tap round-trips.
    hw.position === word.position
  ) ?? false));
  const isVerseHighlighted = !suppressVerseHighlight && interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;
  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? DEFAULT_WORD_HIGHLIGHT } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT } : void 0;
  const ahkamPrecedence = getLayout(mushafLayout)?.ahkamPrecedence;
  const ahkamSegments = ahkam && !isAyahEnd && word.tajweed && word.tajweed.length > 0 ? wordSegments(word, ahkamPrecedence) : null;
  const hasPerLetterAhkam = ahkamSegments != null && ahkamSegments.some((seg) => seg.color != null);
  const payload = {
    id: word.id,
    surahNumber: word.surah,
    ayahNumber: word.verse,
    position: word.position,
    text: word.text,
    charType: word.charType
  };
  return /* @__PURE__ */ jsx(
    Text,
    {
      allowFontScaling: false,
      suppressHighlighting: true,
      onLayout,
      onPress: interactive && onWordPress ? () => onWordPress(payload) : void 0,
      onLongPress: interactive && onWordLongPress ? () => onWordLongPress(payload) : void 0,
      style: [
        family ? { fontFamily: family } : null,
        fontSize ? { fontSize } : null,
        { color: color ?? void 0 },
        highlight
      ],
      children: hasPerLetterAhkam ? ahkamSegments.map((seg, idx) => seg.color ? /* @__PURE__ */ jsx(Text, { style: { color: seg.color }, children: seg.text }, idx) : seg.text) : text
    }
  );
}`,
];

const WORD_RUN_REPLACEMENT = `function WordRun({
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
  onWordLongPress,
  interactive,
  color,
  fontSize,
  numberingSystem = "auto",
  suppressVerseHighlight = false,
  onLayout
}) {
  const isAyahEnd = word.charType === "end";
  const family = wordFamily(
    mushafLayout,
    word.pageNumber,
    isAyahEnd,
    fontVariant
  );
  const text = isAyahEnd ? formatVerseNumber(word.verse, numberingSystem) : word.text || \`[\${word.id}]\`;
  const isWordHighlighted = interactive && (word.id === selectedWordId || (highlightedWords?.some(
    (hw) => hw.id != null ? hw.id === word.id : hw.surah === word.surah && hw.verse === word.verse && // The pack position, the same key the React and web views match and
    // the one \`onWordPress\` reports back, so a tap round-trips.
    hw.position === word.position
  ) ?? false));
  const isVerseHighlighted = !suppressVerseHighlight && interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;
  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? DEFAULT_WORD_HIGHLIGHT } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT } : void 0;
  const ahkamPrecedence = getLayout(mushafLayout)?.ahkamPrecedence;
  const ahkamSegments = ahkam && !isAyahEnd && word.tajweed && word.tajweed.length > 0 ? wordSegments(word, ahkamPrecedence) : null;
  const hasPerLetterAhkam = ahkamSegments != null && ahkamSegments.some((seg) => seg.color != null);
  const payload = {
    id: word.id,
    surahNumber: word.surah,
    ayahNumber: word.verse,
    position: word.position,
    text: word.text,
    charType: word.charType
  };
  return /* @__PURE__ */ jsx(
    Text,
    {
      numberOfLines: 1,
      allowFontScaling: false,
      suppressHighlighting: true,
      onLayout,
      onPress: interactive && onWordPress ? () => onWordPress(payload) : void 0,
      onLongPress: interactive && onWordLongPress ? () => onWordLongPress(payload) : void 0,
      style: [
        family ? { fontFamily: family } : null,
        fontSize ? { fontSize } : null,
        { color: color ?? void 0 },
        highlight
      ],
      children: hasPerLetterAhkam ? ahkamSegments.map((seg, idx) => seg.color ? /* @__PURE__ */ jsx(Text, { style: { color: seg.color }, children: seg.text }, idx) : seg.text) : text
    }
  );
}`;

const LINE_CONTENT_TARGET = `function LineContent({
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
  onWordLongPress,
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
        onWordLongPress,
        interactive,
        color,
        fontSize,
        numberingSystem
      }
    ),
    index < words.length - 1 ? " " : null
  ] }, \`\${word.id}:\${index}\`)) });
}`;

const LINE_CONTENT_REPLACEMENT = `function LineContent({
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
  onWordLongPress,
  interactive = false,
  color,
  fontSize,
  numberingSystem
}) {
  if (!interactive || highlightedVerse == null) {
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
          onWordLongPress,
          interactive,
          color,
          fontSize,
          numberingSystem
        }
      ),
      index < words.length - 1 ? " " : null
    ] }, \`\${word.id}:\${index}\`)) });
  }
  const groups = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const inVerse = w.surah === highlightedVerse.surah && w.verse === highlightedVerse.verse;
    const prev = groups[groups.length - 1];
    if (prev && prev.isVerse === inVerse) {
      prev.items.push({ word: w, index: i });
    } else {
      groups.push({ isVerse: inVerse, items: [{ word: w, index: i }] });
    }
  }
  return /* @__PURE__ */ jsx(Fragment, { children: groups.map((group, gIdx) => {
    if (!group.isVerse) {
      return group.items.map(({ word, index }) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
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
            onWordLongPress,
            interactive,
            color,
            fontSize,
            numberingSystem
          }
        ),
        index < words.length - 1 ? " " : null
      ] }, \`\${word.id}:\${index}\`));
    }
    const lastItem = group.items[group.items.length - 1];
    return /* @__PURE__ */ jsxs(React.Fragment, { children: [
      /* @__PURE__ */ jsx(
        Text,
        {
          allowFontScaling: false,
          style: { backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT },
          children: group.items.map(({ word, index }, idxInGroup) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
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
                onWordLongPress,
                interactive,
                color,
                fontSize,
                numberingSystem,
                suppressVerseHighlight: true
              }
            ),
            idxInGroup < group.items.length - 1 ? " " : null
          ] }, \`\${word.id}:\${index}\`))
        }
      ),
      lastItem.index < words.length - 1 ? " " : null
    ] }, \`verse-group-\${gIdx}-\${group.items[0].word.id}\`);
  }) });
}`;

const WORD_ROW_TARGETS = [
  `function WordRow({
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
  onWordLongPress,
  interactive = false,
  color,
  fontSize,
  numberingSystem,
  justify = true,
  onLayout
}) {
  const matchedIndices = [];
  if (interactive && highlightedVerse != null && justify) {
    for (let i = 0; i < words.length; i++) {
      if (words[i].surah === highlightedVerse.surah && words[i].verse === highlightedVerse.verse) {
        matchedIndices.push(i);
      }
    }
  }
  const isFullLineVerse = matchedIndices.length > 0 && matchedIndices.length === words.length;
  const hasPartialLineVerse = matchedIndices.length > 0 && matchedIndices.length < words.length;
  const firstIdx = hasPartialLineVerse ? matchedIndices[0] : -1;
  const lastIdx = hasPartialLineVerse ? matchedIndices[matchedIndices.length - 1] : -1;
  const verseLineKey = hasPartialLineVerse ? \`\${highlightedVerse.surah}:\${highlightedVerse.verse}:\${words[0]?.id ?? ""}:\${words.length}\` : "";
  const edgesRef = React.useRef({ key: "", first: null, last: null });
  const [span, setSpan] = React.useState(null);
  React.useEffect(() => {
    edgesRef.current = { key: verseLineKey, first: null, last: null };
    setSpan(null);
  }, [verseLineKey]);
  const handleEdgeLayout = (index) => (event) => {
    const { x, width } = event.nativeEvent.layout;
    if (edgesRef.current.key !== verseLineKey) {
      edgesRef.current = { key: verseLineKey, first: null, last: null };
    }
    if (index === firstIdx) {
      edgesRef.current.first = { x, width };
    }
    if (index === lastIdx) {
      edgesRef.current.last = { x, width };
    }
    const a = edgesRef.current.first;
    const b = edgesRef.current.last;
    if (a && b) {
      const left = Math.min(a.x, b.x);
      const spanWidth = Math.max(a.x + a.width, b.x + b.width) - left;
      setSpan((prev) => prev && Math.abs(prev.left - left) < 0.5 && Math.abs(prev.width - spanWidth) < 0.5 ? prev : { left, width: spanWidth });
    }
  };
  const suppressWordVerseHighlight = isFullLineVerse || hasPartialLineVerse && span !== null;
  const verseBackdrop = isFullLineVerse ? /* @__PURE__ */ jsx(
    View,
    {
      pointerEvents: "none",
      style: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 1,
        bottom: 1,
        backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT,
        borderRadius: 4
      }
    },
    "__verse_backdrop"
  ) : hasPartialLineVerse && span !== null ? /* @__PURE__ */ jsx(
    View,
    {
      pointerEvents: "none",
      style: {
        position: "absolute",
        left: span.left,
        width: span.width,
        top: 1,
        bottom: 1,
        backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT,
        borderRadius: 4
      }
    },
    "__verse_backdrop"
  ) : null;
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
      children: [
        verseBackdrop,
        ...words.map((word, index) => /* @__PURE__ */ jsx(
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
            onWordLongPress,
            interactive,
            color,
            fontSize,
            numberingSystem,
            suppressVerseHighlight: suppressWordVerseHighlight,
            onLayout: hasPartialLineVerse && (index === firstIdx || index === lastIdx) ? handleEdgeLayout(index) : void 0
          },
          \`\${word.id}:\${index}\`
        ))
      ]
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
  ahkam,
  onWordPress,
  onWordLongPress,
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
          onWordLongPress,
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
];

const WORD_ROW_REPLACEMENT = `function WordRow({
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
  onWordLongPress,
  interactive = false,
  color,
  fontSize,
  numberingSystem,
  justify = true,
  onLayout
}) {
  const lineKey = \`\${words[0]?.id ?? ""}:\${words.length}:\${Math.round((fontSize ?? 0) * 10)}\`;
  const wordBoxesRef = React.useRef({ key: lineKey, boxes: {} });
  if (wordBoxesRef.current.key !== lineKey) {
    wordBoxesRef.current = { key: lineKey, boxes: {} };
  }
  const [, setBoxTick] = React.useState(0);
  const matchedIndices = [];
  if (interactive && highlightedVerse != null && justify) {
    for (let i = 0; i < words.length; i++) {
      if (words[i].surah === highlightedVerse.surah && words[i].verse === highlightedVerse.verse) {
        matchedIndices.push(i);
      }
    }
  }
  const isFullLineVerse = matchedIndices.length > 0 && matchedIndices.length === words.length;
  const hasPartialLineVerse = matchedIndices.length > 0 && matchedIndices.length < words.length;
  const firstIdx = hasPartialLineVerse ? matchedIndices[0] : -1;
  const lastIdx = hasPartialLineVerse ? matchedIndices[matchedIndices.length - 1] : -1;
  const activeEdgesRef = React.useRef({ firstIdx, lastIdx });
  activeEdgesRef.current = { firstIdx, lastIdx };
  const handleWordLayout = (index) => (event) => {
    const { x, width } = event.nativeEvent.layout;
    const prev = wordBoxesRef.current.boxes[index];
    if (prev && Math.abs(prev.x - x) < 0.5 && Math.abs(prev.width - width) < 0.5) {
      return;
    }
    wordBoxesRef.current.boxes[index] = { x, width };
    const edges = activeEdgesRef.current;
    if (edges.firstIdx >= 0 && (index === edges.firstIdx || index === edges.lastIdx)) {
      setBoxTick((t) => t + 1);
    }
  };
  let span = null;
  if (hasPartialLineVerse) {
    const a = wordBoxesRef.current.boxes[firstIdx];
    const b = wordBoxesRef.current.boxes[lastIdx];
    if (a && b) {
      const left = Math.min(a.x, b.x);
      const spanWidth = Math.max(a.x + a.width, b.x + b.width) - left;
      if (spanWidth > 0) {
        span = { left, width: spanWidth };
      }
    }
  }
  const suppressWordVerseHighlight = isFullLineVerse || hasPartialLineVerse && span !== null;
  const verseBackdrop = isFullLineVerse ? /* @__PURE__ */ jsx(
    View,
    {
      pointerEvents: "none",
      style: {
        position: "absolute",
        left: 0,
        right: 0,
        top: 1,
        bottom: 1,
        backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT,
        borderRadius: 4
      }
    },
    "__verse_backdrop"
  ) : hasPartialLineVerse && span !== null ? /* @__PURE__ */ jsx(
    View,
    {
      pointerEvents: "none",
      style: {
        position: "absolute",
        left: span.left,
        width: span.width,
        top: 1,
        bottom: 1,
        backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT,
        borderRadius: 4
      }
    },
    "__verse_backdrop"
  ) : null;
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
      children: [
        verseBackdrop,
        ...words.map((word, index) => /* @__PURE__ */ jsx(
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
            onWordLongPress,
            interactive,
            color,
            fontSize,
            numberingSystem,
            suppressVerseHighlight: suppressWordVerseHighlight,
            onLayout: interactive && justify ? handleWordLayout(index) : void 0
          },
          \`\${word.id}:\${index}\`
        ))
      ]
    }
  );
}`;

const MEASURE_KEEP_MOUNTED_TARGET = `  const measureKey = \`\${mushafLayout}:\${page}:\${effectiveVariant ?? ""}:\${Math.round(baseFontSize)}\`;
  const hasFit = fitKey === measureKey;
  const isReady = !isLoading && hasFit;
  const handleFitScale = useCallback3(
    (scale) => {
      setFitScale(scale);
      setFitKey(measureKey);
    },
    [measureKey]
  );
  return /* @__PURE__ */ jsxs3(
    View6,
    {
      onLayout: handleLayout,
      style: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: backgroundColor ?? (theme === "dark" ? "#1a1a2e" : "#fafafa")
      },
      children: [
        !isReady && /* @__PURE__ */ jsx6(
          ActivityIndicator,
          {
            size: "large",
            color: theme === "dark" ? "#fff" : "#34495e"
          }
        ),
        !isLoading && pageLayout && /* @__PURE__ */ jsx6(
          MeasureLines,
          {
            layout: pageLayout,
            baseFontSize,
            mushafLayout,
            fontVariant: effectiveVariant,
            onScale: handleFitScale
          },
          measureKey
        ),`;

const MEASURE_KEEP_MOUNTED_REPLACEMENT = `  const contentKey = \`\${mushafLayout}:\${page}:\${effectiveVariant ?? ""}\`;
  const measureKey = \`\${contentKey}:\${Math.round(baseFontSize)}\`;
  const hasFit = fitKey !== null && fitKey.startsWith(\`\${contentKey}:\`);
  const needsMeasure = fitKey !== measureKey;
  const isReady = !isLoading && hasFit;
  const handleFitScale = useCallback3(
    (scale) => {
      setFitScale(scale);
      setFitKey(measureKey);
    },
    [measureKey]
  );
  return /* @__PURE__ */ jsxs3(
    View6,
    {
      onLayout: handleLayout,
      style: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: backgroundColor ?? (theme === "dark" ? "#1a1a2e" : "#fafafa")
      },
      children: [
        !isReady && /* @__PURE__ */ jsx6(
          ActivityIndicator,
          {
            size: "large",
            color: theme === "dark" ? "#fff" : "#34495e"
          }
        ),
        !isLoading && pageLayout && needsMeasure && /* @__PURE__ */ jsx6(
          MeasureLines,
          {
            layout: pageLayout,
            baseFontSize,
            mushafLayout,
            fontVariant: effectiveVariant,
            onScale: handleFitScale
          },
          measureKey
        ),`;

const RN_PATCHES = [
  {
    name: 'font-loader-sync-cache',
    targets: [FONT_LOADER_TARGET],
    replacement: FONT_LOADER_REPLACEMENT,
    sentinel: 'var loadedReady = /* @__PURE__ */ new Set();',
  },
  {
    name: 'use-fonts-sync-ready',
    targets: [USE_FONTS_TARGET],
    replacement: USE_FONTS_REPLACEMENT,
    sentinel: 'ready: areFontsLoaded(layout, page, variant, surahNameFont)',
  },
  {
    name: 'word-segments-helper',
    targets: WORD_SEGMENTS_TARGETS,
    replacement: WORD_SEGMENTS_REPLACEMENT,
    sentinel: 'function isDualJoining(ch)',
  },
  {
    name: 'word-run-per-letter-ahkam-and-gapless-verse',
    targets: WORD_RUN_TARGETS,
    replacement: WORD_RUN_REPLACEMENT,
    sentinel:
      'numberOfLines: 1,\n      allowFontScaling: false,\n      suppressHighlighting: true,\n      onLayout,',
  },
  {
    name: 'line-content-gapless-verse',
    targets: [LINE_CONTENT_TARGET],
    replacement: LINE_CONTENT_REPLACEMENT,
    sentinel: 'lastItem.index < words.length - 1 ? " " : null',
  },
  {
    name: 'word-row-gapless-verse',
    targets: WORD_ROW_TARGETS,
    replacement: WORD_ROW_REPLACEMENT,
    sentinel: 'const wordBoxesRef = React.useRef',
  },
  {
    name: 'keep-page-mounted-on-resize',
    targets: [MEASURE_KEEP_MOUNTED_TARGET],
    replacement: MEASURE_KEEP_MOUNTED_REPLACEMENT,
    sentinel:
      'const hasFit = fitKey !== null && fitKey.startsWith(`${contentKey}:`);',
  },
];

export function applyRnPatches(source) {
  let output = source;
  let changed = false;

  for (const patch of RN_PATCHES) {
    if (output.includes(patch.sentinel)) {
      continue;
    }
    const matchedTarget = patch.targets.find((candidate) =>
      output.includes(candidate),
    );
    if (!matchedTarget) {
      throw new Error(
        `open-quran-view patch "${patch.name}" target not found in ${RN_JS_PATH}`,
      );
    }
    output = output.replace(matchedTarget, patch.replacement);
    changed = true;
  }

  return { output, changed };
}

export function patchOpenQuranView(rootDir = process.cwd()) {
  const fullPath = path.resolve(rootDir, RN_JS_PATH);
  if (!fs.existsSync(fullPath)) {
    return { skipped: true, changed: false };
  }

  const original = fs.readFileSync(fullPath, 'utf8');
  const { output, changed } = applyRnPatches(original);

  if (changed) {
    fs.writeFileSync(fullPath, output, 'utf8');
  }

  return { skipped: false, changed };
}

const isEntrypoint =
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(fileURLToPath(import.meta.url));

if (isEntrypoint) {
  const result = patchOpenQuranView();
  if (result.skipped) {
    console.log('patch-open-quran-view: skipped (package not installed)');
  } else if (result.changed) {
    console.log('patch-open-quran-view: patched open-quran-view RN bundle');
  } else {
    console.log('patch-open-quran-view: already patched');
  }
}
