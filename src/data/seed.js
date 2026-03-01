import { uid } from '../utils/helpers';

export const SEED_PRODUCTS = [
  { id: uid(), name: 'Wireless Noise-Cancelling Headphones', sku: 'SKU-001', price: 199.99, discount: 10, category: 'Electronics', stock: 45, status: 'Active', thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 30*86400000).toISOString() },
  { id: uid(), name: 'Premium Running Shoes', sku: 'SKU-002', price: 129.99, discount: 0, category: 'Footwear', stock: 8, status: 'Active', thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 25*86400000).toISOString() },
  { id: uid(), name: 'Organic Cotton T-Shirt', sku: 'SKU-003', price: 34.99, discount: 5, category: 'Apparel', stock: 120, status: 'Active', thumbnail: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 20*86400000).toISOString() },
  { id: uid(), name: 'Stainless Steel Water Bottle', sku: 'SKU-004', price: 24.99, discount: 0, category: 'Accessories', stock: 3, status: 'Active', thumbnail: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 15*86400000).toISOString() },
  { id: uid(), name: 'Smart Watch Pro', sku: 'SKU-005', price: 349.99, discount: 15, category: 'Electronics', stock: 22, status: 'Active', thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 10*86400000).toISOString() },
  { id: uid(), name: 'Leather Crossbody Bag', sku: 'SKU-006', price: 89.99, discount: 0, category: 'Accessories', stock: 0, status: 'Draft', thumbnail: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 5*86400000).toISOString() },
  { id: uid(), name: 'Yoga Mat Premium', sku: 'SKU-007', price: 59.99, discount: 20, category: 'Sports', stock: 67, status: 'Active', thumbnail: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 3*86400000).toISOString() },
  { id: uid(), name: 'Mechanical Keyboard TKL', sku: 'SKU-008', price: 149.99, discount: 0, category: 'Electronics', stock: 5, status: 'Active', thumbnail: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=80&h=80&fit=crop', createdAt: new Date(Date.now() - 1*86400000).toISOString() },
];

export const SEED_CUSTOMERS = [
  { id: uid(), name: 'Sarah Mitchell', email: 'sarah.mitchell@email.com', phone: '+1-555-0101', address: '123 Maple St, Austin TX 78701', createdAt: new Date(Date.now() - 90*86400000).toISOString(), tags: ['VIP'] },
  { id: uid(), name: 'James Rodriguez', email: 'james.r@email.com', phone: '+1-555-0102', address: '456 Oak Ave, Denver CO 80202', createdAt: new Date(Date.now() - 60*86400000).toISOString(), tags: [] },
  { id: uid(), name: 'Emily Chen', email: 'emily.chen@email.com', phone: '+1-555-0103', address: '789 Pine Rd, Seattle WA 98101', createdAt: new Date(Date.now() - 45*86400000).toISOString(), tags: ['VIP'] },
  { id: uid(), name: 'Marcus Williams', email: 'marcus.w@email.com', phone: '+1-555-0104', address: '321 Elm St, Chicago IL 60601', createdAt: new Date(Date.now() - 30*86400000).toISOString(), tags: ['New'] },
  { id: uid(), name: 'Priya Patel', email: 'priya.patel@email.com', phone: '+1-555-0105', address: '654 Birch Ln, Boston MA 02101', createdAt: new Date(Date.now() - 15*86400000).toISOString(), tags: ['New'] },
  { id: uid(), name: 'David Kim', email: 'david.kim@email.com', phone: '+1-555-0106', address: '987 Cedar Dr, Miami FL 33101', createdAt: new Date(Date.now() - 7*86400000).toISOString(), tags: [] },
];

const makeOrder = (customerId, customerName, daysAgo, status, items) => {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 100 ? 0 : 9.99;
  const discount = 0;
  return {
    id: uid(),
    orderId: `ORD-${uid().slice(0,6)}`,
    customerId,
    customer: customerName,
    date: new Date(Date.now() - daysAgo*86400000).toISOString(),
    status,
    items,
    subtotal,
    tax,
    shipping,
    discount,
    total: subtotal + tax + shipping - discount,
    shippingAddress: '123 Main St, City, ST 12345',
    notes: '',
  };
};

export function generateSeedOrders(products, customers) {
  if (!products.length || !customers.length) return [];
  const p = products;
  const c = customers;
  return [
    makeOrder(c[0].id, c[0].name, 1, 'Delivered', [{ productId: p[0].id, name: p[0].name, price: p[0].price, qty: 1 }]),
    makeOrder(c[1].id, c[1].name, 2, 'Shipped', [{ productId: p[4].id, name: p[4].name, price: p[4].price, qty: 1 }, { productId: p[2].id, name: p[2].name, price: p[2].price, qty: 2 }]),
    makeOrder(c[2].id, c[2].name, 3, 'Paid', [{ productId: p[1].id, name: p[1].name, price: p[1].price, qty: 1 }]),
    makeOrder(c[3].id, c[3].name, 5, 'Pending', [{ productId: p[6].id, name: p[6].name, price: p[6].price, qty: 3 }]),
    makeOrder(c[0].id, c[0].name, 8, 'Delivered', [{ productId: p[7].id, name: p[7].name, price: p[7].price, qty: 1 }]),
    makeOrder(c[4].id, c[4].name, 10, 'Cancelled', [{ productId: p[3].id, name: p[3].name, price: p[3].price, qty: 2 }]),
    makeOrder(c[5].id, c[5].name, 12, 'Delivered', [{ productId: p[0].id, name: p[0].name, price: p[0].price, qty: 1 }, { productId: p[4].id, name: p[4].name, price: p[4].price, qty: 1 }]),
    makeOrder(c[1].id, c[1].name, 15, 'Shipped', [{ productId: p[2].id, name: p[2].name, price: p[2].price, qty: 4 }]),
  ];
}

export const SEED_COUPONS = [
  { id: uid(), code: 'WELCOME10', type: 'percentage', value: 10, minOrder: 50, startDate: '2024-01-01', endDate: '2025-12-31', active: true },
  { id: uid(), code: 'SAVE20', type: 'fixed', value: 20, minOrder: 100, startDate: '2024-01-01', endDate: '2024-12-31', active: true },
  { id: uid(), code: 'VIP25', type: 'percentage', value: 25, minOrder: 200, startDate: '2024-06-01', endDate: '2025-06-01', active: false },
];

export const SEED_SETTINGS = {
  currency: 'USD',
  taxRate: 8,
  lowStockThreshold: 10,
  darkMode: false,
  storeName: 'NexStore',
};
