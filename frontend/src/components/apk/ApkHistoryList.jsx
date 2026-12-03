import { Clock, RefreshCw, Trash2 } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

export function ApkHistoryList({
  user,
  analyses,
  loading,
  error,
  selectedId,
  onSelect,
  onDelete,
  onRefresh,
  deletingId,
}) {
  return (
    <SectionCard
      title="Your Saved APK Reports"
      subtitle="Authenticated Firestore history scoped to your account UID."
      action={
        user && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        )
      }
    >
      {!user ? (
        <p className="text-xs text-slate-400">
          Sign in on the Profile page to save and review past static APK reports.
        </p>
      ) : error ? (
        <p className="text-xs text-rose-300">{error}</p>
      ) : loading && analyses.length === 0 ? (
        <p className="text-xs text-slate-400">Loading saved APK reports...</p>
      ) : analyses.length === 0 ? (
        <p className="text-xs text-slate-400">
          No saved APK reports yet. Upload an <code className="font-mono text-slate-300">.apk</code>{' '}
          package above to run static inspection.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {analyses.map((item) => {
            const isSelected = item.id === selectedId;
            const label = item.metadata?.packageName || item.fileInfo?.fileName || 'APK Package';
            return (
              <li
                key={item.id}
                className={`flex items-start justify-between gap-2 rounded-lg border p-3 transition-colors ${
                  isSelected
                    ? 'border-cyan-500/45 bg-cyan-500/10'
                    : 'border-slate-800 bg-[#090E1A] hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-mono text-xs text-slate-100">{label}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {item.fileInfo?.fileName}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusBadge
                      tone={item.riskLevel === 'high_risk_indicators' ? 'high' : 'caution'}
                    >
                      {item.riskLevel === 'high_risk_indicators'
                        ? 'High Indicators'
                        : item.riskLevel === 'suspicious_indicators'
                          ? 'Suspicious'
                          : 'Unverified'}
                    </StatusBadge>
                    {item.createdAt && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                        <Clock className="h-3 w-3" />
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="shrink-0 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
                  aria-label={`Delete report for ${label}`}
                  title="Delete report"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}
