import { useEffect, useState, useCallback } from 'react';
import { orderApi } from '../../api/api';
import type { Order } from '../../types';
import { ChevronDown } from 'lucide-react';

const STATUS_OPTIONS: Order['status'][] = ['pending', 'processing', 'in_transit', 'delivered', 'cancelled'];

const STATUS_PROGRESS: Record<Order['status'], number> = {
  pending: 0, processing: 25, in_transit: 65, delivered: 100, cancelled: 0,
};

const STATUS_STYLES: Record<Order['status'], string> = {
  pending:    'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  in_transit: 'bg-purple-100 text-purple-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<Order['status'], string> = {
  pending: 'Pending', processing: 'Processing', in_transit: 'In Transit',
  delivered: 'Delivered', cancelled: 'Cancelled',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [filter, setFilter] = useState<Order['status'] | 'all'>('all');

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await orderApi.getAll();
      setOrders(data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const handleStatusChange = async (orderId: string, status: Order['status']) => {
    setUpdating(orderId);
    try {
      await orderApi.updateStatus(orderId, status, STATUS_PROGRESS[status]);
      setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status, progress: STATUS_PROGRESS[status] } : o));
    } finally { setUpdating(null); }
  };

  const filtered = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-headline font-extrabold tracking-tight">Orders</h2>
          <p className="text-on-surface-variant text-sm mt-1">{orders.length} total orders</p>
        </div>
        {/* Filter tabs — scrollable on mobile */}
        <div className="flex items-center gap-1 bg-surface-container-low rounded-xl p-1 overflow-x-auto max-w-full">
          {(['all', ...STATUS_OPTIONS] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                filter === s ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              {s === 'all' ? 'All' : STATUS_LABELS[s]}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 bg-surface-container-high rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-on-surface-variant font-medium">No orders found.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const customer = typeof order.user === 'object' && order.user ? order.user : null;
            const firstItem = order.items[0];
            return (
              <div key={order._id} className="bg-surface-container-lowest rounded-2xl p-4 md:p-6 border border-outline-variant/10">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  {/* Left: order info */}
                  <div className="flex items-start gap-3 md:gap-4">
                    <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl overflow-hidden bg-surface-container-high shrink-0">
                      {firstItem?.thumbnail && <img src={firstItem.thumbnail} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-primary">
                        {order.items.length} item{order.items.length > 1 ? 's' : ''}
                        {firstItem && ` — ${firstItem.title}`}
                        {order.items.length > 1 && ` +${order.items.length - 1} more`}
                      </p>
                      {customer && (
                        <p className="text-xs text-on-surface-variant mt-0.5">{customer.name} · {customer.email}</p>
                      )}
                      <p className="text-xs text-on-surface-variant mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        {' · '}Ship to: {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                      </p>
                    </div>
                  </div>

                  {/* Right: total + status + actions */}
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="font-headline font-black text-lg">${order.total.toFixed(2)}</p>
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${STATUS_STYLES[order.status]}`}>
                      <span>{STATUS_LABELS[order.status]}</span>
                      {updating === order._id && (
                        <span className="w-3 h-3 border border-current/30 border-t-current rounded-full animate-spin" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {order.status === 'pending' && (
                        <>
                          <button onClick={() => handleStatusChange(order._id, 'processing')} disabled={updating === order._id} className="px-3 py-1.5 bg-on-tertiary-container text-white text-xs font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">Accept</button>
                          <button onClick={() => handleStatusChange(order._id, 'cancelled')} disabled={updating === order._id} className="px-3 py-1.5 bg-error/10 text-error text-xs font-bold rounded-lg hover:bg-error/20 transition-colors disabled:opacity-50">Cancel</button>
                        </>
                      )}
                      {order.status !== 'pending' && order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <div className="relative group">
                          <button className="flex items-center gap-1 px-3 py-1.5 bg-surface-container-high text-on-surface-variant text-xs font-bold rounded-lg hover:bg-surface-container-highest transition-colors">
                            Update <ChevronDown className="w-3 h-3" />
                          </button>
                          <div className="absolute right-0 top-full mt-1 w-40 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/10 z-10 overflow-hidden hidden group-hover:block">
                            {STATUS_OPTIONS.filter((s) => s !== order.status && s !== 'pending').map((s) => (
                              <button key={s} onClick={() => handleStatusChange(order._id, s)} className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-surface-container-low transition-colors">
                                {STATUS_LABELS[s]}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                {order.status !== 'cancelled' && (
                  <div className="mt-4 h-1 bg-surface-container-high rounded-full overflow-hidden">
                    <div
                      className="h-full bg-on-tertiary-container rounded-full transition-all duration-700"
                      style={{ width: `${order.progress}%` }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
