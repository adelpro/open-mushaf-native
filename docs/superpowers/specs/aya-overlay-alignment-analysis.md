# Aya Hovering & Overlay Alignment Analysis

Self-contained engineering handoff documenting why Aya hover/long-press overlays in `open-mushaf-native` are misaligned across mushaf page images, verified pixel measurements from the bundled assets, and how the top 3 open-source image-overlay Quran repositories solve this cleanly.

---

## 1. Affected Files in This Repository

- `components/PageOverlay.tsx` — renders the `Pressable` overlay grid, RTL `left` adjustment, `topOffset`, and `TafseerPopup`
- `hooks/usePageOverLay.ts` — computes `overlay` rectangles and `lineHeight` from `ayaData` and `specsData`
- `components/HorizontalMushafPage.tsx` — measures `<Image>` layout (`onLayout`), passes `dimensions` + `topOffset` to `<PageOverlay>`, wraps landscape `<Image>` in `<ScrollView>`
- `components/VerticalMushafList.tsx` — renders `<VerticalPageItem>` (`<Image>` + `<PageOverlay>`) inside `FlashList`
- `hooks/useQuranMetadata.ts` — loads Hafs or Warsh `aya.json` and `specs.json` based on `mushafRiwaya`
- `utils/getDimensionCoeff.ts` — computes `customDimension / defaultDimension`
- `assets/quran-metadata/mushaf-elmadina-hafs-assim/specs.json` & `aya.json`
- `assets/quran-metadata/mushaf-elmadina-warsh-azrak/specs.json` & `aya.json`
- `assets/mushaf-data/mushaf-elmadina-hafs-assim/*.png` (pages `1.png`–`604.png`)
- `assets/mushaf-data/mushaf-elmadina-warsh-azrak/*.png` (pages `1.png`–`604.png`)

---

## 2. Verified Asset & Pixel Measurements

All measurements below were taken directly from the repository's PNG files and JSON metadata:

### Hafs (`mushaf-elmadina-hafs-assim`)

- **PNG resolution:** All 604 pages are **`456 × 672`** (bit depth 4, indexed color).
- **Ornamental cadre (pages 3–604):**
  - Outer ornamental border occupies ~`34 px` on left and right, ~`35 px` on top (Surah/Juz header) and bottom (page number).
  - Inner white text frame bounds: **`X = [34 .. 422]`** (width `388 px`) and **`Y = [35 .. 637]`** (height `602 px`, 15 lines at ~`40.1 px`/slot).
  - Pages with a Surah header ornament (e.g., `50.png`, `603.png`, `604.png`) push the top text start down (`Y ≈ 82..84` for the inner box below the Surah banner, plus Basmala below that).
- **Opening pages (1 & 2):**
  - Full ornamental frame covers ~70% of the page; text sits inside a curved central medallion spanning **`Y = [289 .. 472]`** (7 compact centered lines, spacing ~`26–27 px`).
  - Measured white medallion / text ink horizontal span per line on `1.png` / `2.png` narrows toward the top and bottom:
    - Middle (`y = 378`): medallion `X ≈ [113 .. 343]` (text ink `[128 .. 325..328]`)
    - Bottom (`y = 459`): medallion `X ≈ [147 .. 309]` (text ink `[151 .. 305]`)
  - Page 2 row 1 (`y ≈ 299`) is a non-aya **Basmala**; Aya 1 (`الم`) does not start until row 2 (`y = 324`).
- **`hafs/aya.json` coordinate space:**
  - Each entry is `[surah, aya, coordY, coordX]`, where `aya[2]` is the **vertical center** (`Y`) and `aya[3]` is the **horizontal center** (`X`) of the aya end-marker rosette in **direct `456 × 672` image pixel coordinates** (verified against measured text line midpoints on `1.png` and `3.png` to ±2 px).
  - Pages 1–2 bounds: `aya[2]` in `[301..459]`, `aya[3]` in `[138..284]`.
  - Pages 3–604 bounds: `aya[2]` in `[59..622]`, `aya[3]` in `[53..400]`.
  - Pages 3–604 line spacing: median `39 px` (`p10 = 38`, `p90 = 41`), `1,062` same-line multi-aya occurrences (`|dx| <= 5`), and `64` mid-page cross-surah transitions.

