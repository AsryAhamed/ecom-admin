import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../hooks/useApp";
import {
  DataTable, Modal, ConfirmModal, PageHeader, Btn, Input, Select, Badge, Pagination
} from "../components/ui/index.jsx";
import { formatCurrency, formatDate, generateId, CATEGORIES, STATUS_COLORS } from "../utils/helpers";

const EMPTY_PRODUCT = { name: "", sku: "", price: "", discount: 0, category: "Electronics", stock: "", status: "Active", thumbnail: "" };

function ProductForm({ initial = EMPTY_PRODUCT, onSave, onClose }) {
  const [form, setForm] = useState({ ...EMPTY_PRODUCT, ...initial });
  const [errors, setErrors] = useState({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.sku.trim()) e.sku = "SKU is required";
    if (!form.price || isNaN(form.price) || Number(form.price) < 0) e.price = "Valid price required";
    if (form.stock === "" || isNaN(form.stock) || Number(form.stock) < 0) e.stock = "Valid stock required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSave({ ...form, price: Number(form.price), discount: Number(form.discount), stock: Number(form.stock) });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => set("thumbnail", ev.target.result);
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Input label="Product Name *" value={form.name} onChange={e => set("name", e.target.value)} error={errors.name} className="col-span-2" placeholder="e.g. Wireless Mouse" />
        <Input label="SKU *" value={form.sku} onChange={e => set("sku", e.target.value)} error={errors.sku} placeholder="e.g. WM-001" />
        <Select label="Category" value={form.category} onChange={e => set("category", e.target.value)} options={CATEGORIES} />
        <Input label="Price ($) *" type="number" min="0" step="0.01" value={form.price} onChange={e => set("price", e.target.value)} error={errors.price} />
        <Input label="Discount (%)" type="number" min="0" max="100" value={form.discount} onChange={e => set("discount", e.target.value)} />
        <Input label="Stock *" type="number" min="0" value={form.stock} onChange={e => set("stock", e.target.value)} error={errors.stock} />
        <Select label="Status" value={form.status} onChange={e => set("status", e.target.value)} options={["Active", "Draft"]} />
      </div>

      {/* Thumbnail upload */}
      <div>
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Thumbnail</label>
        <input type="file" accept="image/*" onChange={handleImage} className="text-sm text-gray-600 dark:text-gray-300" />
        {form.thumbnail && (
          <div className="mt-2 flex items-center gap-2">
            <img src={form.thumbnail} alt="preview" className="w-16 h-16 object-cover rounded-lg border" />
            <button onClick={() => set("thumbnail", "")} className="text-xs text-red-500 hover:underline">Remove</button>
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-end pt-2">
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn onClick={handleSubmit}>{initial.id ? "Save Changes" : "Add Product"}</Btn>
      </div>
    </div>
  );
}

export default function Products() {
  const { products, saveProducts, settings, addToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [filterCat, setFilterCat] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState([]);
  const [modal, setModal] = useState(null); // null | "add" | "edit"
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkAction, setBulkAction] = useState("");
  const [bulkConfirm, setBulkConfirm] = useState(false);
  const [showLowStock, setShowLowStock] = useState(searchParams.get("filter") === "lowstock");

  const threshold = settings?.lowStockThreshold ?? 5;
  const currency = settings?.currency ?? "USD";

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setModal("add");
      setSearchParams({});
    }
    if (searchParams.get("search")) {
      setSearch(searchParams.get("search"));
      setSearchParams({});
    }
  }, []);

  const handleSort = useCallback((key) => {
    setSortDir(d => sortKey === key ? (d === "asc" ? "desc" : "asc") : "asc");
    setSortKey(key);
  }, [sortKey]);

  const filtered = useMemo(() => {
    let data = [...products];
    if (showLowStock) data = data.filter(p => p.stock <= threshold && p.status === "Active");
    if (search) data = data.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()));
    if (filterCat !== "All") data = data.filter(p => p.category === filterCat);
    if (filterStatus !== "All") data = data.filter(p => p.status === filterStatus);
    data.sort((a, b) => {
      const va = a[sortKey], vb = b[sortKey];
      const cmp = typeof va === "number" ? va - vb : String(va).localeCompare(String(vb));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return data;
  }, [products, search, filterCat, filterStatus, sortKey, sortDir, showLowStock, threshold]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSelectAll = (ids) => {
    setSelected(prev => prev.length === ids.length && ids.every(id => prev.includes(id)) ? [] : ids);
  };

  const handleSave = (data) => {
    if (editTarget) {
      saveProducts(products.map(p => p.id === editTarget.id ? { ...p, ...data } : p));
      addToast("Product updated!");
    } else {
      saveProducts([{ ...data, id: generateId("p"), createdAt: new Date().toISOString().split("T")[0] }, ...products]);
      addToast("Product added!");
    }
    setModal(null);
    setEditTarget(null);
  };

  const handleDelete = (id) => {
    saveProducts(products.filter(p => p.id !== id));
    addToast("Product deleted", "error");
  };

  const handleBulkAction = () => {
    if (!bulkAction || selected.length === 0) return;
    let updated = [...products];
    if (bulkAction === "delete") {
      updated = products.filter(p => !selected.includes(p.id));
      addToast(`${selected.length} products deleted`, "error");
    } else if (bulkAction === "setActive") {
      updated = products.map(p => selected.includes(p.id) ? { ...p, status: "Active" } : p);
      addToast(`${selected.length} products set to Active`);
    } else if (bulkAction === "setDraft") {
      updated = products.map(p => selected.includes(p.id) ? { ...p, status: "Draft" } : p);
      addToast(`${selected.length} products set to Draft`);
    }
    saveProducts(updated);
    setSelected([]);
    setBulkAction("");
  };

  const cols = [
    {
      key: "thumbnail", label: "", render: (v, row) => (
        v ? <img src={v} alt={row.name} className="w-9 h-9 rounded-lg object-cover border" />
          : <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-base">📦</div>
      )
    },
    {
      key: "name", label: "Product", sortable: true, sortDir: sortKey === "name" ? sortDir : undefined,
      onSort: () => handleSort("name"),
      render: (v, row) => (
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{v}</p>
          <p className="text-xs text-gray-400">{row.sku}</p>
        </div>
      )
    },
    { key: "category", label: "Category", render: v => <span className="text-gray-600 dark:text-gray-300">{v}</span> },
    {
      key: "price", label: "Price", sortable: true, sortDir: sortKey === "price" ? sortDir : undefined,
      onSort: () => handleSort("price"),
      render: (v, row) => (
        <div>
          <p className="font-semibold">{formatCurrency(v * (1 - row.discount / 100), currency)}</p>
          {row.discount > 0 && <p className="text-xs text-gray-400 line-through">{formatCurrency(v, currency)}</p>}
        </div>
      )
    },
    {
      key: "stock", label: "Stock", sortable: true, sortDir: sortKey === "stock" ? sortDir : undefined,
      onSort: () => handleSort("stock"),
      render: (v) => (
        <span className={`font-medium ${v <= threshold ? "text-red-500" : "text-gray-700 dark:text-gray-300"}`}>
          {v} {v <= threshold && <span className="ml-1 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full">Low</span>}
        </span>
      )
    },
    { key: "status", label: "Status", render: v => <Badge label={v} /> },
    {
      key: "actions", label: "", render: (_, row) => (
        <div className="flex gap-1">
          <Btn size="sm" variant="ghost" onClick={() => { setEditTarget(row); setModal("edit"); }} aria-label="Edit product">✏️</Btn>
          <Btn size="sm" variant="ghost" onClick={() => setDeleteTarget(row)} aria-label="Delete product">🗑️</Btn>
        </div>
      )
    },
  ];

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle={`${products.length} total products`}
        actions={<Btn onClick={() => { setEditTarget(null); setModal("add"); }}>+ Add Product</Btn>}
      />

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-4">
        <div className="flex flex-wrap gap-3">
          <input
            type="search" placeholder="Search name or SKU…" value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            className="flex-1 min-w-40 border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400"
          />
          <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} className="border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <option value="All">All Status</option>
            <option>Active</option><option>Draft</option>
          </select>
          <button
            onClick={() => { setShowLowStock(v => !v); setPage(1); }}
            className={`px-3 py-2 rounded-lg text-sm border transition ${showLowStock ? "bg-amber-50 border-amber-300 text-amber-700" : "border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"}`}
          >⚠️ Low Stock</button>
        </div>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700 rounded-xl p-3 mb-4 flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">{selected.length} selected</span>
          <select value={bulkAction} onChange={e => setBulkAction(e.target.value)} className="border border-indigo-300 rounded-lg px-2 py-1.5 text-sm focus:outline-none">
            <option value="">Bulk action…</option>
            <option value="delete">Delete</option>
            <option value="setActive">Set Active</option>
            <option value="setDraft">Set Draft</option>
          </select>
          <Btn size="sm" disabled={!bulkAction} onClick={() => setBulkConfirm(true)}>Apply</Btn>
          <Btn size="sm" variant="ghost" onClick={() => setSelected([])}>Clear</Btn>
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <DataTable
          columns={cols}
          data={paginated}
          selectable
          selectedIds={selected}
          onSelect={id => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
          onSelectAll={handleSelectAll}
          emptyMessage="No products found. Try adjusting your filters."
        />
        <div className="px-4 pb-4">
          <Pagination total={filtered.length} pageSize={pageSize} page={page} onPage={setPage} onPageSize={s => { setPageSize(s); setPage(1); }} />
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modal === "add" || modal === "edit"} onClose={() => { setModal(null); setEditTarget(null); }} title={editTarget ? "Edit Product" : "Add Product"} size="lg">
        <ProductForm initial={editTarget || EMPTY_PRODUCT} onSave={handleSave} onClose={() => { setModal(null); setEditTarget(null); }} />
      </Modal>

      {/* Delete confirm */}
      <ConfirmModal
        open={!!deleteTarget} onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDelete(deleteTarget.id)}
        title="Delete Product" danger
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />

      {/* Bulk confirm */}
      <ConfirmModal
        open={bulkConfirm} onClose={() => setBulkConfirm(false)}
        onConfirm={handleBulkAction}
        title="Confirm Bulk Action" danger={bulkAction === "delete"}
        message={`Apply "${bulkAction}" to ${selected.length} selected product(s)?`}
        confirmLabel="Apply"
      />
    </div>
  );
}
