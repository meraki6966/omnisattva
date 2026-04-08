import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export const ONBOARDING_KEY = 'omnisattva_onboarding_complete';

// ─── SVG Illustrations ────────────────────────────────────────────────────────

function IllustrationWelcome() {
  return (
    <svg width="180" height="180" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer ring */}
      <circle cx="90" cy="90" r="84" stroke="#6B8EAE" strokeWidth="1" strokeOpacity="0.2" />
      <circle cx="90" cy="90" r="84" stroke="#8B9E7C" strokeWidth="0.5" strokeOpacity="0.15" strokeDasharray="4 8" />
      {/* Mid ring */}
      <circle cx="90" cy="90" r="64" fill="rgba(107,142,174,0.05)" stroke="#6B8EAE" strokeWidth="1.5" strokeOpacity="0.15" />
      {/* Inner glow */}
      <circle cx="90" cy="90" r="44" fill="rgba(196,169,106,0.08)" stroke="#C4A96A" strokeWidth="1" strokeOpacity="0.25" />
      {/* Core circle */}
      <circle cx="90" cy="90" r="28" fill="rgba(245,240,232,0.9)" stroke="#6B8EAE" strokeWidth="1.5" strokeOpacity="0.3" />
      {/* Leaf mark – a simple curved path */}
      <path
        d="M90 76 C96 76, 104 82, 104 90 C104 98, 96 104, 88 100 C84 98, 80 94, 80 90 C80 82, 84 76, 90 76Z"
        fill="rgba(139,158,124,0.55)"
      />
      <path
        d="M90 76 C90 76, 90 90, 88 100"
        stroke="rgba(245,240,232,0.8)" strokeWidth="1.5" strokeLinecap="round"
      />
      {/* Orbital dots */}
      <circle cx="90" cy="26" r="3.5" fill="#6B8EAE" fillOpacity="0.4" />
      <circle cx="152" cy="68" r="2.5" fill="#8B9E7C" fillOpacity="0.4" />
      <circle cx="138" cy="148" r="3" fill="#C4A96A" fillOpacity="0.4" />
      <circle cx="42" cy="148" r="2" fill="#6B8EAE" fillOpacity="0.3" />
      <circle cx="28" cy="68" r="3" fill="#8B9E7C" fillOpacity="0.35" />
    </svg>
  );
}

function IllustrationJourney() {
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Background arc suggestion */}
      <circle cx="80" cy="80" r="70" stroke="#C4A96A" strokeWidth="1" strokeOpacity="0.18" strokeDasharray="3 7" />
      <circle cx="80" cy="80" r="52" fill="rgba(196,169,106,0.06)" stroke="#C4A96A" strokeWidth="1" strokeOpacity="0.2" />
      {/* Book shape */}
      <rect x="54" y="60" width="52" height="44" rx="4" fill="rgba(245,240,232,0.95)" stroke="#C4A96A" strokeWidth="1.5" strokeOpacity="0.4" />
      <line x1="80" y1="60" x2="80" y2="104" stroke="#C4A96A" strokeWidth="1.5" strokeOpacity="0.35" />
      {/* Lines suggesting text */}
      <line x1="60" y1="72" x2="76" y2="72" stroke="#8B9E7C" strokeWidth="1.5" strokeOpacity="0.5" strokeLinecap="round" />
      <line x1="60" y1="80" x2="76" y2="80" stroke="#8B9E7C" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />
      <line x1="60" y1="88" x2="72" y2="88" stroke="#8B9E7C" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />
      <line x1="84" y1="72" x2="100" y2="72" stroke="#6B8EAE" strokeWidth="1.5" strokeOpacity="0.5" strokeLinecap="round" />
      <line x1="84" y1="80" x2="100" y2="80" stroke="#6B8EAE" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />
      <line x1="84" y1="88" x2="96" y2="88" stroke="#6B8EAE" strokeWidth="1" strokeOpacity="0.4" strokeLinecap="round" />
      {/* Sparkle accents */}
      <circle cx="46" cy="46" r="3" fill="#C4A96A" fillOpacity="0.45" />
      <circle cx="114" cy="44" r="2" fill="#6B8EAE" fillOpacity="0.4" />
      <circle cx="118" cy="118" r="3.5" fill="#8B9E7C" fillOpacity="0.4" />
      <circle cx="38" cy="112" r="2.5" fill="#C4A96A" fillOpacity="0.35" />
    </svg>
  );
}

