import { Menu, ShieldCheck } from 'lucide-react';
import { PLATFORM_INFO } from '../../config/navigation';
import { StatusBadge } from '../ui/StatusBadge';

export function TopHeader({ pageTitle, pageSubtitle, onOpenMenu }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B14]/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="rounded-lg border border-slate-800 bg-[#0E1422] p-2 text-slate-300 hover:border-slate-700 hover:text-white lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
              {pageTitle}
            </h1>
            {pageSubtitle && <p className="text-xs text-slate-400">{pageSubtitle}</p>}
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 sm:flex">
          <StatusBadge tone="active" className="whitespace-nowrap">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            {PLATFORM_INFO.phaseLabel}
          </StatusBadge>
        </div>
      </div>
    </header>
  );
}
