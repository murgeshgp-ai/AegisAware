import { CheckSquare, RotateCcw, Square } from 'lucide-react';
import { EMERGENCY_TRIAGE_STEPS } from '../../data/dashboardKnowledge';
import { SectionCard } from '../ui/SectionCard';

export function VerificationProtocol({ completedIds, onToggleStep, onResetSteps }) {
  return (
    <SectionCard
      title="Incident Response Triage Protocol"
      subtitle="Interactive verification steps when facing a suspected phishing message, digital arrest or authority impersonation scam, OTP fraud attempt, or sideloaded APK."
      action={
        completedIds.length > 0 && (
          <button
            type="button"
            onClick={onResetSteps}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        )
      }
    >
      <div className="space-y-3">
        {EMERGENCY_TRIAGE_STEPS.map((item) => {
          const isChecked = completedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleStep(item.id)}
              aria-pressed={isChecked}
              className={`flex w-full items-start gap-3.5 rounded-lg border p-3.5 text-left transition-colors ${
                isChecked
                  ? 'border-cyan-500/40 bg-cyan-500/10'
                  : 'border-slate-800 bg-[#090E1A] hover:border-slate-700'
              }`}
            >
              <div className="mt-0.5 shrink-0 text-cyan-400">
                {isChecked ? (
                  <CheckSquare className="h-4 w-4" />
                ) : (
                  <Square className="h-4 w-4 text-slate-500" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-cyan-300">{item.step}</span>
                  <h3 className="text-sm font-medium text-slate-100">{item.title}</h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-400">{item.detail}</p>
              </div>
            </button>
          );
        })}
      </div>
    </SectionCard>
  );
}
