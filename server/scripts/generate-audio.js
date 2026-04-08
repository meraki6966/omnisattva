#!/usr/bin/env node
/**
 * Omnisattva — AI Voice Generation Script
 * ----------------------------------------
 * Converts all 15 practice guided scripts to MP3 audio using
 * the ElevenLabs API with the cloned voice (dMiCYmA9H5cgFC5Nvc56).
 *
 * Usage:
 *   cd server && node scripts/generate-audio.js           # skip existing files
 *   cd server && node scripts/generate-audio.js --force   # overwrite all files
 *
 * Requires ELEVENLABS_API_KEY in server/.env
 *
 * Output: client/public/audio/*.mp3
 * DB:     practices.audio_url updated to /audio/<slug>.mp3
 */

'use strict';

const path = require('path');
const fs   = require('fs');
const { Pool } = require('pg');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

// ── Config ────────────────────────────────────────────────────────────────────

const VOICE_ID      = 'dMiCYmA9H5cgFC5Nvc56';
const MODEL_ID      = 'eleven_monolingual_v1';  // English-only — prevents language switching artifacts
const OUTPUT_FORMAT = 'mp3_44100_128';
const RATE_LIMIT_MS = 3000;

const VOICE_SETTINGS = {
  stability:         0.75,  // Higher = fewer voice artifacts, more consistent delivery
  similarity_boost:  0.80,  // High fidelity to cloned voice
  use_speaker_boost: true,
  // Note: 'style' param is v2-only — omitted for monolingual_v1
};

const AUDIO_OUT_DIR = path.join(__dirname, '../../client/public/audio');
const API_KEY       = process.env.ELEVENLABS_API_KEY;
const DB_URL        = process.env.DATABASE_URL;
const FORCE         = process.argv.includes('--force') || process.argv.includes('-f');

// --slug <slug>  target a single practice by its filename slug (e.g. root-rise)
const SLUG_ARG = (() => {
  const idx = process.argv.findIndex(a => a.startsWith('--slug'));
  if (idx === -1) return null;
  const arg = process.argv[idx];
  return arg.includes('=') ? arg.split('=')[1] : process.argv[idx + 1];
})();

// ── Text Sanitization ─────────────────────────────────────────────────────────

/**
 * Sanitize raw script text before sending to ElevenLabs.
 * Replaces Unicode punctuation with ASCII equivalents, then strips any
 * remaining non-ASCII characters. This prevents the monolingual_v1 model
 * from switching languages mid-utterance when it encounters foreign characters.
 */
function sanitizeText(text) {
  // Replace Unicode punctuation with safe ASCII equivalents
  text = text.replace(/—/g, ', ');          // em dash → comma
  text = text.replace(/–/g, '-');           // en dash → hyphen
  text = text.replace(/…/g, '...');         // ellipsis char → three dots
  text = text.replace(/[""]/g, '"');        // smart quotes → straight quotes
  text = text.replace(/['']/g, "'");        // smart apostrophes → straight
  // Strip any remaining non-ASCII characters
  text = text.replace(/[^\x00-\x7F]/g, '');
  return text;
}

// ── Pause Injection ───────────────────────────────────────────────────────────

/**
 * Pre-process meditation script text to add natural pauses before sending
 * to ElevenLabs. ElevenLabs treats ellipsis (...) as a pause cue.
 *
 * Strategy:
 *  1. Long pause after the opening sentence (breath-in hook)
 *  2. Long pause (... ...) at every paragraph break
 *  3. Short pause (...) after every sentence-ending period
 *  4. Brief pause (:...) after colons that introduce instructions
 */
