import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { SectionCard } from '../components/ui/SectionCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MODULE_ICON_MAP } from '../config/icons';

export function ModulePreviewPage({ moduleConfig }) {
  const Icon = MODULE_ICON_MAP[moduleConfig.icon] || Lock;

  return (
    <AppShell
      pageTitle={moduleConfig.label}
      pageSubtitle={`${moduleConfig.phase} · Specification & Security Controls`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#252943] transition-colors hover:border-[#6865D9]/40 hover:text-[#6865D9]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Dashboard
          </Link>
          <StatusBadge tone="primary">{moduleConfig.phase}</StatusBadge>
        </div>

        <SectionCard
          title={moduleConfig.label}
          subtitle={moduleConfig.summary}
          action={
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0F0FD] text-[#6865D9]">
              <Icon className="h-5 w-5" />
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-[#ECEEF7] bg-[#F9FAFD] p-4">
              <h3 className="text-sm font-semibold text-[#252943]">Capabilities</h3>
              <ul className="mt-3 space-y-2.5">
                {moduleConfig.plannedCapabilities?.map((capability) => (
                  <li key={capability} className="flex items-start gap-2.5 text-xs text-[#5A5E75]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6865D9]" />
                    <span className="leading-relaxed">{capability}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#ECEEF7] bg-[#F9FAFD] p-4">
              <h3 className="text-sm font-semibold text-[#252943]">
                Security &amp; Integrity Controls
              </h3>
              <ul className="mt-3 space-y-2.5">
                {moduleConfig.securityControls?.map((control) => (
                  <li key={control} className="flex items-start gap-2.5 text-xs text-[#5A5E75]">
                    <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#7B500B]" />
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
