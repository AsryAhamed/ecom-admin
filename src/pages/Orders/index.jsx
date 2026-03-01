import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FiPlus, FiSearch, FiDownload, FiEye, FiChevronUp, FiChevronDown } from 'react-icons/fi';
import { Modal, ConfirmModal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState } from '../../components/ui/EmptyState';
import { fmt, uid, exportCSV } from '../../utils/helpers';

const STATUSES = ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'];

function CreateOrderModal({ products, customers, coupons, settings, onSave, onClose }) {
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ productId: '', name: '', price: 0, qty: 1 }]);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(null);
  const [shippingAddress, setShippingAddress] = useState('');
  const [notes, setNotes] = useState('');

  const customer = customers.find(c => c.id === customerId);

  const addItem = () => setItems(i => [...i, { productId: '', name: '', price: 0, qty: 1 }]);
  const removeItem = (idx) => setItems(i => i.filter((_, ii) => ii !== idx));
  const setItemProduct = (idx, pid) => {
    const prod = products.find(p => p.id === pid);
    setItems(i => i.map((it, ii) => ii === idx ? { ...it, productId: pid, name: prod?.name || '', price: prod ? prod.price * (1 - (prod.discount || 0) / 100) : 0 } : it));
  };

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * (settings.taxRate / 100);
  const shipping = subtotal > 100 ? 0 : 9.99;
  let discount = 0;
  if (couponApplied) {
    if (couponApplied.type === 'percentage') discount = subtotal * couponApplied.value / 100;
    else discount = Math.min(couponApplied.value, subtotal);
  }
  const total = subtotal + tax + shipping - discount;

  const applyCoupon = () => {
    const c = coupons.find(c => c.code.toUpperCase() === couponCode.toUpperCase() && c.active);
    if (!c) { alert('Invalid or inactive coupon'); return; }
    if (subtotal < c.minOrder) { alert('Minimum order not met: ' + fmt.currency(c.minOrder)); return; }
    setCouponApplied(c);
  };

  const save = () => {
    if (!customerId) { alert('Select a customer'); return; }
    if (items.some(i => !i.productId)) { alert('Select product for all items'); return; }
    const order = {
      id: uid(), orderId: 'ORD-' + uid().slice(0,6), customerId, customer: customer.name,
      date: new Date().toISOString(), status: 'Pending', items, subtotal, tax, shipping, discount, total,
      shippingAddress: shippingAddress || customer.address, notes,
    };
    onSave(order);
  };

  return (
    <div className="space-y-5">
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Customer *</label>
        <select className="input" value={customerId} onChange={e => { setCustomerId(e.target.value); const c = customers.find(c => c.id === e.target.value); if (c) setShippingAddress(c.address); }}>
          <option value="">Select customer</option>
          {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.email}</option>)}
        </select>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium text-slate-500">Items *</label>
          <button className="btn-ghost text-xs" onClick={addItem}><FiPlus size={12}/>Add Item</button>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="flex gap-2 mb-2">
            <select className="input flex-1" value={item.productId} onChange={e => setItemProduct(idx, e.target.value)}>
              <option value="">Select product</option>
              {products.filter(p => p.status === 'Active').map(p => <option key={p.id} value={p.id}>{p.name} — {fmt.currency(p.price)}</option>)}
            </select>
            <input type="number" className="input w-20" min="1" value={item.qty} onChange={e => setItems(i => i.map((it, ii) => ii === idx ? { ...it, qty: Math.max(1, Number(e.target.value)) } : it))}/>
            <span className="input w-24 text-right bg-slate-50 dark:bg-slate-800">{fmt.currency(item.price * item.qty)}</span>
            {items.length > 1 && <button className="btn-ghost text-red-400 px-2" onClick={() => removeItem(idx)}>✕</button>}
          </div>
        ))}
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Shipping Address</label>
        <input className="input" value={shippingAddress} onChange={e => setShippingAddress(e.target.value)} placeholder="123 Main St, City, State"/>
      </div>
      <div>
        <label className="text-xs font-medium text-slate-500 block mb-1.5">Coupon Code</label>
        <div className="flex gap-2">
          <input className="input flex-1" value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="WELCOME10"/>
          <button className="btn-secondary" onClick={applyCoupon}>Apply</button>
        </div>
        {couponApplied && <p className="text-xs text-emerald-500 mt-1">✓ Coupon applied: -{couponApplied.type === 'percentage' ? couponApplied.value + '%' : fmt.currency(couponApplied.value)}</p>}
      </div>
      <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 space-y-1.5 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{fmt.currency(subtotal, settings.currency)}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Tax ({settings.taxRate}%)</span><span>{fmt.currency(tax, settings.currency)}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Shipping</span><span>{shipping === 0 ? 'Free' : fmt.currency(shipping, settings.currency)}</span></div>
        {discount > 0 && <div className="flex justify-between text-emerald-500"><span>Discount</span><span>-{fmt.currency(discount, settings.currency)}</span></div>}
        <div className="flex justify-between font-bold text-base pt-1.5 border-t border-slate-200 dark:border-slate-700"><span>Total</span><span>{fmt.currency(total, settings.currency)}</span></div>
      </div>
      <div className="flex justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-primary" onClick={save}>Create Order</button>
      </div>
    </div>
  );
}

