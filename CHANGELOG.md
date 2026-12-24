# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [7.0.2] - 2026-12-24

### Added

- Expo Widgets integration on Android and iOS with three home-screen widgets: **Continue Reading**, **Reading Position**, and **Daily Wird**
- Quiet-emerald Daily Wird widget with one hero ring for today and compact month and 90-day capsule progress rows (Android and iOS parity)
- Bare Phosphor icons (BookBookmark, Drop, ArrowLeft), the app icon mark, and pre-rendered surah calligraphy glyphs in widgets
- iOS Live Activity and Android persistent ongoing notification for the live reading/wird progress layer, controlled by a new Settings toggle
- Widget artwork pipeline that copies shared icons and surah glyphs into `widgetsDirectory`, plus app-rendered multi-ring PNGs for an exact cross-platform ring design
- Branded widget-picker preview images for all three Android widgets via a local config plugin
- Widget snapshot tests and PNG ring-renderer tests
- **3-mode Book View (`bookViewMode`)** for wide/landscape/tablet/foldable screens: `صفحة واحدة` (`single`), `صفحتان` (`double` open-book spread), and `مصحف + تفسير` (`tafseer` — Mushaf page on the left with a scrollable companion Tafseer pane on the right), switchable from both Settings (`وضع عرض الكتاب`) and the reader `المزيد` bottom sheet (`عرض الكتاب`)
- **Arabic Surah Info for all 114 Surahs** (`assets/quran-metadata/shared/surah-info-ar.json`, sourced from QUL chapters metadata and Al-Bitaqat), accessible from both the `(i)` info button on every Surah card (`SurahInfoSheet`) and the `عن السورة` tab inside Tafseer and the split pane
- Shared Arabic singular/dual/plural formatting helper (`utils/arabicPlural.ts`) applied across `SurahInfoSheet`, `SurahCard`, downloads, and daily tracker
- Added `yarn android:test-pages` (`scripts/test-mushaf-pages.mjs`) to capture key Mushaf pages on a connected Android emulator for visual layout regression checks

### Changed

- Replaced the legacy `react-native-android-widget` implementation with `expo-widgets` 58.x, including an SDK 58 config plugin setup
- Reworked widget layouts for RTL alignment, light/dark palettes, and the new ivory/emerald card design
- Redesigned the Android reading notification as a compact RTL ongoing notification on a silent, lock-screen-visible channel, with a dedicated tight white notification icon and trimmed widget app-icon badges
- Upgraded `open-quran-view` to `1.0.0-rc.6` from npm (incorporates the upstream React Native `baseFontSize` divisor fix `1.7 -> 1.42`) and removed the local font-size patch from `scripts/patch-open-quran-view.mjs`
- Upgraded `open-quran-view` to `1.0.0-rc.7` from npm with the surah-header theme, optical centring, and QUL fallback fixes upstreamed; removed `scripts/patch-open-quran-view.mjs` and the `postinstall` hook
- Upgraded `open-quran-view` to `1.0.0-rc.8` from npm with the Android word-clipping, Page 603 ellipsis overflow, surah-header height (`1.8 -> 1.35`), and horizontal padding (`0.08 -> 0.065`) fixes upstreamed; removed `scripts/patch-open-quran-view.mjs` and the `postinstall` hook
- Upgraded `open-quran-view` to `1.1.0-rc.2` from npm with Web/HTTP `pack.zip` loading, contiguous verse highlighting, synchronous page/global-font/`fitScale` caching (width-keyed with non-poisoning partial fallback), and `prefetchPage` upstreamed; removed `scripts/patch-open-quran-view.mjs` and the `postinstall` hook
- Upgraded `open-quran-view` to `1.1.0-rc.3` from npm with the controlled `selectedWordId` RN prop, replacing the local page-remount workaround for clearing word selection
- Foldable spreads now fill the available height and centre the two pages as an open book; multi-surah pages no longer clip glyphs
- Refined the Surah Info sheet header with a calm editorial header and 3-column metadata strip, and removed the top ayah tag strip from the companion Tafseer split pane
- Refreshed documentation pages (`README.md`, `CHANGELOG.md`, `mushaf_interface.md`, `tafseer.md`, `lists.md`, `settings.md`, `top_menu.md`) and screenshots for double-page spread, Mushaf + Tafseer split view, Arabic Surah Info sheet, and Settings
- Widget updates now sync automatically from page, riwaya, wird, theme, and live-layer changes

### Fixed

