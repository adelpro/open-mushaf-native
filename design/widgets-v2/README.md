# Widget UI/UX concepts (v2)

SVG mockups for the redesigned home-screen widgets. Each SVG is self-contained: Tajawal (400/500/700), the surah calligraphy PNG and Phosphor icons are embedded, so it renders the same in a browser and in a design tool.

## Files

| File | Size | Purpose |
| --- | --- | --- |
| `overview.svg` | board | All widgets, light theme, on a dark wallpaper |
| `overview-dark.svg` | board | All widgets, dark theme |
| `continue-reading.svg` | 2×2 / systemSmall | Centred paper hero: calligraphy + ornamental page badge + one caption |
| `reading-position.svg` | 4×2 / systemMedium | Paper bookmark: page badge + progress, calligraphy + hizb/juz + riwaya chip |
| `daily-wird.svg` | 4×2 / systemMedium | Today's ring + goal chip + 7-day reading dots |
| `daily-wird-zero.svg` | 4×2 / systemMedium | Daily Wird empty / start state (0%) |
| `wird-stats.svg` | 4×2 / systemMedium | Separate statistics widget: آخر 30 يومًا / آخر 90 يومًا with days read |
| `mushaf-progress.svg` | 4×2 / systemMedium | Separate progression widget: page / juz / hizb progress |

Every widget also has a `-dark.svg` variant.

## Sample data used

- Page 53 → Surah Aal-Imran (`سورة آل عمران`), hizb 6, juz 3, riwaya Hafs.
- Daily wird: 1 of 2 hizbs completed (50%), week strip 4 of 7 days.
- `wird-stats`: last 30 days 37% / 11 days, last 90 days 62% / 56 days.
- `mushaf-progress`: 53 of 604 pages (8.8%), juz 3 of 30, hizb 6 of 60.

Arabic counts use `utils/arabicPlural.ts` (`formatArabicCount` + `ARABIC_NOUNS`) in the planned implementation, e.g. `حزب واحد`, `حزبان`, `4 أيام`, `11 يومًا`, `56 يومًا`, `53 صفحة`, `604 صفحات`.

## Colour notes (light theme contrast fixes)

- Gold text values use `#7A5F33` (5.54:1 on ivory) instead of the old `#B59B63` (2.48:1).
- Sage text values use `#2B746A` (5.11:1 on ivory) instead of the old `#62A49B` (2.66:1).
- Footer/secondary gold text uses `#7A5F33` (5.54:1) instead of the old `#8C7350` (4.15:1).
- `#B59B63` / `#62A49B` stay as decorative strokes and fills only.
