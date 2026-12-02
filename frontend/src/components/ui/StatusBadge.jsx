const TONES = {
  active: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
  planned: 'bg-slate-800/80 text-slate-300 border-slate-700/80',
  caution: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  high: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  info: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
};

export function StatusBadge({ tone = 'planned', children, className = '' }) {
  const toneClasses = TONES[tone] || TONES.planned;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${toneClasses} ${className}`}
    >
      {children}
    </span>
  );
}
