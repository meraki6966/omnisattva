# Omnisattva — Push Notifications
**Phase 7: Daily Reminder System**
*Completed: April 5, 2026*
*Project: Omnisattva Mental Clarity App by Meraki is Love LLC*

---

## Overview

A daily reminder system encourages consistent practice. The implementation uses Capacitor's `@capacitor/push-notifications` (OS-level device registration) and `@capacitor/local-notifications` (scheduled reminders). Local notifications are the primary delivery mechanism — they work without a push server and support repeating schedules. Push token registration is layered on top to enable server-sent notifications in future.

---

## Architecture

```
User taps "Enable" on Profile
  → requestPermissions() — OS permission dialog
    → LocalNotifications granted
      → scheduleDailyReminder(hour) — LocalNotifications.schedule()
    → PushNotifications registered (native only)
      → OS returns device token
        → POST /api/notifications/register { token }
          → users.push_token = token (stored in DB)
```

---

## Files Added

| File | Purpose |
|---|---|
| `client/src/utils/notifications.ts` | Permissions, push registration, local schedule, cancel |
| `server/src/routes/notifications.ts` | `POST /api/notifications/register` endpoint |

## Files Modified

| File | Change |
|---|---|
| `server/src/index.ts` | Registered `/api/notifications` route |
| `server/src/models/schema.sql` | Added `push_token TEXT` column to `users` |
| `client/src/pages/ProfilePage.tsx` | Notification toggle + time picker UI |

---

## Client Utility — `notifications.ts`

### Functions

#### `requestPermissions(): Promise<boolean>`
Requests both push notification permission (native builds) and local notification permission (all platforms). Returns `true` if local notifications were granted — this is the minimum needed for daily reminders.

#### `registerPushToken(): Promise<void>`
Calls `PushNotifications.register()` and listens for the `registration` event. On token receipt, POSTs `{ token }` to `POST /api/notifications/register`. Fails silently on web — not available outside native builds.

#### `scheduleDailyReminder(hour: number): Promise<void>`
Cancels any existing reminder, then schedules a repeating daily notification at the given hour (24h, default 8). The notification body rotates through 4 messages based on day-of-year index.

#### `cancelDailyReminder(): Promise<void>`
Cancels the scheduled daily reminder (notification ID `1001`).

### Daily Messages (4-message rotation)

```
Day % 4 === 0: "Take a breath. Your practice is waiting. 🌿"
Day % 4 === 1: "A moment of clarity begins right now. ✨"
Day % 4 === 2: "Small practices, lasting peace. Open the app. 🌊"
Day % 4 === 3: "Your mind deserves this moment. Begin here. 🔥"
```

### localStorage Keys

| Key | Value |
|---|---|
| `omnisattva_notifications_enabled` | `"true"` / `"false"` |
| `omnisattva_notification_hour` | `"8"` (24h integer as string) |

---

## Server Route — `POST /api/notifications/register`

**Auth:** Required (JWT Bearer token)

**Request body:**
```json
{ "token": "<device_push_token_string>" }
```

**Success response:**
```json
{ "success": true }
```

**Behavior:** Stores the token in `users.push_token` for the authenticated user. Idempotent — re-registering overwrites the previous token.

---

## Database

```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS push_token TEXT;
```

`push_token` is nullable. Users who have not enabled notifications will have `NULL`. The column is updated each time `POST /api/notifications/register` is called (tokens can change after app reinstalls or OS token rotation).

---

## `capacitor.config.ts`

`PushNotifications` plugin was already configured in Phase 1:

```typescript
plugins: {
  PushNotifications: {
    presentationOptions: ['badge', 'sound', 'alert'],
  },
}
```

No additional changes needed. `presentationOptions` controls how push notifications appear when the app is in the foreground (badge + sound + banner).

---

## Profile Page UI

The Profile page gained a **Daily Reminder** section with:

- **Toggle switch** — animates left/right, gradient fill when active
- **Status label** — shows "Scheduled daily at 8:00 AM" when enabled
- **Time picker** — 8 preset times (6 AM – 8 PM), pill buttons, only visible when enabled

Available times: 6 AM, 7 AM, 8 AM (default), 9 AM, 10 AM, 12 PM, 6 PM, 8 PM

When the user changes the time while notifications are on, `useEffect` immediately reschedules the notification at the new time.

---

## Platform Notes

| Platform | Push | Local |
|---|---|---|
| iOS (Capacitor) | ✅ Full support | ✅ Full support |
| Android (Capacitor) | ✅ Full support | ✅ Full support |
| Web / dev server | ❌ Not available (silent fail) | ⚠️ Browser-dependent |

The implementation uses try/catch around all Capacitor API calls, so the app runs normally in the browser during development — the notification toggle will appear to work but no system notification will be created on web.

---

## Future Enhancements

- **Server-sent push** — Use stored `push_token` with APNs (iOS) or FCM (Android) to send motivational pushes triggered by streak milestones or multi-day inactivity
- **Rich notifications** — Include practice name and deep link in push payload
- **Do not disturb** — Respect OS quiet hours and add a custom quiet window setting
- **Streak-break warning** — Push notification if user hasn't checked in by 8 PM (streak at risk)
