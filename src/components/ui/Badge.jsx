const COLORS = {
  Active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  Draft: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400',
  Pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Paid: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  Shipped: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  Delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  Cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  VIP: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  New: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  LowStock: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};
export function Badge({ label, dot }) {
  return (
    <span className={`badge ${COLORS[label] || 'bg-slate-100 text-slate-600'}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current"/>}
      {label}
    </span>
  );
}
