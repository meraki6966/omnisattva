import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import {
  NOTIF_ENABLED_KEY,
  NOTIF_HOUR_KEY,
  requestPermissions,
  registerPushToken,
  scheduleDailyReminder,
  cancelDailyReminder,
} from '../utils/notifications';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Notification settings (persisted in localStorage)
  const [notifEnabled, setNotifEnabled] = useState(
    () => localStorage.getItem(NOTIF_ENABLED_KEY) === 'true'
  );
  const [notifHour, setNotifHour] = useState(
    () => parseInt(localStorage.getItem(NOTIF_HOUR_KEY) || '8', 10)
  );
  const [notifLoading, setNotifLoading] = useState(false);

  // Reschedule when hour changes while notifications are on
  useEffect(() => {
    if (notifEnabled) {
      scheduleDailyReminder(notifHour).catch(() => {});
    }
    localStorage.setItem(NOTIF_HOUR_KEY, String(notifHour));
  }, [notifHour]);

  const handleToggleNotifications = async () => {
    if (notifLoading) return;
    setNotifLoading(true);

    if (notifEnabled) {
      // Turn off
      await cancelDailyReminder();
      setNotifEnabled(false);
      localStorage.setItem(NOTIF_ENABLED_KEY, 'false');
    } else {
      // Turn on
      const granted = await requestPermissions();
      if (granted) {
        await registerPushToken();
        await scheduleDailyReminder(notifHour);
        setNotifEnabled(true);
        localStorage.setItem(NOTIF_ENABLED_KEY, 'true');
      }
    }

    setNotifLoading(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete('/auth/me');
      logout();
    } catch (err) {
      console.error('Delete failed:', err);
      setDeleting(false);
    }
  };

  const hourLabel = (h: number) => {
    const ampm = h < 12 ? 'AM' : 'PM';
    const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${display}:00 ${ampm}`;
  };

  return (
    <div className="page-enter" style={{ paddingBottom: 100 }}>
      <div style={{ padding: '52px 24px 20px' }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28, fontWeight: 600, marginBottom: 8,
        }}>
          Profile
        </h1>
      </div>

      {/* User Info */}
      <div style={{
        margin: '0 20px 20px', padding: 24,
        background: 'var(--card-bg)', borderRadius: 'var(--radius)',
        border: '1px solid rgba(107,142,174,0.12)',
        boxShadow: 'var(--shadow-soft)',
        textAlign: 'center',
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--ocean), var(--sage))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 16px',
          fontSize: 28, color: 'var(--cream)',
          fontFamily: 'var(--font-display)', fontWeight: 600,
        }}>
          {(user?.displayName || user?.email || 'U').charAt(0).toUpperCase()}
        </div>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 22, fontWeight: 600, marginBottom: 4,
        }}>
          {user?.displayName || 'Welcome'}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--ocean-light)' }}>
          {user?.email}
        </p>
      </div>

      {/* Stats */}
      <div style={{
        margin: '0 20px 20px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12,
      }}>
        <div style={{
          padding: 20, background: 'var(--card-bg)', borderRadius: 14,
          border: '1px solid rgba(107,142,174,0.1)',
          textAlign: 'center',
        }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: 32, fontWeight: 600, color: 'var(--ocean)',
            marginBottom: 4,
          }}>
            {user?.currentStreak || 0}
          </div>
          <p style={{ fontSize: 11, color: 'var(--warm-brown)', fontWeight: 500, letterSpacing: 0.5 }}>
            Current Streak
          </p>
        </div>
        <div style={{
          padding: 20, background: 'var(--card-bg)', borderRadius: 14,
          border: '1px solid rgba(107,142,174,0.1)',
          textAlign: 'center',
        }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: 32, fontWeight: 600, color: 'var(--gold)',
            marginBottom: 4,
          }}>
            {user?.longestStreak || 0}
          </div>
          <p style={{ fontSize: 11, color: 'var(--warm-brown)', fontWeight: 500, letterSpacing: 0.5 }}>
            Longest Streak
          </p>
        </div>
      </div>

      {/* Notifications */}
      <div style={{
        margin: '0 20px 20px', padding: 20,
        background: 'var(--card-bg)', borderRadius: 'var(--radius)',
        border: '1px solid rgba(107,142,174,0.12)',
        boxShadow: 'var(--shadow-soft)',
      }}>
        <p style={{
          fontSize: 11, color: 'var(--ocean)',
          letterSpacing: 1.5, textTransform: 'uppercase',
          fontWeight: 600, marginBottom: 16,
        }}>
          Daily Reminder
        </p>

        {/* Toggle row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: notifEnabled ? 16 : 0 }}>
          <div>
            <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>
              Morning reminder
            </p>
            <p style={{ fontSize: 12, color: 'var(--ocean-light)' }}>
              {notifEnabled ? `Scheduled daily at ${hourLabel(notifHour)}` : 'Gentle nudge to practice'}
            </p>
          </div>

          {/* Toggle switch */}
          <button
            onClick={handleToggleNotifications}
            disabled={notifLoading}
            style={{
              width: 50, height: 28, borderRadius: 14,
              background: notifEnabled
                ? 'linear-gradient(135deg, var(--ocean), var(--sage))'
                : 'rgba(107,142,174,0.15)',
              position: 'relative', flexShrink: 0,
              transition: 'background 0.25s ease',
              opacity: notifLoading ? 0.6 : 1,
            }}
          >
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: 'white',
              position: 'absolute', top: 3,
              left: notifEnabled ? 25 : 3,
              transition: 'left 0.25s ease',
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
            }} />
          </button>
        </div>

        {/* Time picker — only shown when enabled */}
        {notifEnabled && (
          <div>
            <p style={{ fontSize: 12, color: 'var(--ocean-light)', marginBottom: 10 }}>
              Reminder time
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[6, 7, 8, 9, 10, 12, 18, 20].map((h) => (
                <button
                  key={h}
                  onClick={() => setNotifHour(h)}
                  style={{
                    padding: '7px 14px', borderRadius: 20,
                    fontSize: 12, fontWeight: notifHour === h ? 600 : 400,
                    background: notifHour === h ? 'var(--ocean)' : 'rgba(107,142,174,0.08)',
                    color: notifHour === h ? 'var(--cream)' : 'var(--warm-brown)',
                    border: 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {hourLabel(h)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div style={{ margin: '0 20px' }}>
        <button
          onClick={logout}
          style={{
            width: '100%', padding: '14px 0', marginBottom: 12,
            background: 'transparent',
            color: 'var(--ocean)', border: '1.5px solid var(--ocean)',
            borderRadius: 'var(--radius-sm)', fontSize: 14, fontWeight: 600,
            transition: 'all 0.2s ease',
          }}
        >
          Sign Out
        </button>

        {!showDelete ? (
          <button
            onClick={() => setShowDelete(true)}
            style={{
              width: '100%', padding: '14px 0',
              background: 'transparent',
              color: '#c0392b', border: '1.5px solid rgba(192,57,43,0.3)',
              borderRadius: 'var(--radius-sm)', fontSize: 14, fontWeight: 500,
            }}
          >
            Delete Account
          </button>
        ) : (
          <div style={{
            padding: 20, background: 'rgba(192,57,43,0.04)',
            border: '1px solid rgba(192,57,43,0.15)',
            borderRadius: 'var(--radius)',
          }}>
            <p style={{ fontSize: 14, color: '#c0392b', marginBottom: 16, lineHeight: 1.5 }}>
              This will permanently delete your account and all data. This cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setShowDelete(false)}
                style={{
                  flex: 1, padding: '12px 0',
                  background: 'rgba(107,142,174,0.1)',
                  color: 'var(--charcoal)', borderRadius: 10,
                  fontSize: 13, fontWeight: 500, border: 'none',
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                style={{
                  flex: 1, padding: '12px 0',
                  background: '#c0392b',
                  color: 'white', borderRadius: 10,
                  fontSize: 13, fontWeight: 600, border: 'none',
                  opacity: deleting ? 0.7 : 1,
                }}
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Privacy Policy link */}
      <div style={{ textAlign: 'center', padding: '8px 20px 0' }}>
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
      </div>

      {/* App Info */}
      <div style={{ textAlign: 'center', padding: '16px 20px 20px' }}>
        <p style={{
          fontFamily: 'var(--font-display)',
          fontSize: 18, fontWeight: 300, color: 'var(--charcoal)',
          marginBottom: 4,
        }}>
          Omnisattva
        </p>
        <p style={{ fontSize: 11, color: 'var(--ocean-light)', marginBottom: 2 }}>
          Clarity from the inside out
        </p>
        <p style={{
          fontSize: 9, color: 'rgba(107,142,174,0.3)',
          letterSpacing: 2, textTransform: 'uppercase',
        }}>
          by Meraki is Love · v1.0.0
        </p>
      </div>
    </div>
  );
}
