import { AlertCircle, Link2, Loader2, Search } from 'lucide-react';
import { useState } from 'react';
import { AuthGateBanner } from '../ui/AuthGateBanner';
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
      title="URL & Phishing Context Inspector"
      subtitle="SSRF-guarded server normalization, DNS & HTTP redirect trace, and optional Gemini social-engineering explanation."
      action={
        <StatusBadge tone="active" dot>
          Server Verified
        </StatusBadge>
      }
    >
      {!user ? (
        <AuthGateBanner
          title="Sign in required for server-side URL inspection"
          description="Backend URL inspection, SSRF protection, and Firestore scan history are authenticated per account UID. Sign in with Email & Password to use this tool."
        />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="phishing-url-input"
              className="mb-1.5 block text-xs font-semibold text-[#252943]"
            >
              Target URL
            </label>
            <div className="relative">
              <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777B91]" />
              <input
                id="phishing-url-input"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example-verify-kyc.com/login"
                className="saas-input w-full rounded-xl py-3 pr-3.5 pl-10 font-mono text-xs sm:text-sm"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="phishing-context-input"
                className="block text-xs font-semibold text-[#252943]"
              >
                Accompanying Message Context <span className="font-normal text-[#777B91]">(Optional)</span>
              </label>
              <span className="font-mono text-[11px] text-[#777B91]">
                {contextText.length} / 1500
              </span>
            </div>
            <textarea
              id="phishing-context-input"
              rows={3}
              maxLength={1500}
              value={contextText}
              onChange={(e) => setContextText(e.target.value)}
              placeholder="Paste the accompanying SMS, WhatsApp text, or email snippet for social-engineering lure detection..."
              className="saas-input w-full rounded-xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#5A5E75]">
              <input
                type="checkbox"
                checked={saveToHistory}
                onChange={(e) => setSaveToHistory(e.target.checked)}
                className="h-4 w-4 rounded border-[#DDE0EE] accent-[#6865D9]"
              />
              Save report to my Firestore history
            </label>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6865D9] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9] disabled:cursor-not-allowed disabled:opacity-60"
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

          <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEEF7] pt-3.5 text-xs text-[#777B91]">
            <span className="font-medium">Test cases:</span>
            {TEST_SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => applySample(sample)}
                className="rounded-lg border border-[#E6E8F2] bg-[#F9FAFD] px-2.5 py-1 text-xs font-medium text-[#5A5E75] transition-colors hover:border-[#6865D9]/40 hover:bg-[#F0F0FD] hover:text-[#4A47B5]"
              >
                {sample.label}
              </button>
            ))}
          </div>

          {displayedError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#E88787]/65 bg-[#FDF0F0] p-3.5 text-xs text-[#992D2D]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{displayedError}</p>
            </div>
          )}
        </form>
      )}
    </SectionCard>
  );
}
