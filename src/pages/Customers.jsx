import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import { DataTable, Modal, ConfirmModal, PageHeader, Btn, Badge, Pagination, Input, Select } from "../components/ui/index.jsx";
import { formatCurrency, formatDate, generateId } from "../utils/helpers";

const EMPTY = { name: "", email: "", phone: "", address: "", tags: [] };

function CustomerForm({ initial = EMPTY, onSave, onClose }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const toggleTag = (tag) => {
    setForm(f => ({ ...f, tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag] }));
  };

  return (
    <div className="space-y-4">
      <Input label="Full Name *" value={form.name} onChange={e => set("name", e.target.value)} error={errors.name} />
      <Input label="Email *" type="email" value={form.email} onChange={e => set("email", e.target.value)} error={errors.email} />
      <Input label="Phone" value={form.phone} onChange={e => set("phone", e.target.value)} />
      <Input label="Address" value={form.address} onChange={e => set("address", e.target.value)} />
      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-2">Tags</label>
        <div className="flex gap-2">
          {["VIP", "New"].map(tag => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition
                ${form.tags.includes(tag) ? "bg-amber-100 border-amber-300 text-amber-700" : "border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
            >{tag}</button>
          ))}
        </div>
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn onClick={() => { if (validate()) onSave(form); }}>{initial.id ? "Save Changes" : "Add Customer"}</Btn>
      </div>
    </div>
  );
}

