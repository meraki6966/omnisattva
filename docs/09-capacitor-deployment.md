# Omnisattva — Capacitor Deployment
**Phase 9: iOS & Android Native Builds**
*Completed: April 6, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

Omnisattva is wrapped with Capacitor 8, targeting iOS 14+ and Android 7+. The production React/Vite app is bundled into native Xcode and Android Studio projects with full native plugin support.

---

## Platform Configuration

| Setting | Value |
|---|---|
| App ID | `com.merakiislove.omnisattva` |
| App Name | `Omnisattva` |
| Web Directory | `dist` |
| Capacitor Version | `8.3.0` |
| iOS Target | iOS 14+ |
| Android Target | Android 7.0 (API 24)+ |

### Installed Plugins

| Plugin | Version | Purpose |
|---|---|---|
| `@capacitor/splash-screen` | 8.0.1 | Branded launch screen control |
| `@capacitor/status-bar` | 8.0.2 | Status bar color + style |
| `@capacitor/haptics` | 8.0.2 | Tactile feedback on interactions |
| `@capacitor/keyboard` | 8.0.2 | Keyboard show/hide management |
| `@capacitor/push-notifications` | 8.0.3 | OS-level push token registration |
| `@capacitor/local-notifications` | 8.0.2 | Daily reminder scheduling |

---

## Daily Development Workflow

### After any code change:

```bash
cd client
npm run build        # TypeScript compile + Vite bundle → dist/
npx cap sync         # Copy dist/ + plugin updates into native projects
```

### Open in Xcode (iOS):

```bash
cd client
npx cap open ios
```

Requires: Xcode 15+ installed on macOS.

### Open in Android Studio (Android):

```bash
cd client
npx cap open android
```

Requires: Android Studio Hedgehog or later.

---

## Project Structure

```
client/
├── dist/                          # Vite production build (source for native)
├── capacitor.config.ts            # Capacitor configuration
├── ios/
│   └── App/
│       └── App/
│           ├── Assets.xcassets/
│           │   ├── AppIcon.appiconset/   # 13 icon PNGs + Contents.json
│           │   └── Splash.imageset/      # 3x splash PNG (2732×2732)
│           └── public/                   # Copied web assets
└── android/
    └── app/src/main/
        ├── assets/public/                # Copied web assets
        ├── AndroidManifest.xml
        └── res/
            ├── mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/
            │   ├── ic_launcher.png       # App icon per density
            │   └── ic_launcher_round.png # Round icon variant
            ├── drawable-port-{density}/
            │   └── splash.png            # Portrait splash per density
            └── values/
                ├── strings.xml           # app_name = "Omnisattva"
                ├── colors.xml            # Brand colors incl. splashBackground
                └── styles.xml            # AppTheme + NoActionBarLaunch
```

---

## App Icon & Splash Screen Assets

### Regenerating icons

If `icon.svg` or `splash.svg` changes:

```bash
# 1. Regenerate all PNGs
cd server && node scripts/generate-assets.js

# 2. Copy into native projects
node scripts/copy-assets.js

# 3. Sync
cd ../client && npx cap sync
```

### iOS icon sizes

All 13 PNGs are in `client/ios/App/App/Assets.xcassets/AppIcon.appiconset/`.
The `Contents.json` maps each size to the correct idiom and scale for Xcode.
Modern Xcode (14+) only requires the 1024×1024 `ios-marketing` entry — all other sizes are for backward compatibility.

### Android icon sizes

Icons are at `mipmap-{density}/ic_launcher.png` and `ic_launcher_round.png`.
The adaptive icon foreground (`ic_launcher_foreground.png`) is Capacitor's default — replace it with a custom foreground layer for full adaptive icon support.

---

## iOS Deployment — App Store

### Prerequisites

- Apple Developer account ($99/year)
- Mac with Xcode 15+
- Apple Distribution certificate
- Provisioning profile for `com.merakiislove.omnisattva`

### Steps

1. Open Xcode: `npx cap open ios`
2. In Xcode → Signing & Capabilities:
   - Team: your Apple Developer team
   - Bundle Identifier: `com.merakiislove.omnisattva`
   - Signing Certificate: Apple Distribution
3. Set Version and Build numbers in the General tab
4. Product → Archive
5. In the Organizer, click "Distribute App" → App Store Connect → Upload
6. In App Store Connect, create the app listing and submit for review

### iOS Info.plist entries to add in Xcode

For push notifications, Xcode automatically adds the entitlement when you enable the Push Notifications capability under Signing & Capabilities.

---

## Android Deployment — Play Store

### Prerequisites

- Google Play Developer account ($25 one-time)
- Android Studio
- Signing keystore file (generated once, keep forever)

### Generate signing keystore (first time only)

```bash
keytool -genkey -v \
  -keystore omnisattva-release.keystore \
  -alias omnisattva \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Store `omnisattva-release.keystore` securely — it cannot be regenerated.

### Configure signing in Android Studio

1. `npx cap open android`
2. Build → Generate Signed Bundle/APK
3. Select Android App Bundle (`.aab`) for Play Store
4. Point to your keystore, enter credentials
5. Build → release AAB produced at `android/app/release/`

### Play Store submission

Upload the AAB in Google Play Console → Create new release → Internal testing → Promote to production.

---

## Capacitor Config Reference

```typescript
// client/capacitor.config.ts
{
  appId: 'com.merakiislove.omnisattva',
  appName: 'Omnisattva',
  webDir: 'dist',
  server: {
    androidScheme: 'https',   // Required for Capacitor 5+ on Android
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2500,     // ms before auto-hide
      launchAutoHide: true,
      launchFadeOutDuration: 400,
      backgroundColor: '#F5F0E8',
      splashFullScreen: true,
      splashImmersive: true,        // hides status/nav bars during splash
      showSpinner: false,
      androidScaleType: 'CENTER_INSIDE',
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#F5F0E8',
    },
  },
}
```

---

## Android Manifest Permissions

`AndroidManifest.xml` includes:

```xml
<uses-permission android:name="android.permission.INTERNET" />
```

Push notifications (`@capacitor/push-notifications`) adds `POST_NOTIFICATIONS` automatically on Android 13+.

---

## Troubleshooting

| Issue | Fix |
|---|---|
| White screen on launch | Ensure `npm run build` ran before `npx cap sync` |
| Plugin not found | Run `npx cap sync` after installing a new `@capacitor/*` package |
| Icons not updating | Re-run `copy-assets.js`, then `npx cap sync`, then clean build in Xcode/AS |
| Splash not showing | Confirm `SplashScreen.show()` isn't being called with 0 duration |
| Android gradle error | `cd android && ./gradlew clean` then retry |
| iOS pod error | `cd ios/App && pod install` then reopen in Xcode |
