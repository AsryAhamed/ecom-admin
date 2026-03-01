import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCheck } from 'react-icons/fi';
import { Badge } from '../../components/ui/Badge';
import { ConfirmModal } from '../../components/ui/Modal';
import { fmt } from '../../utils/helpers';

const STATUS_FLOW = ['Pending', 'Paid', 'Shipped', 'Delivered'];

export function OrderDetail({ orders, setOrders, settings, toast }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const order = orders.find(o => o.id === id);
  const [confirmStatus, setConfirmStatus] = useState(null);

  if (!order) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Order not found.</p>
      <button className="btn-primary mt-4" onClick={() => navigate('/orders')}>Back to Orders</button>
    </div>
  );

  const updateStatus = (status) => {
    setOrders(os => os.map(o => o.id === id ? { ...o, status } : o));
    toast('Order status updated to ' + status);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button className="btn-ghost p-2 rounded-xl" onClick={() => navigate('/orders')}><FiArrowLeft size={18}/></button>
        <div>
          <h1 className="text-xl font-bold">{order.orderId}</h1>
          <p className="text-sm text-slate-400">{fmt.date(order.date)}</p>
        </div>
        <div className="ml-auto"><Badge label={order.status} dot/></div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="font-semibold mb-3 text-sm">Customer Info</h3>
          <p className="font-medium">{order.customer}</p>
          {order.shippingAddress && <p className="text-sm text-slate-400 mt-1">{order.shippingAddress}</p>}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold mb-3 text-sm">Update Status</h3>
          <div className="flex flex-wrap gap-2">
            {STATUS_FLOW.map(s => (
              <button key={s} onClick={() => setConfirmStatus(s)}
                className={`btn text-xs px-3 py-1.5 ${order.status === s ? 'bg-brand-500 text-white' : 'btn-secondary'}`}>
                {order.status === s && <FiCheck size={12}/>}{s}
              </button>
            ))}
            <button onClick={() => setConfirmStatus('Cancelled')} className={`btn text-xs px-3 py-1.5 ${order.status === 'Cancelled' ? 'bg-red-500 text-white' : 'btn-secondary text-red-500'}`}>
              Cancel Order
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800"><h3 className="font-semibold">Order Items</h3></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i}>
                  <td className="font-medium">{item.name}</td>
                  <td>{item.qty}</td>
                  <td>{fmt.currency(item.price, settings.currency)}</td>
                  <td className="font-semibold">{fmt.currency(item.price * item.qty, settings.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <div className="space-y-1.5 text-sm min-w-48">
            <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span>{fmt.currency(order.subtotal, settings.currency)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Tax</span><span>{fmt.currency(order.tax, settings.currency)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Shipping</span><span>{order.shipping === 0 ? 'Free' : fmt.currency(order.shipping, settings.currency)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-500"><span>Discount</span><span>-{fmt.currency(order.discount, settings.currency)}</span></div>}
            <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-200 dark:border-slate-700"><span>Total</span><span>{fmt.currency(order.total, settings.currency)}</span></div>
          </div>
        </div>
      </div>

      {order.notes && (
        <div className="card p-5">
          <h3 className="font-semibold mb-2 text-sm">Notes</h3>
          <p className="text-sm text-slate-500">{order.notes}</p>
        </div>
      )}

      <ConfirmModal open={!!confirmStatus} onClose={() => setConfirmStatus(null)}
        onConfirm={() => { updateStatus(confirmStatus); setConfirmStatus(null); }}
        title="Update Order Status" message={'Change status to "' + confirmStatus + '"?'}
        danger={confirmStatus === 'Cancelled'}/>
    </div>
  );
}
