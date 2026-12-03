import { Bot, CheckCircle2, Info, Link2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

function getRiskStyle(riskLevel) {
  if (riskLevel === 'high_risk_indicators') {
    return {
      tone: 'high',
      bannerClass: 'border-[#E88787]/65 bg-[#FDF0F0]',
      titleColor: 'text-[#992D2D]',
    };
  }
  if (riskLevel === 'suspicious_indicators') {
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

export function ScamVerdictReport({ report }) {
  if (!report) {
    return null;
  }

  const riskStyle = getRiskStyle(report.riskLevel);

  return (
    <SectionCard
      title="Social Engineering & Scam Report"
      subtitle={`Channel: ${report.channel} · ${report.characterCount} characters inspected`}
      action={
        <StatusBadge tone={riskStyle.tone} dot>
          <ShieldAlert className="h-3.5 w-3.5" />
          {report.riskLabel}
        </StatusBadge>
      }
    >
      <div className="space-y-5">
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${riskStyle.bannerClass}`}
        >
          <div className="space-y-0.5">
            <p className={`text-xs font-semibold ${riskStyle.titleColor}`}>Risk Verdict</p>
            <p className="text-sm font-bold text-[#252943]">{report.riskLabel}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-[#E6E8F2] bg-[#FFFFFF] px-3 py-1 font-medium text-[#252943] tabular-nums">
              {report.findings?.length || 0} Warning Sign
              {(report.findings?.length || 0) === 1 ? '' : 's'}
            </span>
            <span className="rounded-lg border border-[#E6E8F2] bg-[#FFFFFF] px-3 py-1 font-medium text-[#252943] tabular-nums">
              {report.extractedUrls?.length || 0} Extracted Link
              {(report.extractedUrls?.length || 0) === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-semibold tracking-wider text-[#777B91] uppercase">
            Detected Warning Signs ({report.findings?.length || 0})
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
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge tone="info">
                        {finding.evidenceType === 'detected_evidence'
                          ? 'Detected Evidence'
                          : 'Heuristic Warning'}
                      </StatusBadge>
                      <StatusBadge tone={finding.severity} dot>
                        {finding.severity === 'high' ? 'High Risk' : 'Caution'}
                      </StatusBadge>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#777B91]">{finding.detail}</p>
                  {finding.matchedSignals?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {finding.matchedSignals.map((signal) => (
                        <code
                          key={signal}
                          className="rounded-lg border border-[#DDE0EE] bg-[#F3F4FA] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#4A47B5]"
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
            <div className="flex items-start gap-2.5 rounded-xl border border-[#8CBDF5]/70 bg-[#EEF6FE] p-4 text-xs text-[#1E4D8C]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-relaxed">
                No local keyword or coercion patterns matched. Social engineering can still use
                subtle wording—verify the sender or caller independently before acting.
              </p>
            </div>
          )}
        </div>

        {report.extractedUrls?.length > 0 && (
          <div className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-[#252943]">
                <Link2 className="h-4 w-4 text-[#6865D9]" />
                Extracted Links ({report.extractedUrls.length})
              </span>
              <Link
                to="/phishing"
                className="text-xs font-semibold text-[#6865D9] hover:text-[#5753C9]"
              >
                Inspect in Phishing &amp; URL Lab →
              </Link>
            </div>
            <ul className="mt-3 space-y-2">
              {report.extractedUrls.map((item) => (
                <li
                  key={item.url}
                  className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-3 text-xs"
                >
                  <p className="font-mono font-medium text-[#252943] break-all">{item.url}</p>
                  {item.structuralFlags?.length > 0 && (
                    <p className="mt-1 text-[11px] font-medium text-[#7B500B]">
                      Flags: {item.structuralFlags.join(' · ')}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-xl border border-[#6865D9]/25 bg-[#F5F5FE] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold text-[#252943] sm:text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#6865D9] text-white">
                <Bot className="h-4 w-4" />
              </span>
              Gemini Contextual Threat Analysis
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
              {report.aiSummary.impersonationAnalysis && (
                <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-3.5">
                  <p className="font-semibold text-[#252943]">Impersonation Assessment</p>
                  <p className="mt-1 leading-relaxed text-[#5A5E75]">
                    {report.aiSummary.impersonationAnalysis}
                  </p>
                </div>
              )}
              {report.aiSummary.manipulationTactics?.length > 0 && (
                <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-3.5">
                  <p className="font-semibold text-[#252943]">Manipulation Tactics</p>
                  <ul className="mt-2 space-y-1.5 text-[#5A5E75]">
                    {report.aiSummary.manipulationTactics.map((tactic) => (
                      <li key={tactic} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F2C477]" />
                        <span className="leading-relaxed">{tactic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {report.aiSummary.recommendedActions?.length > 0 && (
                <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-3.5">
                  <p className="font-semibold text-[#252943]">AI-Suggested Safe Actions</p>
                  <ul className="mt-2 space-y-1.5 text-[#5A5E75]">
                    {report.aiSummary.recommendedActions.map((action) => (
                      <li key={action} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6865D9]" />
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
                'AI explanation is unavailable; deterministic warning-sign analysis remains complete.'}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-[#83CDB1]/70 bg-[#EAF8F2] p-4 sm:p-5">
          <h3 className="text-xs font-semibold tracking-wider text-[#1B654B] uppercase">
            Safe Recommendations
          </h3>
          <ul className="mt-3 space-y-2">
            {report.recommendedActions?.map((action) => (
              <li key={action} className="flex items-start gap-2.5 text-xs text-[#252943]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B654B]" />
                <span className="leading-relaxed">{action}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="border-t border-[#ECEEF7] pt-3 text-[11px] leading-relaxed text-[#777B91]">
          {report.disclaimer}
        </p>
      </div>
    </SectionCard>
  );
}
