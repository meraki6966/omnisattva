# Omnisattva — UI Polish & Animations
**Phase 6: Apple App Store Readiness**
*Completed: April 5, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

A comprehensive animation and micro-interaction pass was applied to all major screens. All motion uses native CSS `@keyframes` and utility classes — no external animation libraries. The result is a fluid, polished feel appropriate for the Apple App Store, with iOS-native momentum scrolling and performant GPU-composited transforms.

---

## What Was Added

### 1. Global CSS Additions (`client/src/styles/global.css`)

#### Smooth Scroll & iOS Momentum
```css
html { scroll-behavior: smooth; }
.scroll-y { overflow-y: auto; -webkit-overflow-scrolling: touch; }
```
Applied to all vertically scrollable containers and the horizontal practice carousel.

#### Keyframes

| Keyframe | Usage |
|---|---|
| `pageEnter` | Fade + subtle translateY(8px→0) on every page mount |
| `fadeInUp` | Staggered fade for individual cards/items |
| `slideInRight` | Utility for lateral entrances |
| `streakPulse` | Bouncy scale on streak badge when streak increments |
| `bounceIn` | Check-in completion card spring entrance |
| `shimmer` | Skeleton screen background sweep |

#### Utility Classes

| Class | Purpose |
|---|---|
| `.page-enter` | 0.22s page-level entrance — applied to every page's root `<div>` |
| `.animate-item` | Staggered card fade — reads `--delay` CSS custom property for timing |
| `.skeleton` | Shimmer placeholder for loading states |
| `.card-lift` | Hover: translateY(-2px) + shadow; Active: scale(0.99) |
| `.streak-pulse` | 0.55s scale bounce, applied via React state on streak update |
| `.bounce-in` | 0.4s spring entrance for check-in completion card |

#### Button Micro-Interaction
```css
button:active:not([disabled]) {
  transform: scale(0.97);
  transition: transform 0.1s ease;
}
```
Applies globally to all buttons — no per-component changes needed.

---

### 2. Page Transitions

Every page's outermost `<div>` has `className="page-enter"`:
- **HomePage**, **PracticesPage**, **JournalPage**, **PracticeDetailPage**, **ProfilePage**
- Animation: opacity 0→1 + translateY(8px→0) over 220ms with `ease-out`
- Uses CSS `animation-fill-mode: both` so the start state is applied before the animation plays

---

### 3. HomePage — Skeleton Screens & Staggered Load

**Loading state:**
```tsx
const [loaded, setLoaded] = useState(false);
// Set to true in loadData() finally block
```

While `!loaded`, three skeleton blocks are rendered (insight, check-in, suggested, carousel) using the `.skeleton` shimmer class. Once data resolves, the full content fades in.

**Staggered timing:**

| Section | Delay |
|---|---|
| Header | 0ms |
| Daily Insight | 60ms |
| Check-In Card | 120ms |
| Suggested Practice | 180ms |
| Practice Carousel | 240ms |
| Carousel items | 280ms + 50ms × index |
| Journal Input | 300ms |

**Streak Pulse:**
When `handleCheckinComplete()` fires, `streakPulse` state is set to `true`, adding `.streak-pulse` class to the streak badge. A `setTimeout` clears it after 600ms, allowing the animation to replay on the next check-in.

---

### 4. PracticesPage — Sequential List Animation

Each practice card uses:
```tsx
<div
  className="card-lift animate-item"
  style={{ '--delay': `${100 + i * 50}ms` } as React.CSSProperties}
>
```

When the filter changes, `animKey` increments, forcing React to remount each item with a fresh `key` prop — this replays the entrance animation on every filter switch.

---

### 5. JournalPage — Entry Fade-In

A running `entryIndex` counter tracks position across all date groups. Each journal entry card gets an increasing delay:
```
delay = 120 + (entryIndex++) * 40ms
```
Maximum visual stagger is capped by the 40ms increment — large journals (50 entries) reach a maximum delay of ~2s, which is acceptable since entries are paginated to 50.

---

### 6. CheckInCard — Bounce-In Completion

When check-in is saved, the `completed` state renders a success card with `className="bounce-in"`. The keyframe uses a spring-style cubic-bezier (`0.34, 1.56, 0.64, 1`) for an iOS-native overshoot feel.

---

### 7. SuggestedPractice — Card Lift

The clickable practice card gained `className="card-lift"`, which provides:
- Hover: `translateY(-2px)` + deepened shadow
- Active/tap: `scale(0.99)` return to baseline

---

## Performance Notes

- All animations use `transform` and `opacity` — both GPU-composited, no layout reflow
- `animation-fill-mode: both` prevents flash-of-invisible-content on staggered items
- Skeleton screens use `background-position` sweep (also composited) — no layout cost
- iOS `-webkit-overflow-scrolling: touch` enables native scroll momentum on Capacitor builds
- No animation libraries (Framer Motion, React Spring, etc.) — zero bundle size impact

---

## Future Enhancements

- **Pull-to-refresh** — Overscroll gesture via Capacitor `@capacitor/haptics` + manual scroll event
- **List exit animations** — Fade-out when items are removed (journal delete)
- **Shared element transition** — Practice card → detail page with expanding image
- **Reduced motion** — Respect `prefers-reduced-motion` media query for accessibility
