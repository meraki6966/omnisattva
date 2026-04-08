#!/usr/bin/env node
/**
 * Omnisattva — Copy Assets to Native Projects
 * ---------------------------------------------
 * Copies generated app icons and splash screens from client/public/
 * into the correct Capacitor native project directories for iOS and Android.
 *
 * Run AFTER generate-assets.js and BEFORE npx cap sync.
 *
 * Usage:
 *   cd server && node scripts/copy-assets.js
 *
 * Sources:
 *   client/public/app-icons/ios/          → 13 icon PNGs
 *   client/public/app-icons/android/      → 6 icon PNGs
 *   client/public/splash/ios/             → 1 splash PNG (2732x2732)
 *   client/public/splash/android/         → 5 splash PNGs
 *
 * Destinations:
 *   iOS icons:   client/ios/App/App/Assets.xcassets/AppIcon.appiconset/
 *   iOS splash:  client/ios/App/App/Assets.xcassets/Splash.imageset/
 *   Android icons:   client/android/app/src/main/res/mipmap-{density}/
 *   Android splash:  client/android/app/src/main/res/drawable-port-{density}/
 */

'use strict';

const path = require('path');
const fs   = require('fs');

// ── Paths ─────────────────────────────────────────────────────────────────────

const ROOT       = path.join(__dirname, '../..');
const CLIENT     = path.join(ROOT, 'client');
const CLIENT_PUB = path.join(CLIENT, 'public');

// Sources
const ICON_IOS_SRC     = path.join(CLIENT_PUB, 'app-icons/ios');
const ICON_AND_SRC     = path.join(CLIENT_PUB, 'app-icons/android');
const SPLASH_IOS_SRC   = path.join(CLIENT_PUB, 'splash/ios');
const SPLASH_AND_SRC   = path.join(CLIENT_PUB, 'splash/android');

// iOS destinations
const IOS_ICON_DST   = path.join(CLIENT, 'ios/App/App/Assets.xcassets/AppIcon.appiconset');
const IOS_SPLASH_DST = path.join(CLIENT, 'ios/App/App/Assets.xcassets/Splash.imageset');

// Android destinations
const AND_RES = path.join(CLIENT, 'android/app/src/main/res');

// ── iOS Icon Contents.json ────────────────────────────────────────────────────