### Warsh (`mushaf-elmadina-warsh-azrak`)

- **PNG resolution:** All 604 pages are **`620 × 1005`** (aspect ratio `0.617` vs. Hafs `0.679`; bit depth 8, indexed color).
- **Ornamental cadre (pages 3–604):** Inner frame bounds vary across pages (`X = [34 .. 585]` on `3.png`–`5.png`, `[26 .. 594]` on `50.png`–`603.png`; bottom pad `~36` down to `1` on later pages; top pad `~110–113` when a Surah banner is present).
- **Opening pages (1 & 2):** Centered rectangular red-bordered frame (not a curved medallion) with **different line breaks** than Hafs (e.g., on `warsh/1.png`, Aya 3 ends on line 3 and Aya 5 starts on line 3).
- **`warsh/aya.json`:** Currently **100% byte-for-byte identical** to `hafs/aya.json`.

---

## 3. Root Causes of Misalignment in Current Code

### Root Cause 1 — `specs.json` Dimensions & Line Height Don't Match the PNGs + Vertical Center Used as `top`

- `hafs/specs.json` sets:
  - `defaultPageHeight: 720` (actual PNG height is `672`, +7.1% too tall) -> `heightCoeff` is ~6.7% too small, so boxes drift progressively **upward** (~7 px off near the top, ~41 px / ~1 full line too high by line 15).
  - `defaultPageWidth: 430` (actual PNG width is `456`, -5.7% too narrow) -> `widthCoeff` is ~6% too large, stretching horizontal coordinates outward.
  - `defaultLineHeight: 32` (actual line spacing on pages 3–604 is ~`39.5–40 px`).
- `warsh/specs.json` sets `defaultPageWidth: 430`, `defaultPageHeight: 680`, `defaultLineHeight: 32.5` (actual PNGs are `620 × 1005`, line spacing ~`62 px`).
- `usePageOverLay.ts` assigns `X` directly to `top` without subtracting `lineHeight / 2`, even though `aya[2]` is the **vertical center** of the line. That shifts every highlight box ~half a line downward, partially masking the `720` scaling drift near the top while making vertical alignment inconsistent down the page.

### Root Cause 2 — Conflating Image Resolution with Ornamental Cadre Limits

- Because the ornamental border is baked into every PNG, `specs.json` tried to shrink `defaultPageWidth` (`430` / `320`) and subtract `defaultMarginY` (`20`) / `defaultMarginX`.
- Shrinking `defaultPageWidth` inflates `widthCoeff` (`customPageWidth / defaultPageWidth`), pushing coordinates _outward_.
- In `usePageOverLay.ts`, `main` boxes draw up to `pageWidth` (`456 px` at 1:1 Hafs) and `after`/`multiline` boxes start at `marginY` (`~21 px` at 1:1 Hafs), bleeding **~13 px into the left cadre** (`21..34`) and **34 px across the right cadre** (`422..456`).
- Backfilling from `prevX = 0` or across Surah boundaries also highlights directly over ornamental Surah headers and non-aya Basmalas (e.g., `hafs/50.png`).

### Root Cause 3 — Pages 1 & 2 Centered, Shorter Layout Treated with Offset Hacks + Copy-Paste Bug

- `usePageOverLay.ts` lines 82–90:
  ```ts
  const X =
    index <= 2
      ? (defaultX - defaultFirstPagesMarginX) * heightCoeff
      : (defaultX - defaultMarginX) * heightCoeff;

  const Y =
    index <= 2
      ? (defaultY - defaultFirstPagesMarginX) * widthCoeff // bug: subtracts MarginX (120) from Y
      : (defaultY - defaultMarginY) * widthCoeff;
  ```
