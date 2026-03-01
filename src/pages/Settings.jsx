import { FiSave, FiRefreshCw } from 'react-icons/fi';
import { storage } from '../utils/storage';

export function Settings({ settings, updateSettings, toast }) {
  const save = () => toast('Settings saved');
  const reset = () => {
    if (confirm('Reset all data to defaults? This cannot be undone.')) {
      storage.reset();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div><h1 className="text-2xl font-bold">Settings</h1><p className="text-sm text-slate-400 mt-0.5">Configure your store preferences</p></div>

      <div className="card divide-y divide-slate-100 dark:divide-slate-800">
        <div className="p-5">
          <h3 className="font-semibold mb-4">Store</h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1.5">Store Name</label>
              <input className="input max-w-xs" value={settings.storeName || 'NexStore'} onChange={e => updateSettings({ storeName: e.target.value })}/>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1.5">Currency</label>
              <select className="input max-w-xs" value={settings.currency} onChange={e => updateSettings({ currency: e.target.value })}>
                <option value="USD">USD — US Dollar ($)</option>
                <option value="LKR">LKR — Sri Lankan Rupee (Rs.)</option>
                <option value="EUR">EUR — Euro (€)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="p-5">
          <h3 className="font-semibold mb-4">Tax & Inventory</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1.5">Tax Rate (%)</label>
              <input type="number" className="input" value={settings.taxRate} onChange={e => updateSettings({ taxRate: Number(e.target.value) })} min="0" max="100"/>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 block mb-1.5">Low Stock Threshold</label>
              <input type="number" className="input" value={settings.lowStockThreshold} onChange={e => updateSettings({ lowStockThreshold: Number(e.target.value) })} min="1"/>
              <p className="text-xs text-slate-400 mt-1">Warn when stock ≤ this value</p>
            </div>
          </div>
        </div>

        <div className="p-5">
          <h3 className="font-semibold mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Dark Mode</p>
              <p className="text-xs text-slate-400">Switch between light and dark theme</p>
            </div>
            <button onClick={() => updateSettings({ darkMode: !settings.darkMode })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.darkMode ? 'bg-brand-500' : 'bg-slate-200'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${settings.darkMode ? 'translate-x-6' : 'translate-x-1'}`}/>
            </button>
          </div>
        </div>

        <div className="p-5 flex items-center justify-between">
          <button className="btn-danger" onClick={reset}><FiRefreshCw size={14}/>Reset All Data</button>
          <button className="btn-primary" onClick={save}><FiSave size={14}/>Save Settings</button>
        </div>
      </div>

      <div className="card p-5">
        <h3 className="font-semibold mb-2">About</h3>
        <p className="text-sm text-slate-400">NexAdmin v1.0.0 — Production-ready E-commerce Admin Panel. All data persisted in localStorage.</p>
      </div>
    </div>
  );
}
