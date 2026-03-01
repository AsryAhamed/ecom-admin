import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export function Pagination({ page, total, pageSize, onPage, onPageSize }) {
  const pages = Math.ceil(total / pageSize);
  if (total === 0) return null;
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-sm">
      <div className="flex items-center gap-2 text-slate-500">
        <span>Rows per page:</span>
        <select value={pageSize} onChange={e => onPageSize(Number(e.target.value))} className="input !w-auto !py-1 !px-2">
          {[10,20,50].map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <span>{Math.min((page-1)*pageSize+1, total)}–{Math.min(page*pageSize, total)} of {total}</span>
      </div>
      <div className="flex items-center gap-1">
        <button disabled={page===1} onClick={() => onPage(page-1)} className="btn-ghost p-1.5 rounded-lg disabled:opacity-30"><FiChevronLeft/></button>
        {Array.from({length: Math.min(5, pages)}, (_, i) => {
          let p = i + 1;
          if (pages > 5 && page > 3) p = page - 2 + i;
          if (p > pages) return null;
          return <button key={p} onClick={() => onPage(p)} className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${p===page ? 'bg-brand-500 text-white' : 'btn-ghost'}`}>{p}</button>;
        })}
        <button disabled={page>=pages} onClick={() => onPage(page+1)} className="btn-ghost p-1.5 rounded-lg disabled:opacity-30"><FiChevronRight/></button>
      </div>
    </div>
  );
}