- Since `aya.json` for pages 1–2 already stores exact `456 × 672` pixel coordinates (`[301..459]`, `[138..284]`), subtracting `120` shifts every box **120 px up** and **120 px left** into the ornamental border.
- Starting `prevX = 0` generates **4 spurious multiline strips** above Aya 1 over the Al-Fatiha header ornament.
- Lines on pages 1–2 are **horizontally centered** with varying widths (`w ≈ 154..219 px` ink) and ~`26–27 px` spacing, not edge-to-edge justified 15-line text.

### Root Cause 4 — Broken Same-Line, Multi-Line, and Cross-Surah Geometry

- **Same-line overlap (`1,062` occurrences):** On Page 7 (`2:45` at `[501, 398]` and `2:46` at `[501, 61]`), `2:46`'s `main` box always draws from its `Y` all the way to `pageWidth`, covering the entire line **on top of `2:45`** instead of ending at `2:45`'s `Y`.
- **Unscaled threshold:** `if (Y > 93)` compares the **already-scaled screen coordinate** `Y` against an unscaled constant `93`.
- **Mid-page surah transitions (`64` occurrences):** The `after` box blindly sets `aya: aya[1] + 1` with the **same `surah`**, emitting invalid aya numbers at the end of a surah and spanning across Surah banners/Basmalas.
- **Line-count drift:** `Math.ceil((X - prevX - lineHeight) / lineHeight)` with `defaultLineHeight: 32` and `prevX = 0` miscounts intermediate lines (e.g., generating 2 extra multiline strips above line 2 on Page 3 instead of 1).

### Root Cause 5 — Warsh Uses Hafs Coordinates

- `warsh/aya.json` is an exact duplicate of `hafs/aya.json`, even though Warsh PNGs are `620 × 1005` (different aspect ratio) and have **different line breaks** (e.g., on Page 3, Aya 11 ends on line 7 in Warsh vs. line 8 in Hafs; Aya 13 ends on line 10 in Warsh vs. line 11 in Hafs).

### Root Cause 6 — Layout, Aspect Ratio, and Scroll Coupling

- **Landscape scroll detachment:** In `components/HorizontalMushafPage.tsx`, when `isLandscape` is true, `<Image>` is inside `<ScrollView>` while `<PageOverlay>` is rendered **outside** `<ScrollView>`, so scrolling moves the image while overlays stay fixed.
- **Distortion (`contentFit="fill"`):** Both `HorizontalMushafPage.tsx` and `VerticalMushafList.tsx` stretch the image non-uniformly (`contentFit="fill"`) to container dimensions (in landscape, hardcoded `aspectRatio: 0.7`, which differs from both Hafs `0.679` and Warsh `0.617`).
- **RTL & `topOffset` notes:** `PageOverlay.tsx` flips `left` via `I18nManager.isRTL ? customPageWidth - left - width : left` and adds `topOffset`. Rendering `<Image>` and `<PageOverlay>` inside a shared `position: 'relative'` wrapper sized to the actual rendered image avoids needing `topOffset` altogether. Note that React Native swaps `left`/`right` automatically when `I18nManager.isRTL` is true (`doLeftAndRightSwapInRTL`), while `react-native-web` has `I18nManager.isRTL === false` by default (`dir="rtl"` is set on `<html>` in `app/_layout.tsx`), so any future rewrite should test both native RTL and web RTL explicitly.

---

## 4. Benchmark: Top 3 Famous Image-Overlay Quran Repos vs. `open-mushaf-native`

### 1. [`quran/quran_android`](https://github.com/quran/quran_android)

- **Data (`ayahinfo.db` SQLite):** Stores explicit 4-sided pixel bounding boxes for every word/glyph on every page, matched to specific PNG resolutions (`ayahinfo_1024`, `ayahinfo_1260`, `ayahinfo_1920`) and separate per Mushaf/Riwayah:
  ```sql
  CREATE TABLE glyphs(
    glyph_id int primary key,
    page_number int not null,
    line_number int not null,
    sura_number int not null,
    ayah_number int not null,
    position int not null,
    min_x int not null,
    max_x int not null,
    min_y int not null,
    max_y int not null
  );
  ```
