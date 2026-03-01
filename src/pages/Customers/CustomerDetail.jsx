import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { Badge } from '../../components/ui/Badge';
import { fmt } from '../../utils/helpers';

export function CustomerDetail({ customers, orders, settings }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const customer = customers.find(c => c.id === id);
  const customerOrders = orders.filter(o => o.customerId === id);
  const totalSpend = customerOrders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);
  const lastOrder = [...customerOrders].sort((a, b) => new Date(b.date) - new Date(a.date))[0];

  if (!customer) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Customer not found.</p>
      <button className="btn-primary mt-4" onClick={() => navigate('/customers')}>Back</button>
    </div>
  );

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button className="btn-ghost p-2 rounded-xl" onClick={() => navigate('/customers')}><FiArrowLeft size={18}/></button>
        <h1 className="text-xl font-bold">{customer.name}</h1>
        <div className="flex gap-1 ml-2">{customer.tags?.map(t => <Badge key={t} label={t}/>)}</div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label: 'Total Orders', value: customerOrders.length },
          { label: 'Total Spend', value: fmt.currency(totalSpend, settings.currency) },
          { label: 'Last Order', value: lastOrder ? fmt.date(lastOrder.date) : 'Never' },
        ].map(s => (
          <div key={s.label} className="card p-5 text-center">
            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{s.label}</p>
            <p className="text-2xl font-bold mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h3 className="font-semibold mb-3">Contact Info</h3>
        <div className="space-y-2 text-sm">
          <div className="flex gap-3"><span className="text-slate-400 w-20">Email</span><span>{customer.email}</span></div>
          <div className="flex gap-3"><span className="text-slate-400 w-20">Phone</span><span>{customer.phone || '—'}</span></div>
          <div className="flex gap-3"><span className="text-slate-400 w-20">Address</span><span>{customer.address || '—'}</span></div>
          <div className="flex gap-3"><span className="text-slate-400 w-20">Member since</span><span>{fmt.date(customer.createdAt)}</span></div>
        </div>
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800"><h3 className="font-semibold">Order History</h3></div>
        {customerOrders.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-sm">No orders yet</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Order ID</th><th>Date</th><th>Status</th><th>Items</th><th>Total</th></tr></thead>
              <tbody>
                {[...customerOrders].sort((a, b) => new Date(b.date) - new Date(a.date)).map(o => (
                  <tr key={o.id} className="cursor-pointer" onClick={() => navigate('/orders/' + o.id)}>
                    <td><span className="font-mono text-xs text-brand-500">{o.orderId}</span></td>
                    <td className="text-xs text-slate-400">{fmt.date(o.date)}</td>
                    <td><Badge label={o.status} dot/></td>
                    <td>{o.items.length}</td>
                    <td className="font-semibold">{fmt.currency(o.total, settings.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