export function Orders({ orders, setOrders, products, customers, coupons, settings, toast }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => { if (searchParams.get('new')) { setCreateOpen(true); setSearchParams({}); }}, []);

  const filtered = useMemo(() => {
    let r = orders;
    if (q) r = r.filter(o => o.orderId.toLowerCase().includes(q.toLowerCase()) || o.customer.toLowerCase().includes(q.toLowerCase()));
    if (filterStatus) r = r.filter(o => o.status === filterStatus);
    return [...r].sort((a, b) => {
      let av = a[sortBy], bv = b[sortBy];
      if (sortBy === 'date') { av = new Date(av); bv = new Date(bv); }
      return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });
  }, [orders, q, filterStatus, sortBy, sortDir]);

  const paginated = useMemo(() => filtered.slice((page - 1) * pageSize, page * pageSize), [filtered, page, pageSize]);

  const doExport = () => {
    exportCSV(filtered.map(o => ({
      orderId: o.orderId, customer: o.customer, date: fmt.date(o.date), status: o.status,
      items: o.items.length, total: fmt.currency(o.total, settings.currency)
    })), 'orders.csv');
    toast('Orders exported to CSV');
  };

  const SortIcon = ({ col }) => sortBy === col ? (sortDir === 'asc' ? <FiChevronUp className="inline ml-1" size={12}/> : <FiChevronDown className="inline ml-1" size={12}/>) : null;
  const sortCol = (col) => { if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortBy(col); setSortDir('asc'); } };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Orders</h1><p className="text-sm text-slate-400 mt-0.5">{orders.length} total orders</p></div>
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={doExport}><FiDownload size={14}/>Export CSV</button>
          <button className="btn-primary" onClick={() => setCreateOpen(true)}><FiPlus size={15}/>New Order</button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14}/>
            <input className="input !pl-9" placeholder="Search order ID or customer..." value={q} onChange={e => { setQ(e.target.value); setPage(1); }}/>
          </div>
          <select className="input !w-auto" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
            <option value="">All Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="table-wrap">
          {paginated.length === 0 ? <EmptyState icon="🛒" title="No orders found"/> : (
            <table>
              <thead><tr>
                <th>Order ID</th>
                <th className="cursor-pointer select-none" onClick={() => sortCol('customer')}>Customer <SortIcon col="customer"/></th>
                <th className="cursor-pointer select-none" onClick={() => sortCol('date')}>Date <SortIcon col="date"/></th>
                <th>Status</th>
                <th>Items</th>
                <th className="cursor-pointer select-none" onClick={() => sortCol('total')}>Total <SortIcon col="total"/></th>
                <th style={{width:60}}>View</th>
              </tr></thead>
              <tbody>
                {paginated.map(o => (
                  <tr key={o.id} className="cursor-pointer" onClick={() => navigate('/orders/' + o.id)}>
                    <td><span className="font-mono text-xs text-brand-500">{o.orderId}</span></td>
                    <td className="font-medium">{o.customer}</td>
                    <td className="text-xs text-slate-400">{fmt.date(o.date)}</td>
                    <td><Badge label={o.status} dot/></td>
                    <td className="text-slate-500">{o.items.length}</td>
                    <td className="font-semibold">{fmt.currency(o.total, settings.currency)}</td>
                    <td><button className="btn-ghost p-1.5 rounded-lg" onClick={e => { e.stopPropagation(); navigate('/orders/' + o.id); }} aria-label="View"><FiEye size={14}/></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <Pagination page={page} total={filtered.length} pageSize={pageSize} onPage={setPage} onPageSize={n => { setPageSize(n); setPage(1); }}/>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create Order" size="lg">
        <CreateOrderModal products={products} customers={customers} coupons={coupons} settings={settings}
          onClose={() => setCreateOpen(false)}
          onSave={(order) => { setOrders(os => [order, ...os]); setCreateOpen(false); toast('Order created: ' + order.orderId); navigate('/orders/' + order.id); }}/>
      </Modal>
    </div>
  );
}