- **Geometry (`AyahBounds`, `normalizeAyahBounds`, `engulf`):** Groups glyph boxes by `line_number` and merges each line's glyphs into one clean `(min_x, min_y, max_x, max_y)` rectangle per line segment.
- **Rendering & Hit-Testing (`HighlightingImageView` + `getImageMatrix()`):** Uses Android's `ImageView.getImageMatrix()`. Touch events are inverted through `matrix.invert()` -> `mapPoints()` back to native PNG pixel space to look up the tapped ayah; active ayah highlights are transformed forward via `matrix.mapRect()` and painted on the canvas.

### 2. [`quran/quran-ios`](https://github.com/quran/quran-ios) (`QuranEngine`)

- **Data (`ayahinfo` DB):** Same per-glyph `(min_x, max_x, min_y, max_y, line_number)` schema.
- **Geometry (`QuranGeometry` & `WordFrameService`):** `WordFrame` -> `WordFrameLine` -> `WordFrameCollection`, normalized by `WordFrameProcessor` so adjacent word/line bounds merge cleanly without gaps or overlaps.
- **Scaling & Hit-Testing (`WordFrameScale`):** Tracks explicit `(scale, xOffset, yOffset)` between the source PNG dimensions and the rendered view frame (keeping highlights locked under aspect-fit letterboxing, rotation, zoom, and split views). Single-view hit-testing resolves taps in native coordinates instead of stacking per-verse buttons.

### 3. [`quran/quran.com-images`](https://github.com/quran/quran.com-images) _(paired with [`quran/ayah-detection`](https://github.com/quran/ayah-detection) for pre-rendered scans)_

- **Pipeline:** `quran/quran.com-images` is the Perl + Docker generator that renders Madani Mushaf PNGs from **King Fahd Complex (KFGQPC)** per-page glyph fonts while recording exact glyph/word bounding boxes into SQLite (`ayahinfo_*.db`). It does not commit PNGs to Git; generated images are served via CDN in `width_1024`, `width_1260`, and `width_1920` tiers (e.g. `https://android.quran.com/data/width_1260/page001.png`, `https://android.quran.com/data/width_1260/page003.png`).
- **Visual structure:** High-resolution (**1024–1920 px** wide vs. `456 px` in current Hafs assets), rendered on a **transparent background with no baked-in ornamental cadre** (the app draws background/theme/borders around the text, simplifying dark mode and coordinate alignment).
- **Upstream OpenCV fallback (`quran/ayah-detection`):** Uses OpenCV template matching (`ayat.py`, `lines.py`, `loop.py`, `main.py`) against a cropped aya rosette (`template.png`) plus line-band detection to build `ayahinfo` coordinates from existing PNG scans.
  - **Can we reuse it on our current PNGs?** Partially for **ayah-level** bounds only (requires cropping/masking outer cadres, handling pages 1–2 separately, and fixing edge cases via `loop.py`).
  - **Warsh support:** `quran/ayah-detection` is script-agnostic and works for Warsh at the **ayah level** (with a Warsh rosette template and `6,214` Warsh ayah counts), whereas `quran/quran.com-images` targets KFGQPC Madani Hafs fonts out of the box.
  - **Limitation:** `quran/ayah-detection` detects ayah-end rosettes and line bands only — it **does not** support word-level coordinates.

### Side-by-Side Comparison

