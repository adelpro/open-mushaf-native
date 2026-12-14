import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  patchOpenQuranViewRnFile,
  patchOpenQuranViewRnSource,
  REPLACEMENT,
  TARGET,
} from '../patch-open-quran-view.mjs';

describe('patchOpenQuranViewRnSource', () => {
  it('removes U+FD3E and U+FD3F wrapping around ayah verse numbers', () => {
    const input = `function WordRun() {\n  ${TARGET}\n  return text;\n}`;
    const result = patchOpenQuranViewRnSource(input);

    expect(result.status).toBe('patched');
    expect(result.content).toContain(REPLACEMENT);
    expect(result.content).not.toContain('\\uFD3E');
    expect(result.content).not.toContain('\\uFD3F');
  });

  it('skips unrecognized source without modifying it', () => {
    const input = 'const text = word.text;';
    const result = patchOpenQuranViewRnSource(input);

    expect(result.status).toBe('skipped');
    expect(result.content).toBe(input);
  });

  it('upgrades v1 word highlight matching and patches firstVerseLocation & ayahWordPosition', () => {
    const v1Snippet = [
      'function firstVerseLocation(page) {',
      '  const firstLine = page.lines.find((line) => line.words.length > 0);',
      '  if (!firstLine) return null;',
      '  const { surah, verse } = parseVerseKeyFromLine(firstLine);',
      '  return {',
      '    surah,',
      '    verse,',
      '    pageNumber: page.pageNumber,',
      '    lineNumber: firstLine.lineNumber,',
      '    wordPosition: firstLine.words[0].position',
      '  };',
      '}',
      '  const isWordHighlighted = interactive && (word.id === selectedWordId || (highlightedWords?.some((hw) => hw.surah === word.surah && hw.verse === word.verse && hw.position === word.position) ?? false));',
      '  const isVerseHighlighted = interactive && highlightedVerse != null && highlightedVerse.surah === word.surah && highlightedVerse.verse === word.verse;',
      '  const highlight = isWordHighlighted ? { backgroundColor: wordHighlightColor ?? "rgba(255, 215, 0, 0.5)" } : isVerseHighlighted ? { backgroundColor: verseHighlightColor ?? "rgba(135, 206, 250, 0.25)" } : void 0;',
      '  const pageLayout = useMemo3(() => {',
      '    if (!pageData.data) return null;',
      '    return calculator.calculatePageLayout(pageData.data);',
      '  }, [pageData.data, calculator]);',
    ].join('\n');

    const result = patchOpenQuranViewRnSource(v1Snippet);
    expect(result.status).toBe('patched');
    expect(result.content).toContain('word.ayahWordPosition ?? word.position');
    expect(result.content).toContain('verseWordCounts');
    expect(result.content).toContain('firstWord?.surah');
  });

  it('keeps the installed open-quran-view RN bundle patched and idempotent', () => {
    const rnBundlePath = path.resolve(
      process.cwd(),
      'node_modules/open-quran-view/dist/view/rn/index.js',
    );
    if (!fs.existsSync(rnBundlePath)) {
      return;
    }

    const content = fs.readFileSync(rnBundlePath, 'utf8');
    expect(content).not.toContain(TARGET);
    expect(content).toContain(REPLACEMENT);
    expect(content).toContain('highlightedVerse');
    expect(content).toContain('highlightedWords');
    expect(content).toContain('word.ayahWordPosition ?? word.position');
    expect(content).toContain('verseWordCounts');
    expect(content).toContain('firstWord?.surah');
    expect(content).toContain('wordAhkamColor');
    expect(content).toContain('ahkam = true');
    expect(patchOpenQuranViewRnFile(process.cwd())).toBe('already-patched');

    const dtsPath = path.resolve(
      process.cwd(),
      'node_modules/open-quran-view/dist/view/rn/index.d.ts',
    );
    if (fs.existsSync(dtsPath)) {
      const dts = fs.readFileSync(dtsPath, 'utf8');
      expect(dts).toContain('ahkam?: boolean;');
    }
  });
});
