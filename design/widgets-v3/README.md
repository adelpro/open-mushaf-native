# Widget UI/UX concepts (v3 — modern layout, paper palette)

SVG mockups for the redesigned home-screen widgets. Same flat modern layout as v3 (no stars, no ornament lines), now using the app's paper palette: ivory backgrounds, white/cream surfaces, emerald primary, brass/gold accents.

Each SVG is self-contained: Tajawal (400/500/700), the surah calligraphy PNG and Phosphor icons are embedded, so it renders the same in a browser and in a design tool.

## Files

| File | Size | Purpose |
| --- | --- | --- |
| `overview.svg` | board | All widgets, light theme, on a dark wallpaper |
| `overview-dark.svg` | board | All widgets, dark theme |
| `continue-reading.svg` | 2×2 / systemSmall | Centred hero: calligraphy, emerald page circle inside a progress ring, caption pill |
| `reading-position.svg` | 4×2 / systemMedium | Soft paper bubble + page ring, calligraphy, hizb/juz pills, riwaya pill |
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

## Palette (paper tokens + contrast-safe shades)

Light:
- background ivory `#F9F6EF`, surfaces white `#FFFFFF` / cream `#FBF2E3` / pale sage `#E9F0EA`
- emerald `#1E5243` (8.30:1 on ivory), text `#2B2925`, muted `#726D60` (4.78:1)
- brass text `#7A5F33` (5.22:1 on cream), brass bars `#9C7C45`, decorative brass `#C2B280` / `#B59B63`
- ring track `#E2D9C5`, week track `#E5DFD2`, empty dot stroke `#C9BEA8`

Dark:
- background `#2E2E2E`, tiles `#35312A` / `#26332E`, emerald panel `#1E5243`
- accent `#62A49B`, gold `#C3BA97`, muted `#B9B6AE`, text `#EDEDED`
