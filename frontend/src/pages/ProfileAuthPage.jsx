import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { isFirebaseConfigured } from '../config/firebase';
import { useAuth } from '../context/useAuth';
import { apiRequest } from '../utils/apiClient';

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'researcher', label: 'Researcher' },
  { value: 'educator', label: 'Educator / Faculty' },
  { value: 'community_member', label: 'Community Member' },
];

function getInitials(displayName, email) {
  const source = displayName || email || 'AA';
  const parts = source.trim().split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function ProfileAuthPage() {
  const { user, loading, signIn, signUp, logout, getIdToken } = useAuth();

  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [profileForm, setProfileForm] = useState({
    displayName: '',
    organization: '',
    role: 'student',
  });
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    verified: false,
    message: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadVerifiedProfile() {
      if (!user) {
        setBackendStatus({ checked: false, verified: false, message: '' });
        return;
      }

      try {
        const token = await getIdToken();
        const data = await apiRequest('/api/auth/me', { token });
        if (!active) return;

        setBackendStatus({
          checked: true,
          verified: true,
          message: 'Firebase ID token verified by Express backend.',
        });

        setProfileForm({
          displayName: data.profile?.displayName || user.displayName || '',
          organization: data.profile?.organization || '',
          role: data.profile?.role || 'student',
        });
      } catch (error) {
        if (!active) return;
        setBackendStatus({
          checked: true,
          verified: false,
          message: error.message || 'Backend verification endpoint is unreachable.',
        });
        setProfileForm((prev) => ({
          ...prev,
          displayName: prev.displayName || user.displayName || '',
        }));
      }
    }

    loadVerifiedProfile();
    return () => {
      active = false;
    };
  }, [user, getIdToken]);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setAuthError('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'signup' && !displayNameInput.trim()) {
      setAuthError('Enter your display name to create an account.');
      return;
    }

    setSubmittingAuth(true);
    try {
      if (mode === 'signin') {
        await signIn(trimmedEmail, password);
      } else {
        await signUp(trimmedEmail, password, displayNameInput.trim());
      }
      setPassword('');
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setSubmittingAuth(false);
    }
  }

  async function handleProfileSave(event) {
    event.preventDefault();
    setProfileNotice(null);

    if (!profileForm.displayName.trim()) {
      setProfileNotice({ type: 'error', text: 'Display name cannot be empty.' });
      return;
    }

    setSavingProfile(true);
    try {
      const token = await getIdToken(true);
      const data = await apiRequest('/api/auth/profile', {
        method: 'PUT',
        token,
        body: {
          displayName: profileForm.displayName.trim(),
          organization: profileForm.organization.trim(),
          role: profileForm.role,
        },
      });

      setProfileForm({
        displayName: data.profile?.displayName || profileForm.displayName,
        organization: data.profile?.organization || '',
        role: data.profile?.role || profileForm.role,
      });
      setBackendStatus({
        checked: true,
        verified: true,
        message: 'Firebase ID token verified and profile synced to Cloud Firestore.',
      });
      setProfileNotice({ type: 'success', text: 'Profile updated in Firestore.' });
    } catch (error) {
      setProfileNotice({ type: 'error', text: error.message });
    } finally {
      setSavingProfile(false);
    }
  }

  const activeRoleLabel =
    ROLES.find((item) => item.value === profileForm.role)?.label || 'Community Member';

  return (
    <AppShell
      pageTitle="Profile & Account"
      pageSubtitle="Firebase Authentication, backend ID token verification, and Firestore settings"
    >
      {!isFirebaseConfigured ? (
        <SectionCard
          title="Firebase Web Configuration Required"
          subtitle="Authentication is disabled until project credentials are added to frontend/.env."
          action={
            <StatusBadge tone="caution" dot>
              Setup Pending
            </StatusBadge>
          }
        >
          <div className="space-y-3 text-sm text-[#5A5E75]">
            <p className="leading-relaxed">
              Copy <code className="rounded bg-[#F3F4FA] px-1.5 py-0.5 font-mono text-xs text-[#4A47B5]">frontend/.env.example</code> to{' '}
              <code className="rounded bg-[#F3F4FA] px-1.5 py-0.5 font-mono text-xs text-[#4A47B5]">frontend/.env</code> and populate the{' '}
              <code className="rounded bg-[#F3F4FA] px-1.5 py-0.5 font-mono text-xs text-[#4A47B5]">VITE_FIREBASE_*</code> values from your{' '}
              <strong className="font-semibold text-[#252943]">AegisAware-Web</strong> app settings
              in the Firebase Console, then restart the Vite dev server.
            </p>
            <p className="text-xs text-[#777B91]">
              No mock authentication fallback is used—sign-in activates automatically once real
              Firebase configuration values are provided.
            </p>
          </div>
        </SectionCard>
      ) : loading ? (
        <SectionCard>
          <div className="flex items-center gap-3 py-2 text-sm text-[#777B91]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#6865D9]" />
            Checking Firebase Authentication session...
          </div>
        </SectionCard>
      ) : !user ? (
        <div className="mx-auto max-w-lg py-2">
          <SectionCard
            title={mode === 'signin' ? 'Sign In to AegisAware' : 'Create Your Account'}
            subtitle="Authenticate with Email & Password via Firebase Authentication."
            action={
              <StatusBadge tone="primary" dot>
                Firebase Auth
              </StatusBadge>
            }
          >
            <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-[#E6E8F2] bg-[#F3F4FA] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setAuthError('');
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all duration-150 ${
                  mode === 'signin'
                    ? 'bg-[#FFFFFF] text-[#252943] shadow-xs'
                    : 'text-[#777B91] hover:text-[#252943]'
                }`}
              >
                <KeyRound className={`h-3.5 w-3.5 ${mode === 'signin' ? 'text-[#6865D9]' : ''}`} />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setAuthError('');
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-all duration-150 ${
                  mode === 'signup'
                    ? 'bg-[#FFFFFF] text-[#252943] shadow-xs'
                    : 'text-[#777B91] hover:text-[#252943]'
                }`}
              >
                <UserPlus className={`h-3.5 w-3.5 ${mode === 'signup' ? 'text-[#6865D9]' : ''}`} />
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-display-name"
                    className="mb-1.5 block text-xs font-semibold text-[#252943]"
                  >
                    Display Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777B91]" />
                    <input
                      id="auth-display-name"
                      type="text"
                      value={displayNameInput}
                      onChange={(e) => setDisplayNameInput(e.target.value)}
                      placeholder="e.g., Ananya Sharma"
                      className="saas-input w-full rounded-xl py-2.5 pr-3.5 pl-10 text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-semibold text-[#252943]"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777B91]" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@university.edu"
                    className="saas-input w-full rounded-xl py-2.5 pr-3.5 pl-10 text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-semibold text-[#252943]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777B91]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="saas-input w-full rounded-xl py-2.5 pr-10 pl-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#777B91] hover:text-[#252943]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#E88787]/65 bg-[#FDF0F0] p-3.5 text-xs text-[#992D2D]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{authError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submittingAuth}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6865D9] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submittingAuth
                  ? 'Authenticating...'
                  : mode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </form>
          </SectionCard>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionCard
              title="Account Identity"
              subtitle="Verified session from Firebase Authentication."
              action={
                <StatusBadge tone="active" dot>
                  Signed In
                </StatusBadge>
              }
            >
              <div className="mb-5 flex items-center gap-3.5 rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#6865D9] text-sm font-bold text-white shadow-xs">
                  {getInitials(profileForm.displayName || user.displayName, user.email)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#252943]">
                    {profileForm.displayName || user.displayName || 'AegisAware User'}
                  </p>
                  <p className="truncate text-xs text-[#777B91]">{user.email}</p>
                  <div className="mt-1.5">
                    <StatusBadge tone="primary">{activeRoleLabel}</StatusBadge>
                  </div>
                </div>
              </div>

              <dl className="space-y-3 text-xs">
                <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-3.5">
                  <dt className="text-[11px] font-semibold tracking-wider text-[#777B91] uppercase">
                    Firebase UID
                  </dt>
                  <dd className="mt-1 font-mono text-xs text-[#252943] break-all">{user.uid}</dd>
                </div>

                <div
                  className={`rounded-xl border p-3.5 ${
                    backendStatus.verified
                      ? 'border-[#83CDB1]/70 bg-[#EAF8F2]'
                      : 'border-[#F2C477]/75 bg-[#FEF7EA]'
                  }`}
                >
                  <dt className="text-[11px] font-semibold tracking-wider text-[#5A5E75] uppercase">
                    Backend Token Verification
                  </dt>
                  <dd className="mt-1.5 flex items-start gap-2">
                    {backendStatus.verified ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B654B]" />
                    ) : (
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#7B500B]" />
                    )}
                    <span
                      className={`leading-relaxed font-medium ${
                        backendStatus.verified ? 'text-[#1B654B]' : 'text-[#7B500B]'
                      }`}
                    >
                      {backendStatus.checked
                        ? backendStatus.message
                        : 'Verifying ID token with backend...'}
                    </span>
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={logout}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E88787]/65 bg-[#FDF0F0] px-4 py-2.5 text-sm font-semibold text-[#992D2D] transition-colors hover:bg-[#FADEDE]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </SectionCard>
          </div>

          <div className="lg:col-span-7">
            <SectionCard
              title="Account Settings"
              subtitle="Profile details persisted under users/{uid} in Cloud Firestore via token-verified API."
            >
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label
                    htmlFor="profile-display-name"
                    className="mb-1.5 block text-xs font-semibold text-[#252943]"
                  >
                    Display Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777B91]" />
                    <input
                      id="profile-display-name"
                      type="text"
                      value={profileForm.displayName}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, displayName: e.target.value }))
                      }
                      className="saas-input w-full rounded-xl py-2.5 pr-3.5 pl-10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-organization"
                    className="mb-1.5 block text-xs font-semibold text-[#252943]"
                  >
                    Department / Academic Community{' '}
                    <span className="font-normal text-[#777B91]">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777B91]" />
                    <input
                      id="profile-organization"
                      type="text"
                      value={profileForm.organization}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, organization: e.target.value }))
                      }
                      placeholder="e.g., Department of Computer Science"
                      className="saas-input w-full rounded-xl py-2.5 pr-3.5 pl-10 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-role"
                    className="mb-1.5 block text-xs font-semibold text-[#252943]"
                  >
                    Community Role
                  </label>
                  <select
                    id="profile-role"
                    value={profileForm.role}
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, role: e.target.value }))}
                    className="saas-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  >
                    {ROLES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                {profileNotice && (
                  <div
                    role="status"
                    className={`rounded-xl border p-3.5 text-xs font-medium ${
                      profileNotice.type === 'success'
                        ? 'border-[#83CDB1]/70 bg-[#EAF8F2] text-[#1B654B]'
                        : 'border-[#E88787]/65 bg-[#FDF0F0] text-[#992D2D]'
                    }`}
                  >
                    {profileNotice.text}
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#6865D9] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Save className="h-4 w-4" />
                    {savingProfile ? 'Saving Changes...' : 'Save Settings'}
                  </button>
                </div>
              </form>
            </SectionCard>
          </div>
        </div>
      )}
    </AppShell>
  );
}
