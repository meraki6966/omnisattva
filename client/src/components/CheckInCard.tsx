import { useState } from 'react';
import api from '../utils/api';

const levelLabels = ['Low', 'Settling', 'Balanced', 'Bright', 'Radiant'];

interface SliderProps {
  label: string;
  emoji: string;
  value: number;
  onChange: (v: number) => void;
  color: string;
}

const CheckInSlider = ({ label, emoji, value, onChange, color }: SliderProps) => (
  <div style={{ marginBottom: 16 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
      <span style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600 }}>
        {emoji} {label}
      </span>
      <span style={{ fontSize: 12, color, fontWeight: 500 }}>
        {levelLabels[value - 1]}
      </span>
    </div>
    <div style={{ position: 'relative', height: 32, display: 'flex', alignItems: 'center' }}>
      <div style={{
        position: 'absolute', width: '100%', height: 6, borderRadius: 3,
        background: `linear-gradient(90deg, #d4c9b8, ${color}, var(--gold))`,
        opacity: 0.25,
      }} />
      <div style={{
        position: 'absolute', width: `${(value / 5) * 100}%`, height: 6, borderRadius: 3,
        background: `linear-gradient(90deg, ${color}, var(--gold))`,
        transition: 'width 0.3s ease',
      }} />
      <input
        type="range" min="1" max="5" value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ position: 'absolute', width: '100%', height: 32, opacity: 0, cursor: 'pointer', zIndex: 2 }}
      />
      <div style={{
        position: 'absolute',
        left: `calc(${((value - 1) / 4) * 100}% - 10px)`,
        width: 20, height: 20, borderRadius: '50%',
        background: 'var(--cream)',
        border: `2.5px solid ${color}`,
        boxShadow: `0 2px 8px ${color}33`,
        transition: 'left 0.3s ease',
        pointerEvents: 'none',
      }} />
    </div>
  </div>
);

interface CheckInCardProps {
  onComplete: (streak: number) => void;
  existingCheckin: any | null;
}

export default function CheckInCard({ onComplete, existingCheckin }: CheckInCardProps) {
  const [mind, setMind] = useState(existingCheckin?.mind_level || 3);
  const [heart, setHeart] = useState(existingCheckin?.heart_level || 3);
  const [energy, setEnergy] = useState(existingCheckin?.energy_level || 3);
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(!!existingCheckin);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post('/checkins', {
        mindLevel: mind,
        heartLevel: heart,
        energyLevel: energy,
      });
      setCompleted(true);
      onComplete(data.streak);
    } catch (err) {
      console.error('Check-in failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (completed) {
    return (
      <div className="bounce-in" style={{
        margin: '0 20px 20px', padding: 24,
        background: 'linear-gradient(135deg, var(--ocean), var(--ocean-dark), var(--sage))',
        borderRadius: 'var(--radius)',
        boxShadow: '0 4px 20px rgba(107,142,174,0.3)',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>✓</div>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 20, fontWeight: 600, color: 'var(--cream)', marginBottom: 4,
        }}>
          You've checked in today
        </h3>
        <p style={{ fontSize: 13, color: 'rgba(245,240,232,0.8)' }}>
          Mind: {levelLabels[mind - 1]} · Heart: {levelLabels[heart - 1]} · Energy: {levelLabels[energy - 1]}
        </p>
      </div>
    );
  }

  return (
    <div style={{
      margin: '0 20px 20px', padding: 24,
      background: 'var(--card-bg)',
      borderRadius: 'var(--radius)',
      border: '1px solid rgba(139,158,124,0.15)',
      boxShadow: 'var(--shadow-soft)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600 }}>
          Clarity Check-In
        </h2>
        <span style={{
          fontSize: 11, color: 'var(--ocean)',
          background: 'rgba(107,142,174,0.1)', padding: '4px 10px', borderRadius: 10,
        }}>
          30 sec
        </span>
      </div>
      <p style={{ fontSize: 13, color: 'var(--warm-brown)', marginBottom: 20, lineHeight: 1.5 }}>
        How are you arriving in this moment?
      </p>

      <CheckInSlider label="Mind" emoji="🧠" value={mind} onChange={setMind} color="var(--ocean)" />
      <CheckInSlider label="Heart" emoji="💚" value={heart} onChange={setHeart} color="var(--sage)" />
      <CheckInSlider label="Energy" emoji="⚡" value={energy} onChange={setEnergy} color="var(--gold)" />

      <button
        onClick={handleSubmit}
        disabled={submitting}
        style={{
          width: '100%', padding: '14px 0', marginTop: 8,
          background: 'linear-gradient(135deg, var(--ocean), var(--ocean-dark))',
          color: 'var(--cream)', borderRadius: 'var(--radius-sm)',
          fontSize: 15, fontWeight: 600, letterSpacing: 0.5,
          boxShadow: 'var(--shadow-ocean)',
          opacity: submitting ? 0.7 : 1,
          transition: 'all 0.2s ease',
        }}
      >
        {submitting ? 'Saving...' : 'Complete Check-In'}
      </button>
    </div>
  );
}
