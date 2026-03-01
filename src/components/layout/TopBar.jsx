import { FiMenu, FiSearch, FiMoon, FiSun, FiBell } from 'react-icons/fi';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function TopBar({ onMenuClick, settings, updateSettings }) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4 px-4 sticky top-0 z-20">
      <button className="btn-ghost p-2 rounded-xl lg:hidden" onClick={onMenuClick} aria-label="Open menu"><FiMenu size={20}/></button>
      <div className="flex-1 max-w-md relative">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15}/>
        <input className="input !pl-9 !py-2 text-sm bg-slate-50 dark:bg-slate-800 border-transparent focus:bg-white dark:focus:bg-slate-700"
          placeholder="Search products, orders..." value={q} onChange={e => setQ(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && q.trim()) { navigate(`/products?q=${encodeURIComponent(q)}`); setQ(''); }}}
        />
      </div>
      <div className="flex items-center gap-1 ml-auto">
        <button className="btn-ghost p-2 rounded-xl relative" aria-label="Notifications">
          <FiBell size={18}/>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"/>
        </button>
        <button className="btn-ghost p-2 rounded-xl" aria-label="Toggle dark mode" onClick={() => updateSettings({ darkMode: !settings.darkMode })}>
          {settings.darkMode ? <FiSun size={18}/> : <FiMoon size={18}/>}
        </button>
      </div>
    </header>
  );
}
