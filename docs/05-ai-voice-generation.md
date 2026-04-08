# Omnisattva — AI Voice Generation
**Phase 5: Cloned Voice Audio for Guided Practices**
*Completed: April 6, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

All 15 guided practice scripts are narrated by a cloned voice using ElevenLabs' text-to-speech API. The voice is a clone of the founder's (Meraki is Love) actual voice, making the app feel deeply personal and brand-authentic. A Node.js generation script queries the database, calls the ElevenLabs API for each practice, saves the MP3 files locally, and updates the database with the audio URLs — all in one run.

---

## Voice Cloning Approach

### Why Clone Instead of Use a Stock Voice

Stock TTS voices, even high-quality ones, feel transactional in a wellness context. A cloned founder's voice creates:
- **Brand authenticity** — users hear the creator, not a synthetic narrator
- **Consistency** — every practice has the same warm, familiar voice
- **Trust** — the spiritual intimacy of the app is reinforced by a real human presence

### ElevenLabs Voice Clone

ElevenLabs' Instant Voice Cloning creates a high-fidelity model from audio samples. The cloned voice is assigned a permanent Voice ID and accessible via the standard TTS API.

```
Voice ID:  dMiCYmA9H5cgFC5Nvc56
Model:     eleven_multilingual_v2
```

### Voice Settings — Meditation Optimized (v2)

```json
{
  "stability":         0.65,
  "similarity_boost":  0.80,
  "style":             0.45,
  "use_speaker_boost": true
}
```

| Parameter | Value | Reasoning |
|---|---|---|
| `stability` | 0.65 | Slightly lower than default = more natural variation in pacing and intonation. Produces a warmer, more human-feeling delivery than the rigid 0.75 setting. |
| `similarity_boost` | 0.80 | High fidelity to the original voice clone. Keeps the voice recognizably "you." |
| `style` | 0.45 | Higher expressiveness for emotional warmth. Requires v2 model. This setting gives the voice a gentle, caring quality appropriate for guided meditation. |
| `use_speaker_boost` | true | Enhances clarity and presence for voice clone models. |

---

## Pause Injection (v2 — Natural Pacing)

### The Problem

The first-generation audio sounded like one continuous reading — no breath between sentences, no space between paragraphs. Meditation audio requires deliberate pauses that mirror the breath rhythm the practice is guiding.

### The Solution

ElevenLabs treats ellipsis (`...`) as a natural pause cue. More dots = longer pause. Before sending text to the API, each practice script is passed through `addPauses()` — a text pre-processor that injects pause markers at structural boundaries.

### `addPauses()` Function

```javascript
function addPauses(text) {
  // 1. Long pause after the very first sentence (opening hook ≈ 1–1.5s)
  //    Finds the first ". [Capital]" and inserts a paragraph break
  const firstSentMatch = text.match(/\. [A-Z]/);
  if (firstSentMatch) {
    const idx = text.indexOf(firstSentMatch[0]);
    text = text.slice(0, idx + 1) + '\n\n' + text.slice(idx + 2);
  }

  // 2. Paragraph breaks → long pause (6 dots ≈ 1.5–2s)
  text = text.replace(/\n\n/g, '\n\n...... \n\n');

  // 3. Sentence-ending period + space → add pause dots
  //    Negative lookbehind prevents doubling existing "4..."
  text = text.replace(/(?<!\.)\. (?!\.)/g, '... ');

  // 4. Sentence-ending period + newline
  text = text.replace(/(?<!\.)\.\n/g, '...\n');

  // 5. Period at end of text
  text = text.replace(/(?<!\.)\.$/gm, '...');

  // 6. Colon before instructions → brief pause
  //    "Continue this pattern: Inhale" → "Continue this pattern:... Inhale"
  text = text.replace(/: (?!\.)/g, ':... ');

  return text.replace(/  +/g, ' ').trim();
}
```

### Pause Mapping

