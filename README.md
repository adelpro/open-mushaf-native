# Open-Mushaf Native – Modern Offline Quran Reader (React Native, Expo, PWA)

A **cross-platform Quran Mushaf app** built with **React Native**, **Expo**, and **TypeScript**.  
Supports **Android**, **iOS**, **Web**, and **macOS**, featuring **offline Quran reading**, **gesture navigation**,  
**dynamic Tafseer popups**, and **optimized image caching** for a smooth and immersive study experience.

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/design/banner/readme-hero.png"
  alt="Open Mushaf - Mubin banner" width="100%" />

**[▶ Watch the intro video](https://github.com/adelpro/open-mushaf-native/releases/download/media-assets/intro-landscape.mp4)** · [9:16 version](https://github.com/adelpro/open-mushaf-native/releases/download/media-assets/intro-vertical.mp4)
</div>

---

![GitHub Stars](https://img.shields.io/github/stars/adelpro/open-mushaf-native?style=social)
![GitHub Forks](https://img.shields.io/github/forks/adelpro/open-mushaf-native?style=social)
![GitHub Watchers](https://img.shields.io/github/watchers/adelpro/open-mushaf-native?style=social)
[![Twitter Follow](https://img.shields.io/twitter/follow/adelpro?style=social)](https://x.com/intent/follow?screen_name=adelpro)

[![CodeQL](https://github.com/adelpro/open-mushaf-native/actions/workflows/github-code-scanning/codeql/badge.svg)](https://github.com/adelpro/open-mushaf-native/actions/workflows/github-code-scanning/codeql)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/ee280dfe97634fa5b5afd85fc8652d85)](https://app.codacy.com/gh/adelpro/open-mushaf-native/dashboard?utm_source=gh&utm_medium=referral)

[![Release Notes](https://img.shields.io/github/release/adelpro/open-mushaf-native?style=flat-square)](https://github.com/adelpro/open-mushaf-native/releases)
[![Open Issues](https://img.shields.io/github/issues/adelpro/open-mushaf-native?style=flat-square)](https://github.com/adelpro/open-mushaf-native/issues)
![License](https://img.shields.io/github/license/adelpro/open-mushaf-native?style=flat-square)
![Supports Android, iOS, web, macOS and Windows](https://img.shields.io/badge/platforms-android%20%7C%20ios%20%7C%20web%20%7C%20macos%20%7C%20windows-lightgrey.svg)
![npm](https://img.shields.io/badge/npm-v20%2B-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=fff)
![Expo](https://img.shields.io/badge/Expo-1B1F23?logo=expo&logoColor=fff&style=flat)
![React Native](https://img.shields.io/badge/React%20Native-20232A?logo=react&logoColor=61DAFB)
![PWA](https://img.shields.io/badge/PWA-1B1F23?logo=pwa&logoColor=fff&style=flat)
![Jotai](https://img.shields.io/badge/Jotai-20232A?style=flat)

[![Athar](https://img.shields.io/static/v1?label=Athar&message=%F0%9F%8C%99&color=blue)](https://community.itqan.dev/d/255/11)

---

## Table of Contents

- [About](#about)
  - [Key Features](#key-features)
- [Demo](#demo)
- [Download](#download)
- [App Screenshots](#app-screenshots)
- [Home-screen Widgets](#home-screen-widgets)
- [Installation](#installation)
  - [Requirements](#requirements)
  - [Steps](#steps)
- [Contributing](#contributing)
- [Stargazers](#stargazers)
- [Acknowledgments](#acknowledgments)
- [License](#license)

---

## About

**Open-Mushaf Native** is a modern, minimalist Quran Mushaf built for seamless reading and Tafseer exploration.  
It emphasizes performance, offline access, and a distraction-free experience, powered by React Native and Expo.

### Key Features

- **Swipeable Navigation** – Move between pages smoothly with gestures.
- **Offline Access** – Cache Quran pages and **12 Tafseer books** for full offline use.
- **Dynamic Tafseer & Surah Info** – Long-press any word or ayah for word/ayah Tafseer and **Surah Info**, or explore **Arabic Surah Info for all 114 Surahs** directly from the Surah index.
- **Optimized Image Loading** – Uses `expo-image` for efficient memory handling.
- **Home-screen Widgets** – Continue reading, reading position, and a quiet-emerald daily Wird widget (hero today ring with month and 90-day bars) on Android and iOS.
- **Live Lock Layer** – iOS Live Activity and a silent Android ongoing notification with RTL layouts and lock-screen visibility.
- **3-Mode Book View (Tablet & Foldable Ready)** – Switch seamlessly between **Single Page**, **Double Page** (open-book spread), and **Mushaf + Tafseer** companion split view on wide, landscape, tablet, and foldable screens.
- **Lightweight State Management** – Powered by **Jotai** atoms.
- **Cross-Platform Ready** – One codebase for Android, iOS, Web, and macOS.

---

## Demo

[![Watch the demo](https://img.youtube.com/vi/SpqCVOhiVes/0.jpg)](https://www.youtube.com/watch?v=SpqCVOhiVes)

---

## Download

<div align="center">

<a href="https://play.google.com/store/apps/details?id=com.adelpro.openmushafnative" target="_blank">
  <img src="https://img.shields.io/badge/Google_Play-414141?style=for-the-badge&logo=google-play&logoColor=white" alt="Google Play Store" />
</a>

<a href="https://open-mushaf-native.web.app/" target="_blank">
  <img src="https://img.shields.io/badge/Web_App-4285F4?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Web App" />
</a>

<a href="https://github.com/adelpro/open-mushaf-native/releases/latest" target="_blank">
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="Get it on GitHub" />
</a>

</div>

---

## App Screenshots

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/main-screen.png" alt="Main reading interface" width="220" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/dark-mode.png" alt="Dark mode" width="220" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/tafseer-popup.png" alt="Tafseer popup" width="220" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/surah-info-sheet.png" alt="Arabic Surah Info sheet" width="220" />
</div>

### Book View & Split Tafseer (Tablet / Foldable)

On wide, landscape, tablet, and foldable screens, choose between **Single Page**, **Double Page** (open-book spread), and **Mushaf + Tafseer** (page on the left with a scrollable companion Tafseer pane on the right).

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/book-double-page.png" alt="Double-page open-book spread" width="460" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/book-split-tafseer.png" alt="Mushaf + Tafseer companion split view" width="460" />
</div>

### Home-screen Widgets

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-continue-reading.png" alt="Continue reading widget" width="200" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-daily-wird.png" alt="Daily Wird widget" width="360" />
</div>
<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-reading-position.png" alt="Reading position widget" width="360" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-wird-stats.png" alt="Wird statistics widget" width="360" />
</div>
<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/widget-mushaf-progress.png" alt="Mushaf progress widget" width="360" />
</div>

Available on Android and iOS in the paper palette: continue-reading, reading-position, daily Wird (today's ring with week dots), Wird statistics (30-day and 90-day bars), and Mushaf progress (page ring with juz and hizb bars). The reading notification also appears in the Android shade and on the lock screen.

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/live-notification-shade.png" alt="Reading notification in the Android shade" width="220" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/live-notification-lock.png" alt="Reading notification on the lock screen" width="220" />
</div>

See [the widget guide](docs/widgets.md) for details.

---

## Installation

### Requirements

- Node.js **v22+**
- Expo SDK **58+**

### Steps

```bash
git clone https://github.com/adelpro/open-mushaf-native.git
cd open-mushaf-native
yarn install
yarn expo start
```

## Contributing

Contributions are welcome

Please follow the [contribution guidelines](https://github.com/adelpro/open-mushaf-native/blob/main/CONTRIBUTING.md) and ensure **zero ESLint errors** before submitting a pull request.

## Stargazers

Thank you to everyone who supports the project 🌟

[![Stargazers repo roster for @adelpro/open-mushaf-native](https://reporoster.com/stars/adelpro/open-mushaf-native)](https://github.com/adelpro/open-mushaf-native/stargazers)

## Acknowledgments

Special thanks to the [ITQAN Community](https://community.itqan.dev) for their support and contribution to the Quran technology ecosystem.

<p align="center">
  <a href="https://itqan.dev">
    <img src="./assets/itqan-logo.svg" alt="ITQAN Community Logo" width="150" />
  </a>
</p>

## License

This project is licensed under the MIT License. See the
[LICENSE](https://github.com/adelpro/open-mushaf-native/blob/main/LICENSE) file
for more details.

---

Keywords: Quran App, Mushaf, React Native, Expo, Offline Quran, Tafseer, PWA, Islamic App
