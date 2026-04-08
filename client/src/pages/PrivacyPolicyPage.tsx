import { useNavigate } from 'react-router-dom';

const EFFECTIVE_DATE = 'April 6, 2026';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{
        fontFamily: 'var(--font-display)',
        fontSize: 18, fontWeight: 600,
        color: 'var(--charcoal)', marginBottom: 10,
        paddingBottom: 8,
        borderBottom: '1px solid rgba(107,142,174,0.12)',
      }}>
        {title}
      </h2>
      <div style={{ fontSize: 14, lineHeight: 1.75, color: 'var(--charcoal)' }}>
        {children}
      </div>
    </div>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p style={{ marginBottom: 10 }}>{children}</p>;
}

function Ul({ items }: { items: string[] }) {
  return (
    <ul style={{ paddingLeft: 20, marginBottom: 10 }}>
      {items.map((item, i) => (
        <li key={i} style={{ marginBottom: 5 }}>{item}</li>
      ))}
    </ul>
  );
}

export default function PrivacyPolicyPage() {
  const navigate = useNavigate();

  return (
    <div className="page-enter" style={{ paddingBottom: 60 }}>
      {/* Header */}
      <div style={{
        padding: '52px 24px 20px',
        borderBottom: '1px solid rgba(107,142,174,0.1)',
        marginBottom: 8,
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none', border: 'none',
            color: 'var(--ocean)', fontSize: 14, fontWeight: 500,
            padding: '0 0 16px', cursor: 'pointer', display: 'flex',
            alignItems: 'center', gap: 4,
          }}
        >
          ← Back
        </button>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28, fontWeight: 600, marginBottom: 6,
        }}>
          Privacy Policy
        </h1>
        <p style={{ fontSize: 13, color: 'var(--ocean-light)' }}>
          Omnisattva by Meraki is Love LLC · Effective {EFFECTIVE_DATE}
        </p>
      </div>

      <div style={{ padding: '24px 24px 0' }}>

        <Section title="Who We Are">
          <P>
            Omnisattva is a mental clarity and wellness application made by Meraki is Love LLC.
            We built this app to support your inner life — breathing, grounding, reflection, and presence.
            We take privacy seriously because trust is the foundation of that work.
          </P>
          <P>
            If you have any questions about this policy, contact us at{' '}
            <a href="mailto:support@merakiislove.com" style={{ color: 'var(--ocean)' }}>
              support@merakiislove.com
            </a>.
          </P>
        </Section>

        <Section title="What We Collect">
          <P>We collect only what's needed to run the app:</P>
          <Ul items={[
            'Email address — used for account login and account recovery',
            'Display name — optional, shown in the app greeting',
            'Daily check-in data — mind, heart, and energy levels you log each day',
            'Journal entries — text you write in the Clarity Journal',
            'Practice completion history — which practices you\'ve completed and when',
            'Push notification token — if you enable daily reminders, your device token is stored to deliver notifications',
            'Streak data — your current and longest check-in streaks',
          ]}/>
        </Section>

        <Section title="What We Do Not Collect">
          <P>We never collect:</P>
          <Ul items={[
            'Location data',
            'Contacts or address book',
            'Photos, camera, or microphone access',
            'Health or biometric data',
            'Financial information or payment details',
            'Browsing history or activity outside the app',
            'Device identifiers beyond push notification tokens',
          ]}/>
        </Section>

        <Section title="How We Store Your Data">
          <P>
            Your data is stored in an encrypted PostgreSQL database. Passwords are never stored in plain text —
            they are hashed using bcrypt before being saved. We use secure connections (TLS) for all
            data transmission between the app and our servers.
          </P>
          <P>
            Push notification tokens are stored alongside your account and used only to send the
            daily reminders you configure in the app.
          </P>
        </Section>

        <Section title="How We Use Your Data">
          <P>We use your data solely to operate Omnisattva:</P>
          <Ul items={[
            'Authenticating your account',
            'Displaying your personal history, streaks, and insights',
            'Suggesting practices based on your check-in patterns',
            'Sending daily reminder notifications at the time you choose',
          ]}/>
          <P>We do not use your data for advertising, profiling, or any purpose outside the app.</P>
        </Section>

        <Section title="Sharing Your Data">
          <P>
            <strong>We do not sell, rent, or share your personal data with third parties.</strong>{' '}
            Your journal entries, check-in data, and practice history are private and never shared.
          </P>
        </Section>

        <Section title="Third-Party Services">
          <P>Omnisattva uses the following third-party services:</P>
          <Ul items={[
            'ElevenLabs — used to generate the guided practice audio files. Audio is generated once from our practice scripts; no user data is ever sent to ElevenLabs.',
            'Future: we may add privacy-respecting analytics (e.g. aggregate session counts) — this policy will be updated before any such integration.',
          ]}/>
        </Section>

        <Section title="Your Rights">
          <P>You are in control of your data:</P>
          <Ul items={[
            'Delete your account at any time from the Profile page — all your data is permanently deleted immediately',
            'Update your display name from the Profile page',
            'Disable daily reminders at any time from the Profile page',
            'Request a copy of your data or ask questions by emailing support@merakiislove.com',
          ]}/>
        </Section>

        <Section title="Data Retention">
          <P>
            Your data is kept for as long as your account is active. When you delete your account,
            all associated data — check-ins, journal entries, practice history, push tokens, and
            personal information — is deleted immediately and permanently from our servers.
            We do not retain backups of deleted user data.
          </P>
        </Section>

        <Section title="Children">
          <P>
            Omnisattva is not intended for users under the age of 13. We do not knowingly collect
            personal information from children. If you believe a child has created an account,
            please contact us at{' '}
            <a href="mailto:support@merakiislove.com" style={{ color: 'var(--ocean)' }}>
              support@merakiislove.com
            </a>{' '}
            and we will delete it promptly.
          </P>
        </Section>

        <Section title="Changes to This Policy">
          <P>
            If we make material changes to this privacy policy, we will update the effective date
            at the top of this page and notify you via the app. Continued use of Omnisattva after
            changes constitutes acceptance of the updated policy.
          </P>
        </Section>

        <Section title="Contact">
          <P>
            Meraki is Love LLC<br/>
            <a href="mailto:support@merakiislove.com" style={{ color: 'var(--ocean)' }}>
              support@merakiislove.com
            </a>
          </P>
        </Section>

      </div>

      {/* Footer */}
      <div style={{
        textAlign: 'center', padding: '32px 24px 20px',
        borderTop: '1px solid rgba(107,142,174,0.1)',
        marginTop: 8,
      }}>
        <p style={{
          fontFamily: 'var(--font-display)',
          fontSize: 16, fontWeight: 300, color: 'var(--charcoal)',
          marginBottom: 4,
        }}>
          Omnisattva
        </p>
        <p style={{
          fontSize: 9, color: 'rgba(107,142,174,0.35)',
          letterSpacing: 2, textTransform: 'uppercase',
        }}>
          by Meraki is Love · {EFFECTIVE_DATE}
        </p>
      </div>
    </div>
  );
}
