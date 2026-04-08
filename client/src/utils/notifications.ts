/**
 * Omnisattva — Push & Local Notifications Utility
 *
 * Handles:
 *  - Permission requests (push + local)
 *  - Device token registration → backend
 *  - Daily local notification scheduling (4 rotating messages)
 *  - Cancellation
 *
 * Push notifications require a native Capacitor build (iOS/Android).
 * Local notifications work in both native and web (with browser support).
 * All Capacitor API failures are caught silently so the app runs in dev/web.
 */

import { PushNotifications } from '@capacitor/push-notifications';
import { LocalNotifications } from '@capacitor/local-notifications';
import api from './api';

// ── Storage keys ────────────────────────────────────────────────────────────

export const NOTIF_ENABLED_KEY = 'omnisattva_notifications_enabled';
export const NOTIF_HOUR_KEY    = 'omnisattva_notification_hour';

// ── Daily message rotation ──────────────────────────────────────────────────

const DAILY_MESSAGES = [
  'Take a breath. Your practice is waiting. 🌿',
  'A moment of clarity begins right now. ✨',
  'Small practices, lasting peace. Open the app. 🌊',
  'Your mind deserves this moment. Begin here. 🔥',
];

const LOCAL_NOTIF_ID = 1001;

// ── Permissions ─────────────────────────────────────────────────────────────

/**
 * Request both push notification and local notification permissions.
 * Returns true if local notifications were granted (required for daily reminders).
 * Push permission failure is non-fatal — local reminders still work without it.
 */
export async function requestPermissions(): Promise<boolean> {
  // Request push permissions (native only — fails silently on web)
  try {
    await PushNotifications.requestPermissions();
  } catch {
    // Web/dev environment — not available
  }

  // Request local notification permissions (works on web with browser support)
  try {
    const result = await LocalNotifications.requestPermissions();
    return result.display === 'granted';
  } catch {
    return false;
  }
}

// ── Push token registration ─────────────────────────────────────────────────

/**
 * Register device for push notifications. On success, the OS returns a token
 * which is stored locally and POSTed to the backend.
 * Fails silently on web (push is native-only).
 */
export async function registerPushToken(): Promise<void> {
  try {
    await PushNotifications.register();

    await PushNotifications.addListener('registration', async (token) => {
      try {
        await api.post('/notifications/register', { token: token.value });
      } catch {
        // Non-fatal: token will be sent next time the app opens
      }
    });

    await PushNotifications.addListener('registrationError', (err) => {
      console.warn('Push registration error:', err);
    });
  } catch {
    // Web — push not available
  }
}

// ── Local daily reminder ────────────────────────────────────────────────────

/**
 * Schedule (or reschedule) a daily local notification at the given hour.
 * Uses a fixed rotation of 4 messages based on day-of-year.
 * Cancels any previously scheduled reminder first.
 *
 * @param hour — 24h hour (0–23), default 8 (8 AM)
 */
export async function scheduleDailyReminder(hour: number = 8): Promise<void> {
  // Cancel any existing reminder first
  await cancelDailyReminder();

  const dayIndex = Math.floor(Date.now() / 86_400_000) % DAILY_MESSAGES.length;
  const body = DAILY_MESSAGES[dayIndex];

  // Schedule for the next occurrence of the given hour
  const now = new Date();
  const scheduleAt = new Date(
    now.getFullYear(), now.getMonth(), now.getDate(), hour, 0, 0, 0
  );
  if (scheduleAt <= now) {
    // If that time has already passed today, start tomorrow
    scheduleAt.setDate(scheduleAt.getDate() + 1);
  }

  try {
    await LocalNotifications.schedule({
      notifications: [{
        id:    LOCAL_NOTIF_ID,
        title: 'Omnisattva',
        body,
        schedule: { at: scheduleAt, repeats: true, every: 'day' },
        smallIcon:  'ic_stat_icon_config_sample',
        iconColor:  '#6B8EAE',
      }],
    });
  } catch (err) {
    console.warn('Failed to schedule local notification:', err);
  }
}

/**
 * Cancel the daily reminder (if scheduled).
 */
export async function cancelDailyReminder(): Promise<void> {
  try {
    await LocalNotifications.cancel({
      notifications: [{ id: LOCAL_NOTIF_ID }],
    });
  } catch {
    // Nothing scheduled — ok
  }
}
