import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const packageDir = path.join(root, 'node_modules', 'open-quran-view');
const packageJsonPath = path.join(packageDir, 'package.json');
const targetPath = path.join(packageDir, 'dist', 'view', 'rn', 'index.js');
const PATCH_MARKER = 'PATCHED_OPEN_QURAN_VIEW_V2';
const LEGACY_PATCH_MARKER = 'PATCHED_CONTIGUOUS_VERSE_HIGHLIGHT';
const EXPECTED_VERSION = '1.1.0-rc.1';

if (!fs.existsSync(targetPath)) {
  console.log(
    '[patch-open-quran-view] open-quran-view is not installed, skipping.',
  );
  process.exit(0);
}

const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
if (pkg.version !== EXPECTED_VERSION) {
  console.error(
    '[patch-open-quran-view] Unsupported open-quran-view version ' +
      pkg.version +
      ' (expected ' +
      EXPECTED_VERSION +
      '). Review/update scripts/patch-open-quran-view.mjs before upgrading.',
  );
  process.exit(1);
}

let source = fs.readFileSync(targetPath, 'utf8');
if (source.includes(PATCH_MARKER)) {
  console.log('[patch-open-quran-view] Already patched (v2).');
  process.exit(0);
}

function replaceOnce(slice, before, after, label) {
  const index = slice.indexOf(before);
  if (index === -1 || slice.indexOf(before, index + before.length) !== -1) {
    throw new Error('Could not find unique anchor: ' + label);
  }
  return slice.slice(0, index) + after + slice.slice(index + before.length);
}

function replaceFunction(startMarker, endMarker, replacement, label) {
  const start = source.indexOf(startMarker);
  if (start === -1) throw new Error('Missing start of ' + label);
  const end = source.indexOf(endMarker, start + startMarker.length);
  if (end === -1) throw new Error('Missing end of ' + label);
  source = source.slice(0, start) + replacement + source.slice(end);
}

const hadLegacyPatch = source.includes(LEGACY_PATCH_MARKER);

// 1) WordRun accepts a per-word layout callback so WordRow can paint a single
// contiguous verse highlight behind every word of the ayah.
if (!hadLegacyPatch) {
  const start = source.indexOf('function WordRun({');
  const end = source.indexOf('function wordFamily', start);
  if (start === -1 || end === -1) throw new Error('Missing WordRun');
  let slice = source.slice(start, end);
  slice = replaceOnce(
    slice,
    '  color,\n  fontSize,\n  numberingSystem = "auto"\n}) {',
    '  color,\n  fontSize,\n  numberingSystem = "auto",\n  onWordLayout\n}) {',
    'WordRun signature',
  );
  slice = replaceOnce(
    slice,
    '      suppressHighlighting: true,\n      onPress:',
    '      suppressHighlighting: true,\n      onLayout: onWordLayout\n        ? (event) => onWordLayout(word.id, event.nativeEvent.layout)\n        : void 0,\n      onPress:',
    'WordRun onLayout',
  );
  source = source.slice(0, start) + slice + source.slice(end);
}

// 2) Non-justified (centered) lines: wrap consecutive verse words and the
// spaces between them in one nested Text so the background has no gaps.
const lineContentReplacement = `function LineContent({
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
  const elements = [];
  let index = 0;
  while (index < words.length) {
    const word = words[index];
    const matchesVerse = interactive &&
      highlightedVerse != null &&
      word.surah === highlightedVerse.surah &&
      word.verse === highlightedVerse.verse;
    if (matchesVerse) {
      const startIndex = index;
      let endIndex = index;
      while (
        endIndex < words.length &&
        highlightedVerse != null &&
        words[endIndex].surah === highlightedVerse.surah &&
        words[endIndex].verse === highlightedVerse.verse
      ) {
        endIndex += 1;
      }
      const group = [];
      for (let groupIndex = startIndex; groupIndex < endIndex; groupIndex += 1) {
        const groupedWord = words[groupIndex];
        group.push(/* @__PURE__ */ jsx(WordRun, {
          word: groupedWord,
          mushafLayout,
          fontVariant,
          selectedWordId,
          highlightedWords,
          highlightedVerse: null,
          wordHighlightColor,
          verseHighlightColor,
          ahkam,
          onWordPress,
          onWordLongPress,
          interactive,
          color,
          fontSize,
          numberingSystem
        }, \`\${groupedWord.id}:\${groupIndex}\`));
        if (groupIndex < endIndex - 1) group.push(" ");
      }
      elements.push(/* @__PURE__ */ jsx(Text, {
        style: {
          backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT
        },
        children: group
      }, \`verse:\${word.id}:\${startIndex}\`));
      index = endIndex;
      if (index < words.length) elements.push(" ");
    } else {
      elements.push(/* @__PURE__ */ jsx(WordRun, {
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
      }, \`\${word.id}:\${index}\`));
      index += 1;
      if (index < words.length) elements.push(" ");
    }
  }
  return /* @__PURE__ */ jsx(Fragment, { children: elements });
}

`;
replaceFunction(
  'function LineContent({',
  'function WordRow({',
  lineContentReplacement,
  'LineContent',
);

