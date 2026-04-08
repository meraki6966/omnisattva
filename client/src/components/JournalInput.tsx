import { useState } from 'react';
import api from '../utils/api';

export default function JournalInput() {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await api.post('/journal', { content: text });
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        setText('');
      }, 2000);
    } catch (err) {
      console.error('Journal save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <div style={{
      margin: '0 20px 20px', padding: 22,
      background: 'var(--card-bg)',
      borderRadius: 'var(--radius)',
      border: '1px solid rgba(107,142,174,0.12)',
      boxShadow: '0 4px 20px rgba(107,142,174,0.06)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600 }}>
          Clarity Journal
        </h2>
        <span style={{ fontSize: 12, color: 'var(--ocean)', fontWeight: 500 }}>
          {today}
        </span>
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What's present for you right now..."
        style={{
          width: '100%', minHeight: 80, padding: 14,
          background: 'linear-gradient(135deg, rgba(107,142,174,0.04), rgba(139,158,124,0.04))',
          border: '1px solid rgba(107,142,174,0.15)',
          borderRadius: 'var(--radius-sm)', resize: 'vertical',
          fontSize: 14, color: 'var(--charcoal)', lineHeight: 1.6,
          outline: 'none', boxSizing: 'border-box',
          transition: 'border-color 0.2s',
        }}
        onFocus={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.4)')}
        onBlur={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.15)')}
      />
      {text.length > 0 && (
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            marginTop: 10, padding: '10px 20px',
            background: saved ? 'var(--sage)' : 'transparent',
            color: saved ? 'var(--cream)' : 'var(--ocean)',
            border: `1.5px solid ${saved ? 'var(--sage)' : 'var(--ocean)'}`,
            borderRadius: 10, fontSize: 13, fontWeight: 600,
            transition: 'all 0.2s ease',
          }}
        >
          {saved ? '✓ Saved' : saving ? 'Saving...' : 'Save Entry'}
        </button>
      )}
    </div>
  );
}
