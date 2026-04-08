import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, displayName || undefined);
      }
      // Clear form before navigating so the filled fields never flash
      setEmail('');
      setPassword('');
      setDisplayName('');
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center', alignItems: 'center',
      padding: '40px 24px',
    }}>
      {/* Logo Area */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(107,142,174,0.2), rgba(139,158,124,0.15))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          border: '2px solid rgba(107,142,174,0.15)',
        }}>
          <span style={{ fontSize: 36 }}>🌿</span>
        </div>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 38, fontWeight: 300, color: 'var(--charcoal)',
          marginBottom: 8, letterSpacing: 1,
        }}>
          Omnisattva
        </h1>
        <p style={{
          fontSize: 14, color: 'var(--ocean)',
          fontWeight: 400, letterSpacing: 0.5,
        }}>
          Clarity from the inside out
        </p>
      </div>

      {/* Auth Form */}
      <div style={{
        width: '100%', maxWidth: 360, padding: 28,
        background: 'var(--card-bg)',
        borderRadius: 'var(--radius)',
        border: '1px solid rgba(107,142,174,0.12)',
        boxShadow: 'var(--shadow-soft)',
      }}>
        {/* Toggle */}
        <div style={{
          display: 'flex', gap: 0, marginBottom: 24,
          background: 'rgba(107,142,174,0.08)', borderRadius: 10,
          padding: 3,
        }}>
          {['Sign In', 'Create Account'].map((label, i) => {
            const active = (i === 0 && isLogin) || (i === 1 && !isLogin);
            return (
              <button
                key={label}
                onClick={() => { setIsLogin(i === 0); setError(''); }}
                style={{
                  flex: 1, padding: '10px 0',
                  background: active ? 'white' : 'transparent',
                  color: active ? 'var(--ocean)' : 'var(--warm-brown)',
                  borderRadius: 8, fontSize: 13, fontWeight: active ? 600 : 400,
                  boxShadow: active ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Fields */}
        {!isLogin && (
          <input
            type="text"
            placeholder="Your name (optional)"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={{
              width: '100%', padding: '14px 16px', marginBottom: 12,
              background: 'rgba(107,142,174,0.04)',
              border: '1px solid rgba(107,142,174,0.15)',
              borderRadius: 'var(--radius-sm)', fontSize: 14,
              color: 'var(--charcoal)', outline: 'none',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.4)')}
            onBlur={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.15)')}
          />
        )}

        <input
          type="email"
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: '100%', padding: '14px 16px', marginBottom: 12,
            background: 'rgba(107,142,174,0.04)',
            border: '1px solid rgba(107,142,174,0.15)',
            borderRadius: 'var(--radius-sm)', fontSize: 14,
            color: 'var(--charcoal)', outline: 'none',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.4)')}
          onBlur={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.15)')}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: '100%', padding: '14px 16px', marginBottom: 20,
            background: 'rgba(107,142,174,0.04)',
            border: '1px solid rgba(107,142,174,0.15)',
            borderRadius: 'var(--radius-sm)', fontSize: 14,
            color: 'var(--charcoal)', outline: 'none',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.4)')}
          onBlur={(e) => (e.target.style.borderColor = 'rgba(107,142,174,0.15)')}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        />

        {error && (
          <p style={{
            fontSize: 13, color: '#c0392b', marginBottom: 16,
            padding: '10px 14px', background: 'rgba(192,57,43,0.06)',
            borderRadius: 8, lineHeight: 1.4,
          }}>
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || !email || !password}
          style={{
            width: '100%', padding: '14px 0',
            background: 'linear-gradient(135deg, var(--ocean), var(--ocean-dark))',
            color: 'var(--cream)', borderRadius: 'var(--radius-sm)',
            fontSize: 15, fontWeight: 600, letterSpacing: 0.5,
            boxShadow: 'var(--shadow-ocean)',
            opacity: loading || !email || !password ? 0.6 : 1,
            transition: 'all 0.2s ease',
          }}
        >
          {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
        </button>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 28, textAlign: 'center' }}>
        <button
          onClick={() => navigate('/privacy')}
          style={{
            background: 'none', border: 'none',
            fontSize: 12, color: 'rgba(107,142,174,0.6)',
            cursor: 'pointer', padding: '4px 8px',
            textDecoration: 'underline',
          }}
        >
          Privacy Policy
        </button>
        <p style={{
          marginTop: 10, fontSize: 9,
          color: 'rgba(107,142,174,0.35)',
          letterSpacing: 2, textTransform: 'uppercase',
        }}>
          by Meraki is Love
        </p>
      </div>
    </div>
  );
}