// 3) Justified lines: keep the flex row layout intact and paint a measured
// backdrop behind consecutive highlighted verse words, spanning the gaps.
// Only attach per-word onLayout when a verse highlight is active so normal
// reading and MeasureLines avoid hundreds of unnecessary layout callbacks.
const wordRowReplacement = `function WordRow({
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
  // ${LEGACY_PATCH_MARKER}
  // ${PATCH_MARKER}
  const layoutsRef = React.useRef({});
  const [, setLayoutTick] = React.useState(0);
  const hasVerse = interactive && highlightedVerse != null;
  const handleWordLayout = (wordId, layout) => {
    const previous = layoutsRef.current[wordId];
    if (previous &&
      Math.abs(previous.x - layout.x) < 0.5 &&
      Math.abs(previous.y - layout.y) < 0.5 &&
      Math.abs(previous.width - layout.width) < 0.5 &&
      Math.abs(previous.height - layout.height) < 0.5) {
      return;
    }
    layoutsRef.current[wordId] = {
      x: layout.x,
      y: layout.y,
      width: layout.width,
      height: layout.height
    };
    if (hasVerse) setLayoutTick((value) => value + 1);
  };
  const verseSpans = [];
  if (hasVerse) {
    let span = null;
    const flushSpan = () => {
      if (!span) return;
      verseSpans.push({
        key: \`verse:\${span.firstIndex}:\${span.lastIndex}\`,
        left: span.minX,
        top: span.minY,
        width: span.maxX - span.minX,
        height: span.maxY - span.minY
      });
      span = null;
    };
    words.forEach((word, index) => {
      const matches = highlightedVerse != null &&
        word.surah === highlightedVerse.surah &&
        word.verse === highlightedVerse.verse;
      const measured = layoutsRef.current[word.id];
      if (!matches || !measured) {
        flushSpan();
        return;
      }
      if (!span) {
        span = {
          firstIndex: index,
          lastIndex: index,
          minX: measured.x,
          maxX: measured.x + measured.width,
          minY: measured.y,
          maxY: measured.y + measured.height
        };
      } else {
        span.lastIndex = index;
        span.minX = Math.min(span.minX, measured.x);
        span.maxX = Math.max(span.maxX, measured.x + measured.width);
        span.minY = Math.min(span.minY, measured.y);
        span.maxY = Math.max(span.maxY, measured.y + measured.height);
      }
    });
    flushSpan();
  }
  return /* @__PURE__ */ jsx(
    View,
    {
      testID: "mushaf-line-row",
      onLayout,
      style: {
        width: justify ? "100%" : void 0,
        flexDirection: "row-reverse",
        alignItems: "center",
        justifyContent: justify ? "space-between" : "flex-start",
        overflow: "visible"
      },
      children: [
        ...verseSpans.map((span) => /* @__PURE__ */ jsx(View, {
          pointerEvents: "none",
          style: {
            position: "absolute",
            left: span.left,
            top: span.top,
            width: span.width,
            height: span.height,
            backgroundColor: verseHighlightColor ?? DEFAULT_VERSE_HIGHLIGHT,
            borderRadius: 4
          }
        }, span.key)),
        ...words.map((word, index) => /* @__PURE__ */ jsx(WordRun, {
          word,
          mushafLayout,
          fontVariant,
          selectedWordId,
          highlightedWords,
          highlightedVerse: null,
          wordHighlightColor,
          verseHighlightColor,
          ahkam,
          onWordPress,
          onWordLongPress,
          interactive,
          color,
          fontSize,
          numberingSystem,
          onWordLayout: hasVerse ? handleWordLayout : void 0
        }, \`\${word.id}:\${index}\`))
      ]
    }
  );
}

`;
replaceFunction(
  'function WordRow({',
  '// src/view/rn/measure-lines.tsx',
  wordRowReplacement,
  'WordRow',
);

