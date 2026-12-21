# Widget UI/UX concepts (v3 — modern emerald)

SVG mockups for the redesigned home-screen widgets. This replaces the rejected paper/ornament direction (v2, commit ee730e3). No star or brass ornament: flat surfaces, soft mint/amber tiles, emerald hero panel, rings, week dots and progress bars.

Each SVG is self-contained: Tajawal (400/500/700), the surah calligraphy PNG and Phosphor icons are embedded, so it renders the same in a browser and in a design tool.

## Files

| File | Size | Purpose |
| --- | --- | --- |
| `overview.svg` | board | All widgets, light theme, on a dark wallpaper |
| `overview-dark.svg` | board | All widgets, dark theme |
| `continue-reading.svg` | 2×2 / systemSmall | Centred hero: calligraphy, emerald page circle inside a progress ring, caption pill |
| `reading-position.svg` | 4×2 / systemMedium | Soft mint bubble + page ring, calligraphy, hizb/juz pills, riwaya pill |
| `daily-wird.svg` | 4×2 / systemMedium | Emerald hero panel with ring + goal, 7-day dots strip + weekly bar |
| `daily-wird-zero.svg` | 4×2 / systemMedium | Daily Wird empty / start state (0%) |
| `wird-stats.svg` | 4×2 / systemMedium | Separate statistics widget: آخر 30 يومًا / آخر 90 يومًا with bars and days read |
| `mushaf-progress.svg` | 4×2 / systemMedium | Separate progression widget: completion ring + juz/hizb bars |

Every widget also has a `-dark.svg` variant.

## Sample data used

- Page 53 → Surah Aal-Imran (`سورة آل عمران`), hizb 6, juz 3, riwaya Hafs.
- Daily wird: 1 of 2 hizbs completed (50%), week strip 4 of 7 days.
- `wird-stats`: last 30 days 37% / 11 days, last 90 days 62% / 56 days.
- `mushaf-progress`: 53 of 604 pages (8.8%), juz 3 of 30, hizb 6 of 60.

Arabic counts use `utils/arabicPlural.ts` (`formatArabicCount` + `ARABIC_NOUNS`) in the planned implementation, e.g. `حزب واحد`, `حزبان`, `4 أيام`, `11 يومًا`, `56 يومًا`, `53 صفحة`, `604 صفحات`.

## Palette notes (light theme contrast)

- Emerald text `#1C5245` on ivory `#F7F4EC` (8.16:1) and on white (8.97:1).
- Amber text/bar `#965B16` / `#A66B22` on `#FBF2E3` (4.97:1+).
- Muted text `#65736D` on ivory (4.52:1) and white (4.97:1).
- Dark mode uses bright mint `#7AC7B1`, sand `#F3D9A4` and amber `#E0B074`; the small widget page circle uses the deep panel `#1E5547` so white `53` stays readable.
