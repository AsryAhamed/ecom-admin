import { useState, useMemo, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiAlertTriangle, FiChevronUp, FiChevronDown, FiUpload } from 'react-icons/fi';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { fmt, uid } from '../../utils/helpers';

const BLANK = { name: '', sku: '', price: '', discount: 0, category: '', stock: '', status: 'Active', thumbnail: '' };
const CATS = ['Electronics', 'Apparel', 'Footwear', 'Accessories', 'Sports', 'Beauty', 'Home', 'Other'];

function ProductForm({ form, setForm }) {
  const imgRef = useRef();
  const handleImg = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(f => ({ ...f, thumbnail: ev.target.result }));
    reader.readAsDataURL(file);
  };
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Product Name *</label>
          <input className="input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="e.g. Wireless Headphones"/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">SKU *</label>
          <input className="input" value={form.sku} onChange={e => setForm(f => ({...f, sku: e.target.value}))} placeholder="SKU-001"/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Category</label>
          <select className="input" value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>
            <option value="">Select category</option>
            {CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Price ($) *</label>
          <input type="number" className="input" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} placeholder="0.00" min="0"/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Discount (%)</label>
          <input type="number" className="input" value={form.discount} onChange={e => setForm(f => ({...f, discount: e.target.value}))} placeholder="0" min="0" max="100"/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Stock *</label>
          <input type="number" className="input" value={form.stock} onChange={e => setForm(f => ({...f, stock: e.target.value}))} placeholder="0" min="0"/>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Status</label>
          <select className="input" value={form.status} onChange={e => setForm(f => ({...f, status: e.target.value}))}>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
        <div className="col-span-2">
          <label className="text-xs font-medium text-slate-500 block mb-1.5">Thumbnail</label>
          <div className="flex items-center gap-3 flex-wrap">
            {form.thumbnail && <img src={form.thumbnail} className="w-14 h-14 rounded-xl object-cover border border-slate-100 dark:border-slate-700" onError={e => e.target.style.display='none'}/>}
            <button type="button" onClick={() => imgRef.current?.click()} className="btn-secondary"><FiUpload size={14}/>Upload Image</button>
            <input ref={imgRef} type="file" accept="image/*" className="hidden" onChange={handleImg}/>
            <input className="input flex-1" value={form.thumbnail} onChange={e => setForm(f => ({...f, thumbnail: e.target.value}))} placeholder="or paste image URL"/>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Products({ products, setProducts, settings, toast }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [deleteId, setDeleteId] = useState(null);
  const [selected, setSelected] = useState([]);
  const [bulkAction, setBulkAction] = useState('');

  useEffect(() => { if (searchParams.get('new')) { setModalOpen(true); setForm(BLANK); setEditItem(null); setSearchParams({}); }}, []);

  const filtered = useMemo(() => {
    let r = products;
    if (q) r = r.filter(p => p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()));
    if (filterCat) r = r.filter(p => p.category === filterCat);
    if (filterStatus) r = r.filter(p => p.status === filterStatus);
    return [...r].sort((a, b) => {
      let av = a[sortBy], bv = b[sortBy];
      if (typeof av === 'string') av = av.toLowerCase(), bv = bv.toLowerCase();
      return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }, [products, q, filterCat, filterStatus, sortBy, sortDir]);

  const paginated = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page, pageSize]);

  const openNew = () => { setForm(BLANK); setEditItem(null); setModalOpen(true); };
  const openEdit = (p) => { setForm({ ...p, price: String(p.price), stock: String(p.stock) }); setEditItem(p); setModalOpen(true); };

  const save = () => {
    if (!form.name.trim() || !form.sku.trim() || !form.price) { toast('Please fill required fields', 'error'); return; }
    if (editItem) {
      setProducts(ps => ps.map(p => p.id === editItem.id ? { ...p, ...form, price: Number(form.price), stock: Number(form.stock), discount: Number(form.discount) } : p));
      toast('Product updated');
    } else {
      setProducts(ps => [...ps, { ...form, id: uid(), price: Number(form.price), stock: Number(form.stock), discount: Number(form.discount), createdAt: new Date().toISOString() }]);
      toast('Product created');
    }
    setModalOpen(false);
  };

  const del = (id) => { setProducts(ps => ps.filter(p => p.id !== id)); toast('Product deleted'); };

  const SortIcon = ({ col }) => sortBy === col ? (sortDir === 'asc' ? <FiChevronUp className="inline ml-1" size={12}/> : <FiChevronDown className="inline ml-1" size={12}/>) : null;
  const sortCol = (col) => { if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortBy(col); setSortDir('asc'); } };

  const applyBulk = () => {
    if (!bulkAction || !selected.length) return;
    if (bulkAction === 'delete') { setProducts(ps => ps.filter(p => !selected.includes(p.id))); toast('Deleted ' + selected.length + ' products'); }
    else if (bulkAction === 'active') { setProducts(ps => ps.map(p => selected.includes(p.id) ? { ...p, status: 'Active' } : p)); toast('Status updated'); }
    else if (bulkAction === 'draft') { setProducts(ps => ps.map(p => selected.includes(p.id) ? { ...p, status: 'Draft' } : p)); toast('Status updated'); }
    setSelected([]); setBulkAction('');
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Products</h1><p className="text-sm text-slate-400 mt-0.5">{products.length} total products</p></div>
        <button className="btn-primary" onClick={openNew}><FiPlus size={15}/>Add Product</button>
      </div>

      <div className="card">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
            <input className="input !pl-9" placeholder="Search name or SKU..." value={q} onChange={e => { setQ(e.target.value); setPage(1); }}/>
          </div>
          <select className="input !w-auto" value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {CATS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className="input !w-auto" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Draft">Draft</option>
          </select>
          {selected.length > 0 && (
            <div className="flex gap-2 items-center">
              <span className="text-xs text-slate-500">{selected.length} selected</span>
              <select className="input !w-auto" value={bulkAction} onChange={e => setBulkAction(e.target.value)}>
                <option value="">Bulk action</option>
                <option value="active">Set Active</option>
                <option value="draft">Set Draft</option>
                <option value="delete">Delete</option>
              </select>
              <button className="btn-secondary text-xs" onClick={applyBulk}>Apply</button>
            </div>
          )}
        </div>
        <div className="table-wrap">
          {paginated.length === 0 ? <EmptyState icon="📦" title="No products found" description="Try adjusting your filters"/> : (
            <table>
              <thead><tr>
                <th style={{width:40}}><input type="checkbox" checked={selected.length === paginated.length && paginated.length > 0} onChange={e => setSelected(e.target.checked ? paginated.map(p => p.id) : [])}/></th>
                <th>Product</th>
                <th className="cursor-pointer select-none" onClick={() => sortCol('price')}>Price <SortIcon col="price"/></th>
                <th className="cursor-pointer select-none" onClick={() => sortCol('stock')}>Stock <SortIcon col="stock"/></th>
                <th>Category</th>
                <th>Status</th>
                <th className="cursor-pointer select-none" onClick={() => sortCol('createdAt')}>Created <SortIcon col="createdAt"/></th>
                <th style={{width:80}}>Actions</th>
              </tr></thead>
              <tbody>
                {paginated.map(p => (
                  <tr key={p.id}>
                    <td><input type="checkbox" checked={selected.includes(p.id)} onChange={e => setSelected(s => e.target.checked ? [...s, p.id] : s.filter(i => i !== p.id))}/></td>
                    <td>
                      <div className="flex items-center gap-3">
                        {p.thumbnail ? <img src={p.thumbnail} className="w-9 h-9 rounded-lg object-cover flex-shrink-0 bg-slate-100" onError={e => e.target.style.display='none'}/> : <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex-shrink-0"/>}
                        <div><p className="font-medium text-sm">{p.name}</p><p className="text-xs text-slate-400 font-mono">{p.sku}</p></div>
                      </div>
                    </td>
                    <td><span className="font-semibold">{fmt.currency(p.price)}</span>{p.discount > 0 && <span className="ml-1 text-xs text-emerald-500">-{p.discount}%</span>}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className={p.stock === 0 ? 'text-red-500 font-semibold' : p.stock <= settings.lowStockThreshold ? 'text-amber-500 font-semibold' : ''}>{p.stock}</span>
                        {p.stock <= settings.lowStockThreshold && <Badge label="LowStock"/>}
                        {p.stock > 0 && p.stock <= settings.lowStockThreshold && <FiAlertTriangle size={12} className="text-amber-400"/>}
                      </div>
                    </td>
                    <td><span className="text-slate-500">{p.category || '—'}</span></td>
                    <td><Badge label={p.status} dot/></td>
                    <td className="text-xs text-slate-400">{fmt.date(p.createdAt)}</td>
                    <td>
                      <div className="flex gap-1">
                        <button className="btn-ghost p-1.5 rounded-lg" onClick={() => openEdit(p)} aria-label="Edit"><FiEdit2 size={14}/></button>
                        <button className="btn-ghost p-1.5 rounded-lg text-red-400 hover:text-red-500" onClick={() => setDeleteId(p.id)} aria-label="Delete"><FiTrash2 size={14}/></button>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editItem ? 'Edit Product' : 'Add Product'} size="md">
        <ProductForm form={form} setForm={setForm}/>
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button className="btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
          <button className="btn-primary" onClick={save}>{editItem ? 'Save Changes' : 'Create Product'}</button>
        </div>
      </Modal>
      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => del(deleteId)} title="Delete Product" message="This action cannot be undone. The product will be permanently removed." danger/>
    </div>
  );
}
