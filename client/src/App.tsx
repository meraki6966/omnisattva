import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import BottomNav from './components/BottomNav';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import PracticesPage from './pages/PracticesPage';
import PracticeDetailPage from './pages/PracticeDetailPage';
import JournalPage from './pages/JournalPage';
import ProfilePage from './pages/ProfilePage';
import OnboardingPage, { ONBOARDING_KEY } from './pages/OnboardingPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column',
        background: 'linear-gradient(160deg, #FDFBF7 0%, #EDE8DF 100%)',
      }}>
        {/* Icon */}
        <div style={{ marginBottom: 28, position: 'relative', width: 96, height: 96 }}>
          <svg viewBox="0 0 512 512" width="96" height="96">
            <defs>
              <radialGradient id="ldBg" cx="38%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#FDFBF7"/>
                <stop offset="100%" stopColor="#EDE8DF"/>
              </radialGradient>
            </defs>
            <rect width="512" height="512" rx="110" ry="110" fill="url(#ldBg)"/>
            <circle cx="256" cy="256" r="176" fill="none" stroke="#6B8EAE" strokeWidth="28"/>
            <circle cx="256" cy="256" r="112" fill="none" stroke="#8B9E7C" strokeWidth="22"/>
            <line x1="256" y1="305" x2="256" y2="194" stroke="#8B9E7C" strokeWidth="9" strokeLinecap="round"/>
            <path d="M256,270 C238,254 222,230 240,210 C252,218 259,248 256,270Z" fill="#8B9E7C"/>
            <path d="M256,252 C274,234 292,208 274,190 C262,200 253,230 256,252Z" fill="#6B8EAE" opacity="0.72"/>
          </svg>
        </div>
        <p style={{
          fontFamily: 'var(--font-display)',
          fontSize: 34, fontWeight: 300,
          color: 'var(--charcoal)', letterSpacing: 1,
          marginBottom: 8,
        }}>
          Omnisattva
        </p>
        <p style={{
          fontSize: 13, color: 'var(--ocean)',
          fontWeight: 400, letterSpacing: 0.5,
          marginBottom: 48,
        }}>
          Clarity from the inside out
        </p>
        <p style={{
          fontSize: 9, color: 'rgba(139,158,124,0.5)',
          letterSpacing: 3, textTransform: 'uppercase',
          position: 'absolute', bottom: 40,
        }}>
          by Meraki is Love
        </p>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function OnboardingGuard() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const done = localStorage.getItem(ONBOARDING_KEY);
    if (!done && location.pathname !== '/onboarding') {
      navigate('/onboarding', { replace: true });
    }
  }, []);

  return null;
}

function AppLayout() {
  return (
    <>
      <OnboardingGuard />
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/practices" element={<ProtectedRoute><PracticesPage /></ProtectedRoute>} />
        <Route path="/practices/:id" element={<ProtectedRoute><PracticeDetailPage /></ProtectedRoute>} />
        <Route path="/journal" element={<ProtectedRoute><JournalPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <BottomNavWrapper />
    </>
  );
}

function BottomNavWrapper() {
  const { user } = useAuth();
  const location = useLocation();
  const hideOnPaths = ['/login', '/onboarding', '/privacy'];
  if (!user || hideOnPaths.includes(location.pathname)) return null;
  return <BottomNav />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </BrowserRouter>
  );
}
