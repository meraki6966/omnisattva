import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import AudioPlayer from '../components/AudioPlayer';

export default function PracticeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [practice, setPractice] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (id) loadPractice();
    return () => clearInterval(timerRef.current);
  }, [id]);

  const loadPractice = async () => {
    try {
      const { data } = await api.get(`/practices/${id}`);
      setPractice(data);
      setTimeLeft(data.duration_seconds);
    } catch (err) {
      console.error('Failed to load practice:', err);
    }
  };

  // Text-based timer (fallback when no audio_url)
  const toggleTimer = () => {
    if (isPlaying) {
      clearInterval(timerRef.current);
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev: number) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsPlaying(false);
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleComplete = async () => {
    try {
      await api.post(`/practices/${id}/complete`);
      setCompleted(true);
    } catch (err) {
      console.error('Failed to mark complete:', err);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  if (!practice) {
    return (
      <div style={{ padding: '80px 24px', textAlign: 'center', color: 'var(--ocean-light)' }}>
        Loading...
      </div>
    );
  }

  const minutes = Math.ceil(practice.duration_seconds / 60);

  // Timer ring progress (fallback mode only)
  const timerProgress = practice.duration_seconds > 0
    ? ((practice.duration_seconds - timeLeft) / practice.duration_seconds) * 100
    : 0;

  return (
    <div className="page-enter" style={{ paddingBottom: 100 }}>
      {/* Header */}
      <div style={{ padding: '52px 24px 20px' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'rgba(107,142,174,0.1)', border: 'none',
            padding: '8px 16px', borderRadius: 20,
            fontSize: 13, color: 'var(--ocean)', fontWeight: 500,
            marginBottom: 20, cursor: 'pointer',
          }}
        >
          ← Back
        </button>

        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>{practice.icon}</div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 28, fontWeight: 600, marginBottom: 6,
          }}>
            {practice.title}
          </h1>
          <p style={{ fontSize: 13, color: 'var(--ocean)', fontWeight: 500 }}>
            {practice.category.charAt(0).toUpperCase() + practice.category.slice(1)} · {minutes} min
          </p>
        </div>
      </div>

      {/* ── Audio Player (when audio_url exists) ── */}
      {practice.audio_url ? (
        <AudioPlayer
          src={practice.audio_url}
          duration={practice.duration_seconds}
          onComplete={handleComplete}
        />
      ) : (
        /* ── Text Timer (fallback) ── */
        <div style={{
          margin: '0 20px 24px', padding: 28,
          background: 'var(--card-bg)', borderRadius: 'var(--radius)',
          border: '1px solid rgba(107,142,174,0.12)',
          boxShadow: 'var(--shadow-soft)',
          textAlign: 'center',
        }}>
          {/* Progress ring */}
          <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 20px' }}>
            <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(107,142,174,0.1)" strokeWidth="6" />
              <circle
                cx="60" cy="60" r="52" fill="none"
                stroke="url(#timerGradient)" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={`${2 * Math.PI * 52 * (1 - timerProgress / 100)}`}
                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
              />
              <defs>
                <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--ocean)" />
                  <stop offset="100%" stopColor="var(--sage)" />
                </linearGradient>
              </defs>
            </svg>
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              fontFamily: 'var(--font-display)',
              fontSize: 28, fontWeight: 600, color: 'var(--charcoal)',
            }}>
              {formatTime(timeLeft)}
            </div>
          </div>

          <button
            onClick={toggleTimer}
            style={{
              width: 60, height: 60, borderRadius: '50%',
              background: completed
                ? 'linear-gradient(135deg, var(--sage), var(--sage-dark))'
                : 'linear-gradient(135deg, var(--ocean), var(--ocean-dark))',
              color: 'var(--cream)', fontSize: 22,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto',
              border: 'none', cursor: 'pointer',
              boxShadow: 'var(--shadow-ocean)',
              transition: 'all 0.2s ease',
            }}
          >
            {completed ? '✓' : isPlaying ? '⏸' : '▶'}
          </button>

          {completed && (
            <p style={{
              marginTop: 16, fontSize: 14, color: 'var(--sage)',
              fontWeight: 600, fontFamily: 'var(--font-display)',
            }}>
              Practice complete ✨
            </p>
          )}
        </div>
      )}

      {/* Practice Content — always visible below player */}
      <div style={{
        margin: '0 20px', padding: 24,
        background: 'var(--card-bg)', borderRadius: 'var(--radius)',
        border: '1px solid rgba(107,142,174,0.12)',
      }}>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 18, fontWeight: 600, marginBottom: 16,
          color: 'var(--ocean)',
        }}>
          Guided Instructions
        </h3>
        <div style={{
          fontSize: 15, lineHeight: 1.8, color: 'var(--charcoal)',
          whiteSpace: 'pre-line',
        }}>
          {practice.text_content}
        </div>
      </div>
    </div>
  );
}
