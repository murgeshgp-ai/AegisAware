import { ArrowRight, Clock, FileSearch, GlobeLock, KeyRound, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

const MODULE_META = {
  url: { label: 'URL Lab', Icon: GlobeLock, route: '/phishing', badgeBg: 'bg-[#EEF6FE] text-[#1E4D8C]' },
  scam: {
    label: 'Scam Analysis',
    Icon: ShieldAlert,
    route: '/social-engineering',
    badgeBg: 'bg-[#FDF0F0] text-[#992D2D]',
  },
  apk: { label: 'APK Audit', Icon: FileSearch, route: '/apk-analysis', badgeBg: 'bg-[#F0F0FD] text-[#4A47B5]' },
  precheck: {
    label: 'Session Pre-Check',
    Icon: GlobeLock,
    route: '/phishing',
    badgeBg: 'bg-[#F3F4FA] text-[#5A5E75]',
  },
};

function getRiskPresentation(verdict) {
  if (verdict === 'high_risk_indicators') {
    return { tone: 'high', label: 'High Indicators' };
  }
  if (verdict === 'suspicious_indicators') {
    return { tone: 'caution', label: 'Suspicious' };
  }
  return { tone: 'info', label: 'Unverified' };
}

export function RecentActivityCard({ user, activities, loading, error }) {
  return (
    <SectionCard
      title="Recent Workspace Activity"
      subtitle={
        user
          ? 'Latest URL scans, social engineering reports, and static APK inspections saved to your account.'
          : 'Real-time log of inspections run during this session.'
      }
      action={
        !user ? (
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6865D9] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#5753C9]"
          >
            <KeyRound className="h-3.5 w-3.5" />
            Sign In to Sync
          </Link>
        ) : (
          <StatusBadge tone="active" dot>
            Firestore Synced
          </StatusBadge>
        )
      }
      className="h-full"
    >
      {error ? (
        <div className="rounded-xl border border-[#E88787]/60 bg-[#FDF0F0] p-4 text-xs text-[#992D2D]">
          {error}
        </div>
      ) : loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-14 animate-pulse rounded-xl border border-[#ECEEF7] bg-[#F7F7FC]"
            />
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DDE0EE] bg-[#F9FAFD] p-6 text-center">
          <p className="text-sm font-semibold text-[#252943]">No activity recorded yet</p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#777B91]">
            {user
              ? 'Run an inspection in Phishing & URL Lab, Social Engineering Analysis, or APK Security Analysis with history saving enabled to see your reports here.'
              : 'Run a preliminary URL check above or sign in on the Profile page to load your saved Firestore inspection history.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E6E8F2]">
          <ul className="divide-y divide-[#ECEEF7]">
            {activities.slice(0, 6).map((item) => {
              const meta = MODULE_META[item.type] || MODULE_META.url;
              const Icon = meta.Icon;
              const risk = getRiskPresentation(item.verdict);

              return (
                <li key={item.uidKey}>
                  <Link
                    to={meta.route}
                    className="flex items-center justify-between gap-3 bg-[#FFFFFF] px-4 py-3 transition-colors hover:bg-[#F9FAFD]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.badgeBg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-xs font-semibold text-[#252943]">
                          {item.target}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#777B91]">
                          <span className="font-medium text-[#5A5E75]">{meta.label}</span>
                          {item.timestamp && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(item.timestamp).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <StatusBadge tone={risk.tone} dot>
                        {risk.label}
                      </StatusBadge>
                      <ArrowRight className="h-3.5 w-3.5 text-[#777B91]" />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </SectionCard>
  );
}
