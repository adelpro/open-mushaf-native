# iOS Simulator QA — 2026-12-17

## Build under test
- Commit: `a731985` (current `develop`)
- Build: EAS iOS simulator **development client** `550c913b-6173-4573-adcd-2aaca57612f3`
- EAS profile: `dev-simulator` (added to `eas.json`, uncommitted)
- Metro: `@expo/agent-cli start --tunnel` (Node heap raised to 8 GB after a 4 GB V8 OOM)

## Completed: iPhone 17 simulator (iOS 27.0)
All screenshots are @3x, 1206×2622, in `screenshots/ios-eas-simulator/iphone-17/`.

| File | What was verified |
| --- | --- |
| `01-launch.png` | First-run welcome / onboarding step 1 of 4, live Mushaf preview |
| `02-tutorial-riwaya.png` | Onboarding step 2 — riwaya selection (Hafs/Warsh) |
| `03-tutorial-appearance.png` | Onboarding step 3 — paper themes and reading mode |
| `04-tutorial-ready.png` | Onboarding step 4 — summary |
| `05-home-after-onboarding.png` | Home Mushaf page 1 (Al-Fatihah, Hafs Tajweed, paper theme) |
| `06-lists-index.png` | Index tab (الفهرس): Al-Juz / As-Suwar tabs, surah cards |
| `07-surah-alanam-banner.png` | Reader on Surah Al-An'am page 1 with reading-position banner |
| `08-more-menu.png` | More tab (المزيد): customization / content / support sections |
| `09-settings.png` | Settings screen (notifications, sliders, switches) |
| `10-settings-appearance.png` | Settings appearance section (theme, paper, high contrast) |
| `11-settings-dark.png` | Settings in dark appearance |
| `12-mushaf-dark.png` | Reader in dark appearance |

## Not completed: iPad (A16) and iPhone Duo
- iPad (A16) was booted on the remote runner and the build installed, but its dev-client load returned 502 after the first Metro process crashed with a JavaScript heap OOM. After restarting Metro with an 8 GB heap, the Expo Simulator session had been marked STOPPED.
- A fresh start attempt was rejected: **“Free plan CI/CD and Simulator 60 minute limit reached. … reset on January 1, 2027.”**
- iPhone Duo was never started because of the same quota block.
- No iPad or iPhone Duo screenshots are included.

## Observations
- Metro JS logs show non-blocking warnings: `navigation.canGoBack() was called during render`, `Sending onAnimatedValueUpdate with no listeners registered`, and `Detected multiple Jotai instances`.
- No app crash occurred on iPhone 17 during the captured flow.

## To finish iPad + iPhone Duo
Upgrade the EAS plan (or wait until 2027-01-01), or run the same build/scheme on a connected Mac:
```
eas simulator:start --platform ios --device "iPad (A16)" --type agent-device --build-id 550c913b-6173-4573-adcd-2aaca57612f3 --open-url "myapp://expo-development-client/?url=<metro-tunnel-url>" --name "Mushaf iPad QA"
eas simulator:start --platform ios --device "iPhone Duo" --type agent-device --build-id 550c913b-6173-4573-adcd-2aaca57612f3 --open-url "myapp://expo-development-client/?url=<metro-tunnel-url>" --name "Mushaf Duo QA"
```
