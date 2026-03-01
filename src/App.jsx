import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products/index';
import { Orders } from './pages/Orders/index';
import { OrderDetail } from './pages/Orders/OrderDetail';
import { Customers } from './pages/Customers/index';
import { CustomerDetail } from './pages/Customers/CustomerDetail';
import { Coupons } from './pages/Coupons/index';
import { Settings } from './pages/Settings';
import { ToastContainer } from './components/ui/Toast';
import { useStore } from './hooks/useStore';
import { useToast } from './hooks/useToast';

export default function App() {
  const store = useStore();
  const { toasts, toast, dismiss } = useToast();

  return (
    <>
      <ToastContainer toasts={toasts} dismiss={dismiss}/>
      <Routes>
        <Route element={<Layout settings={store.settings} updateSettings={store.updateSettings}/>}>
          <Route path="/" element={<Navigate to="/dashboard" replace/>}/>
          <Route path="/dashboard" element={<Dashboard {...store}/>}/>
          <Route path="/products" element={<Products products={store.products} setProducts={store.setProducts} settings={store.settings} toast={toast}/>}/>
          <Route path="/orders" element={<Orders orders={store.orders} setOrders={store.setOrders} products={store.products} customers={store.customers} coupons={store.coupons} settings={store.settings} toast={toast}/>}/>
          <Route path="/orders/:id" element={<OrderDetail orders={store.orders} setOrders={store.setOrders} settings={store.settings} toast={toast}/>}/>
          <Route path="/customers" element={<Customers customers={store.customers} setCustomers={store.setCustomers} orders={store.orders} toast={toast}/>}/>
          <Route path="/customers/:id" element={<CustomerDetail customers={store.customers} orders={store.orders} settings={store.settings}/>}/>
          <Route path="/coupons" element={<Coupons coupons={store.coupons} setCoupons={store.setCoupons} toast={toast}/>}/>
          <Route path="/settings" element={<Settings settings={store.settings} updateSettings={store.updateSettings} toast={toast}/>}/>
        </Route>
      </Routes>
    </>
  );
}
