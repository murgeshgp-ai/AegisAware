import { AlertCircle, Info, RotateCcw, Search, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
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

export function QuickPreCheck({ onRunCheck }) {
  const [urlInput, setUrlInput] = useState('');
  const [result, setResult] = useState(null);

  function executeCheck(targetValue) {
    const analysis = analyzeUrlStructure(targetValue);
    setResult(analysis);
    if (analysis.valid && onRunCheck) {
      onRunCheck();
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
      subtitle="Client-side parser inspecting scheme, IP literals, punycode labels, userinfo spoofing, and subdomain depth. Runs locally without fetching the target."
      action={<StatusBadge tone="active">Live · Client Heuristic</StatusBadge>}
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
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
            className="w-full rounded-lg border border-slate-700/90 bg-[#070B14] px-3.5 py-2.5 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm"
          />
          <div className="flex shrink-0 gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-medium text-slate-950 transition-colors hover:bg-cyan-400 sm:flex-none"
            >
              <Search className="h-4 w-4" />
              Inspect Structure
            </button>
            {(urlInput || result) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-2.5 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
                aria-label="Clear URL pre-screen"
                title="Clear input and results"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span>Test examples:</span>
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleSample(sample.value)}
              className="rounded-md border border-slate-800 bg-[#090E1A] px-2.5 py-1 text-slate-300 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </form>

      {result && !result.valid && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <p>{result.error}</p>
        </div>
      )}

      {result && result.valid && (
        <div className="mt-5 space-y-4 rounded-lg border border-slate-800 bg-[#090E1A] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-400">Parsed Host</p>
              <p className="font-mono text-sm text-slate-100 break-all">{result.hostname}</p>
            </div>
            <StatusBadge
              tone={result.verdict === 'suspicious_indicators' ? 'high' : 'caution'}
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
                  className="rounded-lg border border-slate-800/90 bg-[#0E1422] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{finding.title}</span>
                    <StatusBadge tone={finding.severity}>
                      {finding.severity === 'high'
                        ? 'High Indicator'
                        : finding.severity === 'caution'
                          ? 'Caution'
                          : 'Note'}
                    </StatusBadge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{finding.detail}</p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#0E1422] p-3 text-xs text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
              <p>
                No structural anomalies (such as punycode, embedded credentials, or raw IP host)
                were detected in the URL syntax. The domain remains unverified until backend DNS,
                redirect, and reputation checks are performed.
              </p>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-slate-400">{result.disclaimer}</p>
        </div>
      )}
    </SectionCard>
  );
}
