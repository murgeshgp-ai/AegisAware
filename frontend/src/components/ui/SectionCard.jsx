export function SectionCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section
      className={`rounded-xl border border-slate-800/90 bg-[#0E1422] shadow-lg shadow-black/25 ${className}`}
    >
      {(title || subtitle || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 px-5 py-4">
          <div className="space-y-1">
            {title && (
              <h2 className="text-base font-semibold tracking-tight text-slate-100">{title}</h2>
            )}
            {subtitle && <p className="text-xs leading-relaxed text-slate-400">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}
