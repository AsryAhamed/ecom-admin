import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiDollarSign, FiUsers, FiPackage, FiAlertTriangle, FiPlus } from 'react-icons/fi';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js';
import { StatCard } from '../components/ui/StatCard';
import { Badge } from '../components/ui/Badge';
import { fmt } from '../utils/helpers';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export function Dashboard({ products, orders, customers, settings }) {
  const navigate = useNavigate();
  const stats = useMemo(() => {
    const revenue = orders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);
    const lowStock = products.filter(p => p.stock <= settings.lowStockThreshold && p.stock > 0).length;
    return { orders: orders.length, revenue, customers: customers.length, products: products.length, lowStock };
  }, [orders, customers, products, settings.lowStockThreshold]);

  const recentOrders = useMemo(() => [...orders].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8), [orders]);

  const chartData = useMemo(() => {
    const days = Array.from({length: 7}, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en-US', { weekday: 'short' });
    });
    const amounts = days.map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const ds = d.toDateString();
      return orders.filter(o => new Date(o.date).toDateString() === ds && o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);
    });
    return { labels: days, datasets: [{ data: amounts, borderColor: '#2d52f5', backgroundColor: 'rgba(45,82,245,0.08)', fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#2d52f5' }] };
  }, [orders]);

  const STATUS_COLOR = { Pending: 'Pending', Paid: 'Paid', Shipped: 'Shipped', Delivered: 'Delivered', Cancelled: 'Cancelled' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-0.5">Welcome back! Here's what's happening.</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary hidden sm:flex" onClick={() => navigate('/products?new=1')}><FiPlus size={15}/>Add Product</button>
          <button className="btn-primary" onClick={() => navigate('/orders?new=1')}><FiPlus size={15}/>New Order</button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={<FiShoppingCart/>} label="Total Orders" value={stats.orders} color="brand"/>
        <StatCard icon={<FiDollarSign/>} label="Revenue" value={fmt.currency(stats.revenue, settings.currency)} color="emerald"/>
        <StatCard icon={<FiUsers/>} label="Customers" value={stats.customers} color="purple"/>
        <StatCard icon={<FiPackage/>} label="Products" value={stats.products} color="amber"/>
        <StatCard icon={<FiAlertTriangle/>} label="Low Stock" value={stats.lowStock} color="red" sub={`≤${settings.lowStockThreshold} units`}/>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold mb-4">Revenue (Last 7 Days)</h2>
          <Line data={chartData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { x: { grid: { display: false } }, y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { callback: v => `$${v}` } } } }}/>
        </div>
        <div className="card p-5 flex flex-col">
          <h2 className="font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-2 flex-1">
            {[
              { label: 'Add Product', sub: 'Create new product listing', path: '/products?new=1', color: 'text-brand-500 bg-brand-50 dark:bg-brand-900/20' },
              { label: 'Create Order', sub: 'Place a manual order', path: '/orders?new=1', color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'Add Coupon', sub: 'Create discount code', path: '/coupons?new=1', color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' },
              { label: 'Add Customer', sub: 'Register new customer', path: '/customers?new=1', color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20' },
            ].map(a => (
              <button key={a.label} onClick={() => navigate(a.path)} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg ${a.color}`}><FiPlus size={16}/></div>
                <div>
                  <p className="text-sm font-medium">{a.label}</p>
                  <p className="text-xs text-slate-400">{a.sub}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-semibold">Recent Orders</h2>
          <button className="text-sm text-brand-500 hover:text-brand-600 font-medium" onClick={() => navigate('/orders')}>View all</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>
              <th>Order ID</th><th>Customer</th><th>Date</th><th>Status</th><th>Items</th><th>Total</th>
            </tr></thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id} className="cursor-pointer" onClick={() => navigate(`/orders/${o.id}`)}>
                  <td><span className="font-mono text-xs text-brand-500">{o.orderId}</span></td>
                  <td className="font-medium">{o.customer}</td>
                  <td className="text-slate-400 text-xs">{fmt.date(o.date)}</td>
                  <td><Badge label={o.status} dot/></td>
                  <td className="text-slate-500">{o.items.length}</td>
                  <td className="font-semibold">{fmt.currency(o.total, settings.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
