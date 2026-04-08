#!/usr/bin/env node
/**
 * Omnisattva — App Asset Generator
 * ----------------------------------
 * Exports app icons and splash screens to all required iOS and Android sizes.
 *
 * Usage:
 *   cd server && node scripts/generate-assets.js
 *
 * Sources:
 *   client/public/icon.svg    → app icons
 *   client/public/splash.svg  → splash screens
 *
 * Output:
 *   client/public/app-icons/ios/       (13 sizes + favicon)
 *   client/public/app-icons/android/   (6 sizes)
 *   client/public/splash/ios/          (1 universal size)
 *   client/public/splash/android/      (5 sizes)
 *   client/public/favicon.png          (32x32)
 */

'use strict';

const path  = require('path');
const fs    = require('fs');
const sharp = require('sharp');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

// ── Paths ─────────────────────────────────────────────────────────────────────

const ROOT       = path.join(__dirname, '../..');
const CLIENT_PUB = path.join(ROOT, 'client/public');

const ICON_SVG   = path.join(CLIENT_PUB, 'icon.svg');
const SPLASH_SVG = path.join(CLIENT_PUB, 'splash.svg');

const ICON_IOS_DIR     = path.join(CLIENT_PUB, 'app-icons/ios');
const ICON_ANDROID_DIR = path.join(CLIENT_PUB, 'app-icons/android');
const SPLASH_IOS_DIR   = path.join(CLIENT_PUB, 'splash/ios');
const SPLASH_AND_DIR   = path.join(CLIENT_PUB, 'splash/android');

// ── Size Definitions ──────────────────────────────────────────────────────────

const IOS_ICON_SIZES = [
  { size: 20,   name: 'icon-20.png' },
  { size: 29,   name: 'icon-29.png' },
  { size: 40,   name: 'icon-40.png' },
  { size: 58,   name: 'icon-58.png' },
  { size: 60,   name: 'icon-60.png' },
  { size: 76,   name: 'icon-76.png' },
  { size: 80,   name: 'icon-80.png' },
  { size: 87,   name: 'icon-87.png' },
  { size: 120,  name: 'icon-120.png' },
  { size: 152,  name: 'icon-152.png' },
  { size: 167,  name: 'icon-167.png' },
  { size: 180,  name: 'icon-180.png' },
  { size: 1024, name: 'icon-1024.png' },
];

const ANDROID_ICON_SIZES = [
  { size: 48,  name: 'icon-mdpi-48.png' },
  { size: 72,  name: 'icon-hdpi-72.png' },
  { size: 96,  name: 'icon-xhdpi-96.png' },
  { size: 144, name: 'icon-xxhdpi-144.png' },
  { size: 192, name: 'icon-xxxhdpi-192.png' },
  { size: 512, name: 'icon-playstore-512.png' },
];

const IOS_SPLASH_SIZES = [
  { width: 2732, height: 2732, name: 'splash-2732x2732.png' },
];

const ANDROID_SPLASH_SIZES = [
  { width: 480,  height: 800,  name: 'splash-480x800.png' },
  { width: 720,  height: 1280, name: 'splash-720x1280.png' },
  { width: 960,  height: 1600, name: 'splash-960x1600.png' },
  { width: 1280, height: 1920, name: 'splash-1280x1920.png' },
  { width: 1440, height: 2560, name: 'splash-1440x2560.png' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`  📁 Created: ${path.relative(ROOT, dir)}`);
  }
}

function kb(filepath) {
  try { return `${(fs.statSync(filepath).size / 1024).toFixed(0)} KB`; }
  catch { return '?'; }
}

// ── Icon Export ───────────────────────────────────────────────────────────────

