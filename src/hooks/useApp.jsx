import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { storage } from "../utils/storage";
import { SEED_PRODUCTS, SEED_CUSTOMERS, SEED_ORDERS, SEED_COUPONS, SEED_SETTINGS } from "../data/seed";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [settings, setSettings] = useState(SEED_SETTINGS);
  const [toasts, setToasts] = useState([]);

  // Initialize on mount
  useEffect(() => {
    if (!storage.isInitialized()) {
      storage.set("products", SEED_PRODUCTS);
      storage.set("customers", SEED_CUSTOMERS);
      storage.set("orders", SEED_ORDERS);
      storage.set("coupons", SEED_COUPONS);
      storage.set("settings", SEED_SETTINGS);
      storage.markInitialized();
    }
    setProducts(storage.get("products", SEED_PRODUCTS));
    setCustomers(storage.get("customers", SEED_CUSTOMERS));
    setOrders(storage.get("orders", SEED_ORDERS));
    setCoupons(storage.get("coupons", SEED_COUPONS));
    setSettings(storage.get("settings", SEED_SETTINGS));
  }, []);

  // Apply dark mode
  useEffect(() => {
    document.documentElement.classList.toggle("dark", settings.darkMode);
  }, [settings.darkMode]);

  // Persist helpers
  const saveProducts = useCallback((data) => { setProducts(data); storage.set("products", data); }, []);
  const saveCustomers = useCallback((data) => { setCustomers(data); storage.set("customers", data); }, []);
  const saveOrders = useCallback((data) => { setOrders(data); storage.set("orders", data); }, []);
  const saveCoupons = useCallback((data) => { setCoupons(data); storage.set("coupons", data); }, []);
  const saveSettings = useCallback((data) => { setSettings(data); storage.set("settings", data); }, []);

  // Toast system
  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <AppContext.Provider value={{
      products, saveProducts,
      customers, saveCustomers,
      orders, saveOrders,
      coupons, saveCoupons,
      settings, saveSettings,
      toasts, addToast, removeToast,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
