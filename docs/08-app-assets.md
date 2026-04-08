# Omnisattva — App Assets & Privacy Policy
**Phase 8: Submission-Ready Assets**
*Completed: April 6, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

Three submission-ready assets were produced:
1. **App Icon** — SVG design exported to all required iOS and Android PNG sizes
2. **Splash Screen** — Branded launch screen exported to all required sizes, wired into Capacitor
3. **Privacy Policy** — GDPR/App Store-compliant policy as React page, static HTML, and linked from Auth and Profile pages

---

## App Icon

### Design Concept

The Omnisattva icon uses the app's earth-tone color palette to create a symbol that reads clearly at all sizes.

| Element | Description |
|---|---|
| Background | Cream gradient (`#FDFBF7` → `#EDE8DF`), rounded square |
| Outer ring | Ocean blue (`#6B8EAE`), stroke-width 28px at 512px baseline |
| Inner ring | Sage green (`#8B9E7C`), stroke-width 22px at 512px baseline |
| Sprout | Stem + two leaves (sage + ocean) rising from center |

The two concentric rings form a stylized **O** — the first letter of Omnisattva — while the sprout suggests growth, presence, and the natural world. The icon is legible at 20×20 (smallest iOS notification icon) and distinctive at 1024×1024 (App Store listing).

### Source File

`client/public/icon.svg` — 512×512 viewBox, optimized for sharp rendering at any rasterized size

### Export Script

**File:** `server/scripts/generate-assets.js`

**Run:**
```bash
cd server && node scripts/generate-assets.js
```

**Requires:** `sharp` package (`npm install sharp` in server directory)

### iOS Icon Sizes

| Size | Filename | Usage |
|---|---|---|
| 20×20 | `icon-20.png` | Notification icon |
| 29×29 | `icon-29.png` | Settings icon |
| 40×40 | `icon-40.png` | Spotlight |
| 58×58 | `icon-58.png` | Settings @2x |
| 60×60 | `icon-60.png` | Home screen |
| 76×76 | `icon-76.png` | iPad home |
| 80×80 | `icon-80.png` | Spotlight @2x |
| 87×87 | `icon-87.png` | Settings @3x |
| 120×120 | `icon-120.png` | Home @2x |
| 152×152 | `icon-152.png` | iPad @2x |
| 167×167 | `icon-167.png` | iPad Pro |
| 180×180 | `icon-180.png` | Home @3x |
| 1024×1024 | `icon-1024.png` | App Store |

**Output directory:** `client/public/app-icons/ios/`

**Xcode deployment:** Copy all files into `App/App/Assets.xcassets/AppIcon.appiconset/` and reference them in `Contents.json`.

### Android Icon Sizes

| Size | Filename | Density |
|---|---|---|
| 48×48 | `icon-mdpi-48.png` | mdpi |
| 72×72 | `icon-hdpi-72.png` | hdpi |
| 96×96 | `icon-xhdpi-96.png` | xhdpi |
| 144×144 | `icon-xxhdpi-144.png` | xxhdpi |
| 192×192 | `icon-xxxhdpi-192.png` | xxxhdpi |
| 512×512 | `icon-playstore-512.png` | Play Store listing |

**Output directory:** `client/public/app-icons/android/`

**Android deployment:** Copy icons to `android/app/src/main/res/mipmap-{density}/ic_launcher.png`.

### Web / PWA

- `client/public/favicon.png` — 32×32, referenced in `<head>` of `index.html`
- `client/public/icon.svg` — SVG favicon for modern browsers
- `client/public/manifest.json` — Web App Manifest with all icon sizes, brand colors, standalone display mode

---

## Splash Screen

### Design

`client/public/splash.svg` — 1024×1024 viewBox with:
- Cream radial gradient background matching the icon
- Omnisattva icon (concentric rings + sprout) centered at 60% height
- "Omnisattva" wordmark in Cormorant Garamond light
- "Clarity from the inside out" tagline in DM Sans
- Subtle sage divider line
- "by Meraki is Love" byline at bottom

### iOS Sizes

| Size | Filename | Usage |
|---|---|---|
| 2732×2732 | `splash-2732x2732.png` | Universal (all devices @2x) |

**Output directory:** `client/public/splash/ios/`

**Xcode deployment:** Copy to `Assets.xcassets/Splash.imageset/`. Set scale to "2x" in `Contents.json`.

### Android Sizes

| Size | Filename | Density |
|---|---|---|
| 480×800 | `splash-480x800.png` | mdpi |
| 720×1280 | `splash-720x1280.png` | hdpi |
| 960×1600 | `splash-960x1600.png` | xhdpi |
| 1280×1920 | `splash-1280x1920.png` | xxhdpi |
| 1440×2560 | `splash-1440x2560.png` | xxxhdpi |

**Output directory:** `client/public/splash/android/`

**Android deployment:** Copy to `android/app/src/main/res/drawable-{density}/splash.png`.

### Capacitor Configuration

`capacitor.config.ts` — SplashScreen plugin settings:
```typescript
SplashScreen: {
  launchShowDuration: 2500,
  launchAutoHide: true,
  launchFadeOutDuration: 400,
  backgroundColor: '#F5F0E8',
  splashFullScreen: true,
  splashImmersive: true,
  showSpinner: false,
  androidScaleType: 'CENTER_INSIDE',
}
```

### React Loading Screen

The `ProtectedRoute` loading state in `App.tsx` was updated to show a branded splash-equivalent screen:
- Inline SVG matching the icon design (no image dependency)
- App name + tagline in the Omnisattva typefaces
- "by Meraki is Love" byline
- Matches the native splash screen color and feel, making the transition seamless

---

## Privacy Policy

### Coverage

The privacy policy documents:
- **Collected:** email, display name, check-ins, journal entries, practice history, push tokens, streaks
- **Not collected:** location, contacts, camera/mic, health data, financial info
- **Storage:** encrypted PostgreSQL, bcrypt passwords, TLS transmission
- **Sharing:** none — data is never sold or shared with third parties
- **Third parties:** ElevenLabs (audio generation only, no user data sent)
- **User rights:** account deletion from Profile page removes all data immediately
- **Retention:** deleted on account deletion, no backup retention
- **Children:** 13+ only
- **Contact:** support@merakiislove.com
- **Effective date:** April 6, 2026

### Files

| File | Purpose |
|---|---|
| `client/src/pages/PrivacyPolicyPage.tsx` | In-app privacy policy page (React, uses design system) |
| `client/public/privacy.html` | Static HTML for App Store listing URL |

### Routing

- Route: `/privacy` — public (no auth required), added to `App.tsx`
- Nav excluded: `/privacy` added to `BottomNavWrapper` hide list

### Entry Points

- **AuthPage** — "Privacy Policy" text link below the sign-in form
- **ProfilePage** — "Privacy Policy" text link above the app version info

### App Store URL

The static `privacy.html` is served at `/privacy.html` when deployed. Use this URL in the App Store and Play Store privacy policy fields:

```
https://your-domain.com/privacy.html
```

---

## Asset Regeneration

To regenerate all icons and splash screens (e.g., after updating the SVG design):

```bash
cd server && node scripts/generate-assets.js
```

The script is idempotent and overwrites existing files. Source files must be present at:
- `client/public/icon.svg`
- `client/public/splash.svg`
