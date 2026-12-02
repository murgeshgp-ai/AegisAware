import { AlertCircle, KeyRound, Loader2, Search } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const TEST_SAMPLES = [
  {
    label: 'Userinfo (@) Spoof',
    url: 'https://sbi.co.in@198.51.100.24:8443/kyc-update',
    context: 'Urgent: Your bank KYC expires tonight. Update immediately via this link.',
  },
  {
    label: 'Punycode Lookalike',
    url: 'https://xn--pypal-4ve.com/account/verify',
    context: 'Account limited due to unusual sign-in activity. Verify now to avoid suspension.',
  },
  {
    label: 'SSRF / Local Target Test',
    url: 'http://169.254.169.254/latest/meta-data/',
    context: '',
  },
];

export function UrlAnalysisForm({ user, onAnalyze, isAnalyzing, error }) {
  const [url, setUrl] = useState('');
  const [contextText, setContextText] = useState('');
  const [saveToHistory, setSaveToHistory] = useState(true);
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setValidationError('');

    const trimmedUrl = url.trim();
    if (!trimmedUrl) {
      setValidationError('Enter a URL or suspicious link to inspect.');
      return;
    }
    if (trimmedUrl.length > 2048) {
      setValidationError('URL must be 2048 characters or fewer.');
      return;
    }

    onAnalyze({
      url: trimmedUrl,
      contextText: contextText.trim(),
      saveToHistory,
    });
  }

  function applySample(sample) {
    setValidationError('');
    setUrl(sample.url);
    setContextText(sample.context);
  }

  const displayedError = validationError || error;

  return (
    <SectionCard
      title="Deep URL & Phishing Context Inspector"
      subtitle="Server-side normalization, SSRF-guarded DNS & redirect tracing, and optional Gemini lure analysis."
      action={<StatusBadge tone="active">Phase 3 · Backend Verified</StatusBadge>}
    >
      {!user ? (
        <div className="space-y-4 rounded-lg border border-amber-500/25 bg-amber-500/5 p-4">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-100">
                Sign in required for server-side URL inspection &amp; scan history
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                All backend URL scans and saved Firestore records are authenticated and isolated to
                your account UID. Sign in via Email &amp; Password to use the Phishing &amp; URL Lab.
              </p>
            </div>
          </div>
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-medium text-slate-950 transition-colors hover:bg-cyan-400"
          >
            Go to Profile &amp; Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="phishing-url-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Suspicious URL
            </label>
            <input
              id="phishing-url-input"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example-verify-kyc.com/login"
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="phishing-context-input"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              Optional Message / SMS / Email Context (for social engineering cue analysis)
            </label>
            <textarea
              id="phishing-context-input"
              rows={3}
              maxLength={1500}
              value={contextText}
              onChange={(e) => setContextText(e.target.value)}
              placeholder="Paste the accompanying SMS, WhatsApp message, or email text (optional, max 1500 characters)..."
              className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={saveToHistory}
                onChange={(e) => setSaveToHistory(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-[#070B14] accent-cyan-500"
              />
              Save scan report to my Firestore history
            </label>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Inspecting URL...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Run Server Inspection
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
            <span>Fill test example:</span>
            {TEST_SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => applySample(sample)}
                className="rounded-md border border-slate-800 bg-[#090E1A] px-2.5 py-1 text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
              >
                {sample.label}
              </button>
            ))}
          </div>

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <p>{displayedError}</p>
            </div>
          )}
        </form>
      )}
    </SectionCard>
  );
}
