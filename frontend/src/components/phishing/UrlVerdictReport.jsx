import { ArrowRight, Bot, Globe, Info, ShieldAlert } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

function getVerdictTone(verdict) {
  if (verdict === 'high_risk_indicators') return 'high';
  return 'caution';
}

export function UrlVerdictReport({ report }) {
  if (!report) {
    return null;
  }

  const verdictTone = getVerdictTone(report.verdict);

  return (
    <SectionCard
      title="URL Inspection Report"
      subtitle="Evidence-gated technical findings, redirect hops, and AI awareness analysis."
      action={
        <StatusBadge tone={verdictTone}>
          <ShieldAlert className="h-3.5 w-3.5" />
          {report.verdictLabel}
        </StatusBadge>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5 sm:col-span-2">
            <p className="text-[11px] font-medium text-slate-400">Normalized Target</p>
            <p className="mt-1 font-mono text-xs text-slate-100 break-all">
              {report.normalizedUrl}
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
            <p className="text-[11px] font-medium text-slate-400">DNS Resolution</p>
            <p className="mt-1 font-mono text-xs text-slate-100">
              {report.dnsSummary?.resolved
                ? `Resolved (${report.dnsSummary.addressCount} record${report.dnsSummary.addressCount === 1 ? '' : 's'})`
                : 'Not resolved / blocked'}
            </p>
            {report.dnsSummary?.error && (
              <p className="mt-1 text-[11px] text-slate-400">{report.dnsSummary.error}</p>
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
            Technical Indicators ({report.findings?.length || 0})
          </h3>
          {report.findings && report.findings.length > 0 ? (
            <ul className="space-y-2.5">
              {report.findings.map((finding, index) => (
                <li
                  key={`${finding.code}-${index}`}
                  className="rounded-lg border border-slate-800 bg-[#090E1A] p-3.5"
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
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#090E1A] p-3.5 text-xs text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                No structural, DNS, or redirect anomalies were observed. This does <strong>not</strong>{' '}
                verify domain reputation or page content—keep this URL marked as unverified until
                confirmed via an official channel.
              </p>
            </div>
          )}
        </div>

        {report.redirectChain && report.redirectChain.length > 0 && (
          <div>
            <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
              HTTP Redirect Trace ({report.redirectChain.length} hop
              {report.redirectChain.length === 1 ? '' : 's'})
            </h3>
            <ol className="space-y-2">
              {report.redirectChain.map((hop) => (
                <li
                  key={`${hop.hop}-${hop.url}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#090E1A] px-3.5 py-2.5 text-xs"
                >
                  <span className="flex items-center gap-2 font-mono text-slate-200 break-all">
                    <Globe className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <span>#{hop.hop}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-slate-500" />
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

        <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-100">
              <Bot className="h-4 w-4 text-cyan-400" />
              Gemini Contextual Awareness Debrief
            </span>
            {report.aiSummary?.available ? (
              <StatusBadge tone="active">{report.aiSummary.model}</StatusBadge>
            ) : (
              <StatusBadge tone="planned">Unavailable</StatusBadge>
            )}
          </div>

          {report.aiSummary?.available ? (
            <div className="mt-3 space-y-3 text-xs text-slate-300">
              <p className="leading-relaxed">{report.aiSummary.summary}</p>
              {report.aiSummary.socialEngineeringCues?.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-200">Social Engineering Cues</p>
                  <ul className="mt-1.5 space-y-1 text-slate-400">
                    {report.aiSummary.socialEngineeringCues.map((cue) => (
                      <li key={cue} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                        <span>{cue}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {report.aiSummary.recommendedActions?.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-200">Recommended Verification Steps</p>
                  <ul className="mt-1.5 space-y-1 text-slate-400">
                    {report.aiSummary.recommendedActions.map((action) => (
                      <li key={action} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-slate-400">
              {report.aiSummary?.reason ||
                'AI explanation is unavailable; deterministic inspection findings remain complete.'}
            </p>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-slate-400">{report.disclaimer}</p>
      </div>
    </SectionCard>
  );
}
