import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const categories = [
  { key: 'all', label: 'All', color: 'var(--ocean)' },
  { key: 'breathwork', label: 'Breathwork', color: '#6B8EAE' },
  { key: 'grounding', label: 'Grounding', color: '#8B9E7C' },
  { key: 'visualization', label: 'Visualization', color: '#C4A96A' },
  { key: 'gratitude', label: 'Gratitude', color: '#7A9BB5' },
  { key: 'energy', label: 'Energy', color: '#C4A96A' },
];

export default function PracticesPage() {
  const navigate = useNavigate();
  const [practices, setPractices] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    loadPractices();
  }, []);

  const loadPractices = async () => {
    try {
      const { data } = await api.get('/practices');
      setPractices(data);
    } catch (err) {
      console.error('Failed to load practices:', err);
    }
  };

  const handleFilter = (key: string) => {
    setFilter(key);
    setAnimKey((k) => k + 1); // reset animations when filter changes
  };

  const filtered = filter === 'all'
    ? practices
    : practices.filter((p) => p.category === filter);

  const getCategoryColor = (cat: string) =>
    categories.find((c) => c.key === cat)?.color || 'var(--ocean)';

  return (
    <div className="page-enter" style={{ paddingBottom: 100 }}>
      <div className="animate-item" style={{ padding: '52px 24px 16px', '--delay': '0ms' } as React.CSSProperties}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28, fontWeight: 600, marginBottom: 8,
        }}>
          Micro-Practices
        </h1>
        <p style={{ fontSize: 13, color: 'var(--ocean-light)', lineHeight: 1.5 }}>
          Short guided exercises for clarity and grounding
        </p>
      </div>

      {/* Category Filter */}
      <div
        className="animate-item scroll-y"
        style={{
          display: 'flex', gap: 8, padding: '0 20px 20px',
          overflowX: 'auto',
          '--delay': '60ms',
        } as React.CSSProperties}
      >
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => handleFilter(cat.key)}
            style={{
              padding: '8px 16px', borderRadius: 20, flexShrink: 0,
              fontSize: 12, fontWeight: filter === cat.key ? 600 : 400,
              background: filter === cat.key ? 'var(--ocean)' : 'rgba(107,142,174,0.08)',
              color: filter === cat.key ? 'var(--cream)' : 'var(--warm-brown)',
              border: 'none',
              transition: 'all 0.2s ease',
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Practice List */}
      <div style={{ padding: '0 20px' }}>
        {filtered.map((p: any, i: number) => (
          <div
            key={`${animKey}-${p.id}`}
            className="card-lift animate-item"
            onClick={() => navigate(`/practices/${p.id}`)}
            style={{
              padding: 18, marginBottom: 12,
              background: 'var(--card-bg)', borderRadius: 14,
              border: '1px solid rgba(107,142,174,0.1)',
              display: 'flex', alignItems: 'center', gap: 14,
              cursor: 'pointer',
              '--delay': `${100 + i * 50}ms`,
            } as React.CSSProperties}
          >
            <div style={{
              width: 48, height: 48, borderRadius: 12,
              background: `linear-gradient(135deg, ${getCategoryColor(p.category)}20, ${getCategoryColor(p.category)}10)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, flexShrink: 0,
            }}>
              {p.icon}
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 17, fontWeight: 600, marginBottom: 3,
              }}>
                {p.title}
              </h3>
              <p style={{ fontSize: 12, color: getCategoryColor(p.category), fontWeight: 500 }}>
                {p.category.charAt(0).toUpperCase() + p.category.slice(1)} · {Math.ceil(p.duration_seconds / 60)} min
              </p>
            </div>
            <span style={{ color: 'var(--ocean-light)', fontSize: 16 }}>→</span>
          </div>
        ))}
      </div>
    </div>
  );
}