| Dimension                       | Top 3 Repos (`quran_android`, `quran-ios`, `quran.com-images`)                                                                    | `open-mushaf-native` (Current)                                                                                                |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Stored geometry**             | Full 4-point bounding boxes `(min_x, min_y, max_x, max_y)` per word/glyph or line segment, matched to the exact PNGs              | Single end-marker point `[surah, aya, centerY, centerX]` in `aya.json`; all boxes guessed at runtime                          |
| **Cadre / ornament bounds**     | Automatically avoided (images are borderless or glyph boxes wrap ink inside the frame)                                            | `specs.json` margin hacks inflate `widthCoeff` and bleed boxes into left/right cadres                                         |
| **Pages 1 & 2 (centered text)** | Zero special-case code; exact glyph/line boxes hug centered lines & medallions                                                    | Broken `index <= 2` offset math (`MarginX` subtracted from `Y`), wrong line height, and bogus header boxes                    |
| **Surah banners & Basmalas**    | Excluded automatically (not glyph rows in `ayahinfo`)                                                                             | Blindly covered by `prevX = 0` and `aya + 1` backfill                                                                         |
| **Same-line & multi-line ayas** | Union per `(surah, aya, line_number)` yields exact non-overlapping segments                                                       | `1,062` same-line overlaps, `64` broken cross-surah `aya + 1` segments, unscaled `Y > 93` check                               |
| **Scaling & layout coupling**   | Scales from true native PNG dimensions via image transform (`getImageMatrix` / `WordFrameScale`), aspect-fit + scroll/zoom locked | Scales from wrong `specs.json` (`430×720` / `430×680`), `contentFit="fill"`, `<PageOverlay>` outside landscape `<ScrollView>` |
| **Hafs vs. Warsh**              | Separate `ayahinfo` dataset per Riwayah/Mushaf                                                                                    | `warsh/aya.json` is an identical copy of `hafs/aya.json` despite `620×1005` images and different line breaks                  |
| **Interaction & DOM/view tree** | 1 touch handler -> inverse-map `(x, y)` to PNG pixels -> render only active ayah's boxes                                          | Dozens of overlapping `<Pressable>` views mounted per page                                                                    |

---

## 5. Word-Level Coordinates, Ahkam Toggle & Hafs / Warsh Sources

### Why Word-Level Coordinates Require Build-Time Layout Generation

Computer vision (`quran/ayah-detection`) on flat PNGs **cannot** reliably split Arabic words because Arabic contains internal visual gaps after non-joining letters (`ا د ذ ر ز و`) that look identical to inter-word spaces. Pixel-accurate word-level coordinates require generating bounds from the text/glyph layout itself at build time:

- Output schema in native `viewBox` (or PNG) coordinates:
  `{ surah, aya, word, line, type: 'word' | 'aya_marker', minX, minY, maxX, maxY }`
- Each word and each ayah end-marker (`aya_marker`) is emitted as an individually measurable glyph run / span during offline SVG (or PNG) generation.
- **Full-ayah highlight** is the per-line union of all boxes (`word` + `aya_marker`) sharing `(surah, aya)` — identical to `quran_android` and `quran-ios` — with zero cadre bleed, zero same-line overlap, and exact support for pages 1–2.

### Locked-In Interaction Spec (`wordClickEnabled` + `aya_marker`)

- Add a user toggle setting **`wordClickEnabled`** (ON / OFF):
  - **Hit on `type: 'aya_marker'` (numbered ayah rosette):** **ALWAYS** highlights the full ayah and triggers the full-ayah action (e.g. `TafseerPopup`), **even when `wordClickEnabled` is ON**.
  - **Hit on `type: 'word'`:**
    - When `wordClickEnabled` is **ON**: highlights that single word and triggers the word-level action (word-level click will **not** trigger full-ayah behavior).
    - When `wordClickEnabled` is **OFF**: highlights the full ayah (`per-line union` of its word + marker rects) and triggers the full-ayah action.

### Locked-In Runtime Ahkam (Tajweed) ON/OFF Toggle

