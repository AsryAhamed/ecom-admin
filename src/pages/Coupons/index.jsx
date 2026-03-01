import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlus, FiEdit2, FiTrash2, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { fmt, uid } from '../../utils/helpers';

const BLANK = { code: '', type: 'percentage', value: '', minOrder: 0, startDate: '', endDate: '', active: true };

function CouponForm({ form, setForm }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Coupon Code *</label>
        <input className="input font-mono uppercase" value={form.code} onChange={e => setForm(f => ({...f, code: e.target.value.toUpperCase()}))} placeholder="WELCOME10"/>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Type</label>
          <select className="input" value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))}>
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount ($)</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Value *</label>
          <input type="number" className="input" value={form.value} onChange={e => setForm(f => ({...f, value: e.target.value}))} placeholder={form.type === 'percentage' ? '10' : '20'} min="0"/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Min Order ($)</label>
          <input type="number" className="input" value={form.minOrder} onChange={e => setForm(f => ({...f, minOrder: e.target.value}))} placeholder="0" min="0"/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Status</label>
          <select className="input" value={form.active ? 'active' : 'inactive'} onChange={e => setForm(f => ({...f, active: e.target.value === 'active'}))}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Start Date</label>
          <input type="date" className="input" value={form.startDate} onChange={e => setForm(f => ({...f, startDate: e.target.value}))}/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">End Date</label>
          <input type="date" className="input" value={form.endDate} onChange={e => setForm(f => ({...f, endDate: e.target.value}))}/>
        </div>
      </div>
    </div>
  );
}

export function Coupons({ coupons, setCoupons, toast }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { if (searchParams.get('new')) { setModalOpen(true); setForm(BLANK); setEditItem(null); setSearchParams({}); }}, []);

  const openEdit = (c) => { setForm({ ...c, value: String(c.value), minOrder: String(c.minOrder) }); setEditItem(c); setModalOpen(true); };
  const save = () => {
    if (!form.code.trim() || !form.value) { toast('Code and value required', 'error'); return; }
    if (editItem) {
      setCoupons(cs => cs.map(c => c.id === editItem.id ? { ...c, ...form, value: Number(form.value), minOrder: Number(form.minOrder) } : c));
      toast('Coupon updated');
    } else {
      if (coupons.some(c => c.code === form.code)) { toast('Coupon code already exists', 'error'); return; }
      setCoupons(cs => [...cs, { ...form, id: uid(), value: Number(form.value), minOrder: Number(form.minOrder) }]);
      toast('Coupon created');
    }
    setModalOpen(false);
  };

  const toggle = (id) => {
    setCoupons(cs => cs.map(c => c.id === id ? { ...c, active: !c.active } : c));
    toast('Coupon status toggled');
  };

  const isExpired = (c) => c.endDate && new Date(c.endDate) < new Date();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Coupons</h1><p className="text-sm text-slate-400 mt-0.5">{coupons.filter(c => c.active).length} active coupons</p></div>
        <button className="btn-primary" onClick={() => { setForm(BLANK); setEditItem(null); setModalOpen(true); }}><FiPlus size={15}/>New Coupon</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          {coupons.length === 0 ? <EmptyState icon="🏷️" title="No coupons yet" description="Create your first discount coupon"/> : (
            <table>
              <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Min Order</th><th>Valid Until</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {coupons.map(c => (
                  <tr key={c.id}>
                    <td><span className="font-mono font-semibold text-brand-500">{c.code}</span></td>
                    <td><span className="capitalize">{c.type}</span></td>
                    <td className="font-semibold">{c.type === 'percentage' ? c.value + '%' : fmt.currency(c.value)}</td>
                    <td>{c.minOrder > 0 ? fmt.currency(c.minOrder) : '—'}</td>
                    <td className={isExpired(c) ? 'text-red-400 text-xs' : 'text-xs text-slate-400'}>{c.endDate || '—'}{isExpired(c) && ' (Expired)'}</td>
                    <td>
                      <span className={`badge ${c.active && !isExpired(c) ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'}`}>
                        {c.active && !isExpired(c) ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn-ghost p-1.5 rounded-lg" onClick={() => toggle(c.id)} aria-label="Toggle">{c.active ? <FiToggleRight size={16} className="text-brand-500"/> : <FiToggleLeft size={16}/>}</button>
                        <button className="btn-ghost p-1.5 rounded-lg" onClick={() => openEdit(c)} aria-label="Edit"><FiEdit2 size={14}/></button>
                        <button className="btn-ghost p-1.5 rounded-lg text-red-400" onClick={() => setDeleteId(c.id)} aria-label="Delete"><FiTrash2 size={14}/></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Coupon' : 'New Coupon'} size="sm">
        <CouponForm form={form} setForm={setForm}/>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn-primary" onClick={save}>{editItem ? 'Save' : 'Create Coupon'}</button>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { setCoupons(cs => cs.filter(c => c.id !== deleteId)); toast('Coupon deleted'); }} title="Delete Coupon" message="Remove this coupon permanently?" danger/>
    </div>
  );
}
