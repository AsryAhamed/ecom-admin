export function StatCard({ icon, label, value, sub, color = 'brand', trend }) {
  const colors = {
    brand: 'bg-brand-50 text-brand-500 dark:bg-brand-900/20',
    emerald: 'bg-emerald-50 text-emerald-500 dark:bg-emerald-900/20',
    amber: 'bg-amber-50 text-amber-500 dark:bg-amber-900/20',
    red: 'bg-red-50 text-red-500 dark:bg-red-900/20',
    purple: 'bg-purple-50 text-purple-500 dark:bg-purple-900/20',
  };
  return (
    <div className="card p-5 flex items-start gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${colors[color]}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">{label}</p>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}