// 4) Load pack.zip archives via fetch on Web and http(s)/root-relative URIs
// because expo-file-system's File class is unsupported on Web.
if (!hadLegacyPatch) {
  source = replaceOnce(
    source,
    `async function readAssetBytes(assetModule) {
  if (assetModule instanceof Uint8Array) return assetModule;
  if (assetModule instanceof ArrayBuffer) return new Uint8Array(assetModule);
  const asset = Asset.fromModule(assetModule);
  if (!asset.localUri) await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  const buffer = await new File(uri).arrayBuffer();
  return new Uint8Array(buffer);
}`,
    `async function readAssetBytes(assetModule) {
  if (assetModule instanceof Uint8Array) return assetModule;
  if (assetModule instanceof ArrayBuffer) return new Uint8Array(assetModule);
  const asset = Asset.fromModule(assetModule);
  if (!asset.localUri && !asset.uri) await asset.downloadAsync();
  if (Platform.OS === "web") {
    const targetUri = asset.localUri ?? asset.uri;
    const response = await fetch(targetUri);
    if (!response.ok) throw new Error(\`HTTP \${response.status} loading pack archive\`);
    return new Uint8Array(await response.arrayBuffer());
  }
  if (!asset.localUri) await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  if (uri.startsWith("http://") || uri.startsWith("https://") || uri.startsWith("/")) {
    const response = await fetch(uri);
    if (!response.ok) throw new Error(\`HTTP \${response.status} loading pack archive\`);
    return new Uint8Array(await response.arrayBuffer());
  }
  const buffer = await new File(uri).arrayBuffer();
  return new Uint8Array(buffer);
}`,
    'readAssetBytes',
  );
}

// 5) Synchronously return prefetched/cached pages in usePageData so page flips
// never flash a loading spinner when pageCache already holds the target page.
const usePageDataReplacement = `function usePageData(layout, page) {
  const cacheKey = \`\${layout}:\${page}\`;
  const syncCached = pageCache.get(cacheKey) ?? null;
  const [state, setState] = useState(() => ({
    key: cacheKey,
    data: syncCached,
    loading: !syncCached,
    error: null
  }));
  const cancelRef = useRef(0);
  const load = useCallback(() => {
    const token = ++cancelRef.current;
    const cached = pageCache.get(cacheKey);
    if (cached) {
      setState((prev) =>
        prev.key === cacheKey && prev.data === cached && !prev.loading && !prev.error
          ? prev
          : { key: cacheKey, data: cached, loading: false, error: null }
      );
      return;
    }
    setState((prev) => ({ ...prev, key: cacheKey, loading: true, error: null }));
    getPageFromJson(layout, page).then((data) => {
      if (token === cancelRef.current) {
        setState({ key: cacheKey, data, loading: false, error: null });
      }
    }).catch((err) => {
      if (token === cancelRef.current) {
        setState({
          key: cacheKey,
          data: null,
          loading: false,
          error: err instanceof Error ? err : new Error(String(err))
        });
      }
    });
  }, [cacheKey, layout, page]);
  useEffect(() => {
    load();
  }, [load]);
  if (syncCached) {
    return { data: syncCached, loading: false, error: null };
  }
  return {
    data: state.key === cacheKey ? state.data : null,
    loading: state.key === cacheKey ? state.loading : true,
    error: state.key === cacheKey ? state.error : null
  };
}

`;
replaceFunction(
  'function usePageData(layout, page) {',
  '// src/view/rn/hooks/use-bismillah.ts',
  usePageDataReplacement,
  'usePageData',
);