async function exportIcons() {
  console.log('\n📱 Exporting iOS icons...');
  ensureDir(ICON_IOS_DIR);

  for (const { size, name } of IOS_ICON_SIZES) {
    const outPath = path.join(ICON_IOS_DIR, name);
    await sharp(ICON_SVG)
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toFile(outPath);
    console.log(`   ${String(size).padStart(4)}×${size}  →  ${name}  (${kb(outPath)})`);
  }

  console.log('\n🤖 Exporting Android icons...');
  ensureDir(ICON_ANDROID_DIR);

  for (const { size, name } of ANDROID_ICON_SIZES) {
    const outPath = path.join(ICON_ANDROID_DIR, name);
    await sharp(ICON_SVG)
      .resize(size, size)
      .png({ compressionLevel: 9 })
      .toFile(outPath);
    console.log(`   ${String(size).padStart(4)}×${size}  →  ${name}  (${kb(outPath)})`);
  }

  // Favicon (32×32 PNG)
  console.log('\n🌐 Exporting favicon...');
  const faviconPath = path.join(CLIENT_PUB, 'favicon.png');
  await sharp(ICON_SVG)
    .resize(32, 32)
    .png({ compressionLevel: 9 })
    .toFile(faviconPath);
  console.log(`   32×32  →  favicon.png  (${kb(faviconPath)})`);
}

// ── Splash Export ─────────────────────────────────────────────────────────────

async function exportSplash() {
  console.log('\n🍎 Exporting iOS splash screens...');
  ensureDir(SPLASH_IOS_DIR);

  for (const { width, height, name } of IOS_SPLASH_SIZES) {
    const outPath = path.join(SPLASH_IOS_DIR, name);
    await sharp(SPLASH_SVG)
      .resize(width, height, { fit: 'contain', background: '#EDE8DF' })
      .png({ compressionLevel: 7 })
      .toFile(outPath);
    console.log(`   ${width}×${height}  →  ${name}  (${kb(outPath)})`);
  }

  console.log('\n🤖 Exporting Android splash screens...');
  ensureDir(SPLASH_AND_DIR);

  for (const { width, height, name } of ANDROID_SPLASH_SIZES) {
    const outPath = path.join(SPLASH_AND_DIR, name);
    await sharp(SPLASH_SVG)
      .resize(width, height, { fit: 'contain', background: '#EDE8DF' })
      .png({ compressionLevel: 7 })
      .toFile(outPath);
    console.log(`   ${width}×${height}  →  ${name}  (${kb(outPath)})`);
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   🌿 Omnisattva Asset Generator  🌊       ║');
  console.log('║      by Meraki is Love                     ║');
  console.log('╚═══════════════════════════════════════════╝');

  // Preflight
  if (!fs.existsSync(ICON_SVG)) {
    console.error(`❌ icon.svg not found at: ${ICON_SVG}`);
    process.exit(1);
  }
  if (!fs.existsSync(SPLASH_SVG)) {
    console.error(`❌ splash.svg not found at: ${SPLASH_SVG}`);
    process.exit(1);
  }

  const start = Date.now();

  await exportIcons();
  await exportSplash();

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);

  const totalFiles =
    IOS_ICON_SIZES.length +
    ANDROID_ICON_SIZES.length +
    1 + // favicon
    IOS_SPLASH_SIZES.length +
    ANDROID_SPLASH_SIZES.length;

  console.log(`\n═══════════════════════════════════════════════`);
  console.log(`  ✅ ${totalFiles} files exported in ${elapsed}s`);
  console.log(`  📂 Icons:   client/public/app-icons/`);
  console.log(`  📂 Splash:  client/public/splash/`);
  console.log(`  🌐 Favicon: client/public/favicon.png`);
  console.log(`═══════════════════════════════════════════════\n`);
  console.log(`Next steps:`);
  console.log(`  iOS:     Copy ios/ icons to Xcode Assets.xcassets/AppIcon.appiconset/`);
  console.log(`           Copy splash/ios/ to Assets.xcassets/Splash.imageset/`);
  console.log(`  Android: Copy android/ icons to app/src/main/res/mipmap-*/ic_launcher.png`);
  console.log(`           Copy splash/android/ to app/src/main/res/drawable-*/`);
  console.log('');
}

main().catch(err => {
  console.error('\n❌ Fatal:', err.message);
  process.exit(1);
});