function addPauses(text) {
  // Step 1 — long pause after the very first sentence (opening hook ≈ 1–1.5s)
  const firstSentMatch = text.match(/\. [A-Z]/);
  if (firstSentMatch) {
    const idx = text.indexOf(firstSentMatch[0]);
    text = text.slice(0, idx + 1) + '\n\n' + text.slice(idx + 2);
  }

  // Step 2 — paragraph breaks → long pause using spaced pause markers
  text = text.replace(/\n\n/g, ' ... ... ');

  // Step 3 — sentence-ending period + space → add pause dots
  // Negative lookbehind prevents doubling existing ellipsis like "4..."
  text = text.replace(/(?<!\.)\. (?!\.)/g, '... ');

  // Step 4 — sentence-ending period + newline
  text = text.replace(/(?<!\.)\.\n/g, '... ');

  // Step 5 — sentence-ending period at absolute end of text
  text = text.replace(/(?<!\.)\.$/gm, '...');

  // Step 6 — colon before instructions → brief pause
  text = text.replace(/: (?!\.)/g, ', ... ');

  // Clean up accidental double spaces
  text = text.replace(/  +/g, ' ');

  return text.trim();
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function formatDuration(ms) {
  const s = Math.round(ms / 1000);
  return `${s}s`;
}

function bar(current, total, width = 20) {
  const filled = Math.round((current / total) * width);
  return '[' + '█'.repeat(filled) + '░'.repeat(width - filled) + ']';
}

// ── ElevenLabs API ────────────────────────────────────────────────────────────

async function generateSpeech(text) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=${OUTPUT_FORMAT}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key':   API_KEY,
      'Content-Type': 'application/json',
      'Accept':       'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id:       MODEL_ID,
      voice_settings: VOICE_SETTINGS,
    }),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const body = await response.json();
      detail = body?.detail?.message || body?.detail || JSON.stringify(body);
    } catch {
      detail = await response.text();
    }
    throw new Error(`ElevenLabs ${response.status}: ${detail}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

// ── Preflight ─────────────────────────────────────────────────────────────────

function preflight() {
  const errors = [];
  if (!API_KEY) errors.push('ELEVENLABS_API_KEY not set in server/.env');
  if (!DB_URL)  errors.push('DATABASE_URL not set in server/.env');
  if (!fs.existsSync(AUDIO_OUT_DIR)) {
    try { fs.mkdirSync(AUDIO_OUT_DIR, { recursive: true }); }
    catch (e) { errors.push(`Cannot create output dir: ${e.message}`); }
  }
  if (errors.length) {
    console.error('\n❌ Preflight failed:\n');
    errors.forEach(e => console.error(`   • ${e}`));
    process.exit(1);
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n╔═══════════════════════════════════════════╗');
  console.log('║   🌿 Omnisattva AI Voice Generation  🌊   ║');
  console.log('║      by Meraki is Love                     ║');
  console.log('╚═══════════════════════════════════════════╝\n');

  if (FORCE) console.log('  ⚡ --force mode: overwriting existing files\n');

  preflight();

  const pool = new Pool({ connectionString: DB_URL });

  let practices;
  try {
    const result = await pool.query(
      'SELECT id, title, text_content FROM practices WHERE is_active = true ORDER BY sort_order ASC'
    );
    practices = result.rows;
  } catch (err) {
    console.error(`❌ Database error: ${err.message}`);
    await pool.end();
    process.exit(1);
  }

  if (!practices.length) {
    console.log('No practices found.');
    await pool.end();
    return;
  }

  // Apply --slug filter if provided
  if (SLUG_ARG) {
    practices = practices.filter(p => slugify(p.title) === SLUG_ARG);
    if (!practices.length) {
      console.error(`❌ No practice found with slug "${SLUG_ARG}"`);
      console.error('   Available slugs: run without --slug to see all practices.');
      await pool.end();
      process.exit(1);
    }
    console.log(`  🎯 Targeting:     "${practices[0].title}" only\n`);
  }

  // Show estimate using processed text lengths
  const processed = practices.map(p => ({
    ...p,
    processedText: addPauses(sanitizeText(p.text_content)),
  }));
  const rawChars  = practices.reduce((s, p) => s + p.text_content.length, 0);
  const procChars = processed.reduce((s, p) => s + p.processedText.length, 0);

  console.log(`  🎙️  Voice ID:      ${VOICE_ID}`);
  console.log(`  🤖 Model:         ${MODEL_ID}`);
  console.log(`  📋 Practices:     ${practices.length}`);
  console.log(`  📝 Raw chars:     ${rawChars.toLocaleString()}`);
  console.log(`  📝 With pauses:   ${procChars.toLocaleString()} (+${(procChars - rawChars).toLocaleString()} pause markers)`);
  console.log(`  🎛️  Stability:     ${VOICE_SETTINGS.stability}`);
  console.log(`  📂 Output:        ${AUDIO_OUT_DIR}`);
  console.log('');

  const results   = { success: 0, skipped: 0, failed: 0, failedNames: [] };
  const startTime = Date.now();

  for (let i = 0; i < processed.length; i++) {
    const practice = processed[i];
    const slug     = slugify(practice.title);
    const filename = `${slug}.mp3`;
    const filepath = path.join(AUDIO_OUT_DIR, filename);
    const audioUrl = `/audio/${filename}`;
    const progress = bar(i, processed.length);

    console.log(`${progress} [${i + 1}/${processed.length}] ${practice.title}`);
    console.log(`              → ${filename}  (${practice.processedText.length} chars after pause injection)`);

    if (!FORCE && fs.existsSync(filepath)) {
      const sizeKB = (fs.statSync(filepath).size / 1024).toFixed(0);
      console.log(`              ⏭  Exists (${sizeKB} KB) — skipping  (use --force to overwrite)\n`);
      await pool.query('UPDATE practices SET audio_url = $1 WHERE id = $2', [audioUrl, practice.id]);
      results.skipped++;
      if (i < processed.length - 1) await sleep(300);
      continue;
    }

    const callStart = Date.now();

    try {
      const audioBuffer = await generateSpeech(practice.processedText);
      fs.writeFileSync(filepath, audioBuffer);

      const sizeKB  = (audioBuffer.length / 1024).toFixed(0);
      const elapsed = formatDuration(Date.now() - callStart);

      await pool.query('UPDATE practices SET audio_url = $1 WHERE id = $2', [audioUrl, practice.id]);

      console.log(`              ✅ ${sizeKB} KB  •  ${elapsed}\n`);
      results.success++;

    } catch (err) {
      console.error(`              ❌ ${err.message}\n`);
      results.failed++;
      results.failedNames.push(practice.title);
    }

    if (i < processed.length - 1) {
      process.stdout.write(`              ⏳ Waiting ${RATE_LIMIT_MS / 1000}s...`);
      await sleep(RATE_LIMIT_MS);
      process.stdout.write(' ready\n\n');
    }
  }

  // Summary
  const totalTime = formatDuration(Date.now() - startTime);
  console.log('═══════════════════════════════════════════════');
  console.log(`  ✅ Generated:  ${results.success}`);
  if (results.skipped > 0) console.log(`  ⏭  Skipped:   ${results.skipped}`);
  if (results.failed  > 0) {
    console.log(`  ❌ Failed:    ${results.failed}`);
    results.failedNames.forEach(n => console.log(`              • ${n}`));
  }
  console.log(`  ⏱️  Total time: ${totalTime}`);
  console.log('═══════════════════════════════════════════════\n');

  // Verification
  const { rows: updated } = await pool.query(
    "SELECT title, audio_url FROM practices WHERE audio_url LIKE '/audio/%' ORDER BY sort_order"
  );
  console.log(`🎵 ${updated.length}/15 practices with local audio_url:\n`);
  updated.forEach((p, idx) => {
    const fp     = path.join(AUDIO_OUT_DIR, path.basename(p.audio_url));
    const exists = fs.existsSync(fp);
    const size   = exists ? (fs.statSync(fp).size / 1024).toFixed(0) + ' KB' : '⚠ missing';
    console.log(`   ${String(idx + 1).padStart(2)}. ${p.title.padEnd(22)} ${size}`);
  });

  console.log('\n✨ Done.\n');
  await pool.end();
}

main().catch(err => {
  console.error('\n❌ Fatal:', err.message);
  process.exit(1);
});