- Cleared the selected Mushaf word highlight when the tafseer popup closes (`OpenQuranViewRN` now receives a controlled `selectedWordId`)
- Corrected the surah calligraphy glyph to match the current surah (for example, page 57 now shows the Surah 3 / آل عمران glyph instead of the Surah 57 glyph)
- Fixed Settings selector rows where the selected value overlapped the row title (`app/(tabs)/(more)/settings.tsx`)
- Removed the obsolete Khatm widget, which had no corresponding in-app feature
- Fixed stale copied widget artwork by using versioned filenames for the new bare icon assets

## [6.0.0-athar] - 2026-06-22

### Added

- **First public iOS App Store release** — Open Mushaf is now available on the Apple App Store as a universal iPhone and iPad app
- iOS build profiles (`preview` and `production`) in `eas.json` for internal TestFlight and store distribution
- iOS production build & submit pipeline (`eas build -p ios --profile production` and `eas submit -p ios`)
- iOS bundle identifier `com.adelpro.openmushafnative` and supporting Info.plist entries (`ITSAppUsesNonExemptEncryption`, audio background mode)
- iPad support (`supportsTablet: true`) so the Mushaf layout adapts to larger screens
- App Store Connect metadata: privacy policy URL, App Privacy questionnaire answers, support URL, and marketing URL
- Localized store listing assets (screenshots, app icon, and promotional text) for the App Store review and storefront

### Changed

- Hardened iOS release configuration (`requireFullScreen`, audio background mode, encryption disclosure) to satisfy App Review guidelines
- Tuned iOS build settings (deployment target, Hermes JS engine, new architecture flag) for App Store compliance
- Refined iOS-specific gestures, safe-area insets, and edge-to-edge layout for the production build
- Aligned `app.json` `version` with the public release number on the App Store

### Fixed

- Resolved iOS-only build warnings and runtime issues surfaced during TestFlight validation
- Fixed iOS safe-area insets, RTL alignment, and back-button labels on physical devices
- Fixed What's New modal layout and platform-specific changelog rendering on iOS

## [5.2]

### Added

- Interactive reading progress chart with daily and weekly metrics tracking (Pages / Hizbs) and selectable tracking periods (7, 30, 90 days)
- Monthly grouping for the 90-day chart so longer tracking periods stay readable
- Locale-aware digit and month-name formatting in the reading chart (Arabic-Indic / Persian / Western digits based on the device locale)
- Dev-only mock data fallback so the reading chart renders in Expo Go (where MMKV cannot load) without overriding real history
- Tracking records distinction: differentiate "no record yet" days from "read 0" days in chart calculations and visuals
- `trackingStartedAt` caption so users who haven't filled the full window know the chart isn't missing data

### Changed

- Optimized reading chart UI: styled both metric selectors (Pages/Hizbs) and daily/weekly togglers with symmetric, equal-width outlined buttons
- Simplified reading statistics layout by removing period-over-period comparison text
- Cleaned up daily progress tracking math and improved Arabic pluralization logic for fractional hizb counts
- Reading chart now uses an "effective" daily average that only divides by days with a record, so recent starters aren't diluted by untracked days
- Chart x-axis labels now render as day ranges ("D-D") with a secondary month label on month boundaries and a partial-bucket caption for incomplete trailing weeks/months

### Fixed

- Fixed unselictable disabled option in hizb notification settings
- Fixed riwaya default mismatch: settings selector showed 'hafs' but the app loaded 'warsh' metadata on a fresh install
- Fixed SegmentedControl internal state not syncing with `initialSelectedIndex` prop changes from the underlying atom
- Fixed x-axis day names visibility on the 7-day chart by dynamically centering and expanding label containers to prevent Arabic weekday text truncation
- Fixed Feather icon color in the tracker reset button and set a transparent background on the tracker layout
- Fixed iOS keyboard covering the Send button on the Contact page by wrapping the form in `KeyboardAvoidingView` and `ScrollView`
- Fixed page-flip sound playing only once on iOS by calling `seekTo(0)` before `play()` (expo-audio does not auto-rewind after playback)
- Fixed Android reminders not triggering — added missing `POST_NOTIFICATIONS` permission required on Android 13+ (API 33+) for notification runtime permission
- Added `SCHEDULE_EXACT_ALARM` permission to Android configuration for precise reminder scheduling on Android 12+

## [5.1.0-athar] - 2026-03-20

### Changed

- Upgrade quran search engine package to the athar version

### Fixed

- Android safe area inset
- Reading chart eastern numbers

## [5.0.0-athar] - 18-03-2026

## Added

