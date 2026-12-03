import { ChevronRight, ShieldCheck, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { MODULE_ICON_MAP } from '../../config/icons';
import { NAV_ITEMS, PLATFORM_INFO } from '../../config/navigation';
import { useAuth } from '../../context/useAuth';

function getInitials(user) {
  const source = user?.displayName || user?.email || 'AA';
  const parts = source.trim().split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#252943]/30 backdrop-blur-[2px] transition-opacity lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-[296px] shrink-0 flex-col border-r border-[#E6E8F2] bg-[#FFFFFF] transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isOpen ? 'translate-x-0 shadow-xl shadow-[#252943]/10' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#ECEEF7] px-5 py-4">
          <Link to="/" onClick={onClose} className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6865D9] text-white shadow-xs">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[15px] font-bold tracking-tight text-[#252943]">
                {PLATFORM_INFO.name}
              </p>
              <p className="text-[11px] font-medium text-[#777B91]">Threat Detection Suite</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#777B91] transition-colors hover:bg-[#F3F4FA] hover:text-[#252943] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-[#777B91] uppercase">
            Analysis Modules
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = MODULE_ICON_MAP[item.icon] || ShieldCheck;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-[#F0F0FD] font-semibold text-[#252943]'
                      : 'font-medium text-[#777B91] hover:bg-[#F7F7FC] hover:text-[#252943]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#6865D9]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="flex min-w-0 items-center gap-3 pl-1">
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#6865D9]'
                            : 'text-[#777B91] group-hover:text-[#6865D9]'
                        }`}
                      />
                      <span className="text-[13.5px] leading-snug">{item.label}</span>
                    </span>
                    <span
                      className={`ml-2 h-2 w-2 shrink-0 rounded-full transition-colors ${
                        isActive ? 'bg-[#6865D9]' : 'bg-[#83CDB1]/75'
                      }`}
                      title="Module Active"
                    />
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-[#ECEEF7] p-4">
          <Link
            to="/profile"
            onClick={onClose}
            className="flex items-center justify-between gap-3 rounded-xl border border-[#E6E8F2] bg-[#F9FAFD] p-3 transition-colors hover:border-[#6865D9]/35 hover:bg-[#F3F4FE]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                  user
                    ? 'bg-[#6865D9] text-white'
                    : 'border border-[#DDE0EE] bg-[#FFFFFF] text-[#777B91]'
                }`}
              >
                {user ? getInitials(user) : 'GS'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#252943]">
                  {user ? user.displayName || 'Signed In User' : 'Guest Session'}
                </p>
                <p className="truncate text-[11px] text-[#777B91]">
                  {user ? user.email : 'Sign in to save reports'}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#777B91]" />
          </Link>

          <div className="rounded-xl border border-[#ECEEF7] bg-[#F7F7FC] px-3.5 py-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[#252943]">Evidence Policy</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#1B654B]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#83CDB1]" />
                Static Safe
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#777B91]">
              Findings surface verified technical indicators without assuming safety.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
