import { useState, useEffect, useRef, useCallback } from 'react';

interface AudioPlayerProps {
  src: string;
  duration: number;        // from practice data (seconds) — used before metadata loads
  onComplete: () => void;
}

const RING_R = 52;
const CIRCUMFERENCE = 2 * Math.PI * RING_R; // ≈ 326.7

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${(s % 60).toString().padStart(2, '0')}`;
}

export default function AudioPlayer({ src, duration, onComplete }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(duration);
  const [volume, setVolume] = useState(0.85);
  const [isSeeking, setIsSeeking] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isHoveringThumb, setIsHoveringThumb] = useState(false);

  // ── Audio event listeners ────��──────────────────���───────────────────────────
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);

    const onLoadedMetadata = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setAudioDuration(audio.duration);
      }
      setIsLoading(false);
    };

    const onCanPlay = () => setIsLoading(false);

    const onEnded = () => {
      setIsPlaying(false);
      setCompleted(true);
      onComplete();
    };

    const onError = () => {
      setIsLoading(false);
      setHasError(true);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    // Set initial volume
    audio.volume = 0.85;

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [duration, onComplete]);

  // ── Play / Pause ───────────────────────────────────────��───────────────────
  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || isLoading || hasError || completed) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play()
        .then(() => setIsPlaying(true))
        .catch(() => setHasError(true));
    }
  }, [isPlaying, isLoading, hasError, completed]);

  // ── Seeking ─────────────────────────────���──────────────────────────────���───
  const seekToClientX = useCallback((clientX: number) => {
    const bar = progressBarRef.current;
    const audio = audioRef.current;
    if (!bar || !audio || completed) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const newTime = ratio * audioDuration;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  }, [audioDuration, completed]);

  useEffect(() => {
    if (!isSeeking) return;
    const onMouseMove = (e: MouseEvent) => seekToClientX(e.clientX);
    const onTouchMove = (e: TouchEvent) => seekToClientX(e.touches[0].clientX);
    const onEnd = () => setIsSeeking(false);

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('touchend', onEnd);

    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onEnd);
    };
  }, [isSeeking, seekToClientX]);

  // ── Volume ────────────────────────���───────────────────────────────────���────
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  // ── Derived values ───────────────────────────��─────────────────────────────
  const progress = audioDuration > 0 ? currentTime / audioDuration : 0;
  const ringOffset = CIRCUMFERENCE * (1 - progress);
  const volumeIcon = volume === 0 ? '🔇' : volume < 0.4 ? '🔈' : volume < 0.75 ? '🔉' : '🔊';

  const btnBg = completed
    ? 'linear-gradient(135deg, var(--sage), var(--sage-dark))'
    : 'linear-gradient(135deg, var(--ocean), var(--ocean-dark))';

  // ── Render ──────────────────────────��──────────────────────────────��───────
  return (
    <div style={{
      margin: '0 20px 24px', padding: '28px 28px 24px',
      background: 'var(--card-bg)', borderRadius: 'var(--radius)',
      border: '1px solid rgba(107,142,174,0.12)',
      boxShadow: 'var(--shadow-soft)',
      textAlign: 'center',
    }}>
      {/* Hidden audio element */}
      <audio ref={audioRef} src={src} preload="metadata" />

      {/* ── Progress Ring ── */}
      <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 20px' }}>
        <svg width="120" height="120" style={{ transform: 'rotate(-90deg)' }}>
          <defs>
            <linearGradient id="audioRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6B8EAE" />
              <stop offset="100%" stopColor="#8B9E7C" />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx="60" cy="60" r={RING_R}
            fill="none" stroke="rgba(107,142,174,0.1)" strokeWidth="6"
          />
          {/* Fill */}
          <circle
            cx="60" cy="60" r={RING_R}
            fill="none" stroke="url(#audioRingGrad)" strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={ringOffset}
            style={{ transition: isSeeking ? 'none' : 'stroke-dashoffset 0.25s linear' }}
          />
        </svg>
        {/* Center time */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          fontFamily: 'var(--font-display)',
          fontSize: 26, fontWeight: 600, color: 'var(--charcoal)',
          lineHeight: 1,
        }}>
          {formatTime(currentTime)}
        </div>
      </div>

      {/* ── Play / Pause Button ── */}
      <button
        onClick={togglePlay}
        disabled={isLoading || hasError}
        style={{
          width: 60, height: 60, borderRadius: '50%',
          background: btnBg,
          color: 'var(--cream)', fontSize: isLoading ? 14 : 22,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          border: 'none', cursor: isLoading || hasError ? 'default' : 'pointer',
          boxShadow: 'var(--shadow-ocean)',
          opacity: hasError ? 0.5 : 1,
          transition: 'transform 0.15s ease, opacity 0.2s ease',
        }}
        onMouseEnter={(e) => { if (!isLoading && !hasError) e.currentTarget.style.transform = 'scale(1.06)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
      >
        {isLoading ? (
          <span style={{ fontFamily: 'var(--font-body)', letterSpacing: 1 }}>···</span>
        ) : completed ? '✓' : isPlaying ? '⏸' : '▶'}
      </button>

      {hasError && (
        <p style={{
          fontSize: 12, color: 'var(--warm-brown)',
          marginBottom: 16, lineHeight: 1.5,
        }}>
          Audio unavailable
        </p>
      )}

      {/* ── Progress Bar ── */}
      {!hasError && (
        <div style={{ marginBottom: 16 }}>
          {/* Track */}
          <div
            ref={progressBarRef}
            onMouseDown={(e) => { setIsSeeking(true); seekToClientX(e.clientX); }}
            onTouchStart={(e) => { setIsSeeking(true); seekToClientX(e.touches[0].clientX); }}
            onMouseEnter={() => setIsHoveringThumb(true)}
            onMouseLeave={() => { if (!isSeeking) setIsHoveringThumb(false); }}
            style={{
              height: 5, borderRadius: 3,
              background: 'rgba(107,142,174,0.15)',
              position: 'relative',
              cursor: completed ? 'default' : 'pointer',
              marginBottom: 10,
              userSelect: 'none',
            }}
          >
            {/* Filled portion */}
            <div style={{
              position: 'absolute', top: 0, left: 0, bottom: 0,
              width: `${progress * 100}%`,
              background: 'linear-gradient(90deg, var(--ocean), var(--sage))',
              borderRadius: 3,
              transition: isSeeking ? 'none' : 'width 0.25s linear',
            }} />
            {/* Thumb */}
            <div style={{
              position: 'absolute',
              left: `calc(${progress * 100}% - 8px)`,
              top: '50%', transform: 'translateY(-50%)',
              width: isHoveringThumb || isSeeking ? 18 : 14,
              height: isHoveringThumb || isSeeking ? 18 : 14,
              borderRadius: '50%',
              background: 'white',
              border: '2.5px solid var(--ocean)',
              boxShadow: '0 1px 8px rgba(107,142,174,0.45)',
              transition: isSeeking
                ? 'left 0s, width 0.15s ease, height 0.15s ease'
                : 'left 0.25s linear, width 0.15s ease, height 0.15s ease',
              pointerEvents: 'none',
            }} />
          </div>

          {/* Time labels */}
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: 12, color: 'rgba(139,111,78,0.7)',
            fontVariantNumeric: 'tabular-nums',
          }}>
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(audioDuration)}</span>
          </div>
        </div>
      )}

      {/* ── Volume ── */}
      {!hasError && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 4px 0',
          borderTop: '1px solid rgba(107,142,174,0.08)',
        }}>
          <span style={{ fontSize: 15, userSelect: 'none' }}>{volumeIcon}</span>
          <input
            type="range"
            min="0" max="1" step="0.02"
            value={volume}
            onChange={handleVolumeChange}
            style={{
              flex: 1, height: 4, cursor: 'pointer',
              accentColor: 'var(--ocean)',
              appearance: 'auto',
            }}
          />
        </div>
      )}

      {/* ── Completion message ── */}
      {completed && (
        <p style={{
          marginTop: 18, fontSize: 15, color: 'var(--sage)',
          fontWeight: 600, fontFamily: 'var(--font-display)',
          letterSpacing: 0.3,
        }}>
          Practice complete ✨
        </p>
      )}
    </div>
  );
}
