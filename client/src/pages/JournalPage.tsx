import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function JournalPage() {
  const [entries, setEntries] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    try {
      const { data } = await api.get('/journal/history?limit=50');
      setEntries(data.entries);
    } catch (err) {
      console.error('Failed to load journal:', err);
    }
  };

  const handleSave = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await api.post('/journal', { content: text });
      setText('');
      loadEntries();
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const grouped = entries.reduce((acc: Record<string, any[]>, entry) => {
    const date = entry.entry_date.split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(entry);
    return acc;
  }, {});

  // Flat index for staggered delay across all entries
  let entryIndex = 0;

  return (
    <div className="page-enter" style={{ paddingBottom: 100 }}>
      <div className="animate-item" style={{ padding: '52px 24px 16px', '--delay': '0ms' } as React.CSSProperties}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28, fontWeight: 600, marginBottom: 8,
        }}>
          Clarity Journal
        </h1>
        <p style={{ fontSize: 13, color: 'var(--ocean-light)', lineHeight: 1.5 }}>
          Your space for reflection and presence
        </p>
      </div>

      {/* New Entry */}
      <div
        className="animate-item"
        style={{
          margin: '0 20px 24px', padding: 22,
          background: 'var(--card-bg)', borderRadius: 'var(--radius)',
          border: '1px solid rgba(107,142,174,0.12)',
          boxShadow: 'var(--shadow-soft)',
          '--delay': '60ms',
        } as React.CSSProperties}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's present for you right now..."
          style={{
            width: '100%', minHeight: 100, padding: 14,
            background: 'rgba(107,142,174,0.04)',
            border: '1px solid rgba(107,142,174,0.15)',
            borderRadius: 'var(--radius-sm)', resize: 'vertical',
            fontSize: 14, color: 'var(--charcoal)', lineHeight: 1.6,
            outline: 'none', boxSizing: 'border-box',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.4)')}
          onBlur={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.15)')}
        />
        {text.length > 0 && (
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              marginTop: 12, padding: '12px 24px',
              background: 'linear-gradient(135deg, var(--ocean), var(--ocean-dark))',
              color: 'var(--cream)', borderRadius: 'var(--radius-sm)',
              fontSize: 14, fontWeight: 600,
              boxShadow: 'var(--shadow-ocean)',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? 'Saving...' : 'Save Entry'}
          </button>
        )}
      </div>

      {/* Journal History */}
      <div style={{ padding: '0 20px' }}>
        {Object.keys(grouped).length === 0 ? (
          <div
            className="animate-item"
            style={{
              textAlign: 'center', padding: '40px 20px',
              color: 'var(--ocean-light)', fontSize: 14,
              '--delay': '120ms',
            } as React.CSSProperties}
          >
            <div style={{ fontSize: 32, marginBottom: 12 }}>✎</div>
            <p>Your journal is waiting.</p>
            <p style={{ fontSize: 12, marginTop: 4, opacity: 0.7 }}>
              Start writing above to capture your first entry.
            </p>
          </div>
        ) : (
          Object.entries(grouped).map(([date, dateEntries]) => {
            const groupDelay = 100 + entryIndex * 40;
            return (
              <div key={date} style={{ marginBottom: 20 }}>
                <p
                  className="animate-item"
                  style={{
                    fontSize: 11, color: 'var(--ocean)',
                    letterSpacing: 1.5, textTransform: 'uppercase',
                    fontWeight: 600, marginBottom: 10, paddingLeft: 4,
                    '--delay': `${groupDelay}ms`,
                  } as React.CSSProperties}
                >
                  {formatDate(date)}
                </p>
                {dateEntries.map((entry: any) => {
                  const delay = 120 + (entryIndex++) * 40;
                  return (
                    <div
                      key={entry.id}
                      className="animate-item"
                      style={{
                        padding: 18, marginBottom: 8,
                        background: 'var(--card-bg)', borderRadius: 14,
                        border: '1px solid rgba(107,142,174,0.08)',
                        fontSize: 14, lineHeight: 1.7,
                        color: 'var(--charcoal)',
                        whiteSpace: 'pre-line',
                        '--delay': `${delay}ms`,
                      } as React.CSSProperties}
                    >
                      {entry.content}
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
