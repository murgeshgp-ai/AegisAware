import { ArrowRight, FileSearch, GlobeLock, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { THREAT_VECTORS } from '../../data/dashboardKnowledge';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const VECTOR_ICONS = {
  GlobeLock,
  ShieldAlert,
  FileSearch,
};

export function ThreatVectorCards() {
  return (
    <SectionCard
      title="Core Threat Focus Areas"
      subtitle="Primary attack vectors addressed by this academic awareness platform."
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {THREAT_VECTORS.map((vector) => {
          const Icon = VECTOR_ICONS[vector.icon] || ShieldAlert;
          return (
            <article
              key={vector.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#090E1A] p-5 transition-colors hover:border-cyan-500/35"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <StatusBadge tone="active">{vector.phase}</StatusBadge>
                </div>

                <div>
                  <p className="text-[11px] font-medium tracking-wider text-cyan-300/90 uppercase">
                    {vector.category}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-slate-100">{vector.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {vector.description}
                  </p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold text-slate-300">Observed Tactics</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {vector.observedTactics.map((tactic) => (
                      <li key={tactic} className="flex items-start gap-2 text-xs text-slate-400">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                        <span>{tactic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-slate-800/80 pt-3.5">
                <p className="text-[11px] leading-relaxed text-slate-300">
                  <span className="font-semibold text-cyan-300">Defense: </span>
                  {vector.primaryDefense}
                </p>
                <Link
                  to={vector.route}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                >
                  {vector.id === 'phishing'
                    ? 'Open Phishing & URL Lab'
                    : vector.id === 'social-engineering'
                      ? 'Open Social Engineering Lab'
                      : 'Open APK Security Analyzer'}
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
