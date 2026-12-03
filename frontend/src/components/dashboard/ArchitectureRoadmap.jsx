import { CheckCircle2, Server } from 'lucide-react';
import { BUILD_PHASES } from '../../data/dashboardKnowledge';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

export function ArchitectureRoadmap({ healthState }) {
  return (
    <SectionCard
      title="Platform Architecture & Telemetry"
      subtitle="Live backend service diagnostics and verified implementation layers."
      action={
        <StatusBadge tone={healthState?.online ? 'active' : 'caution'} dot>
          {healthState?.loading ? 'Probing...' : healthState?.online ? 'API Healthy' : 'API Offline'}
        </StatusBadge>
      }
      className="h-full"
    >
      {healthState && (
        <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3 text-center">
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-[#777B91] uppercase">
              Express API
            </p>
            <p
              className={`mt-1 text-xs font-semibold ${
                healthState.online ? 'text-[#1B654B]' : 'text-[#7B500B]'
              }`}
            >
              {healthState.online ? 'Connected' : 'Unreachable'}
            </p>
          </div>
          <div className="border-x border-[#E6E8F2]">
            <p className="text-[10px] font-semibold tracking-wider text-[#777B91] uppercase">
              Firebase Admin
            </p>
            <p
              className={`mt-1 text-xs font-semibold ${
                healthState.firebaseAdminConfigured ? 'text-[#1B654B]' : 'text-[#777B91]'
              }`}
            >
              {healthState.online
                ? healthState.firebaseAdminConfigured
                  ? 'Active'
                  : 'Pending'
                : 'Unknown'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wider text-[#777B91] uppercase">
              Gemini AI
            </p>
            <p
              className={`mt-1 text-xs font-semibold ${
                healthState.geminiConfigured ? 'text-[#1E4D8C]' : 'text-[#777B91]'
              }`}
            >
              {healthState.online
                ? healthState.geminiConfigured
                  ? 'Configured'
                  : 'Unavailable'
                : 'Unknown'}
            </p>
          </div>
        </div>
      )}

      <ol className="space-y-2.5">
        {BUILD_PHASES.map((item) => (
          <li
            key={item.phase}
            className="flex items-start justify-between gap-3 rounded-xl border border-[#E6E8F2] bg-[#FFFFFF] px-3.5 py-3"
          >
            <div className="flex min-w-0 items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B654B]" />
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-[#F0F0FD] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4A47B5]">
                    {item.phase}
                  </span>
                  <h3 className="text-xs font-semibold text-[#252943]">{item.title}</h3>
                </div>
                <p className="text-[11px] leading-relaxed text-[#777B91]">{item.detail}</p>
              </div>
            </div>

            <span className="hidden shrink-0 items-center gap-1 rounded-full bg-[#EAF8F2] px-2 py-0.5 text-[10px] font-semibold text-[#1B654B] sm:inline-flex">
              <Server className="h-2.5 w-2.5" />
              Active
            </span>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}
