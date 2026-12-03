import { ArrowRight, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AuthGateBanner({ title, description }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#F2C477]/70 bg-[#FEF7EA] p-4 sm:flex-row sm:items-center sm:p-5">
      <div className="flex items-start gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F2C477]/60 bg-[#FFFFFF] text-[#7B500B]">
          <KeyRound className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-[#252943]">{title}</p>
          <p className="text-xs leading-relaxed text-[#5A5E75]">{description}</p>
        </div>
      </div>

      <Link
        to="/profile"
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#6865D9] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#5753C9]"
      >
        Sign In on Profile
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
