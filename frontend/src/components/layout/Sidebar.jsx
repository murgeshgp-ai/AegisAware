import { Shield, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { MODULE_ICON_MAP } from '../../config/icons';
import { NAV_ITEMS, PLATFORM_INFO } from '../../config/navigation';

export function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800/90 bg-[#090E1A] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-tight text-slate-100">
                {PLATFORM_INFO.name}
              </p>
              <p className="text-[11px] text-slate-400">{PLATFORM_INFO.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Platform Modules
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = MODULE_ICON_MAP[item.icon] || Shield;
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border border-cyan-500/25 bg-cyan-500/10 text-cyan-200'
                      : 'border border-transparent text-slate-300 hover:bg-slate-800/60 hover:text-slate-100'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-cyan-300" />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    item.status === 'active'
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.status === 'active' ? 'Live' : item.phase}
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-lg border border-slate-800 bg-[#0D1322] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-200">Build Stage</span>
              <span className="font-mono text-[11px] text-cyan-300">Phase 3 / 6</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              Evidence-first security posture: local pre-checks never claim a target is safe without full corroboration.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
