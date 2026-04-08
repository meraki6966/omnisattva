import { useNavigate } from 'react-router-dom';

interface Practice {
  id: string;
  title: string;
  category: string;
  duration_seconds: number;
  icon: string;
}

interface SuggestedPracticeProps {
  practice: Practice | null;
}

const categoryColors: Record<string, string> = {
  breathwork: 'var(--ocean)',
  grounding: 'var(--sage)',
  visualization: 'var(--gold)',
  reflection: 'var(--ocean-light)',
  gratitude: 'var(--ocean-light)',
  energy: 'var(--gold)',
};

export default function SuggestedPractice({ practice }: SuggestedPracticeProps) {
  const navigate = useNavigate();

  if (!practice) return null;

  const minutes = Math.ceil(practice.duration_seconds / 60);
  const color = categoryColors[practice.category] || 'var(--ocean)';

  return (
    <div style={{ margin: '0 20px 20px' }}>
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: 20, fontWeight: 600, marginBottom: 14, paddingLeft: 4,
      }}>
        Suggested for You
      </h2>
      <div
        className="card-lift"
        onClick={() => navigate(`/practices/${practice.id}`)}
        style={{
          padding: 20, background: 'var(--card-bg)', borderRadius: 'var(--radius)',
          border: '1px solid rgba(107,142,174,0.15)',
          boxShadow: 'var(--shadow-soft)',
          display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer',
        }}
      >
        <div style={{
          width: 56, height: 56, borderRadius: 14,
          background: 'linear-gradient(135deg, rgba(107,142,174,0.2), rgba(139,158,124,0.15))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, flexShrink: 0,
        }}>
          {practice.icon}
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 18, fontWeight: 600, marginBottom: 2,
          }}>
            {practice.title}
          </h3>
          <p style={{ fontSize: 12, color, fontWeight: 500 }}>
            {practice.category.charAt(0).toUpperCase() + practice.category.slice(1)} · {minutes} min · Audio
          </p>
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--ocean), var(--ocean-dark))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'var(--shadow-ocean)',
          flexShrink: 0,
        }}>
          <span style={{ color: 'var(--cream)', fontSize: 18, marginLeft: 2 }}>▶</span>
        </div>
      </div>
    </div>
  );
}
