import { Activity, AlertTriangle, CheckCircle2, Layers } from 'lucide-react';
import { BUILD_PHASES } from '../../data/dashboardKnowledge';
import { StatusBadge } from '../ui/StatusBadge';

export function ReadinessBanner({ sessionChecksCount, completedTriageCount, totalTriageCount }) {
  const completedPhaseCount = BUILD_PHASES.filter((item) => item.status === 'Completed').length;
  const totalPhaseCount = BUILD_PHASES.length;

  return (
    <section className="rounded-xl border border-slate-800/90 bg-linear-to-br from-[#0F172A] via-[#0C1322] to-[#0A0F1C] p-6 shadow-xl shadow-black/30">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone="active">Academic Community Edition</StatusBadge>
            <StatusBadge tone="info">Evidence-First Analysis Policy</StatusBadge>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Cybersecurity Threat Detection &amp; Analysis Workspace
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Practical threat triage workspace for phishing links, social engineering and scam
            threats (including digital arrest scams), and sideloaded Android APKs. All metrics
            reflect real activity in this session—no synthetic threat counters or unverified
            safety guarantees.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:min-w-[420px]">
          <div className="rounded-lg border border-slate-800 bg-[#090E1A]/90 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Session Pre-Checks</span>
              <Activity className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-100">
              {sessionChecksCount}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Local URL syntax inspections</p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#090E1A]/90 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Triage Checklist</span>
              <CheckCircle2 className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-100">
              {completedTriageCount}/{totalTriageCount}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">Incident steps verified</p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#090E1A]/90 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Platform Readiness</span>
              <Layers className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-100">
              {completedPhaseCount}/{totalPhaseCount}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">All 5 platform modules live</p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3.5 py-2.5 text-xs text-amber-200/90">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
        <p>
          <strong>Verification boundary:</strong> All URL, social engineering, and static APK
          analyses surface observed technical indicators and heuristic warnings without executing
          uploaded binaries or guaranteeing that unflagged targets are safe.
        </p>
      </div>
    </section>
  );
}