| Pattern | Replacement | Approx. Pause | Example |
|---|---|---|---|
| First sentence end | `.\n\n...... \n\n` | ~1.5–2s | Opening hook before body begins |
| Paragraph break `\n\n` | `...... ` | ~1.5–2s | Between practice sections |
| Sentence end `. ` | `... ` | ~0.4–0.6s | Between sentences |
| Colon `: ` | `:... ` | ~0.3–0.4s | Before breathing instructions |

### Character Overhead

The pause injection adds ~1,540 characters across all 15 practices (12,281 raw → 13,821 processed). This is a ~12.5% increase in billable character count.

### Audible Impact

The second-generation files are **30–50% larger** than the first because the audio actually contains silence (encoded silence in MP3, not just shorter text):

| Practice | v1 Size | v2 Size (with pauses) |
|---|---|---|
| Ocean Breath | 696 KB | 1,093 KB |
| Energy Scan | 899 KB | 1,254 KB |
| The Sacred Room | 881 KB | 1,134 KB |

The size increase reflects real audio duration — the pauses are encoded silence in the MP3 stream, not metadata.

---

## Generation Script

**File:** `server/scripts/generate-audio.js`

**Run:**
```bash
cd server
node scripts/generate-audio.js
```

### What It Does

1. Loads `ELEVENLABS_API_KEY` and `DATABASE_URL` from `server/.env`
2. Queries all 15 active practices from PostgreSQL (ordered by `sort_order`)
3. For each practice:
   - Slugifies the title to a clean filename (`Ocean Breath` → `ocean-breath.mp3`)
   - Skips the API call if the file already exists (safe to re-run)
   - POSTs `text_content` to the ElevenLabs TTS endpoint
   - Saves the returned MP3 binary to `client/public/audio/`
   - Updates `practices.audio_url = '/audio/filename.mp3'` in the database
   - Logs progress, file size, and elapsed time
   - Waits 3 seconds before the next call (rate limit respect)
4. Prints a final summary table: success count, any failures, total time

### Script Features

| Feature | Detail |
|---|---|
| **Idempotent** | Checks for existing file before calling API — re-run safe |
| **Error isolation** | One failed practice doesn't abort the rest |
| **Rate limiting** | 3s pause between calls, skipped after the last one |
| **Preflight checks** | Validates API key, DB URL, and output directory before any API calls |
| **DB sync** | Updates `audio_url` even on skip (ensures DB is consistent with disk) |
| **Verification** | Final query shows all practices with `/audio/` URLs and file sizes |

### ElevenLabs API Request

```
POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128

Headers:
  xi-api-key: <ELEVENLABS_API_KEY>
  Content-Type: application/json
  Accept: audio/mpeg

Body:
{
  "text": "<practice.text_content>",
  "model_id": "eleven_multilingual_v2",
  "voice_settings": {
    "stability": 0.75,
    "similarity_boost": 0.80,
    "style": 0.35,
    "use_speaker_boost": true
  }
}

Response: audio/mpeg binary (saved directly to disk)
```

### Output Format

`mp3_44100_128` — 44.1 kHz sample rate, 128 kbps bitrate, stereo. This is:
- High enough quality for meditation audio on headphones
- Small enough for mobile data use (~1 MB/minute)
- Universally supported by all browsers and Capacitor targets

### Generated Files

| # | Practice | Filename | Duration |
|---|---|---|---|
| 1 | Ocean Breath | `ocean-breath.mp3` | ~3 min |
| 2 | Box Breathing | `box-breathing.mp3` | ~2 min |
| 3 | Sunrise Breath | `sunrise-breath.mp3` | ~2.5 min |
| 4 | Root & Rise | `root-rise.mp3` | ~2 min |
| 5 | Five Senses Reset | `five-senses-reset.mp3` | ~2 min |
| 6 | Stone in the Stream | `stone-in-the-stream.mp3` | ~3 min |
| 7 | Inner Light | `inner-light.mp3` | ~3 min |
| 8 | The Sacred Room | `the-sacred-room.mp3` | ~3 min |
| 9 | Future Self | `future-self.mp3` | ~3 min |
| 10 | Morning Intention | `morning-intention.mp3` | ~2 min |
| 11 | Gratitude Flow | `gratitude-flow.mp3` | ~2 min |
| 12 | Evening Release | `evening-release.mp3` | ~2.5 min |
| 13 | Energy Scan | `energy-scan.mp3` | ~3 min |
| 14 | Hand Warmth | `hand-warmth.mp3` | ~2 min |
| 15 | Aura Cleanse | `aura-cleanse.mp3` | ~2.5 min |

