import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { MODULE_ICON_MAP } from '../config/icons';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';

export function ModulePreviewPage({ moduleConfig }) {
  const Icon = MODULE_ICON_MAP[moduleConfig.icon] || Lock;

  return (
    <AppShell
      pageTitle={moduleConfig.label}
      pageSubtitle={`Scheduled for ${moduleConfig.phase} · Specification & Security Controls`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0E1422] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-500/40 hover:text-cyan-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Dashboard
          </Link>
          <StatusBadge tone="planned">Scheduled · {moduleConfig.phase}</StatusBadge>
        </div>

        <SectionCard
          title={moduleConfig.label}
          subtitle={moduleConfig.summary}
          action={
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
              <Icon className="h-5 w-5" />
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <h3 className="text-sm font-semibold text-slate-100">Planned Capabilities</h3>
              <ul className="mt-3 space-y-2.5">
                {moduleConfig.plannedCapabilities?.map((capability) => (
                  <li key={capability} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                    <span className="leading-relaxed">{capability}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#090E1A] p-4">
              <h3 className="text-sm font-semibold text-slate-100">
                Required Security &amp; Integrity Controls
              </h3>
              <ul className="mt-3 space-y-2.5">
                {moduleConfig.securityControls?.map((control) => (
                  <li key={control} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    <span className="leading-relaxed">{control}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}