// 6) Keep global-font layouts ready synchronously across page turns instead of
// resetting fontsState.ready to false on every page change.
const useFontsReplacement = `var readyFontKeys = /* @__PURE__ */ new Set();
function useFonts(layout, page, variant, surahNameFont) {
  const isGlobal = usesGlobalFont(layout);
  const fontKey = isGlobal
    ? \`\${layout}:\${variant ?? ""}:\${surahNameFont ?? ""}\`
    : \`\${layout}:\${page}:\${variant ?? ""}:\${surahNameFont ?? ""}\`;
  const isSyncReady = readyFontKeys.has(fontKey);
  const [state, setState] = useState2(() => ({
    key: fontKey,
    ready: isSyncReady,
    error: null
  }));
  useEffect2(() => {
    if (readyFontKeys.has(fontKey)) {
      setState((prev) =>
        prev.key === fontKey && prev.ready && !prev.error
          ? prev
          : { key: fontKey, ready: true, error: null }
      );
      return;
    }
    let cancelled = false;
    setState({ key: fontKey, ready: false, error: null });
    (async () => {
      try {
        await loadFont(layout, isGlobal ? 1 : page, variant);
        await loadBismillahFont(layout);
        await loadSurahNameFont(surahNameFont);
        if (getLayout(layout)?.fonts.ayah) {
          await loadAyatMarkerFont(layout);
        }
        readyFontKeys.add(fontKey);
        if (!cancelled) {
          setState({ key: fontKey, ready: true, error: null });
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            key: fontKey,
            ready: false,
            error: err instanceof Error ? err : new Error(String(err))
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fontKey, isGlobal, layout, page, variant, surahNameFont]);
  if (isSyncReady) {
    return { ready: true, error: null };
  }
  return {
    ready: state.key === fontKey ? state.ready : false,
    error: state.key === fontKey ? state.error : null
  };
}

`;
replaceFunction(
  'function useFonts(layout, page, variant, surahNameFont) {',
  '// src/view/rn/measure-lines.tsx',
  useFontsReplacement,
  'useFonts',
);

// 7) Cache measured fitScale per measureKey and trim MeasureLines fallback
// timeout from 1500ms to 300ms so revisiting pages renders in 0ms and initial
// page measurements never stall for 1.5s.
source = replaceOnce(
  source,
  'var FALLBACK_MS = 1500;',
  'var FALLBACK_MS = 300;\nvar fitScaleCache = /* @__PURE__ */ new Map();',
  'FALLBACK_MS',
);

source = replaceOnce(
  source,
  `  const [measuredFitScale, setMeasuredFitScale] = useState3(1);
  const fitScale = typeof fitScaleOverride === "number" ? fitScaleOverride : measuredFitScale;
  const [fitKey, setFitKey] = useState3(null);`,
  `  const [measuredFitScale, setMeasuredFitScale] = useState3(1);
  const [fitKey, setFitKey] = useState3(null);`,
  'OpenQuranViewRN fitScale state',
);

source = replaceOnce(
  source,
  `  const baseFontSize = (textLineHeight ?? pageLayout?.metrics.lineHeight ?? 24) / 1.42;
  const fontSize = baseFontSize * fitScale;
  const measureKey = \`\${mushafLayout}:\${page}:\${effectiveVariant ?? ""}:\${Math.round(baseFontSize)}\`;
  const hasFit = fitKey === measureKey;
  const isReady = !isLoading && hasFit;
  const handleFitScale = useCallback3(
    (scale) => {
      setMeasuredFitScale(scale);
      setFitKey(measureKey);
      onFitScale?.(scale);
    },
    [measureKey, onFitScale]
  );`,
  `  const baseFontSize = (textLineHeight ?? pageLayout?.metrics.lineHeight ?? 24) / 1.42;
  const measureKey = \`\${mushafLayout}:\${page}:\${effectiveVariant ?? ""}:\${Math.round(baseFontSize)}\`;
  const cachedFitScale = fitScaleCache.get(measureKey);
  const resolvedMeasuredFitScale = cachedFitScale !== void 0 ? cachedFitScale : measuredFitScale;
  const fitScale = typeof fitScaleOverride === "number" ? fitScaleOverride : resolvedMeasuredFitScale;
  const fontSize = baseFontSize * fitScale;
  const hasFit = cachedFitScale !== void 0 || fitKey === measureKey || typeof fitScaleOverride === "number";
  const isReady = !isLoading && hasFit;
  useEffect4(() => {
    if (cachedFitScale !== void 0) {
      onFitScale?.(cachedFitScale);
    }
  }, [cachedFitScale, measureKey, onFitScale]);
  const handleFitScale = useCallback3(
    (scale) => {
      fitScaleCache.set(measureKey, scale);
      setMeasuredFitScale(scale);
      setFitKey(measureKey);
      onFitScale?.(scale);
    },
    [measureKey, onFitScale]
  );`,
  'OpenQuranViewRN fitScaleCache',
);

source = replaceOnce(
  source,
  `        !isLoading && pageLayout && /* @__PURE__ */ jsx6(
          MeasureLines,`,
  `        !isLoading && pageLayout && !hasFit && /* @__PURE__ */ jsx6(
          MeasureLines,`,
  'OpenQuranViewRN skip MeasureLines when cached',
);

fs.writeFileSync(targetPath, source);
console.log(
  '[patch-open-quran-view] Patched contiguous verse highlight and RN page load performance in open-quran-view.',
);
