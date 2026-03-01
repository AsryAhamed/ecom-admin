import { FiCheckCircle, FiAlertCircle, FiX } from 'react-icons/fi';

export function ToastContainer({ toasts, dismiss }) {
  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className={`toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-medium min-w-[280px] max-w-sm ${
          t.type === 'success' ? 'bg-emerald-500 text-white' :
          t.type === 'error' ? 'bg-red-500 text-white' :
          'bg-slate-800 text-white'
        }`}>
          {t.type === 'success' ? <FiCheckCircle size={16}/> : <FiAlertCircle size={16}/>}
          <span className="flex-1">{t.message}</span>
          <button onClick={() => dismiss(t.id)} className="opacity-70 hover:opacity-100 cursor-pointer"><FiX size={14}/></button>
        </div>
      ))}
    </div>
  );
}
