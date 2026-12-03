export default function StatusBadge({ status, size = 'sm' }) {
  const styles = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/20',
    Reserved: 'bg-amber-50 text-amber-800 border-amber-200 ring-amber-500/20',
    Sold: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20',
  };

  const dotStyles = {
    Available: 'bg-emerald-500',
    Reserved: 'bg-amber-500',
    Sold: 'bg-rose-500',
  };

  const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide uppercase ${sizeClass} ${
        styles[status] || styles.Available
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[status] || dotStyles.Available}`} />
      {status}
    </span>
  );
}
