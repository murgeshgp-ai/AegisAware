import { Bot, CheckCircle2, Info, Link2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

function getRiskTone(riskLevel) {
  if (riskLevel === 'high_risk_indicators') return 'high';
  return 'caution';
}

export function ScamVerdictReport({ report }) {
  if (!report) {
    return null;
  }

  return (
    <SectionCard
      title="Social Engineering & Scam Assessment"
      subtitle={`Channel: ${report.channel} · ${report.characterCount} characters inspected`}
      action={
        <StatusBadge tone={getRiskTone(report.riskLevel)}>
          <ShieldAlert className="h-3.5 w-3.5" />
          {report.riskLabel}
        </StatusBadge>
      }
    >
      <div className="space-y-5">
        <div>
          <h3 className="mb-2.5 text-xs font-semibold tracking-wider text-slate-300 uppercase">
            Detected Warning Signs ({report.findings?.length || 0})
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
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge tone="info">
                        {finding.evidenceType === 'detected_evidence'
                          ? 'Detected Evidence'
                          : 'Heuristic Warning'}
                      </StatusBadge>
                      <StatusBadge tone={finding.severity}>
                        {finding.severity === 'high' ? 'High Risk' : 'Caution'}
                      </StatusBadge>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{finding.detail}</p>
                  {finding.matchedSignals?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {finding.matchedSignals.map((signal) => (
                        <code
                          key={signal}
                          className="rounded border border-slate-800 bg-[#070B14] px-2 py-0.5 font-mono text-[11px] text-cyan-300"
                        >
                          {signal}
                        </code>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#090E1A] p-3.5 text-xs text-slate-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p>
                No local keyword or coercion patterns matched. Social engineering can still use
                subtle wording—verify the sender or caller independently before acting.
              </p>
            </div>
          )}
        </div>

        {report.extractedUrls?.length > 0 && (
          <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-100">
                <Link2 className="h-4 w-4 text-cyan-400" />
                Extracted Links ({report.extractedUrls.length})
              </span>
              <Link
                to="/phishing"
                className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
              >
                Inspect in Phishing &amp; URL Lab →
              </Link>
            </div>
            <ul className="mt-2.5 space-y-2">
              {report.extractedUrls.map((item) => (
                <li
                  key={item.url}
                  className="rounded border border-slate-800/80 bg-[#070B14] p-2.5 text-xs"
                >
                  <p className="font-mono text-slate-200 break-all">{item.url}</p>
                  {item.structuralFlags?.length > 0 && (
                    <p className="mt-1 text-[11px] text-amber-300">
                      Flags: {item.structuralFlags.join(' · ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-slate-100">
              <Bot className="h-4 w-4 text-cyan-400" />
              Gemini Contextual Threat Analysis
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
              {report.aiSummary.impersonationAnalysis && (
                <div>
                  <p className="font-semibold text-slate-200">Impersonation Assessment</p>
                  <p className="mt-1 leading-relaxed text-slate-400">
                    {report.aiSummary.impersonationAnalysis}
                  </p>
                </div>
              )}
              {report.aiSummary.manipulationTactics?.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-200">Manipulation Tactics</p>
                  <ul className="mt-1.5 space-y-1 text-slate-400">
                    {report.aiSummary.manipulationTactics.map((tactic) => (
                      <li key={tactic} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                        <span>{tactic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {report.aiSummary.recommendedActions?.length > 0 && (
                <div>
                  <p className="font-semibold text-slate-200">AI-Suggested Safe Actions</p>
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
                'AI explanation is unavailable; deterministic warning-sign analysis remains complete.'}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
          <h3 className="text-xs font-semibold tracking-wider text-slate-200 uppercase">
            Safe Recommendations
          </h3>
          <ul className="mt-2.5 space-y-2">
            {report.recommendedActions?.map((action) => (
              <li key={action} className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span className="leading-relaxed">{action}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-400">{report.disclaimer}</p>
      </div>
    </SectionCard>
  );
}