export function Customers() {
  const { customers, saveCustomers, addToast } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modal, setModal] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    let data = [...customers];
    if (search) data = data.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
    );
    return data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [customers, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSave = (data) => {
    if (editTarget) {
      saveCustomers(customers.map(c => c.id === editTarget.id ? { ...c, ...data } : c));
      addToast("Customer updated!");
    } else {
      saveCustomers([{ ...data, id: generateId("c"), createdAt: new Date().toISOString().split("T")[0] }, ...customers]);
      addToast("Customer added!");
    }
    setModal(null); setEditTarget(null);
  };

  const handleDelete = (id) => {
    saveCustomers(customers.filter(c => c.id !== id));
    addToast("Customer deleted", "error");
  };

  const cols = [
    {
      key: "name", label: "Name", render: (v, row) => (
        <button onClick={() => navigate(`/customers/${row.id}`)} className="text-left">
          <p className="font-medium text-indigo-600 dark:text-indigo-400 hover:underline">{v}</p>
          <p className="text-xs text-gray-400">{row.email}</p>
        </button>
      )
    },
    { key: "phone", label: "Phone" },
    { key: "createdAt", label: "Joined", render: v => formatDate(v) },
    {
      key: "tags", label: "Tags",
      render: (v) => <div className="flex gap-1">{(v || []).map(t => <Badge key={t} label={t} />)}</div>
    },
    {
      key: "actions", label: "",
      render: (_, row) => (
        <div className="flex gap-1">
          <Btn size="sm" variant="ghost" onClick={() => { setEditTarget(row); setModal("edit"); }}>✏️</Btn>
          <Btn size="sm" variant="ghost" onClick={() => setDeleteTarget(row)}>🗑️</Btn>
        </div>
      )
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={`${customers.length} registered customers`}
        actions={<Btn onClick={() => { setEditTarget(null); setModal("add"); }}>+ Add Customer</Btn>}
      />

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-4">
        <input type="search" placeholder="Search name or email…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="w-full max-w-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={cols} data={paginated} emptyMessage="No customers found." />
        <div className="px-4 pb-4">
          <Pagination total={filtered.length} pageSize={pageSize} page={page} onPage={setPage} onPageSize={s => { setPageSize(s); setPage(1); }} />
        </div>
      </div>

      <Modal open={modal === "add" || modal === "edit"} onClose={() => { setModal(null); setEditTarget(null); }} title={editTarget ? "Edit Customer" : "Add Customer"}>
        <CustomerForm initial={editTarget || EMPTY} onSave={handleSave} onClose={() => { setModal(null); setEditTarget(null); }} />
      </Modal>

      <ConfirmModal
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget.id)} title="Delete Customer" danger
        message={`Delete customer "${deleteTarget?.name}"? Their order history will remain.`} confirmLabel="Delete"
      />
    </div>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const { customers, orders, settings, addToast, saveCustomers } = useApp();
  const navigate = useNavigate();
  const [editModal, setEditModal] = useState(false);

  const currency = settings?.currency ?? "USD";
  const customer = customers.find(c => c.id === id);
  const customerOrders = useMemo(() =>
    orders.filter(o => o.customerId === id).sort((a, b) => new Date(b.date) - new Date(a.date)),
    [orders, id]
  );
  const totalSpend = customerOrders.filter(o => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0);
  const lastOrder = customerOrders[0];

  if (!customer) return (
    <div className="text-center py-20 text-gray-400">
      <p className="text-4xl mb-4">👤</p>
      <p>Customer not found.</p>
      <Btn variant="secondary" className="mt-4" onClick={() => navigate("/customers")}>Back</Btn>
    </div>
  );

  const handleSave = (data) => {
    saveCustomers(customers.map(c => c.id === id ? { ...c, ...data } : c));
    addToast("Customer updated!");
    setEditModal(false);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Btn variant="ghost" size="sm" onClick={() => navigate("/customers")}>← Back</Btn>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{customer.name}</h1>
        {customer.tags?.map(t => <Badge key={t} label={t} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <div className="space-y-5">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-2xl font-bold text-indigo-600 dark:text-indigo-300">
                {customer.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white">{customer.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Customer since {formatDate(customer.createdAt)}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              <p>📧 {customer.email}</p>
              <p>📞 {customer.phone || "—"}</p>
              <p>📍 {customer.address || "—"}</p>
            </div>
            <Btn size="sm" className="mt-4 w-full justify-center" variant="secondary" onClick={() => setEditModal(true)}>Edit Profile</Btn>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 space-y-3">
            <h3 className="font-semibold text-gray-900 dark:text-white">Summary</h3>
            <div className="flex justify-between text-sm"><span className="text-gray-500 dark:text-gray-400">Total Orders</span><span className="font-semibold">{customerOrders.length}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500 dark:text-gray-400">Total Spend</span><span className="font-semibold text-emerald-600">{formatCurrency(totalSpend, currency)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500 dark:text-gray-400">Last Order</span><span className="font-semibold">{lastOrder ? formatDate(lastOrder.date) : "—"}</span></div>
          </div>
        </div>

        {/* Order History */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 font-semibold text-gray-900 dark:text-white">Order History</div>
          {customerOrders.length === 0
            ? <p className="text-center py-12 text-gray-400">No orders yet</p>
            : (
              <table className="w-full text-sm">
                <thead><tr className="bg-gray-50 dark:bg-gray-900 text-xs uppercase text-gray-500 dark:text-gray-400">
                  <th className="px-5 py-3 text-left font-semibold">Order</th>
                  <th className="px-5 py-3 text-left font-semibold">Date</th>
                  <th className="px-5 py-3 text-left font-semibold">Status</th>
                  <th className="px-5 py-3 text-right font-semibold">Total</th>
                </tr></thead>
                <tbody>
                  {customerOrders.map((o, i) => (
                    <tr key={o.id} onClick={() => navigate(`/orders/${o.id}`)}
                      className={`border-b border-gray-100 dark:border-gray-700 cursor-pointer hover:bg-indigo-50/40 dark:hover:bg-indigo-900/20 ${i % 2 === 0 ? "bg-white dark:bg-gray-800" : "bg-gray-50/50 dark:bg-gray-800/50"}`}>
                      <td className="px-5 py-3 font-medium text-indigo-600 dark:text-indigo-400">{o.orderId}</td>
                      <td className="px-5 py-3 text-gray-500 dark:text-gray-400">{formatDate(o.date)}</td>
                      <td className="px-5 py-3"><Badge label={o.status} /></td>
                      <td className="px-5 py-3 text-right font-semibold">{formatCurrency(o.total, currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
        </div>
      </div>

      <Modal open={editModal} onClose={() => setEditModal(false)} title="Edit Customer">
        <CustomerForm initial={customer} onSave={handleSave} onClose={() => setEditModal(false)} />
      </Modal>
    </div>
  );
}