- Do **not** ship duplicate plain vs. Tajweed page sets.
- At build time, tag colored Ahkam glyph/mark `<path>` elements inside each outlined SVG (e.g. `data-ahkam="ghunna"`, `data-ahkam="qalqala"`, `data-ahkam="madd"`, etc.).
- At runtime (alongside dark-mode recoloring before `Skia.SVG.MakeFromString` in `develop-skia`'s SVG pipeline):
  - **Ahkam OFF:** rewrite all text/Ahkam paths to the active theme's base ink color.
  - **Ahkam ON:** apply the light/dark-mode Ahkam color palette to tagged `data-ahkam` paths.

### Reliable, Clearly Licensed Sources for Hafs, Warsh, and Ahkam (Correction on QUL + Warsh)

> **Licensing Warning (Dar Al-Maarifa):** Most color-coded Tajweed PNG packs found online are derived from Dar Al-Maarifa's _Mushaf At-Tajweed_, which is **proprietary and copyrighted** (for this reason, even `quran_android` does not bundle them openly). Avoid unverified Tajweed PNG packs.

> **Important QUL Correction (Warsh):** Tarteel's Quranic Universal Library (**QUL**, `qul.tarteel.ai`) does **NOT** provide a Warsh Mushaf line-by-line layout database and does **NOT** provide a Warsh Ahkam (Tajweed) dataset. For Warsh, QUL only offers Warsh Unicode script text and the `qpc-warsh` / `uthmanic-warsh` font.

Verified sources with clear terms:

1. **King Fahd Glorious Quran Printing Complex ([fonts.qurancomplex.gov.sa](https://fonts.qurancomplex.gov.sa))** — Primary official source for **both Hafs and Warsh** (`KFGQPC Uthmanic Script HAFS`, `Uthmanic Warsh` / `warsh.10.ttf`, QCF page fonts).
   - **License:** Free for personal, non-profit, and commercial apps, websites, and print worldwide. Prohibits modifying, decompiling/reverse-engineering, or reselling the font files themselves.
   - **Warsh Layout & Text:** KFGQPC provides Warsh data with `page`, `line_start`, `line_end`, and `warsh.10.ttf` (also mirrored in [`thetruetruth/quran-data-kfgqpc`](https://github.com/thetruetruth/quran-data-kfgqpc)); exact per-line word placement and justification must be computed at build time from the KFGQPC Warsh font/text rather than pulled from QUL.
   - **Warsh Ahkam (Tajweed):** Must be computed programmatically at build time with a Warsh-aware Tajweed rule engine (such as [`M97Chahboun/ahkam_tajweed`](https://github.com/M97Chahboun/ahkam_tajweed), which handles Warsh-specific rules like _An-Naql_, _Taqlil/Imala_, _Tarqiq ar-Ra_, _Taghliz al-Lam_, and _Madd al-Badal_).
2. **Quranic Universal Library — QUL ([qul.tarteel.ai](https://qul.tarteel.ai) / [`TarteelAI/quranic-universal-library`](https://github.com/TarteelAI/quranic-universal-library))** — Platform code is **MIT** (check per-asset attribution terms on QUL):
   - **Hafs + Ahkam (Tajweed):** Provides **QPC V4 Tajweed** page-by-page glyph fonts (built-in color-coded Tajweed rules) + _Tajweed Tagged_ word-by-word datasets + full Hafs SQLite/JSON page layouts (`page_number`, `line_number`, `line_type`, `is_centered`, `first_word_id`, `last_word_id`).
   - **Warsh:** Only provides Warsh Unicode text (ayah/word) and `qpc-warsh` / `uthmanic-warsh` font files (no Warsh layout DB and no Warsh Ahkam DB).
3. **DigitalKhatt ([digitalkhatt.org](https://digitalkhatt.org))** — **SIL OFL 1.1** font + **MIT** typesetting engine (strongest permissive license; primarily Hafs / IndoPak).

---

## 6. Recommended Target Architecture (`develop-skia` Build-Time SVG + Skia Pipeline)

### Locked-In Pipeline (Build-Time Font -> Outlined `<path>` SVGs + Skia)

- **Preferred path:** Do **build-time** generation (not runtime `<text>` shaping inside `Skia.SVG.MakeFromString`, because Skia `ImageSVG` does not reliably load custom Arabic fonts or perform Quranic OpenType shaping).
- Offline generator (e.g., HarfBuzz + `fontTools` / `skia-python`):
  1. Shapes **Hafs (+ QPC V4 Ahkam tags)** from QUL page layouts + KFGQPC/QUL fonts, and shapes **Warsh (+ programmatic Warsh Ahkam tags)** from KFGQPC Warsh data (`warsh.10.ttf` / `uthmanic-warsh`) + a Warsh Tajweed rule engine.
  2. Converts every shaped glyph into **outlined SVG `<path d="..." />`** elements (preserving `data-ahkam` tags so Ahkam toggles ON/OFF cleanly at runtime).
  3. Emits exact `viewBox`-space coordinate maps `{ surah, aya, word, line, type: 'word' | 'aya_marker', minX, minY, maxX, maxY }` at the exact moment the paths are emitted — guaranteeing 100% pixel-perfect alignment for pages 1–2, ornamental borders/Surah headers, same-line ayas, and both word-level & ayah-level selection.
- **Runtime rendering (`develop-skia` components):**
  - `SkiaMushafPage` (`Canvas` + `ImageSVG`) renders the outlined-path SVG XML after theme/dark-mode + `ahkamEnabled` pre-processing.
  - Single-surface `Pressable` captures `(locationX, locationY)`, maps back into SVG `viewBox` space via `(scale, offsetX, offsetY, viewBox.minX, viewBox.minY)`, hit-tests against `word` / `aya_marker` boxes according to `wordClickEnabled`, and renders highlight rectangles **only** for the active word or full ayah.

### Important Catches Found on `develop-skia` (Must Address When Porting)

1. **Missing `<Group transform>` in `develop-skia:components/svg/SkiaPageOverlay.tsx`:**
   - `handleLongPress` converts touch coordinates from screen space into `viewBox` space using `(scale, offsetX, offsetY, viewBox.minX, viewBox.minY)`, **but the `<Canvas>` renders `<Path>` directly without applying that same transform** — so drawn highlights are unscaled relative to `<ImageSVG>`. Wrap highlight `<Rect>`/`<Path>` elements in `<Group transform={[{ translateX: offsetX }, { translateY: offsetY }, { scale }, { translateX: -viewBox.minX }, { translateY: -viewBox.minY }]}>`.
2. **Branch divergence:**
   - `develop-skia` (`964448d`, Jul 2026) is **122 commits behind `develop`** (`3bcc94a`, Nov 2026 — missing `VerticalMushafList`, `PassengerMotionCuesOverlay`, Terms pages, etc.) and uses experimental `expo: ^57` / `react-native: 0.86.0`. Port the Skia SVG viewer + fixed overlay cleanly onto `develop` (or reconcile the branches) rather than building blindly on the stale branch.
3. **Scroll & container coupling:**
   - Always keep `<SkiaMushafPage>` and `<SkiaPageOverlay>` inside the same relative wrapper sized to the rendered page (inside `<ScrollView>` in landscape mode and inside `<VerticalPageItem>` in `VerticalMushafList`), removing `topOffset` plumbing.

### Verification Checklist After Implementation

- Unit tests for:
  - `viewBox` <-> screen `(scale, offsetX, offsetY)` forward and inverse mapping
  - Hit-testing rules: `aya_marker` always selects full ayah even when `wordClickEnabled` is ON; `word` selects single word when `wordClickEnabled` is ON and full ayah (`per-line union`) when OFF
  - Same-line multi-aya, multi-line span, and mid-page surah transition bounds
  - SVG XML pre-processor with `ahkamEnabled` ON vs. OFF in both light and dark modes
- Visual debug verification (render all `word` + `aya_marker` boxes over SVG/PNGs and inspect) on at least pages **`1`, `2`, `3`, `7`, `50`, `604`** for **both Hafs and Warsh**.
- Manual UI check on:
  - Portrait & Landscape (including scrolled landscape)
  - Vertical scrolling (`VerticalMushafList`)
  - Web & Native RTL (`I18nManager.isRTL` / `dir="rtl"`)
