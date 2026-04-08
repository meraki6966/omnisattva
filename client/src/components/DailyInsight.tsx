interface DailyInsightProps {
  text: string;
  source: string;
}

export default function DailyInsight({ text, source }: DailyInsightProps) {
  return (
    <div style={{
      margin: '0 20px 20px',
      padding: 22,
      background: 'linear-gradient(135deg, rgba(107,142,174,0.14) 0%, rgba(122,155,181,0.08) 50%, rgba(196,169,106,0.08) 100%)',
      borderRadius: 'var(--radius)',
      border: '1px solid rgba(107,142,174,0.18)',
    }}>
      <p style={{
        fontSize: 10, color: 'var(--ocean)',
        marginBottom: 10, letterSpacing: 2, textTransform: 'uppercase', fontWeight: 600,
      }}>
        ✦ Daily Reflection
      </p>
      <p style={{
        fontFamily: 'var(--font-display)',
        fontSize: 18, fontWeight: 400, fontStyle: 'italic',
        lineHeight: 1.5,
      }}>
        "{text}"
      </p>
      <p style={{
        fontSize: 11, color: 'var(--ocean-light)',
        marginTop: 10, fontWeight: 500,
      }}>
        — {source}
      </p>
    </div>
  );
}
