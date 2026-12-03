import { AlertCircle, ArrowRight, Info, RotateCcw, Search, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { analyzeUrlStructure } from '../../utils/urlPrecheck';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const SAMPLE_URLS = [
  {
    label: 'Userinfo (@) Spoof',
    value: 'https://sbi.co.in@198.51.100.24:8443/kyc-update',
  },
  {
    label: 'Punycode Lookalike',
    value: 'https://xn--pypal-4ve.com/account/verify-login',
  },
  {
    label: 'Standard HTTPS Sample',
    value: 'https://cybercrime.gov.in/',
  },
];

function getSeverityAccent(severity) {
  if (severity === 'high') return 'border-l-[#E88787]';
  if (severity === 'caution') return 'border-l-[#F2C477]';
  return 'border-l-[#8CBDF5]';
}

export function QuickPreCheck({ onRunCheck }) {
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState(null);

  function executeCheck(targetValue) {
    const analysis = analyzeUrlStructure(targetValue);
    setResult(analysis);
    if (analysis.valid && onRunCheck) {
      onRunCheck(analysis);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    executeCheck(urlInput);
  }

  function handleSample(sampleUrl) {
    setUrlInput(sampleUrl);
    executeCheck(sampleUrl);
  }

  function handleReset() {
    setUrlInput('');
    setResult(null);
  }

  return (
    <SectionCard
      title="Preliminary URL Structural Pre-Screen"
      subtitle="Instant browser-side syntax inspection checking scheme, IP literals, punycode labels, userinfo spoofing, and subdomain depth without fetching the URL."
      action={
        <StatusBadge tone="primary" dot>
          Client Heuristic
        </StatusBadge>
      }
      className="h-full"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor="url-precheck-input" className="sr-only">
            Suspicious URL to pre-screen
          </label>
          <input
            id="url-precheck-input"
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Paste a suspicious link (e.g., https://verify-kyc.example.com/login)"
            className="saas-input w-full rounded-xl px-3.5 py-2.5 font-mono text-xs sm:text-sm"
          />
          <div className="flex shrink-0 gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#6865D9] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9] sm:flex-none"
            >
              <Search className="h-4 w-4" />
              Inspect
            </button>
            {(urlInput || result) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center rounded-xl border border-[#DDE0EE] bg-[#FFFFFF] px-3 py-2.5 text-[#777B91] transition-colors hover:border-[#C7CBE0] hover:bg-[#F7F7FC] hover:text-[#252943]"
                aria-label="Clear URL pre-screen"
                title="Clear input and results"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#777B91]">
          <span className="font-medium">Examples:</span>
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleSample(sample.value)}
              className="rounded-lg border border-[#E6E8F2] bg-[#F9FAFD] px-2.5 py-1 text-xs font-medium text-[#5A5E75] transition-colors hover:border-[#6865D9]/40 hover:bg-[#F0F0FD] hover:text-[#4A47B5]"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </form>

      {result && !result.valid && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E88787]/65 bg-[#FDF0F0] p-3.5 text-xs text-[#992D2D]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{result.error}</p>
        </div>
      )}

      {result && result.valid && (
        <div className="mt-5 space-y-4 rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E8F2] pb-3">
            <div className="min-w-0 space-y-0.5">
              <p className="text-[11px] font-medium text-[#777B91]">Parsed Host</p>
              <p className="font-mono text-sm font-semibold text-[#252943] break-all">
                {result.hostname}
              </p>
            </div>
            <StatusBadge
              tone={result.verdict === 'suspicious_indicators' ? 'high' : 'caution'}
              dot
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {result.verdictLabel}
            </StatusBadge>
          </div>

          {result.findings.length > 0 ? (
            <ul className="space-y-2.5">
              {result.findings.map((finding) => (
                <li
                  key={finding.code}
                  className={`rounded-xl border border-[#E6E8F2] border-l-4 bg-[#FFFFFF] p-3.5 ${getSeverityAccent(finding.severity)}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#252943]">{finding.title}</span>
                    <StatusBadge tone={finding.severity}>
                      {finding.severity === 'high'
                        ? 'High Indicator'
                        : finding.severity === 'caution'
                          ? 'Caution'
                          : 'Note'}
                    </StatusBadge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#777B91]">{finding.detail}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-3.5 text-xs text-[#5A5E75]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E4D8C]" />
              <p className="leading-relaxed">
                No structural anomalies (such as punycode, embedded credentials, or raw IP host)
                were detected in the URL syntax. The domain remains unverified until full DNS,
                redirect, and AI context checks run in the Phishing &amp; URL Lab.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="max-w-lg text-[11px] leading-relaxed text-[#777B91]">
              {result.disclaimer}
            </p>
            <Link
              to="/phishing"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#6865D9] hover:text-[#5753C9]"
            >
              Deep Server Check
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </SectionCard>
  );
}
