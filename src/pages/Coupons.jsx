import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import { DataTable, Modal, ConfirmModal, PageHeader, Btn, Badge, Pagination, Input, Select } from "../components/ui/index.jsx";
import { formatCurrency, formatDate, generateId } from "../utils/helpers";

const EMPTY = { code: "", type: "percentage", value: "", minOrder: 0, startDate: "", endDate: "", active: true };

function CouponForm({ initial = EMPTY, onSave, onClose, currency }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.code.trim()) e.code = "Code is required";
    if (!form.value || isNaN(form.value) || Number(form.value) <= 0) e.value = "Valid value required";
    if (!form.startDate) e.startDate = "Start date required";
    if (!form.endDate) e.endDate = "End date required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <div className="space-y-4">
      <Input label="Coupon Code *" value={form.code} onChange={e => set("code", e.target.value.toUpperCase())} error={errors.code} placeholder="e.g. SAVE20" />
      <div className="grid grid-cols-2 gap-4">
        <Select label="Type" value={form.type} onChange={e => set("type", e.target.value)}
          options={[{ value: "percentage", label: "Percentage %" }, { value: "fixed", label: `Fixed Amount` }]} />
        <Input label={`Value ${form.type === "percentage" ? "(%)" : `(${currency})`} *`}
          type="number" min="0" value={form.value} onChange={e => set("value", e.target.value)} error={errors.value} />
        <Input label={`Min Order (${currency})`} type="number" min="0" value={form.minOrder} onChange={e => set("minOrder", e.target.value)} />
        <div className="flex items-center gap-3 mt-6">
          <input type="checkbox" id="active" checked={form.active} onChange={e => set("active", e.target.checked)} className="rounded" />
          <label htmlFor="active" className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</label>
        </div>
        <Input label="Start Date *" type="date" value={form.startDate} onChange={e => set("startDate", e.target.value)} error={errors.startDate} />
        <Input label="End Date *" type="date" value={form.endDate} onChange={e => set("endDate", e.target.value)} error={errors.endDate} />
      </div>
      <div className="flex gap-3 justify-end pt-2">
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn onClick={() => { if (validate()) onSave({ ...form, value: Number(form.value), minOrder: Number(form.minOrder) }); }}>
          {initial.id ? "Save Changes" : "Add Coupon"}
        </Btn>
      </div>
    </div>
  );
}

export default function Coupons() {
  const { coupons, saveCoupons, settings, addToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modal, setModal] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const currency = settings?.currency ?? "USD";

  useEffect(() => {
    if (searchParams.get("new") === "1") { setModal("add"); setSearchParams({}); }
  }, []);

  const filtered = useMemo(() => {
    let data = [...coupons];
    if (search) data = data.filter(c => c.code.toLowerCase().includes(search.toLowerCase()));
    return data;
  }, [coupons, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSave = (data) => {
    if (editTarget) {
      saveCoupons(coupons.map(c => c.id === editTarget.id ? { ...c, ...data } : c));
      addToast("Coupon updated!");
    } else {
      saveCoupons([{ ...data, id: generateId("cp") }, ...coupons]);
      addToast("Coupon added!");
    }
    setModal(null); setEditTarget(null);
  };

  const handleToggle = (id) => {
    saveCoupons(coupons.map(c => c.id === id ? { ...c, active: !c.active } : c));
    addToast("Coupon status toggled");
  };

  const today = new Date().toISOString().split("T")[0];

  const cols = [
    {
      key: "code", label: "Code",
      render: v => <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded">{v}</span>
    },
    {
      key: "type", label: "Type",
      render: (v, row) => <span className="text-gray-700 dark:text-gray-300">{v === "percentage" ? `${row.value}% off` : `${formatCurrency(row.value, currency)} off`}</span>
    },
    { key: "minOrder", label: "Min Order", render: v => v > 0 ? formatCurrency(v, currency) : "—" },
    { key: "startDate", label: "Start", render: v => formatDate(v) },
    { key: "endDate", label: "End", render: (v, row) => <span className={v < today && row.active ? "text-red-500" : ""}>{formatDate(v)}</span> },
    {
      key: "active", label: "Status",
      render: (v, row) => {
        const expired = row.endDate < today;
        return <Badge label={expired ? "Expired" : v ? "Active" : "Inactive"} />;
      }
    },
    {
      key: "actions", label: "",
      render: (_, row) => (
        <div className="flex gap-1">
          <Btn size="sm" variant="ghost" onClick={() => handleToggle(row.id)} title={row.active ? "Deactivate" : "Activate"}>{row.active ? "🔴" : "🟢"}</Btn>
          <Btn size="sm" variant="ghost" onClick={() => { setEditTarget(row); setModal("edit"); }}>✏️</Btn>
          <Btn size="sm" variant="ghost" onClick={() => setDeleteTarget(row)}>🗑️</Btn>
        </div>
      )
    },
  ];

  return (
    <div>
      <PageHeader
        title="Coupons & Discounts"
        subtitle={`${coupons.filter(c => c.active).length} active coupons`}
        actions={<Btn onClick={() => { setEditTarget(null); setModal("add"); }}>+ Add Coupon</Btn>}
      />

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-4">
        <input type="search" placeholder="Search coupon code…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          className="w-full max-w-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400" />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable columns={cols} data={paginated} emptyMessage="No coupons found." />
        <div className="px-4 pb-4">
          <Pagination total={filtered.length} pageSize={pageSize} page={page} onPage={setPage} onPageSize={s => { setPageSize(s); setPage(1); }} />
        </div>
      </div>

      <Modal open={modal === "add" || modal === "edit"} onClose={() => { setModal(null); setEditTarget(null); }} title={editTarget ? "Edit Coupon" : "Add Coupon"}>
        <CouponForm initial={editTarget || EMPTY} onSave={handleSave} onClose={() => { setModal(null); setEditTarget(null); }} currency={currency} />
      </Modal>

      <ConfirmModal
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={() => { saveCoupons(coupons.filter(c => c.id !== deleteTarget.id)); addToast("Coupon deleted", "error"); }}
        title="Delete Coupon" danger
        message={`Delete coupon "${deleteTarget?.code}"?`} confirmLabel="Delete"
      />
    </div>
  );
}
