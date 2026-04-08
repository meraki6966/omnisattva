# Omnisattva — Onboarding Flow
**Phase 2: First-Launch Experience**
*Completed: April 5, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

The onboarding flow is a 3-screen swipeable introduction shown to new users on their first launch. It establishes the Omnisattva brand voice, introduces the core check-in dimensions, and leads users directly into the auth page. After completion, a localStorage flag prevents the flow from showing again on that device.

---

## Files Changed

| File | Change |
|---|---|
| `src/pages/OnboardingPage.tsx` | New — full onboarding component |
| `src/App.tsx` | Added `OnboardingGuard` component, `/onboarding` route, and import |

---

## User Flow

```
First visit (no localStorage flag)
    ↓
OnboardingGuard fires → redirect to /onboarding
    ↓
Screen 1: Welcome → Screen 2: Daily Practice → Screen 3: Begin Journey
    ↓
"Get Started" clicked → sets localStorage flag → navigate to /login
    ↓
All future visits: OnboardingGuard finds flag → no redirect → normal routing
```

---

## Screen Designs

### Screen 1 — Welcome to Omnisattva
- **Illustration:** Custom SVG — concentric rings in ocean blue and sage green with a leaf center mark and orbital accent dots. Evokes breath, ocean, and organic clarity.
- **Headline:** "Welcome to Omnisattva" — Cormorant Garamond, 42px, weight 300
- **Subtext:** "Clarity from the inside out" — ocean blue, 17px
- **Footer:** "by Meraki is Love" — uppercase, letter-spaced, 9px, very muted ocean tone
- **Tone:** Calm opening. No rush. Breathe in.

### Screen 2 — Your Daily Practice
- **Content:** Three dimension cards (Mind / Heart / Energy) with the same colors used in the live `CheckInCard` component — ensuring visual consistency between onboarding and the actual feature:
  - 🧠 **Mind** → `#6B8EAE` (ocean blue)
  - 💚 **Heart** → `#8B9E7C` (sage green)
  - ⚡ **Energy** → `#C4A96A` (gold)
- Each card shows: icon, label, short description, and a 5-dot level indicator pre-set to 3 (Balanced) — subtly hinting at the slider metaphor without overwhelming new users
- **Headline:** "Check in with yourself daily" — Cormorant Garamond, 32px, weight 300
- **Subtext:** "30 seconds to understand where you are — mind, heart, and energy"
- **Tone:** Educational but gentle. Shows before telling.

### Screen 3 — Begin Your Journey
- **Illustration:** Custom SVG — a journal/book motif with ruled lines in ocean and sage, surrounded by gold accent dots. Hints at the journaling and practices features.
- **Headline:** "Guided practices. Soulful reflections. A journal for your clarity." — line-broken for rhythm, Cormorant Garamond, 30px
- **Subtext:** "Everything you need to stay present, grounded, and aligned"
- **CTA Button:** "Get Started" — ocean blue gradient (`var(--ocean)` → `var(--ocean-dark)`), full-width, 16px bold
- **Tone:** Invitation, not instruction. You're ready when you are.

---

## Interaction Design

### Navigation
| Method | Behavior |
|---|---|
| Swipe left | Advance to next screen |
| Swipe right | Go to previous screen |
| Tap dot | Jump to that screen |
| Mouse drag (≥50px) | Same as swipe — for desktop testing |
| "Skip" button | Appears on screens 1 & 2 — completes onboarding immediately |
| "Get Started" button | Appears on screen 3 only — completes onboarding |

### Swipe Detection
Touch events (`onTouchStart` / `onTouchEnd`) and mouse events (`onMouseDown` / `onMouseUp`) track the X-axis delta. A threshold of **50px** triggers navigation. This prevents accidental triggers from small taps while remaining responsive to intentional swipes.

### Dot Indicators
The active dot expands to `24px` wide (from `7px`) using a CSS width transition — a common iOS pattern that reads as "you are here" without needing text labels. The transition uses `cubic-bezier(0.4, 0, 0.2, 1)` matching the slide animation.

### Slide Transition
All 3 screens are laid out horizontally in a `300%`-wide flex container. Navigation moves the container via `translateX`, driven by the current index:

