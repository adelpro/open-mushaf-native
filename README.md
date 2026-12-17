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
- **Offline Access** – Cache Quran pages and Tafseer data for full offline use.
- **Dynamic Tafseer Popups** – Resize Tafseer sections with drag gestures.
- **Optimized Image Loading** – Uses `expo-image` for efficient memory handling.
- **Home-screen Widgets** – Continue reading, reading position, and a quiet-emerald daily Wird widget (hero today ring with month and 90-day bars) on Android and iOS.
- **Live Lock Layer** – iOS Live Activity and a silent Android ongoing notification with RTL layouts and lock-screen visibility.
- **Foldable & Tablet Ready** – Full-height phone pages, and centered two-page book spreads on wide and foldable screens.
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
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/main-screen.png" alt="Main reading interface" width="250" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/dark-mode.png" alt="Dark mode" width="250" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/tafseer-popup.png" alt="Tafseer popup" width="250" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/sura-index.png" alt="Surah index" width="250" />
</div>

### Home-screen Widgets

<div align="center">
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/home-page1-continue-wird.png" alt="Continue reading and daily Wird widgets" width="260" />
  <img src="https://raw.githubusercontent.com/adelpro/open-mushaf-native/main/screenshots/widgets/home-page2-reading-position.png" alt="Reading position widget" width="260" />
</div>

Available on Android and iOS: a continue-reading card, a reading-position card, and a daily Wird card with one emerald today ring plus quiet month and 90-day progress rows. The reading notification also appears in the Android shade and on the lock screen.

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
