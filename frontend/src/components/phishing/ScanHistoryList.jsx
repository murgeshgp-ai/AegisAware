import { Clock, RefreshCw, Trash2 } from 'lucide-react';
import { SectionCard } from '../ui/SectionCard';
import { StatusBadge } from '../ui/StatusBadge';

export function ScanHistoryList({
  user,
  scans,
  loading,
  error,
  selectedScanId,
  onSelectScan,
  onDeleteScan,
  onRefresh,
  deletingId,
}) {
  return (
    <SectionCard
      title="Your Saved URL Scans"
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
          Sign in on the Profile page to save and review your past URL inspections.
        </p>
      ) : error ? (
        <p className="text-xs text-rose-300">{error}</p>
      ) : loading && scans.length === 0 ? (
        <p className="text-xs text-slate-400">Loading saved scan history...</p>
      ) : scans.length === 0 ? (
        <p className="text-xs text-slate-400">
          No saved scans yet. Run a URL inspection above with history saving enabled.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {scans.map((scan) => {
            const isSelected = scan.id === selectedScanId;
            return (
              <li
                key={scan.id}
                className={`flex items-start justify-between gap-2 rounded-lg border p-3 transition-colors ${
                  isSelected
                    ? 'border-cyan-500/45 bg-cyan-500/10'
                    : 'border-slate-800 bg-[#090E1A] hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectScan(scan)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-mono text-xs text-slate-100">{scan.hostname}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    {scan.normalizedUrl}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusBadge
                      tone={scan.verdict === 'high_risk_indicators' ? 'high' : 'caution'}
                    >
                      {scan.verdict === 'high_risk_indicators'
                        ? 'High Indicators'
                        : scan.verdict === 'suspicious_indicators'
                          ? 'Suspicious'
                          : 'Unverified'}
                    </StatusBadge>
                    {scan.createdAt && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                        <Clock className="h-3 w-3" />
                        {new Date(scan.createdAt).toLocaleString()}
                      </span>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onDeleteScan(scan.id)}
                  disabled={deletingId === scan.id}
                  className="shrink-0 rounded-md p-1.5 text-slate-500 transition-colors hover:bg-rose-500/10 hover:text-rose-300 disabled:opacity-50"
                  aria-label={`Delete scan for ${scan.hostname}`}
                  title="Delete scan"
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
