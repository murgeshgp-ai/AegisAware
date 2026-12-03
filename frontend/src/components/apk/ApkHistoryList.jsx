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
      title="Saved APK Reports"
      subtitle="Firestore inspection history scoped to your UID."
      action={
        user && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE0EE] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#5A5E75] transition-colors hover:border-[#C7CBE0] hover:bg-[#F7F7FC] hover:text-[#252943] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        )
      }
    >
      {!user ? (
        <p className="rounded-xl border border-dashed border-[#DDE0EE] bg-[#F9FAFD] p-4 text-xs leading-relaxed text-[#777B91]">
          Sign in on the Profile page to save and review past static APK reports.
        </p>
      ) : error ? (
        <p className="rounded-xl border border-[#E88787]/60 bg-[#FDF0F0] p-3 text-xs text-[#992D2D]">
          {error}
        </p>
      ) : loading && analyses.length === 0 ? (
        <p className="text-xs text-[#777B91]">Loading saved APK reports...</p>
      ) : analyses.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#DDE0EE] bg-[#F9FAFD] p-4 text-xs leading-relaxed text-[#777B91]">
          No saved APK reports yet. Upload an <code className="font-mono text-[#252943]">.apk</code>{' '}
          package to run static inspection.
        </p>
      ) : (
        <ul className="max-h-[540px] space-y-2.5 overflow-y-auto pr-0.5">
          {analyses.map((item) => {
            const isSelected = item.id === selectedId;
            const label = item.metadata?.packageName || item.fileInfo?.fileName || 'APK Package';
            return (
              <li
                key={item.id}
                className={`flex items-start justify-between gap-2 rounded-xl border p-3.5 transition-all duration-150 ${
                  isSelected
                    ? 'border-[#6865D9] bg-[#F5F5FE]'
                    : 'border-[#E6E8F2] bg-[#F9FAFD] hover:border-[#C7CBE0] hover:bg-[#FFFFFF]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="truncate font-mono text-xs font-semibold text-[#252943]">{label}</p>
                  <p className="mt-0.5 truncate text-[11px] text-[#777B91]">
                    {item.fileInfo?.fileName}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <StatusBadge
                      tone={
                        item.riskLevel === 'high_risk_indicators'
                          ? 'high'
                          : item.riskLevel === 'suspicious_indicators'
                            ? 'caution'
                            : 'info'
                      }
                      dot
                    >
                      {item.riskLevel === 'high_risk_indicators'
                        ? 'High Indicators'
                        : item.riskLevel === 'suspicious_indicators'
                          ? 'Suspicious'
                          : 'Unverified'}
                    </StatusBadge>
                    {item.createdAt && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-[#777B91]">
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
                  className="shrink-0 rounded-lg p-1.5 text-[#777B91] transition-colors hover:bg-[#FDF0F0] hover:text-[#992D2D] disabled:opacity-50"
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
