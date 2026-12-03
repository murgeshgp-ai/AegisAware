import { BUILD_PHASES } from '../../data/dashboardKnowledge';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

export function ArchitectureRoadmap() {
  return (
    <SectionCard
      title="Phased Engineering Roadmap"
      subtitle="Incremental build plan ensuring each security boundary is verified before advancing."
    >
      <ol className="space-y-3">
        {BUILD_PHASES.map((item) => {
          const isActiveOrDone = item.status === 'In Progress' || item.status === 'Completed';
          return (
            <li
              key={item.phase}
              className={`flex flex-col gap-2 rounded-lg border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                isActiveOrDone
                  ? 'border-cyan-500/35 bg-cyan-500/5'
                  : 'border-slate-800 bg-[#090E1A]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-cyan-300">
                    {item.phase}
                  </span>
                  <h3 className="text-sm font-medium text-slate-100">{item.title}</h3>
                </div>
                <p className="text-xs text-slate-400">{item.detail}</p>
              </div>

              <StatusBadge tone={isActiveOrDone ? 'active' : 'planned'} className="self-start sm:self-center">
                {item.status}
              </StatusBadge>
            </li>
          );
        })}
      </ol>
    </SectionCard>
  );
}
