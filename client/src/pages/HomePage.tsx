import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import DailyInsight from '../components/DailyInsight';
import CheckInCard from '../components/CheckInCard';
import SuggestedPractice from '../components/SuggestedPractice';
import JournalInput from '../components/JournalInput';

const greetingByTime = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

function SkeletonBlock({ height, width = '100%', style = {} }: { height: number; width?: string; style?: React.CSSProperties }) {
  return (
    <div
      className="skeleton"
      style={{ height, width, borderRadius: 10, ...style }}
    />
  );
}

export default function HomePage() {
  const { user, refreshUser } = useAuth();
  const [insight, setInsight] = useState<{ text: string; source: string } | null>(null);
  const [todayCheckin, setTodayCheckin] = useState<any>(null);
  const [suggested, setSuggested] = useState<any>(null);
  const [practices, setPractices] = useState<any[]>([]);
  const [streak, setStreak] = useState(user?.currentStreak || 0);
  const [loaded, setLoaded] = useState(false);
  const [streakPulse, setStreakPulse] = useState(false);
  const streakTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadData();
    return () => {
      if (streakTimer.current) clearTimeout(streakTimer.current);
    };
  }, []);

  const loadData = async () => {
    try {
      const [insightRes, checkinRes, practicesRes] = await Promise.all([
        api.get('/insights/today'),
        api.get('/checkins/today'),
        api.get('/practices'),
      ]);

      setInsight(insightRes.data);
      setTodayCheckin(checkinRes.data);
      setPractices(practicesRes.data);

      try {
        const suggestedRes = await api.get('/practices/user/suggested');
        setSuggested(suggestedRes.data);
      } catch {
        if (practicesRes.data.length > 0) {
          setSuggested(practicesRes.data[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load home data:', err);
    } finally {
      setLoaded(true);
    }
  };

  const handleCheckinComplete = async (newStreak: number) => {
    setStreak(newStreak);
    setStreakPulse(true);
    if (streakTimer.current) clearTimeout(streakTimer.current);
    streakTimer.current = setTimeout(() => setStreakPulse(false), 600);
    await refreshUser();
    try {
      const { data } = await api.get('/practices/user/suggested');
      setSuggested(data);
    } catch {}
  };

  const categoryColors: Record<string, string> = {
    breathwork: '#6B8EAE',
    grounding: '#8B9E7C',
    visualization: '#C4A96A',
    reflection: '#7A9BB5',
    gratitude: '#7A9BB5',
    energy: '#C4A96A',
  };

  return (
    <div className="page-enter" style={{ paddingBottom: 100 }}>

      {/* Header */}
      <div className="animate-item" style={{ padding: '52px 24px 20px', '--delay': '0ms' } as React.CSSProperties}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <p style={{
              fontSize: 13, color: 'var(--ocean)',
              letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 500,
            }}>
              {greetingByTime()}
            </p>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 30, fontWeight: 300, marginTop: 4, lineHeight: 1.2,
            }}>
              {user?.displayName ? `Welcome, ${user.displayName}` : 'Welcome back'}
            </h1>
          </div>

          {/* Streak badge */}
          <div
            className={streakPulse ? 'streak-pulse' : undefined}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'linear-gradient(135deg, rgba(107,142,174,0.12), rgba(139,158,124,0.12))',
              borderRadius: 20, padding: '6px 14px',
              marginTop: 4,
              border: '1px solid rgba(107,142,174,0.1)',
            }}
          >
            <span style={{ fontSize: 16 }}>🔥</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--warm-brown)' }}>
              {streak || user?.currentStreak || 0} days
            </span>
          </div>
        </div>
      </div>

      {/* Skeleton or content */}
      {!loaded ? (
        <div style={{ padding: '0 20px' }}>
          {/* Insight skeleton */}
          <div style={{ marginBottom: 16 }}>
            <SkeletonBlock height={90} style={{ borderRadius: 16 }} />
          </div>
          {/* Check-in skeleton */}
          <div style={{ marginBottom: 16 }}>
            <SkeletonBlock height={120} style={{ borderRadius: 16 }} />
          </div>
          {/* Suggested skeleton */}
          <div style={{ marginBottom: 16 }}>
            <SkeletonBlock height={100} style={{ borderRadius: 16 }} />
          </div>
          {/* Carousel skeleton */}
          <div style={{ display: 'flex', gap: 12, overflow: 'hidden' }}>
            {[0, 1, 2].map((i) => (
              <SkeletonBlock key={i} height={110} width="130px" style={{ flexShrink: 0, borderRadius: 14 }} />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Daily Insight */}
          <div className="animate-item" style={{ '--delay': '60ms' } as React.CSSProperties}>
            {insight && <DailyInsight text={insight.text} source={insight.source} />}
          </div>

          {/* Check-In */}
          <div className="animate-item" style={{ '--delay': '120ms' } as React.CSSProperties}>
            <CheckInCard onComplete={handleCheckinComplete} existingCheckin={todayCheckin} />
          </div>

          {/* Suggested Practice */}
          <div className="animate-item" style={{ '--delay': '180ms' } as React.CSSProperties}>
            <SuggestedPractice practice={suggested} />
          </div>

          {/* Practice Carousel */}
          {practices.length > 0 && (
            <div className="animate-item" style={{ margin: '0 20px 20px', '--delay': '240ms' } as React.CSSProperties}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, paddingLeft: 4 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600 }}>
                  Micro-Practices
                </h2>
                <span style={{ fontSize: 12, color: 'var(--ocean)', cursor: 'pointer', fontWeight: 500 }}>
                  View all →
                </span>
              </div>
              <div className="scroll-y" style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
                {practices.slice(0, 6).map((p: any, i: number) => (
                  <div
                    key={p.id}
                    className="card-lift animate-item"
                    style={{
                      minWidth: 130, padding: 16,
                      background: 'var(--card-bg)', borderRadius: 14,
                      border: `1px solid ${categoryColors[p.category] || '#6B8EAE'}20`,
                      cursor: 'pointer', flexShrink: 0,
                      position: 'relative', overflow: 'hidden',
                      '--delay': `${280 + i * 50}ms`,
                    } as React.CSSProperties}
                  >
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                      background: `linear-gradient(90deg, ${categoryColors[p.category] || '#6B8EAE'}, ${categoryColors[p.category] || '#6B8EAE'}88)`,
                      borderRadius: '14px 14px 0 0',
                    }} />
                    <div style={{ fontSize: 24, marginBottom: 10, marginTop: 4 }}>{p.icon}</div>
                    <h4 style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 15, fontWeight: 600, marginBottom: 4,
                    }}>
                      {p.title}
                    </h4>
                    <p style={{
                      fontSize: 11, color: categoryColors[p.category] || 'var(--ocean)', fontWeight: 500,
                    }}>
                      {p.category.charAt(0).toUpperCase() + p.category.slice(1)} · {Math.ceil(p.duration_seconds / 60)} min
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Journal */}
          <div className="animate-item" style={{ '--delay': '300ms' } as React.CSSProperties}>
            <JournalInput />
          </div>
        </>
      )}

      {/* Watermark */}
      <div style={{
        textAlign: 'center', padding: '20px 0',
        fontSize: 9, color: 'rgba(107,142,174,0.3)',
        letterSpacing: 2, textTransform: 'uppercase',
      }}>
        by Meraki is Love
      </div>
    </div>
  );
}
