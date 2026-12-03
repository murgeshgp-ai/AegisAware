import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileSearch,
  GlobeLock,
  Layers,
  ShieldAlert,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../ui/StatusBadge';

export function ReadinessBanner({
  user,
  sessionChecksCount,
  savedActivityCount,
  flaggedActivityCount,
  completedTriageCount,
  totalTriageCount,
  healthState,
}) {
  const greetingName = user?.displayName?.trim() || user?.email?.split('@')[0] || '';
  const headline = greetingName
    ? `Welcome back, ${greetingName}`
    : 'Threat Detection & Triage Workspace';

  const serviceStatusText = healthState.loading
    ? 'Checking'
    : healthState.online
      ? 'Online'
      : 'Offline';

  return (
    <section className="saas-card overflow-hidden rounded-2xl">
      <div className="bg-linear-to-br from-[#FFFFFF] via-[#FFFFFF] to-[#F3F4FE] p-6 sm:p-7">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="primary" dot>
                AegisAware Workspace
              </StatusBadge>
              <StatusBadge tone={healthState.online ? 'active' : 'caution'} dot>
                Backend API: {serviceStatusText}
              </StatusBadge>
              {healthState.online && (
                <StatusBadge tone={healthState.geminiConfigured ? 'info' : 'planned'}>
                  Gemini AI: {healthState.geminiConfigured ? 'Ready' : 'Not Configured'}
                </StatusBadge>
              )}
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[#252943] sm:text-[26px]">
                {headline}
              </h2>
              <p className="text-sm leading-relaxed text-[#777B91]">
                Inspect suspicious links, evaluate social engineering or digital arrest scams, and
                perform non-executing static Android APK audits in one evidence-first workspace.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                to="/phishing"
                className="inline-flex items-center gap-2 rounded-xl bg-[#6865D9] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9]"
              >
                <GlobeLock className="h-4 w-4" />
                Inspect URL
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/social-engineering"
                className="inline-flex items-center gap-2 rounded-xl border border-[#DDE0EE] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#252943] transition-colors hover:border-[#6865D9]/40 hover:bg-[#F7F7FE]"
              >
                <ShieldAlert className="h-4 w-4 text-[#6865D9]" />
                Analyze Scam Message
              </Link>
              <Link
                to="/apk-analysis"
                className="inline-flex items-center gap-2 rounded-xl border border-[#DDE0EE] bg-[#FFFFFF] px-4 py-2.5 text-xs font-semibold text-[#252943] transition-colors hover:border-[#6865D9]/40 hover:bg-[#F7F7FE]"
              >
                <FileSearch className="h-4 w-4 text-[#6865D9]" />
                Audit APK Package
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:w-[540px] xl:grid-cols-2">
            <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-4 shadow-[0_1px_2px_rgba(37,41,67,0.02)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777B91]">
                  {user ? 'Saved Reports' : 'Session Checks'}
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F0F0FD] text-[#6865D9]">
                  <Activity className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#252943] tabular-nums">
                {user ? savedActivityCount : sessionChecksCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#777B91]">
                {user ? 'Synced from Firestore' : 'Local URL pre-screens'}
              </p>
            </div>

            <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-4 shadow-[0_1px_2px_rgba(37,41,67,0.02)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777B91]">Flagged Items</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FDF0F0] text-[#992D2D]">
                  <ShieldAlert className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#252943] tabular-nums">
                {flaggedActivityCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#777B91]">
                {user ? 'Risk indicators in history' : 'Risk indicators this session'}
              </p>
            </div>

            <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-4 shadow-[0_1px_2px_rgba(37,41,67,0.02)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777B91]">Triage Steps</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAF8F2] text-[#1B654B]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#252943] tabular-nums">
                {completedTriageCount}/{totalTriageCount}
              </p>
              <p className="mt-0.5 text-[11px] text-[#777B91]">Verification steps checked</p>
            </div>

            <div className="rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] p-4 shadow-[0_1px_2px_rgba(37,41,67,0.02)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#777B91]">Active Modules</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF6FE] text-[#1E4D8C]">
                  <Layers className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#252943] tabular-nums">
                5/5
              </p>
              <p className="mt-0.5 text-[11px] text-[#777B91]">All core modules live</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#F2C477]/70 bg-[#FEF7EA] px-4 py-3 text-xs text-[#5A5E75]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#7B500B]" />
          <p className="leading-relaxed">
            <strong className="font-semibold text-[#252943]">Evidence boundary:</strong> Metrics
            above reflect only real saved reports or current-session inspections. Static APK, URL,
            and text findings highlight observed indicators without executing files or guaranteeing
            target safety.
          </p>
        </div>
      </div>
    </section>
  );
}