**Estimated total audio:** ~37 minutes of guided content

---

## Audio Serving Architecture

### Development

Files are placed in `client/public/audio/`. Vite's dev server serves everything in `public/` as static assets at the root path:

```
client/public/audio/ocean-breath.mp3
→ http://localhost:5173/audio/ocean-breath.mp3
```

The AudioPlayer component receives `audio_url = '/audio/ocean-breath.mp3'` from the API and sets it as the `<audio src>`. The browser resolves the path relative to the React app's origin (`localhost:5173`), hitting Vite's static file server.

### Production

Vite copies `public/` verbatim into `dist/` during build:

```
npm run build
→ client/dist/audio/ocean-breath.mp3
```

When deployed (e.g., Vercel), the `dist/` directory is served as static assets, so `/audio/*.mp3` resolves correctly in production without any additional configuration.

### Database

`practices.audio_url` stores the path relative to the frontend origin:

```sql
audio_url = '/audio/ocean-breath.mp3'
```

This value is returned by `GET /api/practices/:id` and consumed directly as the AudioPlayer's `src` prop in the React client.

---

## Character Usage

ElevenLabs bills by character count. The 15 practice scripts total approximately:

| Metric | Estimate |
|---|---|
| Average script length | ~900 characters |
| Total characters | ~13,500 characters |
| ElevenLabs tier required | Starter (30,000 chars/month) or above |

The scripts were written for guided meditation — measured pacing, deliberate pauses — which translates well to TTS without requiring SSML markup.

---

## Key Design Decisions

### 1. Static Files Over a Streaming Proxy
The MP3 files are committed to `client/public/audio/` and served as static assets. An alternative would be a backend route that proxies ElevenLabs at request time. Static serving was chosen because:
- Faster: no API latency during playback
- Cheaper: no per-play API cost
- Simpler: Vite/Capacitor serve static files natively
- Offline-capable: files can be bundled into Capacitor native builds

### 2. One Script, Re-runnable
The script is idempotent — running it twice won't re-generate existing files or double-bill ElevenLabs characters. This matters when adding new practices in the future: just run the script again and only the new ones get generated.

### 3. Relative URLs in the Database
Storing `/audio/filename.mp3` (not `http://localhost:5173/audio/...`) keeps the database environment-agnostic. The same URL works in dev, staging, and production because the React client resolves it against its own origin.

### 4. No SSML — Plain Text Works
ElevenLabs' v2 model handles paragraph breaks and punctuation naturally. The meditation scripts were written with natural pauses built in ("Inhale 4... Hold 2... Exhale 6...") so no SSML markup was needed to achieve the right pacing.

### 5. `eleven_multilingual_v2` Model
The `style` parameter (used for expressiveness tuning) is only available on v2+ models. Since expressive warmth is important for meditation audio, v2 was required. It also produces the highest quality output of the available models.

---

## Future Enhancements

- **Re-generation on script edit** — hash the `text_content` to detect changes and auto-trigger regeneration
- **Multiple voice options** — allow users to choose between narrator voices (founder voice, gentle female, calm male)
- **Background audio tracks** — layer ambient music (nature sounds, bowls) under the voice track
- **Streaming playback** — stream directly from ElevenLabs for immediate start without pre-generation
- **Capacitor offline pack** — bundle audio files into the native app build so practices work without internet
- **SSML for precise pacing** — add explicit `<break>` tags at paragraph boundaries for consistent meditation timing
