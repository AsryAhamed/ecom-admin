import { useState, useMemo, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import { DataTable, Modal, ConfirmModal, PageHeader, Btn, Badge, Pagination, Select, Input } from "../components/ui/index.jsx";
import { formatCurrency, formatDate, generateId, ORDER_STATUSES, exportToCSV } from "../utils/helpers";

// ─── Create Order Modal ───────────────────────────────────────────────────────
function CreateOrderModal({ open, onClose, onSave }) {
  const { customers, products, coupons, settings } = useApp();
  const currency = settings?.currency ?? "USD";
  const taxRate = settings?.taxRate ?? 9;
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(null);
  const [couponError, setCouponError] = useState("");

  const addItem = () => setItems(prev => [...prev, { productId: "", qty: 1 }]);
  const removeItem = (i) => setItems(prev => prev.filter((_, idx) => idx !== i));
  const setItemField = (i, k, v) => setItems(prev => prev.map((it, idx) => idx === i ? { ...it, [k]: v } : it));

  const applyCoupon = () => {
    const cp = coupons.find(c => c.code === couponCode.toUpperCase() && c.active);
    if (!cp) { setCouponError("Invalid or inactive coupon"); return; }
    const today = new Date().toISOString().split("T")[0];
    if (today < cp.startDate || today > cp.endDate) { setCouponError("Coupon expired"); return; }
    setCouponApplied(cp);
    setCouponError("");
  };

  const subtotal = items.reduce((s, it) => {
    const p = products.find(p => p.id === it.productId);
    return s + (p ? p.price * (1 - p.discount / 100) * it.qty : 0);
  }, 0);

  const discountAmt = !couponApplied ? 0 : (couponApplied.type === "percentage" ? subtotal * couponApplied.value / 100 : couponApplied.value);
  const tax = subtotal * taxRate / 100;
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal - discountAmt + tax + shipping;

  const handleSave = () => {
    if (!customerId || items.length === 0) return;
    const customer = customers.find(c => c.id === customerId);
    const orderItems = items.filter(it => it.productId).map(it => {
      const p = products.find(p => p.id === it.productId);
      return { productId: p.id, name: p.name, qty: Number(it.qty), price: p.price * (1 - p.discount / 100) };
    });
    const order = {
      id: generateId("o"), orderId: `ORD-${Date.now()}`.slice(0, 16),
      customerId, customer: customer.name, date: new Date().toISOString().split("T")[0],
      status: "Pending", items: orderItems, itemsCount: orderItems.length,
      shippingAddress: customer.address, subtotal, tax, shipping, discount: discountAmt, total
    };
    onSave(order);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create Order" size="lg">
      <div className="space-y-4">
        <Select label="Customer *" value={customerId} onChange={e => setCustomerId(e.target.value)}
          options={[{ value: "", label: "Select customer…" }, ...customers.map(c => ({ value: c.id, label: c.name }))]} />

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Items</label>
            <Btn size="sm" variant="secondary" onClick={addItem}>+ Add Item</Btn>
          </div>
          {items.map((it, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <select value={it.productId} onChange={e => setItemField(i, "productId", e.target.value)}
                className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none">
                <option value="">Select product…</option>
                {products.filter(p => p.status === "Active" && p.stock > 0).map(p => (
                  <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price * (1 - p.discount / 100), currency)}</option>
                ))}
              </select>
              <input type="number" min="1" value={it.qty} onChange={e => setItemField(i, "qty", e.target.value)}
                className="w-20 border border-gray-300 dark:border-gray-600 rounded-lg px-2 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white" />
              <Btn size="sm" variant="ghost" onClick={() => removeItem(i)}>✕</Btn>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code"
            className="flex-1 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none" />
          <Btn size="sm" variant="secondary" onClick={applyCoupon}>Apply</Btn>
        </div>
        {couponError && <p className="text-xs text-red-500">{couponError}</p>}
        {couponApplied && <p className="text-xs text-emerald-600">✓ Coupon applied: -{couponApplied.type === "percentage" ? couponApplied.value + "%" : formatCurrency(couponApplied.value, currency)}</p>}

        <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3 text-sm space-y-1">
          <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Subtotal</span><span>{formatCurrency(subtotal, currency)}</span></div>
          {discountAmt > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatCurrency(discountAmt, currency)}</span></div>}
          <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Tax ({taxRate}%)</span><span>{formatCurrency(tax, currency)}</span></div>
          <div className="flex justify-between text-gray-600 dark:text-gray-300"><span>Shipping</span><span>{formatCurrency(shipping, currency)}</span></div>
          <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t dark:border-gray-600 pt-1"><span>Total</span><span>{formatCurrency(total, currency)}</span></div>
        </div>

        <div className="flex gap-3 justify-end">
          <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={!customerId || items.length === 0}>Create Order</Btn>
        </div>
      </div>
    </Modal>
  );
}

// ─── Orders List ─────────────────────────────────────────────────────────────
export function Orders() {
  const { orders, saveOrders, settings, addToast } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [createModal, setCreateModal] = useState(false);

  const currency = settings?.currency ?? "USD";

  useEffect(() => {
    if (searchParams.get("new") === "1") { setCreateModal(true); setSearchParams({}); }
  }, []);

  const handleSort = (key) => {
    setSortDir(d => sortKey === key ? (d === "asc" ? "desc" : "asc") : "desc");
    setSortKey(key);
  };

  const filtered = useMemo(() => {
    let data = [...orders];
    if (search) data = data.filter(o => o.orderId.toLowerCase().includes(search.toLowerCase()) || o.customer.toLowerCase().includes(search.toLowerCase()));
    if (filterStatus !== "All") data = data.filter(o => o.status === filterStatus);
    data.sort((a, b) => {
      const va = a[sortKey], vb = b[sortKey];
      const cmp = sortKey === "total" || sortKey === "itemsCount" ? va - vb : String(va).localeCompare(String(vb));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return data;
  }, [orders, search, filterStatus, sortKey, sortDir]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleExport = () => {
    exportToCSV(filtered.map(o => ({
      orderId: o.orderId, customer: o.customer, date: o.date,
      status: o.status, total: o.total, itemsCount: o.itemsCount
    })), "orders.csv");
    addToast("Orders exported to CSV!");
  };

  const handleCreate = (order) => {
    saveOrders([order, ...orders]);
    addToast("Order created!");
    navigate(`/orders/${order.id}`);
  };

  const cols = [
    { key: "orderId", label: "Order ID", sortable: true, sortDir: sortKey === "orderId" ? sortDir : undefined, onSort: () => handleSort("orderId"), render: (v, row) => <button onClick={() => navigate(`/orders/${row.id}`)} className="text-indigo-600 dark:text-indigo-400 font-medium hover:underline">{v}</button> },
    { key: "customer", label: "Customer", sortable: true, sortDir: sortKey === "customer" ? sortDir : undefined, onSort: () => handleSort("customer") },
    { key: "date", label: "Date", sortable: true, sortDir: sortKey === "date" ? sortDir : undefined, onSort: () => handleSort("date"), render: v => formatDate(v) },
    { key: "status", label: "Status", render: v => <Badge label={v} /> },
    { key: "itemsCount", label: "Items", sortable: true, sortDir: sortKey === "itemsCount" ? sortDir : undefined, onSort: () => handleSort("itemsCount") },
    { key: "total", label: "Total", sortable: true, sortDir: sortKey === "total" ? sortDir : undefined, onSort: () => handleSort("total"), render: v => <span className="font-semibold">{formatCurrency(v, currency)}</span> },
    { key: "actions", label: "", render: (_, row) => <Btn size="sm" variant="ghost" onClick={() => navigate(`/orders/${row.id}`)}>View →</Btn> },
  ];

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle={`${orders.length} total orders`}
        actions={
          <div className="flex gap-2">
            <Btn variant="secondary" size="sm" onClick={handleExport}>⬇ Export CSV</Btn>
            <Btn size="sm" onClick={() => setCreateModal(true)}>+ Create Order</Btn>
          </div>
        }
      />

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-4 flex flex-wrap gap-3">
        <input type="search" placeholder="Search order ID or customer…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="flex-1 min-w-40 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400" />
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400">
          <option value="All">All Status</option>
          {ORDER_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={cols} data={paginated} emptyMessage="No orders found." />
        <div className="px-4 pb-4">
          <Pagination total={filtered.length} pageSize={pageSize} page={page} onPage={setPage} onPageSize={s => { setPageSize(s); setPage(1); }} />
        </div>
      </div>

      <CreateOrderModal open={createModal} onClose={() => setCreateModal(false)} onSave={handleCreate} />
    </div>
  );
}

// ─── Order Detail ─────────────────────────────────────────────────────────────
export function OrderDetail() {
  const { id } = useParams();
  const { orders, saveOrders, customers, settings, addToast } = useApp();
  const navigate = useNavigate();
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState("");

  const currency = settings?.currency ?? "USD";
  const order = orders.find(o => o.id === id);
  const customer = order ? customers.find(c => c.id === order.customerId) : null;

  if (!order) return (
    <div className="text-center py-20 text-gray-400">
      <p className="text-4xl mb-4">📋</p>
      <p>Order not found.</p>
      <Btn variant="secondary" className="mt-4" onClick={() => navigate("/orders")}>Back to Orders</Btn>
    </div>
  );

  const handleStatusUpdate = () => {
    saveOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
    addToast(`Order status updated to ${newStatus}`);
    setStatusModal(false);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Btn variant="ghost" size="sm" onClick={() => navigate("/orders")}>← Back</Btn>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{order.orderId}</h1>
        <Badge label={order.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Items */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 font-semibold text-gray-900 dark:text-white">Order Items</div>
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 dark:bg-gray-900 text-xs uppercase text-gray-500 dark:text-gray-400">
                <th className="px-5 py-3 text-left font-semibold">Product</th>
                <th className="px-5 py-3 text-right font-semibold">Qty</th>
                <th className="px-5 py-3 text-right font-semibold">Unit Price</th>
                <th className="px-5 py-3 text-right font-semibold">Line Total</th>
              </tr></thead>
              <tbody>
                {order.items?.map((item, i) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-gray-700">
                    <td className="px-5 py-3 font-medium text-gray-800 dark:text-white">{item.name}</td>
                    <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-300">{item.qty}</td>
                    <td className="px-5 py-3 text-right text-gray-600 dark:text-gray-300">{formatCurrency(item.price, currency)}</td>
                    <td className="px-5 py-3 text-right font-semibold">{formatCurrency(item.price * item.qty, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="px-5 py-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Subtotal</span><span>{formatCurrency(order.subtotal, currency)}</span></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatCurrency(order.discount, currency)}</span></div>}
              <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Tax</span><span>{formatCurrency(order.tax, currency)}</span></div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Shipping</span><span>{formatCurrency(order.shipping, currency)}</span></div>
              <div className="flex justify-between font-bold text-gray-900 dark:text-white text-base border-t dark:border-gray-600 pt-2"><span>Total</span><span>{formatCurrency(order.total, currency)}</span></div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          {/* Status */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Order Status</h3>
            <div className="space-y-2 mb-4">
              {ORDER_STATUSES.map((s, i) => (
                <div key={s} className={`flex items-center gap-2 text-sm ${order.status === s ? "text-indigo-600 font-semibold" : ORDER_STATUSES.indexOf(order.status) > i ? "text-emerald-600" : "text-gray-400"}`}>
                  <span>{ORDER_STATUSES.indexOf(order.status) > i ? "✓" : order.status === s ? "●" : "○"}</span>
                  {s}
                </div>
              ))}
            </div>
            <Btn size="sm" className="w-full justify-center" onClick={() => { setNewStatus(order.status); setStatusModal(true); }}>Update Status</Btn>
          </div>

          {/* Customer Info */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Customer</h3>
            <p className="font-medium text-gray-800 dark:text-white">{order.customer}</p>
            {customer && <>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{customer.email}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{customer.phone}</p>
              <Btn size="sm" variant="ghost" className="mt-2 -ml-2" onClick={() => navigate(`/customers/${customer.id}`)}>View Profile →</Btn>
            </>}
          </div>

          {/* Shipping */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Shipping Address</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">{order.shippingAddress}</p>
            <p className="text-xs text-gray-400 mt-2">Ordered: {formatDate(order.date)}</p>
          </div>
        </div>
      </div>

      {/* Status modal */}
      <Modal open={statusModal} onClose={() => setStatusModal(false)} title="Update Order Status" size="sm">
        <div className="space-y-4">
          <Select label="New Status" value={newStatus} onChange={e => setNewStatus(e.target.value)} options={ORDER_STATUSES} />
          <div className="flex gap-3 justify-end">
            <Btn variant="secondary" onClick={() => setStatusModal(false)}>Cancel</Btn>
            <Btn onClick={handleStatusUpdate} disabled={newStatus === order.status}>Update</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}
