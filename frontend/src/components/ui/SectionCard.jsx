export function SectionCard({ title, subtitle, action, children, className = '', bodyClassName = '' }) {
  return (
    <section className={`saas-card rounded-2xl transition-shadow duration-150 ${className}`}>
      {(title || subtitle || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECEEF7] px-5 py-4 sm:px-6">
          <div className="min-w-0 flex-1 space-y-1">
            {title && (
              <h2 className="text-base font-semibold tracking-tight text-[#252943]">{title}</h2>
            )}
            {subtitle && (
              <p className="text-xs leading-relaxed text-[#777B91] sm:text-[13px]">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={`p-5 sm:p-6 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
