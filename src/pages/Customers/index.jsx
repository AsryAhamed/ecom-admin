import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { fmt, uid } from '../../utils/helpers';

const BLANK = { name: '', email: '', phone: '', address: '', tags: [] };

function CustomerForm({ form, setForm }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Full Name *</label>
        <input className="input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="John Doe"/>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Email *</label>
        <input type="email" className="input" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="john@email.com"/>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Phone</label>
        <input className="input" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="+1-555-0100"/>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Address</label>
        <input className="input" value={form.address} onChange={e => setForm(f => ({...f, address: e.target.value}))} placeholder="123 Main St, City ST 12345"/>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Tags</label>
        <div className="flex gap-3">
          {['VIP', 'New'].map(tag => (
            <label key={tag} className="flex items-center gap-2 cursor-pointer text-sm">
              <input type="checkbox" checked={form.tags.includes(tag)} onChange={e => setForm(f => ({...f, tags: e.target.checked ? [...f.tags, tag] : f.tags.filter(t => t !== tag)}))}/>
              {tag}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Customers({ customers, setCustomers, orders, toast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => { if (searchParams.get('new')) { setModalOpen(true); setForm(BLANK); setEditItem(null); setSearchParams({}); }}, []);

  const filtered = useMemo(() => {
    let r = customers;
    if (q) r = r.filter(c => c.name.toLowerCase().includes(q.toLowerCase()) || c.email.toLowerCase().includes(q.toLowerCase()));
    return [...r].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [customers, q]);

  const paginated = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page, pageSize]);

  const openEdit = (c) => { setForm({...c}); setEditItem(c); setModalOpen(true); };
  const save = () => {
    if (!form.name.trim() || !form.email.trim()) { toast('Name and email required', 'error'); return; }
    if (editItem) {
      setCustomers(cs => cs.map(c => c.id === editItem.id ? { ...c, ...form } : c));
      toast('Customer updated');
    } else {
      setCustomers(cs => [...cs, { ...form, id: uid(), createdAt: new Date().toISOString() }]);
      toast('Customer added');
    }
    setModalOpen(false);
  };

  const getSpend = (cid) => orders.filter(o => o.customerId === cid && o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);
  const getOrderCount = (cid) => orders.filter(o => o.customerId === cid).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Customers</h1><p className="text-sm text-slate-400 mt-0.5">{customers.length} registered customers</p></div>
        <button className="btn-primary" onClick={() => { setForm(BLANK); setEditItem(null); setModalOpen(true); }}><FiPlus size={15}/>Add Customer</button>
      </div>

      <div className="card">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-sm">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
            <input className="input !pl-9" placeholder="Search by name or email..." value={q} onChange={e => { setQ(e.target.value); setPage(1); }}/>
          </div>
        </div>
        <div className="table-wrap">
          {paginated.length === 0 ? <EmptyState icon="👤" title="No customers found"/> : (
            <table>
              <thead><tr><th>Customer</th><th>Phone</th><th>Tags</th><th>Orders</th><th>Total Spend</th><th>Joined</th><th style={{width:80}}>Actions</th></tr></thead>
              <tbody>
                {paginated.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center text-brand-500 font-bold text-sm flex-shrink-0">
                          {c.name[0]?.toUpperCase()}
                        </div>
                        <div><p className="font-medium text-sm">{c.name}</p><p className="text-xs text-slate-400">{c.email}</p></div>
                      </div>
                    </td>
                    <td className="text-slate-500 text-xs">{c.phone || '—'}</td>
                    <td><div className="flex gap-1">{c.tags?.map(t => <Badge key={t} label={t}/>)}</div></td>
                    <td className="text-center">{getOrderCount(c.id)}</td>
                    <td className="font-semibold">{fmt.currency(getSpend(c.id))}</td>
                    <td className="text-xs text-slate-400">{fmt.date(c.createdAt)}</td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn-ghost p-1.5 rounded-lg" onClick={() => navigate('/customers/' + c.id)} aria-label="View"><FiEye size={14}/></button>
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
        <Pagination page={page} total={filtered.length} pageSize={pageSize} onPage={setPage} onPageSize={n => { setPageSize(n); setPage(1); }}/>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Customer' : 'Add Customer'} size="sm">
        <CustomerForm form={form} setForm={setForm}/>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn-primary" onClick={save}>{editItem ? 'Save' : 'Add Customer'}</button>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => { setCustomers(cs => cs.filter(c => c.id !== deleteId)); toast('Customer deleted'); }} title="Delete Customer" message="Remove this customer? This cannot be undone." danger/>
    </div>
  );
}
