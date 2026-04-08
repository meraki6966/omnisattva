import { useLocation, useNavigate } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Home', icon: '⊙' },
  { path: '/practices', label: 'Practices', icon: '❋' },
  { path: '/journal', label: 'Journal', icon: '✎' },
  { path: '/profile', label: 'Profile', icon: '◯' },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: '50%',
      transform: 'translateX(-50%)',
      width: '100%',
      maxWidth: 430,
      background: 'rgba(253,251,247,0.92)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(107,142,174,0.1)',
      display: 'flex',
      justifyContent: 'space-around',
      padding: '10px 0 28px',
      zIndex: 50,
    }}>
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              background: 'none',
              border: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 3,
              padding: '4px 16px',
              opacity: isActive ? 1 : 0.4,
              transition: 'opacity 0.2s ease',
            }}
          >
            <span style={{
              fontSize: 20,
              color: isActive ? 'var(--ocean)' : 'var(--warm-brown)',
            }}>
              {item.icon}
            </span>
            <span style={{
              fontSize: 10,
              color: isActive ? 'var(--ocean)' : 'var(--warm-brown)',
              fontWeight: isActive ? 600 : 400,
              letterSpacing: 0.5,
            }}>
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
