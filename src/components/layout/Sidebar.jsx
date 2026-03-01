import { NavLink, useLocation } from 'react-router-dom';
import { FiGrid, FiPackage, FiShoppingCart, FiUsers, FiTag, FiSettings, FiX } from 'react-icons/fi';

const NAV = [
  { to: '/dashboard', icon: <FiGrid/>, label: 'Dashboard' },
  { to: '/products', icon: <FiPackage/>, label: 'Products' },
  { to: '/orders', icon: <FiShoppingCart/>, label: 'Orders' },
  { to: '/customers', icon: <FiUsers/>, label: 'Customers' },
  { to: '/coupons', icon: <FiTag/>, label: 'Coupons' },
  { to: '/settings', icon: <FiSettings/>, label: 'Settings' },
];

export function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose}/>}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 z-40 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white font-bold text-sm">N</div>
            <span className="font-bold text-lg tracking-tight">NexAdmin</span>
          </div>
          <button className="btn-ghost p-1.5 rounded-lg lg:hidden" onClick={onClose}><FiX size={18}/></button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          <p className="text-[10px] font-semibold text-slate-300 dark:text-slate-600 uppercase tracking-widest px-4 mb-2 mt-2">Main Menu</p>
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} onClick={onClose}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="text-base">{n.icon}</span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center text-brand-500 font-bold text-sm">A</div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">Admin User</p>
              <p className="text-[10px] text-slate-400 truncate">admin@nexstore.com</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
