import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { applyRnPatches } from '../patch-open-quran-view.mjs';

const RN_BUNDLE_PATH = path.resolve(
  process.cwd(),
  'node_modules/open-quran-view/dist/view/rn/index.js',
);

function extractWordSegments(patchedSource) {
  const start = patchedSource.indexOf('var DUAL_JOINING =');
  const end = patchedSource.indexOf('// src/view/rn/line-content.tsx', start);
  const slice = patchedSource.slice(start, end);
  const TAJWEED_COLORS = {
    qalqala_sughra: '#d96a6a',
    madd_muttasil: '#e0a63c',
    ghunnah_mushaddadah: '#58b4ae',
  };
  const factory = new Function(
    'TAJWEED_COLORS',
    'ranksFor',
    `${slice}\nreturn wordSegments;`,
  );
  return factory(TAJWEED_COLORS, () => new Map());
}

describe('patch-open-quran-view', () => {
  it('applies per-letter ahkam, gapless verse highlight, and stability patches idempotently', () => {
    const source = fs.readFileSync(RN_BUNDLE_PATH, 'utf8');
    const first = applyRnPatches(source);
    expect(first.output).toContain('function isDualJoining(ch)');
    expect(first.output).toContain('function wordSegments(word, precedence)');
    expect(first.output).toContain(
      'const hasPerLetterAhkam = ahkamSegments != null',
    );
    expect(first.output).toContain('numberOfLines: 1,');
    expect(first.output).toContain('suppressVerseHighlight = false,');
    expect(first.output).toContain('const wordBoxesRef = React.useRef');
    expect(first.output).toContain(
      'onLayout: interactive && justify ? handleWordLayout(index) : void 0',
    );
    expect(first.output).toContain(
      'const suppressWordVerseHighlight = isFullLineVerse',
    );
    expect(first.output).toContain(
      'lastItem.index < words.length - 1 ? " " : null',
    );
    expect(first.output).toContain(
      'var loadedReady = /* @__PURE__ */ new Set();',
    );
    expect(first.output).toContain(
      'const hasFit = fitKey !== null && fitKey.startsWith(`${contentKey}:`);',
    );

    const second = applyRnPatches(first.output);
    expect(second.changed).toBe(false);
    expect(second.output).toBe(first.output);
  });

  it('keeps combining marks attached, protects Lam-Alif, and inserts ZWJ across joined segments', () => {
    const source = fs.readFileSync(RN_BUNDLE_PATH, 'utf8');
    const { output } = applyRnPatches(source);
    const wordSegments = extractWordSegments(output);

    // يُبْصِرُونَ -> qalqala on بْ (index 2..4): must join يُ + بْ + صِرُونَ via ZWJ
    const qalqalaWord = wordSegments({
      text: 'يُبْصِرُونَ',
      tajweed: [[2, 4, 'qalqala_sughra']],
    });
    expect(qalqalaWord.length).toBe(3);
    expect(qalqalaWord[0].text).toBe('يُ\u200D');
    expect(qalqalaWord[1].text).toBe('\u200Dبْ\u200D');
    expect(qalqalaWord[1].color).toBe('#d96a6a');
    expect(qalqalaWord[2].text).toBe('\u200Dصِرُونَ');

    // Lam-Alif ligature (لَا) must not split across spans
    const lamAlifWord = wordSegments({
      text: 'لَا',
      tajweed: [[0, 2, 'madd_muttasil']],
    });
    expect(lamAlifWord).toHaveLength(1);
    expect(lamAlifWord[0].text).toBe('لَا');
  });
});
