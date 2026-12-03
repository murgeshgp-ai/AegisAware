import { Menu, ShieldCheck, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { StatusBadge } from '../ui/StatusBadge';

export function TopHeader({ pageTitle, pageSubtitle, onOpenMenu }) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6E8F2] bg-[#FFFFFF]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-2 text-[#252943] transition-colors hover:border-[#C7CBE0] hover:bg-[#F3F4FA] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-[#252943] sm:text-lg">
              {pageTitle}
            </h1>
            {pageSubtitle && (
              <p className="truncate text-xs text-[#777B91] sm:text-[13px]">{pageSubtitle}</p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <StatusBadge tone="active" dot className="hidden whitespace-nowrap sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            All 5 Modules Live
          </StatusBadge>

          <Link
            to="/profile"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              user
                ? 'border-[#E6E8F2] bg-[#F9FAFD] text-[#252943] hover:border-[#6865D9]/40 hover:bg-[#F0F0FD]'
                : 'border-[#6865D9] bg-[#6865D9] text-white hover:bg-[#5753C9]'
            }`}
          >
            <UserCheck className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{user ? 'Account' : 'Sign In'}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
