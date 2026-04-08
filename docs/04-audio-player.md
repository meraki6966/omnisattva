# Omnisattva — Audio Player
**Phase 4: Guided Practice Audio**
*Completed: April 5, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

The audio player brings guided practices to life with ambient audio. Built as a custom HTML5 audio component using React hooks and native browser APIs — no audio library dependencies. When a practice has an `audio_url`, the audio player replaces the text-only countdown timer. The guided text script remains visible below the player so users can read along while listening.

---

## Files Changed

| File | Change |
|---|---|
| `src/components/AudioPlayer.tsx` | New — full audio player component |
| `src/pages/PracticeDetailPage.tsx` | Updated — conditionally renders AudioPlayer vs. text timer |
| `server/src/models/seed.sql` | Added sample audio URLs for 3 practices |
| Live database | `audio_url` set on Ocean Breath, Box Breathing, Root & Rise |

---

## Component: `AudioPlayer.tsx`

### Props

```tsx
interface AudioPlayerProps {
  src: string;        // URL to audio file (mp3, ogg, wav)
  duration: number;   // Expected duration in seconds (from practice data)
                      // Used as fallback before audio metadata loads
  onComplete: () => void; // Called when playback ends — triggers API completion mark
}
```

### Features

| Feature | Implementation |
|---|---|
| Play / Pause | `HTMLAudioElement.play()` / `.pause()` via ref |
| Progress ring | SVG `strokeDashoffset` driven by `currentTime / audioDuration` — synced, not a countdown |
| Scrubber bar | Custom div with mouse/touch drag, document-level event listeners during seek |
| Draggable thumb | Expands on hover/drag via state; uses CSS transitions |
| Time display | Center of ring (current) + below scrubber bar (current / total) |
| Volume slider | Native `<input type="range">` with `accentColor: var(--ocean)` |
| Volume icon | Dynamic emoji: 🔇 🔈 🔉 🔊 based on level |
| Auto-complete | `ended` event → calls `onComplete()` → marks practice complete in API |
| Loading state | Spinner label until `canplay` fires; play button disabled |
| Error fallback | `error` event sets `hasError` → hides controls, shows message |
| Completion state | Internal `completed` boolean; button turns sage green with ✓ |

### Audio Events Used

```ts
audio.addEventListener('timeupdate', ...)      // drives ring + scrubber position
audio.addEventListener('loadedmetadata', ...)  // gets actual duration from file
audio.addEventListener('canplay', ...)         // clears loading state
audio.addEventListener('ended', ...)           // triggers completion
audio.addEventListener('error', ...)           // activates error state
```

### Progress Ring

