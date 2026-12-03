import { ArrowRight, Bot, Check, Copy, Globe, Info, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

function getVerdictStyle(verdict) {
  if (verdict === 'high_risk_indicators') {
    return {
      tone: 'high',
      bannerClass: 'border-[#E88787]/65 bg-[#FDF0F0]',
      titleColor: 'text-[#992D2D]',
    };
  }
  if (verdict === 'suspicious_indicators') {
    return {
      tone: 'caution',
      bannerClass: 'border-[#F2C477]/75 bg-[#FEF7EA]',
      titleColor: 'text-[#7B500B]',
    };
  }
  return {
    tone: 'info',
    bannerClass: 'border-[#8CBDF5]/70 bg-[#EEF6FE]',
    titleColor: 'text-[#1E4D8C]',
  };
}

function getSeverityAccent(severity) {
  if (severity === 'high') return 'border-l-[#E88787]';
  if (severity === 'caution') return 'border-l-[#F2C477]';
  return 'border-l-[#8CBDF5]';
}

export function UrlVerdictReport({ report }) {
  const [copied, setCopied] = useState(false);

  if (!report) {
    return null;
  }

  const verdictStyle = getVerdictStyle(report.verdict);

  function handleCopyUrl() {
    if (!report.normalizedUrl || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(report.normalizedUrl)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  }

  return (
    <SectionCard
      title="URL Risk Assessment & Telemetry"
      subtitle="Evidence-gated technical findings, DNS/redirect verification, and contextual threat summary."
      action={
        <StatusBadge tone={verdictStyle.tone} dot>
          <ShieldAlert className="h-3.5 w-3.5" />
          {report.verdictLabel}
        </StatusBadge>
      }
    >
      <div className="space-y-5">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${verdictStyle.bannerClass}`}
        >
          <div className="space-y-0.5">
            <p className={`text-xs font-semibold ${verdictStyle.titleColor}`}>
              Overall Risk Assessment
            </p>
            <p className="text-sm font-bold text-[#252943]">{report.verdictLabel}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-[#E6E8F2] bg-[#FFFFFF] px-3 py-1 font-medium text-[#252943] tabular-nums">
              {report.findings?.length || 0} Finding{(report.findings?.length || 0) === 1 ? '' : 's'}
            </span>
            <span className="rounded-lg border border-[#E6E8F2] bg-[#FFFFFF] px-3 py-1 font-medium text-[#252943] tabular-nums">
              {report.redirectChain?.length || 0} Redirect Hop
              {(report.redirectChain?.length || 0) === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-wider text-[#777B91] uppercase">
                Normalized Target URL
              </p>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[#6865D9] hover:bg-[#F0F0FD]"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-1.5 font-mono text-xs font-medium text-[#252943] break-all">
              {report.normalizedUrl}
            </p>
          </div>

          <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3.5">
            <p className="text-[11px] font-semibold tracking-wider text-[#777B91] uppercase">
              DNS Resolution
            </p>
            <p className="mt-1.5 font-mono text-xs font-semibold text-[#252943]">
              {report.dnsSummary?.resolved
                ? `Resolved (${report.dnsSummary.addressCount} record${report.dnsSummary.addressCount === 1 ? '' : 's'})`
                : 'Not resolved / blocked'}
            </p>
            {report.dnsSummary?.error && (
              <p className="mt-1 text-[11px] text-[#777B91]">{report.dnsSummary.error}</p>
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#777B91] uppercase">
            Technical Indicators ({report.findings?.length || 0})
          </h3>
          {report.findings && report.findings.length > 0 ? (
            <ul className="space-y-2.5">
              {report.findings.map((finding, index) => (
                <li
                  key={`${finding.code}-${index}`}
                  className={`rounded-xl border border-[#E6E8F2] border-l-4 bg-[#FFFFFF] p-4 ${getSeverityAccent(finding.severity)}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#252943] sm:text-sm">
                      {finding.title}
                    </span>
                    <StatusBadge tone={finding.severity} dot>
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
            <div className="flex items-start gap-2.5 rounded-xl border border-[#8CBDF5]/70 bg-[#EEF6FE] p-4 text-xs text-[#1E4D8C]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-relaxed">
                No structural, DNS, or redirect anomalies were observed. This does <strong>not</strong>{' '}
                verify domain reputation or page content—keep this URL marked as unverified until
                confirmed via an official channel.
              </p>
            </div>
          )}
        </div>

        {report.redirectChain && report.redirectChain.length > 0 && (
          <div>
            <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#777B91] uppercase">
              HTTP Redirect Trace ({report.redirectChain.length} hop
              {report.redirectChain.length === 1 ? '' : 's'})
            </h3>
            <ol className="space-y-2">
              {report.redirectChain.map((hop) => (
                <li
                  key={`${hop.hop}-${hop.url}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] px-4 py-2.5 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2 font-mono text-[#252943] break-all">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-[#6865D9]" />
                    <span className="font-semibold text-[#6865D9]">#{hop.hop}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-[#777B91]" />
                    <span>{hop.url}</span>
                  </span>
                  <StatusBadge tone={hop.status >= 300 && hop.status < 400 ? 'caution' : 'info'}>
                    HTTP {hop.status ?? 'N/A'}
                  </StatusBadge>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="rounded-xl border border-[#6865D9]/25 bg-[#F5F5FE] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#252943] sm:text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6865D9] text-white">
                <Bot className="h-4 w-4" />
              </span>
              Gemini Contextual Awareness Debrief
            </span>
            {report.aiSummary?.available ? (
              <StatusBadge tone="primary">{report.aiSummary.model}</StatusBadge>
            ) : (
              <StatusBadge tone="planned">Unavailable</StatusBadge>
            )}
          </div>

          {report.aiSummary?.available ? (
            <div className="mt-3.5 space-y-3 text-xs text-[#252943]">
              <p className="leading-relaxed">{report.aiSummary.summary}</p>
              {report.aiSummary.socialEngineeringCues?.length > 0 && (
                <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-3.5">
                  <p className="font-semibold text-[#252943]">Social Engineering Cues</p>
                  <ul className="mt-2 space-y-1.5 text-[#5A5E75]">
                    {report.aiSummary.socialEngineeringCues.map((cue) => (
                      <li key={cue} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F2C477]" />
                        <span className="leading-relaxed">{cue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {report.aiSummary.recommendedActions?.length > 0 && (
                <div className="rounded-xl border border-[#83CDB1]/60 bg-[#EAF8F2] p-3.5">
                  <p className="font-semibold text-[#1B654B]">Recommended Verification Steps</p>
                  <ul className="mt-2 space-y-1.5 text-[#252943]">
                    {report.aiSummary.recommendedActions.map((action) => (
                      <li key={action} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#83CDB1]" />
                        <span className="leading-relaxed">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-[#5A5E75]">
              {report.aiSummary?.reason ||
                'AI explanation is unavailable; deterministic inspection findings remain complete.'}
            </p>
          )}
        </div>

        <p className="border-t border-[#ECEEF7] pt-3 text-[11px] leading-relaxed text-[#777B91]">
          {report.disclaimer}
        </p>
      </div>
    </SectionCard>
  );
}
