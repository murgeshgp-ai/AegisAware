import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  Save,
  ShieldCheck,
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

export function ProfileAuthPage() {
  const { user, loading, signIn, signUp, logout, getIdToken } = useAuth();

  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

  return (
    <AppShell
      pageTitle="Authentication & Academic Profile"
      pageSubtitle="Firebase Authentication and backend ID token verification"
    >
      {!isFirebaseConfigured ? (
        <SectionCard
          title="Firebase Web Configuration Required"
          subtitle="Authentication is disabled until your project credentials are added to frontend/.env."
          action={<StatusBadge tone="caution">Setup Pending</StatusBadge>}
        >
          <div className="space-y-3 text-sm text-slate-300">
            <p>
              Copy <code className="font-mono text-cyan-300">frontend/.env.example</code> to{' '}
              <code className="font-mono text-cyan-300">frontend/.env</code> and populate the{' '}
              <code className="font-mono text-cyan-300">VITE_FIREBASE_*</code> values from your{' '}
              <strong>AegisAware-Web</strong> app settings in the Firebase Console, then restart the
              Vite dev server.
            </p>
            <p className="text-xs text-slate-400">
              No mock authentication fallback is used—sign-in activates automatically once real
              Firebase configuration values are provided.
            </p>
          </div>
        </SectionCard>
      ) : loading ? (
        <SectionCard>
          <p className="text-sm text-slate-300">Checking Firebase Authentication session...</p>
        </SectionCard>
      ) : !user ? (
        <div className="mx-auto max-w-xl">
          <SectionCard
            title={mode === 'signin' ? 'Sign In to AegisAware' : 'Create Academic Account'}
            subtitle="Authenticate with Email & Password via Firebase Authentication."
            action={<StatusBadge tone="active">Firebase Auth</StatusBadge>}
          >
            <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-[#090E1A] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setAuthError('');
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-md py-2 text-xs font-medium transition-colors ${
                  mode === 'signin'
                    ? 'bg-cyan-500/15 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setAuthError('');
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-md py-2 text-xs font-medium transition-colors ${
                  mode === 'signup'
                    ? 'bg-cyan-500/15 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4" noValidate>
              {mode === 'signup' && (
                <div>
                  <label
                    htmlFor="auth-display-name"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Display Name
                  </label>
                  <input
                    id="auth-display-name"
                    type="text"
                    value={displayNameInput}
                    onChange={(e) => setDisplayNameInput(e.target.value)}
                    placeholder="e.g., Ananya Sharma"
                    className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-medium text-slate-300"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {authError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <p>{authError}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submittingAuth}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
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
              title="Authenticated Session"
              subtitle="Verified client identity from Firebase Authentication."
              action={<StatusBadge tone="active">Signed In</StatusBadge>}
            >
              <dl className="space-y-3 text-xs">
                <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                  <dt className="text-slate-400">Email</dt>
                  <dd className="mt-1 font-mono text-sm text-slate-100">{user.email}</dd>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                  <dt className="text-slate-400">Firebase UID</dt>
                  <dd className="mt-1 font-mono text-xs text-slate-300 break-all">{user.uid}</dd>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3">
                  <dt className="text-slate-400">Backend Token Verification</dt>
                  <dd className="mt-1.5 flex items-start gap-2">
                    {backendStatus.verified ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    ) : (
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    )}
                    <span className="text-slate-300">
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
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </SectionCard>
          </div>

          <div className="lg:col-span-7">
            <SectionCard
              title="Academic Profile (Firestore)"
              subtitle="Stored under users/{uid} via backend token-verified API."
            >
              <form onSubmit={handleProfileSave} className="space-y-4">
                <div>
                  <label
                    htmlFor="profile-display-name"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Display Name
                  </label>
                  <input
                    id="profile-display-name"
                    type="text"
                    value={profileForm.displayName}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, displayName: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-organization"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Department / Academic Community (Optional)
                  </label>
                  <input
                    id="profile-organization"
                    type="text"
                    value={profileForm.organization}
                    onChange={(e) =>
                      setProfileForm((prev) => ({ ...prev, organization: e.target.value }))
                    }
                    placeholder="e.g., Department of Computer Science"
                    className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="profile-role"
                    className="mb-1.5 block text-xs font-medium text-slate-300"
                  >
                    Community Role
                  </label>
                  <select
                    id="profile-role"
                    value={profileForm.role}
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, role: e.target.value }))}
                    className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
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
                    className={`rounded-lg border p-3 text-xs ${
                      profileNotice.type === 'success'
                        ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200'
                        : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                    }`}
                  >
                    {profileNotice.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            </SectionCard>
          </div>
        </div>
      )}
    </AppShell>
  );
}