- Tutorial & Safe Area Fixes
- Standardize Error Messages
- Type Consolidation & UI Refinement
- Add Default Parameter Values to Prevent Undefined Behavior
- Add JSDoc Documentation
- Standardize camelCase naming in tracker.tsx and MushafPage.tsx
- Search Component UX Improvements & Debounce Loading States
- Standardize Component and hook Exports
- Haptic Feedback
- Add Reading Chart with Historical Tracking & Pages/Hizbs Toggle
- Add ErrorBoundary Component & Base Error Logger
- Add Rate on Store button to Settings
- Add accessibility labels and hints to interactive elements for screen reader support
- Add empty state illustration for no results

## Fixed

- iOS Edge-to-Edge Support, Safe Area Optimization, and RTL Alignment
- Update pan gesture constants, add sensitivity settings, and fix navigation glitch
- Changelog modal RTL alignment and semantic list structure
- Address PR review feedback for reminders feature
- Platform-specific changelogs, RTL and safe area for What's New modal
- Remove duplicated thumn entry in mushaf-elmadina-warsh-azrak
- Use iOS safe area inset instead of hardcoded top margin
- Replace raw route names in back button labels
- Add accessibility labels to icon-only buttons
- iOS physical device QA audit, closes #24
- Issue 41

## Changed

- Type Consolidation & UI Refinement

## [4.3.0] - 2025-??-??

### Fixed

- now the data in the android widget is correctly synced with the app

### Security

## [4.2.0] - 2025-??-??

### Added

- add Android widget

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [4.0.0] - 2025-??-??

### Added

### Changed

### Deprecated

### Removed

- removed riwaya warsh mujawad from el maarifah (because of copyright)

### Fixed

### Security

## [3.7.0] - 2025-??-??

### Added

- Add new mushaf riwaya warsh mujawad from el maarifah
- Add besmala aya count to mushaf specs
- Add slides presentation (our story)

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [3.6.1] - 2025-??-??

### Added

- Add Swipe navigation to the tutorial screen

### Changed

### Deprecated

### Removed

### Fixed

- fixed migration error from b3.6.0 (expo sdk 53)

### Security

## [3.5.2] - 2025-??-??

### Added

- Add share button

### Changed

- Updated Colors.ts with new primary, secondary, and accent colors

### Deprecated

### Removed

### Fixed

- Fix Tafseer popup scroll issue

### Security

## [3.5.1] - 2025-??-??

### Added

### Changed

- clean-up multiple unused packages

### Deprecated

### Removed

### Fixed

- Update metro.config to fix build error from b3.5.0

### Security

## [3.5.0] - 2025-??-??

### Added

### Changed

- Migrate to Expo SDK 53
- Migrate from expo-av to expo-audio (End of support)
- Migrate from Recoil to Jotai (end of support)
- Migrate from @react-native-community/slider to react-native-awesome-slider
- Update @gorhom/bottom-sheet
- Update react-native-safe-area-context

### Deprecated

### Removed

### Fixed

### Security

## [3.4.1] - 2025-??-??

### Added

### Changed

- Add a max width to the bottom menu

### Deprecated

### Removed

### Fixed

- Minor UI and logics fix in the service-worker
- Minor errors in the bottom menu icons
- Minor errors in the reading top banner save button

### Security

## [3.4.0] - 2025-??-??

### Added

- Add Yandex verification file for domain ownership
- Add IndexNow protocol to the web version
- Add 'Asbab Nozool from el-wahidi'
- Add 'tafseer wasseet'
- Add 'tafseer tanweer'

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [3.3.0] - 2025-??-??

### Added

- Add collapsible functionality to Reading Position Banner
- Add documentations website

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [3.2.9] - 2025-??-??

### Added

### Changed

- Add a quran metadata json file management system

### Deprecated

### Removed

- Remove the react-native-toast-message package

### Fixed

### Security

## [3.2.8] - 2025-??-??

### Added

- Add Reading Tracker feature (daily)
- Add surah name, current juz and juz progress in the top menu

### Changed

- Refactor the navigation lists ui/uix

### Deprecated

### Removed

### Fixed

### Security

## [3.2.6] - 2025-??-??

### Added

- Add SEO optimization with Open Graph and Twitter card support
- Add PWA support

### Changed

- Web improved offline capabilities

### Deprecated

### Removed

### Fixed

### Security

## [3.2.5] - 2025-??-??

### Added

- Add advanced search option using fuse.js

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [3.2.4] - 2025-??-??

### Added

- Add preload system to speedup mushaf navigation
- Implement web deployment support (Firebase Hosting)

### Changed

### Deprecated

### Removed

### Fixed

### Security
