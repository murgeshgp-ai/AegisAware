import { ArrowRight, FileSearch, GlobeLock, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { THREAT_VECTORS } from '../../data/dashboardKnowledge';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const VECTOR_STYLES = {
  GlobeLock: {
    Icon: GlobeLock,
    iconBox: 'bg-[#EEF6FE] text-[#1E4D8C] border-[#8CBDF5]/60',
    dot: 'bg-[#8CBDF5]',
    badgeTone: 'info',
  },
  ShieldAlert: {
    Icon: ShieldAlert,
    iconBox: 'bg-[#FDF0F0] text-[#992D2D] border-[#E88787]/60',
    dot: 'bg-[#E88787]',
    badgeTone: 'high',
  },
  FileSearch: {
    Icon: FileSearch,
    iconBox: 'bg-[#F0F0FD] text-[#4A47B5] border-[#6865D9]/25',
    dot: 'bg-[#6865D9]',
    badgeTone: 'primary',
  },
};

export function ThreatVectorCards() {
  return (
    <SectionCard
      title="Detection & Analysis Modules"
      subtitle="Core threat domains covered by AegisAware with evidence-backed static and contextual analysis."
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {THREAT_VECTORS.map((vector) => {
          const style = VECTOR_STYLES[vector.icon] || VECTOR_STYLES.ShieldAlert;
          const Icon = style.Icon;
          return (
            <article
              key={vector.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E6E8F2] bg-[#F9FAFD] p-5 transition-all duration-150 hover:border-[#6865D9]/40 hover:bg-[#FFFFFF] hover:shadow-[0_6px_20px_-6px_rgba(37,41,67,0.08)]"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${style.iconBox}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <StatusBadge tone="active" dot>
                    Live
                  </StatusBadge>
                </div>

                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-[#6865D9] uppercase">
                    {vector.category}
                  </p>
                  <h3 className="mt-1 text-base font-bold tracking-tight text-[#252943]">
                    {vector.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#777B91]">
                    {vector.description}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-[#252943]">Detected Threat Signals</p>
                  <ul className="mt-2 space-y-1.5">
                    {vector.observedTactics.map((tactic) => (
                      <li key={tactic} className="flex items-start gap-2 text-xs text-[#5A5E75]">
                        <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />
                        <span className="leading-relaxed">{tactic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-[#E6E8F2] pt-4">
                <p className="text-[11px] leading-relaxed text-[#5A5E75]">
                  <span className="font-semibold text-[#252943]">Defense principle: </span>
                  {vector.primaryDefense}
                </p>
                <Link
                  to={vector.route}
                  className="inline-flex w-full items-center justify-between rounded-xl border border-[#DDE0EE] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#252943] transition-colors hover:border-[#6865D9] hover:bg-[#6865D9] hover:text-white"
                >
                  <span>
                    {vector.id === 'phishing'
                      ? 'Open Phishing & URL Lab'
                      : vector.id === 'social-engineering'
                        ? 'Open Social Engineering Lab'
                        : 'Open APK Security Analyzer'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </SectionCard>
  );
}
