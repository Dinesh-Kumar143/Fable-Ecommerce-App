import { motion } from 'motion/react';
import type { Order } from '../../types';

const STATUS_LABELS: Record<Order['status'], string> = {
  pending: 'Pending',
  processing: 'Processing',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

interface OrderCardProps {
  order: Order;
}

export default function OrderCard({ order }: OrderCardProps) {
  const isDelivered = order.status === 'delivered';
  const firstItem = order.items[0];
  const image = firstItem?.thumbnail ?? '';
  const name = firstItem?.title ?? 'Order';
  const date = new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex flex-wrap md:flex-nowrap items-center gap-6 p-4 rounded-xl hover:bg-surface-container-low transition-colors">
      <div className="w-24 h-24 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
        {image ? (
          <img alt={name} className="w-full h-full object-cover" src={image} />
        ) : (
          <div className="w-full h-full bg-surface-container-highest" />
        )}
      </div>
      <div className="grow">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-bold text-lg text-primary">{name}</h3>
            <p className="text-sm text-on-surface-variant">
              {order.items.length} item{order.items.length > 1 ? 's' : ''} • {date}
            </p>
          </div>
          <span className="text-xl font-headline font-black text-primary">${order.total.toFixed(2)}</span>
        </div>
        <div className="flex items-center gap-4 mt-4">
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${isDelivered ? 'bg-surface-container-high text-secondary' : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'}`}>
            <span className={`w-2 h-2 rounded-full ${isDelivered ? 'bg-secondary' : 'bg-on-tertiary-container'}`} />
            {STATUS_LABELS[order.status]}
          </div>
          <div className="h-1 grow bg-surface-container-high rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${order.progress}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className={`h-full rounded-full ${isDelivered ? 'bg-secondary' : 'bg-on-tertiary-container'}`}
            />
          </div>
          {order.estimatedDelivery && (
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
              Est. {new Date(order.estimatedDelivery).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
