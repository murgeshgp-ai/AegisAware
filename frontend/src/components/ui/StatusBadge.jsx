const TONES = {
  active: 'border-[#83CDB1]/60 bg-[#EAF8F2] text-[#1B654B]',
  success: 'border-[#83CDB1]/60 bg-[#EAF8F2] text-[#1B654B]',
  primary: 'border-[#6865D9]/25 bg-[#F0F0FD] text-[#4A47B5]',
  planned: 'border-[#DDE0EE] bg-[#F3F4FA] text-[#5A5E75]',
  caution: 'border-[#F2C477]/75 bg-[#FEF7EA] text-[#7B500B]',
  high: 'border-[#E88787]/65 bg-[#FDF0F0] text-[#992D2D]',
  info: 'border-[#8CBDF5]/70 bg-[#EEF6FE] text-[#1E4D8C]',
};

const DOT_COLORS = {
  active: 'bg-[#83CDB1]',
  success: 'bg-[#83CDB1]',
  primary: 'bg-[#6865D9]',
  planned: 'bg-[#777B91]',
  caution: 'bg-[#F2C477]',
  high: 'bg-[#E88787]',
  info: 'bg-[#8CBDF5]',
};

export function StatusBadge({ tone = 'planned', dot = false, children, className = '' }) {
  const toneClasses = TONES[tone] || TONES.planned;
  const dotColor = DOT_COLORS[tone] || DOT_COLORS.planned;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight ${toneClasses} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} aria-hidden="true" />}
      {children}
    </span>
  );
}