The ring is an SVG circle using `stroke-dashoffset` to animate the fill arc. It replaces the existing countdown timer ring and receives the same visual treatment (ocean → sage gradient, 6px stroke, rotate(-90deg) to start at 12 o'clock):

```tsx
const RING_R = 52;
const CIRCUMFERENCE = 2 * Math.PI * RING_R; // 326.7px

const progress = currentTime / audioDuration; // 0–1
const ringOffset = CIRCUMFERENCE * (1 - progress);
// Applied as: strokeDashoffset={ringOffset}
// Transition: 'stroke-dashoffset 0.25s linear' (disabled during seeking)
```

### Scrubber Drag Implementation

The progress bar drag uses document-level listeners attached only while `isSeeking` is true. This pattern handles fast mouse movement that exits the bar element without releasing:

```tsx
// On mousedown/touchstart: set isSeeking = true
// useEffect watches isSeeking → attaches to document:
document.addEventListener('mousemove', (e) => seekToClientX(e.clientX));
document.addEventListener('mouseup', () => setIsSeeking(false));
document.addEventListener('touchmove', (e) => seekToClientX(e.touches[0].clientX));
document.addEventListener('touchend', () => setIsSeeking(false));
// Cleaned up when isSeeking returns to false
```

Seeking position is computed from the bar's `getBoundingClientRect()`:
```tsx
const ratio = (clientX - rect.left) / rect.width; // clamped 0–1
audio.currentTime = ratio * audioDuration;
```

Transitions on the ring and scrubber are disabled during seeking (`transition: 'none'`) to make scrubbing feel immediate.

---

## Conditional Rendering in `PracticeDetailPage`

```tsx
{practice.audio_url ? (
  <AudioPlayer
    src={practice.audio_url}
    duration={practice.duration_seconds}
    onComplete={handleComplete}
  />
) : (
  // Original text-based countdown timer — unchanged
  <div>...</div>
)}
```

The `handleComplete` function in `PracticeDetailPage` posts to `/practices/:id/complete` and sets local `completed` state. Both the audio path and the timer path call the same function — the API integration is shared, only the timing mechanism differs.

The guided text card (`Guided Instructions`) is always rendered below the active player/timer, giving users the option to read along during audio playback.

---

## Sample Audio Data

Three practices received sample `audio_url` values for development testing. These are CC0 license preview files from Freesound.org:

| Practice | Category | Audio |
|---|---|---|
| Ocean Breath | breathwork | Tibetan bowls / ambient tone |
| Box Breathing | breathwork | Calm ambient pad |
| Root & Rise | grounding | Nature ambience |

**Note:** These preview URLs are low-quality (128kbps, ~30–60 seconds). For production, replace with properly licensed, full-length ambient tracks hosted on your own CDN or a licensed audio service (e.g., Epidemic Sound, Artlist, or custom recorded).

### Applying to the Database

```sql
UPDATE practices SET audio_url = 'https://cdn.freesound.org/previews/...' WHERE title = 'Ocean Breath';
UPDATE practices SET audio_url = 'https://cdn.freesound.org/previews/...' WHERE title = 'Box Breathing';
UPDATE practices SET audio_url = 'https://cdn.freesound.org/previews/...' WHERE title = 'Root & Rise';
```

Run `server/src/models/seed.sql` fresh on a new install — the UPDATEs are appended at the bottom after all INSERTs.

---

## Design Decisions

### 1. No Audio Library
The player uses only the native `HTMLAudioElement` API. No Howler.js, Tone.js, or equivalent. For this use case (single-file playback with basic controls), native APIs provide everything needed with zero bundle cost.

### 2. Shared `handleComplete` Callback
Rather than duplicating the API call inside AudioPlayer, the `onComplete` prop delegates API responsibility to `PracticeDetailPage`. This keeps AudioPlayer reusable: it can be dropped into any context where completion means something different without coupling to the practices API.

### 3. Visual Continuity with the Timer
The AudioPlayer uses the identical SVG ring structure as the text timer (`r=52`, same gradient, same `rotate(-90deg)` transform). Visually, switching from text-timer mode to audio mode is seamless — the ring is the common element. Only the control row below it changes.

### 4. Graceful Degradation
If the audio URL fails to load (`error` event), the player:
- Hides the scrubber and volume controls
- Displays "Audio unavailable"
- Leaves the play button disabled
- Keeps the guided text fully accessible below

The text timer fallback is not surfaced automatically on audio error (to avoid jarring UI changes mid-session), but a future enhancement could swap to timer mode on error.

### 5. Transition Suppression During Seek
CSS transitions on both the ring `strokeDashoffset` and the scrubber `width` are disabled while `isSeeking` is true. This makes the scrubber feel direct and responsive rather than lagging. Transitions re-enable the moment the user releases.

### 6. `preload="metadata"`
The audio element uses `preload="metadata"` to load only the duration and header on page arrival, not the full file. Playback begins on user intent. This respects mobile data usage and keeps page load fast.

---

## Visual Layout

```
┌─────────────────────────────────────┐
│                                      │
│          ◯ SVG Progress Ring ◯       │  ← ocean→sage gradient arc
│             center: 1:23             │  ← currentTime in Cormorant Garamond
│                                      │
│              [  ▶/⏸  ]              │  ← 60px circle, ocean gradient, scale on hover
│                                      │
│  ─────────────⬤────────────────── │  ← scrubber bar, draggable thumb
│  1:23                          3:00  │  ← tabular-nums time labels
│                                      │
│  🔊 ──────────────────────────────  │  ← volume range input
└─────────────────────────────────────┘

[Guided Instructions card below — always visible]
```

---

## Future Enhancements

- **Waveform visualization** — Canvas-based amplitude display while audio plays
- **Background playback** — Web Audio API with Media Session API for lock-screen controls
- **Audio upload** — CMS or admin panel to attach audio files to practices
- **Preloading** — Preload audio on the practices list page for instant playback
- **Chapters** — Timestamp markers for multi-section practices (intro, main practice, closing)
- **Offline** — Service Worker caching for downloaded audio packs