```tsx
transform: `translateX(${-current * (100 / TOTAL)}%)`
transition: 'transform 0.42s cubic-bezier(0.4, 0, 0.2, 1)'
```

This produces a smooth, native-feeling slide without any animation libraries. The easing curve (Material Design's standard easing) gives a slightly weighted deceleration — appropriate for the app's grounded, unhurried tone.

---

## First-Launch Gate

### Storage
```ts
export const ONBOARDING_KEY = 'omnisattva_onboarding_complete';

// Set on completion:
localStorage.setItem(ONBOARDING_KEY, 'true');
```

The key is exported from `OnboardingPage.tsx` and imported into `App.tsx` to keep the string in one place.

### Guard Component
```tsx
function OnboardingGuard() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const done = localStorage.getItem(ONBOARDING_KEY);
    if (!done && location.pathname !== '/onboarding') {
      navigate('/onboarding', { replace: true });
    }
  }, []);

  return null;
}
```

`OnboardingGuard` renders null and runs once on mount. It fires a redirect only when:
1. The localStorage flag is absent (first visit)
2. The user is not already on `/onboarding` (prevents infinite redirect loop)

Using `replace: true` ensures the onboarding page doesn't pollute the browser history stack — pressing Back after completing onboarding won't return to it.

---

## Design System Alignment

All visual elements use the existing CSS variables defined in `src/styles/global.css`:

| Variable | Value | Used for |
|---|---|---|
| `--font-display` | Cormorant Garamond | All headlines |
| `--font-body` | DM Sans | Body text, button |
| `--ocean` | `#6B8EAE` | Mind card, CTAs, dots |
| `--ocean-dark` | `#5A7D9D` | Button gradient end, SVG strokes |
| `--sage` | `#8B9E7C` | Heart card, SVG mid ring |
| `--gold` | `#C4A96A` | Energy card, SVG accents |
| `--cream` | `#F5F0E8` | Button text, SVG core fill |
| `--charcoal` | `#2C2C2C` | Headline text |
| `--warm-brown` | `#8B6F4E` | Body/subtext |
| `--bg-gradient` | cream → cream-dark → #E6E9ED | Full-page background |
| `--shadow-ocean` | blue-toned shadow | Get Started button |
| `--radius` | `16px` | Dimension cards, CTA button |

The dimension card colors (`#6B8EAE`, `#8B9E7C`, `#C4A96A`) are identical to those used in `CheckInCard.tsx`, ensuring the onboarding preview exactly matches the live check-in UI the user will encounter after sign-up.

---

## SVG Illustration Approach

Both illustrations are custom inline SVGs — no external assets or icon libraries. This decision was intentional:

- **Performance:** No extra network requests; SVGs are embedded in the React component bundle
- **Design control:** Colors are hardcoded to the exact Omnisattva palette values, not approximations
- **Maintainability:** Easy to adjust in the future without leaving/entering a design tool
- **Tone:** Geometric but organic — circles, arcs, and leaf paths rather than pixel-art or photo-realistic imagery

Each SVG uses layered transparency (low `fillOpacity` / `strokeOpacity`) to create depth without visual weight. The overall effect is understated — a "clarity" aesthetic rather than an "attention-grabbing" one.

---

## Key Design Decisions

1. **Warm, not flashy** — Transitions are eased but not bouncy. Colors are muted except where emphasis is needed (the CTA button). No animations beyond the slide.

2. **Content-first layout** — Each screen uses a bottom-anchored layout (`justifyContent: flex-end`) so text is always readable at the natural thumb zone, with illustration filling the upper space naturally.

3. **Skip option** — Exposing "Skip" on screens 1 & 2 respects users who already know the app (e.g., returning after reinstall on a new device). It runs the same `handleComplete` function, so the flow always ends cleanly.

4. **Mouse drag support** — The desktop swipe implementation makes testing in a browser significantly easier during development, without affecting mobile behavior.

5. **`replace: true` navigation** — Both the guard redirect and the completion navigate use `replace`, so the onboarding screen never appears in Back button history. This is standard UX for intro flows.

6. **Single source of truth for the key** — `ONBOARDING_KEY` is exported from `OnboardingPage.tsx` and imported wherever needed. Changing the key in one place updates the whole system.
