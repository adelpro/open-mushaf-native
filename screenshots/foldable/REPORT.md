# Foldable view test report — open-mushaf-mubin-next

- **Commit:** `6803105` (`feat(foldable): add responsive layout and hinge posture effects`)
- **Device:** Android `Resizable` AVD (x86_64, API 36/Android 17, default 420 dpi)
- **Build:** debug dev-client APK (x86_64) + Metro; headless emulator (`-qt-hide-window`)
- **Date:** 2026-12-16
- **Screenshots:** 16 PNGs in this folder (12 reader captures + 4 onboarding captures)

## Test matrix and results

| # | State / command | Display | App size (dp) | Layout result | Screenshot |
|---|---|---|---|---|---|
| 1 | Unfolded, flat (`hinge-angle0 = 180`) | 1840×2208 portrait | 701×841 (medium, portrait) | Single page, page 2 (Al-Baqarah) | `01-unfolded-portrait-single-page.png` |
| 2 | Unfolded, tabletop portrait (`adb emu posture 2`, 90°) | 1840×2208 portrait | 701×841 | Single page + top cue `وضع الطاولة` | `02-unfolded-portrait-tabletop-cue.png` |
| 3 | Unfolded, flat landscape (`adb emu rotate`, 180°) | 2208×1840 landscape | 841×701 (expanded, width>height) | Two-page spread: page 1 right, page 2 left; thin divider | `03-unfolded-landscape-spread-flat.png` |
| 4 | Unfolded, tabletop landscape (90°) | 2208×1840 | 841×701 | Cue visible + dark/emphasized spine divider | `04-unfolded-landscape-tabletop-cue.png` |
| 5 | Tabletop, after 2.6 s cue timeout | 2208×1840 | 841×701 | Cue hidden, emphasized spine persists | `05-unfolded-landscape-tabletop-after-cue.png` |
| 6 | Back to flat (`adb emu posture 3`, 180°) | 2208×1840 | 841×701 | Cue absent, spine back to normal light line | `06-unfolded-landscape-flat-restored.png` |
| 7 | Folded cover display, landscape orientation after `adb emu fold` | 2092×1080 active (physical 1080×2092), hinge 0 | 797×411 (landscape) | Spread renders because width>height and ≥768 dp | `07-folded-cover-landscape-spread.png` |
| 8 | Folded + rotated to portrait (`adb emu fold`, `adb emu rotate`, ROTATION_0) | 1080×2092 portrait, hinge 0 | 411×797 (compact) | Single page, page 2 | `08-folded-compact-portrait-single-page.png` |
| 9 | Unfolded again after fold (`adb emu unfold`) | 1840×2208 portrait | 701×841 | Single page, same page 2 preserved | `09-unfolded-after-fold-restored.png` |
| 10 | Phone preset (`adb emu resize-display 0`) | 1080×2400, 420 dpi | 411×914 (compact) | Single page, page 2 | `10-phone-portrait-1080x2400.png` |
| 11 | Tablet landscape preset (`adb emu resize-display 2`) | 1920×1200, 240 dpi | 1280×800 (expanded) | Two-page spread pages 1–2 | `11-tablet-landscape-1920x1200.png` |
| 12 | Tablet portrait (`adb emu rotate`) | 1200×1920, 240 dpi | 800×1280 (medium, portrait) | Single page, page 2 | `12-tablet-portrait-1200x1920.png` |

## What works

- **Responsive breakpoints:** single-page below the spread threshold and in portrait; two-page spread only when width ≥ 768 dp and width > height. Verified at 411 dp (compact), 701 dp (medium), 797/800/841 dp and 1280 dp (expanded).
- **RTL spread order:** in spread mode page 1 (Al-Fatihah) renders on the right and page 2 (Al-Baqarah) on the left.
- **Hinge integration:** `expo-hinge` received `partiallyOpen` at 90° on Android, so the app reported tabletop posture; `fullyOpen` at 180° returned it to flat. At fold (0°) the effect stays inert as expected for Android's FoldingFeature API.
- **Tabletop cue:** `وضع الطاولة` appeared after posture became partially open and auto-dismissed after 2.6 s (screenshots 02, 04, 05).
- **Spine divider emphasis:** pixel sampling of the center divider at x=1103–1104 showed normal flat color `rgb(217,213,204)` on page background `rgb(247,242,232)`, changing to `rgb(123,121,116)` while half-opened, then reverting to `rgb(217,213,204)` after `posture 3` propagated.
- **Reading position preservation:** the open page (page 2, Al-Baqarah) stayed selected across fold/unfold, portrait/landscape rotation, phone/tablet resize, and the restored unfolded state. No crash or JS error occurred on these transitions.
- **Unit tests:** the branch's foldable utility suite passed on the host: 4 files, 13 tests (`foldablePosture`, `responsiveLayout`, `spreadLayout`, `mushafScale`).

## Issues and limitations observed

1. **Content redraw delay on resize/config change:** after fold/unfold, resize preset or rotation, the reader surface briefly went blank or showed a loading spinner, then redrew after roughly 10–20 s on this software-rendered debug emulator. The selected page survived. Worth re-checking on physical hardware/release to separate open-quran-view/WebView reload cost from emulator slowness.
2. **Resizable AVD fold rotation quirk:** `adb emu fold` activates the cover display at `2092×1080` landscape in this AVD (rotation retained), which legitimately triggers the two-page spread; an extra `adb emu rotate` gives the expected `1080×2092` portrait cover and compact single page. The app behaved purely on live dimensions as designed.
3. **Emulator hinge update lag:** `adb emu posture 2/3` returned immediately, but the FoldingFeature/sensor update reached the app a few seconds later, so cue/spine captures needed waiting ~3–4 s. `adb emu sensor set hinge-angle0 90` does not persist; use `posture`.
4. **Minor visual overlap (pre-existing):** the floating settings gear overlaps the surah header decoration on widths where the header reaches the screen edges (folded compact portrait screenshot 08; tablet screenshots 11–12). Not specific to the hinge logic, but visible in the new layouts.

## Reproduction commands

```powershell
adb emu resize-display 0    # phone 1080×2400
adb emu resize-display 1    # unfolded default size
adb emu resize-display 2    # tablet 1920×1200 @ 240 dpi
adb emu fold / unfold       # hinge 0 / 180
adb emu posture 2 / 3       # half-opened 90° / opened 180°
adb emu rotate              # rotate clockwise 90°
adb shell wm size
adb shell dumpsys window displays | Select-String "overrideConfig={1\.0"
adb shell screencap -p /sdcard/shot.png
adb pull /sdcard/shot.png .\screenshots\foldable\<name>.png
```

## Onboarding foldable screens (2026-12-22)

The replacement Arabic onboarding (`/tutorial`) was captured at the same foldable window sizes
used by the reader tests above. It switches from the stacked mobile collage to the wide hero at
600 dp, so both the folded cover display and the unfolded portrait/landscape states are covered.

| State | App size (dp) | Layout result | Screenshot |
| --- | --- | --- | --- |
| Folded cover display | 411×797 | Stacked collage, phone-style footer | `13-onboarding-folded-cover-discover.png` |
| Unfolded, portrait | 701×841 | Wide hero with unfolded-foldable screenshot | `14-onboarding-unfolded-portrait-discover.png` |
| Unfolded, landscape | 841×701 | Wide hero with foldable spread screenshot | `15-onboarding-unfolded-landscape-curated.png` |
| Unfolded, landscape (last slide) | 841×701 | Wide hero, "ابدأ القراءة" CTA | `16-onboarding-unfolded-landscape-delivered.png` |
