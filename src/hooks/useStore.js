import { useState, useEffect, useCallback } from 'react';
import { storage } from '../utils/storage';
import { SEED_PRODUCTS, SEED_CUSTOMERS, generateSeedOrders, SEED_COUPONS, SEED_SETTINGS } from '../data/seed';

function useStorageState(key, seed) {
  const [state, setState] = useState(() => {
    const saved = storage.get(key);
    return saved !== null ? saved : seed;
  });
  const set = useCallback((val) => {
    setState(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      storage.set(key, next);
      return next;
    });
  }, [key]);
  return [state, set];
}

export function useStore() {
  const [products, setProducts] = useStorageState('products', SEED_PRODUCTS);
  const [customers, setCustomers] = useStorageState('customers', SEED_CUSTOMERS);
  const [settings, setSettings] = useStorageState('settings', SEED_SETTINGS);

  const [orders, setOrders] = useState(() => {
    const saved = storage.get('orders');
    if (saved !== null) return saved;
    const seeded = generateSeedOrders(SEED_PRODUCTS, SEED_CUSTOMERS);
    storage.set('orders', seeded);
    return seeded;
  });
  const saveOrders = useCallback((val) => {
    setOrders(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      storage.set('orders', next);
      return next;
    });
  }, []);

  const [coupons, setCoupons] = useStorageState('coupons', SEED_COUPONS);

  const updateSettings = useCallback((patch) => {
    setSettings(prev => ({ ...prev, ...patch }));
  }, [setSettings]);

  // Apply dark mode
  useEffect(() => {
    if (settings.darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [settings.darkMode]);

  return { products, setProducts, customers, setCustomers, orders, setOrders: saveOrders, coupons, setCoupons, settings, updateSettings };
}