// ─── Screen 2 Dimension Cards ─────────────────────────────────────────────────

const dimensions = [
  {
    emoji: '🧠',
    label: 'Mind',
    color: '#6B8EAE',
    bg: 'rgba(107,142,174,0.08)',
    border: 'rgba(107,142,174,0.2)',
    description: 'Mental clarity & focus',
  },
  {
    emoji: '💚',
    label: 'Heart',
    color: '#8B9E7C',
    bg: 'rgba(139,158,124,0.08)',
    border: 'rgba(139,158,124,0.2)',
    description: 'Emotional wellbeing',
  },
  {
    emoji: '⚡',
    label: 'Energy',
    color: '#C4A96A',
    bg: 'rgba(196,169,106,0.08)',
    border: 'rgba(196,169,106,0.25)',
    description: 'Vitality & presence',
  },
];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function OnboardingPage() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  // Touch / mouse swipe tracking
  const touchStartX = useRef<number | null>(null);
  const mouseStartX = useRef<number | null>(null);
  const isDragging = useRef(false);

  const TOTAL = 3;

  const goTo = (index: number) => {
    if (index < 0 || index >= TOTAL) return;
    setCurrent(index);
  };

  const handleComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true');
    navigate('/login', { replace: true });
  };

  // Touch handlers
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 50) goTo(current + (delta > 0 ? 1 : -1));
    touchStartX.current = null;
  };

  // Mouse drag handlers (for desktop testing)
  const onMouseDown = (e: React.MouseEvent) => {
    mouseStartX.current = e.clientX;
    isDragging.current = true;
  };
  const onMouseUp = (e: React.MouseEvent) => {
    if (!isDragging.current || mouseStartX.current === null) return;
    const delta = mouseStartX.current - e.clientX;
    if (Math.abs(delta) > 50) goTo(current + (delta > 0 ? 1 : -1));
    mouseStartX.current = null;
    isDragging.current = false;
  };
  const onMouseLeave = () => {
    mouseStartX.current = null;
    isDragging.current = false;
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--bg-gradient)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    >
      {/* Slide Track */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        <div
          style={{
            display: 'flex',
            width: `${TOTAL * 100}%`,
            height: '100%',
            transform: `translateX(${-current * (100 / TOTAL)}%)`,
            transition: 'transform 0.42s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {/* ── Screen 1: Welcome ── */}
          <ScreenWrapper>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IllustrationWelcome />
            </div>
            <div style={{ padding: '0 36px 12px', textAlign: 'center' }}>
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 42, fontWeight: 300,
                color: 'var(--charcoal)',
                letterSpacing: 0.5, lineHeight: 1.15,
                marginBottom: 14,
              }}>
                Welcome to<br />Omnisattva
              </h1>
              <p style={{
                fontSize: 17, color: 'var(--ocean)',
                fontWeight: 400, lineHeight: 1.55,
                letterSpacing: 0.3,
              }}>
                Clarity from the inside out
              </p>
            </div>
            <div style={{
              padding: '16px 0 8px',
              fontSize: 9, color: 'rgba(107,142,174,0.35)',
              letterSpacing: 2.5, textTransform: 'uppercase',
              textAlign: 'center',
            }}>
              by Meraki is Love
            </div>
          </ScreenWrapper>

          {/* ── Screen 2: Daily Practice ── */}
          <ScreenWrapper>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 24px' }}>
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {dimensions.map((d) => (
                  <div
                    key={d.label}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: '16px 20px',
                      background: d.bg,
                      border: `1px solid ${d.border}`,
                      borderRadius: 'var(--radius)',
                    }}
                  >
                    <div style={{
                      width: 44, height: 44, borderRadius: '50%',
                      background: `${d.color}18`,
                      border: `1.5px solid ${d.color}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 22, flexShrink: 0,
                    }}>
                      {d.emoji}
                    </div>
                    <div>
                      <div style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 18, fontWeight: 600,
                        color: d.color, marginBottom: 2,
                      }}>
                        {d.label}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--warm-brown)', fontWeight: 400 }}>
                        {d.description}
                      </div>
                    </div>
                    <div style={{
                      marginLeft: 'auto',
                      display: 'flex', gap: 3,
                    }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <div
                          key={n}
                          style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: n <= 3 ? d.color : `${d.color}28`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: '0 36px 12px', textAlign: 'center' }}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 32, fontWeight: 300,
                color: 'var(--charcoal)',
                letterSpacing: 0.3, lineHeight: 1.2,
                marginBottom: 12,
              }}>
                Check in with yourself daily
              </h2>
              <p style={{
                fontSize: 15, color: 'var(--warm-brown)',
                fontWeight: 400, lineHeight: 1.6,
              }}>
                30 seconds to understand where you are — mind, heart, and energy
              </p>
            </div>
          </ScreenWrapper>

          {/* ── Screen 3: Begin Journey ── */}
          <ScreenWrapper>
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IllustrationJourney />
            </div>
            <div style={{ padding: '0 32px 8px', textAlign: 'center' }}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 30, fontWeight: 300,
                color: 'var(--charcoal)',
                letterSpacing: 0.3, lineHeight: 1.3,
                marginBottom: 16,
              }}>
                Guided practices.<br />
                Soulful reflections.<br />
                A journal for your clarity.
              </h2>
              <p style={{
                fontSize: 15, color: 'var(--warm-brown)',
                fontWeight: 400, lineHeight: 1.6,
                marginBottom: 32,
              }}>
                Everything you need to stay present, grounded, and aligned
              </p>
              <button
                onClick={handleComplete}
                style={{
                  width: '100%',
                  padding: '16px 0',
                  background: 'linear-gradient(135deg, var(--ocean), var(--ocean-dark))',
                  color: 'var(--cream)',
                  borderRadius: 'var(--radius)',
                  fontSize: 16, fontWeight: 600,
                  letterSpacing: 0.6,
                  boxShadow: 'var(--shadow-ocean)',
                  transition: 'opacity 0.2s ease, transform 0.15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.92'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                Get Started
              </button>
            </div>
          </ScreenWrapper>
        </div>
      </div>

      {/* Dot Indicators */}
      <div style={{
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        gap: 8, paddingBottom: 40, paddingTop: 20,
        flexShrink: 0,
      }}>
        {Array.from({ length: TOTAL }).map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            style={{
              width: i === current ? 24 : 7,
              height: 7,
              borderRadius: 4,
              background: i === current ? 'var(--ocean)' : 'rgba(107,142,174,0.25)',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
            aria-label={`Go to screen ${i + 1}`}
          />
        ))}
      </div>

      {/* Skip link on screens 1 & 2 */}
      {current < 2 && (
        <button
          onClick={handleComplete}
          style={{
            position: 'absolute', top: 52, right: 24,
            background: 'none', border: 'none', padding: '4px 0',
            fontSize: 13, color: 'rgba(107,142,174,0.55)',
            fontFamily: 'var(--font-body)',
            letterSpacing: 0.3,
            cursor: 'pointer',
          }}
        >
          Skip
        </button>
      )}
    </div>
  );
}

// Small layout wrapper so each screen fills its slot naturally
function ScreenWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      width: `${100 / 3}%`,
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      paddingBottom: 16,
      paddingTop: 72,
    }}>
      {children}
    </div>
  );
}
