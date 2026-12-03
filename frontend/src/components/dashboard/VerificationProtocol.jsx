import { CheckSquare, RotateCcw, Square } from 'lucide-react';
import { EMERGENCY_TRIAGE_STEPS } from '../../data/dashboardKnowledge';
import { SectionCard } from '../ui/SectionCard';

export function VerificationProtocol({ completedIds, onToggleStep, onResetSteps }) {
  const progressPercent = Math.round(
    (completedIds.length / Math.max(EMERGENCY_TRIAGE_STEPS.length, 1)) * 100,
  );

  return (
    <SectionCard
      title="Incident Triage Checklist"
      subtitle="Immediate verification steps when facing a suspicious link, scam call, OTP request, or APK file."
      action={
        completedIds.length > 0 && (
          <button
            type="button"
            onClick={onResetSteps}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE0EE] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#5A5E75] transition-colors hover:border-[#C7CBE0] hover:bg-[#F7F7FC] hover:text-[#252943]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )
      }
      className="h-full"
    >
      <div className="mb-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#777B91]">Verification Progress</span>
          <span className="font-semibold text-[#252943] tabular-nums">
            {completedIds.length} of {EMERGENCY_TRIAGE_STEPS.length} complete
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECEEF7]">
          <div
            className="h-full rounded-full bg-[#83CDB1] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="space-y-3">
        {EMERGENCY_TRIAGE_STEPS.map((item) => {
          const isChecked = completedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleStep(item.id)}
              aria-pressed={isChecked}
              className={`flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition-all duration-150 ${
                isChecked
                  ? 'border-[#83CDB1] bg-[#EAF8F2]'
                  : 'border-[#E6E8F2] bg-[#F9FAFD] hover:border-[#6865D9]/35 hover:bg-[#FFFFFF]'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {isChecked ? (
                  <CheckSquare className="h-[18px] w-[18px] text-[#1B654B]" />
                ) : (
                  <Square className="h-[18px] w-[18px] text-[#777B91]" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      isChecked
                        ? 'bg-[#FFFFFF] text-[#1B654B]'
                        : 'bg-[#F0F0FD] text-[#6865D9]'
                    }`}
                  >
                    {item.step}
                  </span>
                  <h3 className="text-sm font-semibold text-[#252943]">{item.title}</h3>
                </div>
                <p className="text-xs leading-relaxed text-[#777B91]">{item.detail}</p>
              </div>
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}
