# NexAdmin — E-Commerce Admin Panel

A production-ready e-commerce admin panel built with React 18, Vite, and Tailwind CSS. All data persists in `localStorage` — no backend required.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

Then open http://localhost:5173

## 📦 Features

- **Dashboard** — KPIs, revenue chart, recent orders, quick actions
- **Products** — Full CRUD, image upload, search/filter/sort, bulk actions, low stock badges
- **Orders** — Order management, detail view, status workflow, CSV export
- **Customers** — CRUD, customer profiles, order history
- **Coupons** — Percentage & fixed discounts, date ranges, active toggle
- **Settings** — Currency, tax rate, low stock threshold, dark/light mode

## 🏗️ Project Structure

```
src/
├── components/
│   ├── layout/        # Sidebar, TopBar, Layout
│   └── ui/            # Badge, Modal, Pagination, StatCard, Toast, EmptyState
├── data/
│   └── seed.js        # Mock seed data (auto-loaded on first run)
├── hooks/
│   ├── useStore.js    # Central state with localStorage persistence
│   └── useToast.js    # Toast notification system
├── pages/
│   ├── Dashboard.jsx
│   ├── Products/
│   ├── Orders/
│   ├── Customers/
│   ├── Coupons/
│   └── Settings.jsx
├── utils/
│   ├── storage.js     # localStorage helper with schema versioning
│   └── helpers.js     # Formatting utilities, CSV export, UID generator
├── App.jsx
├── main.jsx
└── index.css
```

## 🛠️ Build for Production

```bash
npm run build
npm run preview
```

## 🔄 Reset Data

Go to **Settings → Reset All Data** to wipe localStorage and reload with fresh seed data.