// Complete icon set covering all iPhone and iPad idioms.
// Xcode 14+ also accepts a single universal 1024x1024 entry (already included).
const IOS_CONTENTS = {
  images: [
    // iPhone — notification (20pt)
    { filename: 'icon-20.png',   idiom: 'iphone', scale: '1x', size: '20x20'   },
    { filename: 'icon-40.png',   idiom: 'iphone', scale: '2x', size: '20x20'   },
    { filename: 'icon-60.png',   idiom: 'iphone', scale: '3x', size: '20x20'   },
    // iPhone — settings (29pt)
    { filename: 'icon-29.png',   idiom: 'iphone', scale: '1x', size: '29x29'   },
    { filename: 'icon-58.png',   idiom: 'iphone', scale: '2x', size: '29x29'   },
    { filename: 'icon-87.png',   idiom: 'iphone', scale: '3x', size: '29x29'   },
    // iPhone — spotlight (40pt)
    { filename: 'icon-40.png',   idiom: 'iphone', scale: '1x', size: '40x40'   },
    { filename: 'icon-80.png',   idiom: 'iphone', scale: '2x', size: '40x40'   },
    { filename: 'icon-120.png',  idiom: 'iphone', scale: '3x', size: '40x40'   },
    // iPhone — home screen (60pt)
    { filename: 'icon-120.png',  idiom: 'iphone', scale: '2x', size: '60x60'   },
    { filename: 'icon-180.png',  idiom: 'iphone', scale: '3x', size: '60x60'   },
    // iPad — notification (20pt)
    { filename: 'icon-20.png',   idiom: 'ipad',   scale: '1x', size: '20x20'   },
    { filename: 'icon-40.png',   idiom: 'ipad',   scale: '2x', size: '20x20'   },
    // iPad — settings (29pt)
    { filename: 'icon-29.png',   idiom: 'ipad',   scale: '1x', size: '29x29'   },
    { filename: 'icon-58.png',   idiom: 'ipad',   scale: '2x', size: '29x29'   },
    // iPad — spotlight (40pt)
    { filename: 'icon-40.png',   idiom: 'ipad',   scale: '1x', size: '40x40'   },
    { filename: 'icon-80.png',   idiom: 'ipad',   scale: '2x', size: '40x40'   },
    // iPad — home (76pt)
    { filename: 'icon-76.png',   idiom: 'ipad',   scale: '1x', size: '76x76'   },
    { filename: 'icon-152.png',  idiom: 'ipad',   scale: '2x', size: '76x76'   },
    // iPad Pro — home (83.5pt)
    { filename: 'icon-167.png',  idiom: 'ipad',   scale: '2x', size: '83.5x83.5' },
    // App Store / universal
    { filename: 'icon-1024.png', idiom: 'ios-marketing', scale: '1x', size: '1024x1024' },
  ],
  info: { author: 'xcode', version: 1 },
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function cp(src, dst) {
  const dir = path.dirname(dst);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(src, dst);
}

function rel(p) {
  return path.relative(ROOT, p);
}

function checkSrc(dir, label) {
  if (!fs.existsSync(dir)) {
    console.error(`❌ Source not found: ${rel(dir)}`);
    console.error(`   Run: cd server && node scripts/generate-assets.js`);
    process.exit(1);
  }
  console.log(`   ✓ ${label}: ${rel(dir)}`);
}

// ── iOS Icons ─────────────────────────────────────────────────────────────────

function copyIosIcons() {
  console.log('\n📱 Copying iOS icons...');

  const icons = [
    'icon-20.png', 'icon-29.png', 'icon-40.png', 'icon-58.png',
    'icon-60.png', 'icon-76.png', 'icon-80.png', 'icon-87.png',
    'icon-120.png', 'icon-152.png', 'icon-167.png', 'icon-180.png',
    'icon-1024.png',
  ];

  for (const name of icons) {
    const src = path.join(ICON_IOS_SRC, name);
    const dst = path.join(IOS_ICON_DST, name);
    if (!fs.existsSync(src)) {
      console.warn(`   ⚠ Missing: ${name} — skipping`);
      continue;
    }
    cp(src, dst);
    console.log(`   ${name}`);
  }

  // Write Contents.json
  const contentsPath = path.join(IOS_ICON_DST, 'Contents.json');
  fs.writeFileSync(contentsPath, JSON.stringify(IOS_CONTENTS, null, 2));
  console.log(`   Contents.json → written (${IOS_CONTENTS.images.length} entries)`);
}

// ── iOS Splash ────────────────────────────────────────────────────────────────

function copyIosSplash() {
  console.log('\n🍎 Copying iOS splash screens...');

  const src = path.join(SPLASH_IOS_SRC, 'splash-2732x2732.png');
  if (!fs.existsSync(src)) {
    console.warn('   ⚠ splash-2732x2732.png not found — skipping');
    return;
  }

  // The Capacitor Splash.imageset uses three filenames at 1x/2x/3x
  // All point to the same 2732x2732 image (universal full-res)
  const targets = [
    'splash-2732x2732-2.png',  // 1x scale slot
    'splash-2732x2732-1.png',  // 2x scale slot
    'splash-2732x2732.png',    // 3x scale slot
  ];

  for (const name of targets) {
    cp(src, path.join(IOS_SPLASH_DST, name));
    console.log(`   ${name}`);
  }

  console.log('   Contents.json — kept (Capacitor-managed)');
}

// ── Android Icons ─────────────────────────────────────────────────────────────

const ANDROID_ICON_MAP = [
  { src: 'icon-mdpi-48.png',      dir: 'mipmap-mdpi',     dst: 'ic_launcher.png' },
  { src: 'icon-hdpi-72.png',      dir: 'mipmap-hdpi',     dst: 'ic_launcher.png' },
  { src: 'icon-xhdpi-96.png',     dir: 'mipmap-xhdpi',    dst: 'ic_launcher.png' },
  { src: 'icon-xxhdpi-144.png',   dir: 'mipmap-xxhdpi',   dst: 'ic_launcher.png' },
  { src: 'icon-xxxhdpi-192.png',  dir: 'mipmap-xxxhdpi',  dst: 'ic_launcher.png' },
  // Round icon (same image — Android uses rounded clipping at the OS level)
  { src: 'icon-mdpi-48.png',      dir: 'mipmap-mdpi',     dst: 'ic_launcher_round.png' },
  { src: 'icon-hdpi-72.png',      dir: 'mipmap-hdpi',     dst: 'ic_launcher_round.png' },
  { src: 'icon-xhdpi-96.png',     dir: 'mipmap-xhdpi',    dst: 'ic_launcher_round.png' },
  { src: 'icon-xxhdpi-144.png',   dir: 'mipmap-xxhdpi',   dst: 'ic_launcher_round.png' },
  { src: 'icon-xxxhdpi-192.png',  dir: 'mipmap-xxxhdpi',  dst: 'ic_launcher_round.png' },
];

function copyAndroidIcons() {
  console.log('\n🤖 Copying Android icons...');

  const seen = new Set();
  for (const { src: srcFile, dir, dst } of ANDROID_ICON_MAP) {
    const src = path.join(ICON_AND_SRC, srcFile);
    const dst_ = path.join(AND_RES, dir, dst);
    if (!fs.existsSync(src)) {
      console.warn(`   ⚠ Missing: ${srcFile} — skipping`);
      continue;
    }
    cp(src, dst_);
    const key = `${dir}/${dst}`;
    if (!seen.has(key)) {
      console.log(`   ${dir}/${dst}`);
      seen.add(key);
    }
  }
}

// ── Android Splash ────────────────────────────────────────────────────────────

const ANDROID_SPLASH_MAP = [
  { src: 'splash-480x800.png',   dir: 'drawable-port-mdpi'    },
  { src: 'splash-720x1280.png',  dir: 'drawable-port-hdpi'    },
  { src: 'splash-960x1600.png',  dir: 'drawable-port-xhdpi'   },
  { src: 'splash-1280x1920.png', dir: 'drawable-port-xxhdpi'  },
  { src: 'splash-1440x2560.png', dir: 'drawable-port-xxxhdpi' },
  // Also replace the default drawable/splash.png with the highest res version
  { src: 'splash-1440x2560.png', dir: 'drawable'              },
];

function copyAndroidSplash() {
  console.log('\n🤖 Copying Android splash screens...');

  for (const { src: srcFile, dir } of ANDROID_SPLASH_MAP) {
    const src = path.join(SPLASH_AND_SRC, srcFile);
    if (!fs.existsSync(src)) {
      console.warn(`   ⚠ Missing: ${srcFile} — skipping`);
      continue;
    }
    const dst = path.join(AND_RES, dir, 'splash.png');
    cp(src, dst);
    console.log(`   ${dir}/splash.png`);
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

function main() {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   🌿 Omnisattva Copy Assets to Native 🌊  ║');
  console.log('║      by Meraki is Love                     ║');
  console.log('╚═══════════════════════════════════════════╝');

  // Preflight checks
  console.log('\n📋 Checking sources...');
  checkSrc(ICON_IOS_SRC,   'iOS icons');
  checkSrc(ICON_AND_SRC,   'Android icons');
  checkSrc(SPLASH_IOS_SRC, 'iOS splash');
  checkSrc(SPLASH_AND_SRC, 'Android splash');

  if (!fs.existsSync(IOS_ICON_DST)) {
    console.error(`\n❌ iOS native project not found. Run: cd client && npx cap add ios`);
    process.exit(1);
  }
  if (!fs.existsSync(AND_RES)) {
    console.error(`\n❌ Android native project not found. Run: cd client && npx cap add android`);
    process.exit(1);
  }

  copyIosIcons();
  copyIosSplash();
  copyAndroidIcons();
  copyAndroidSplash();

  console.log('\n═══════════════════════════════════════════════');
  console.log('  ✅ Assets copied to native projects');
  console.log('  📱 iOS:     client/ios/App/App/Assets.xcassets/');
  console.log('  🤖 Android: client/android/app/src/main/res/');
  console.log('═══════════════════════════════════════════════');
  console.log('\nNext step: cd client && npx cap sync\n');
}

main();
