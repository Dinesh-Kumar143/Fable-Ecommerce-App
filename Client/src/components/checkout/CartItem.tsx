import { Minus, Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { CartItem as CartItemType } from '../../types';

interface CartItemProps {
  item: CartItemType;
  onQtyChange: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}

export default function CartItem({ item, onQtyChange, onRemove }: CartItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-surface-container-lowest p-6 rounded-xl flex gap-6 items-center group transition-all duration-300"
    >
      <div className="w-32 h-40 shrink-0 bg-surface-container-low rounded-lg overflow-hidden">
        <img alt={item.title} className="w-full h-full object-cover" src={item.thumbnail} referrerPolicy="no-referrer" />
      </div>
      <div className="grow flex flex-col justify-between h-full py-1">
        <div>
          <div className="flex justify-between items-start">
            <h3 className="font-headline font-bold text-lg text-primary tracking-tight">{item.title}</h3>
            <span className="font-headline font-extrabold text-lg">${item.price.toFixed(2)}</span>
          </div>
          <p className="text-on-surface-variant text-sm mt-1 uppercase tracking-tighter font-medium">{item.variant}</p>
        </div>
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-center gap-4 bg-surface-container-high rounded-full px-4 py-1.5">
            <button onClick={() => onQtyChange(item._id, Math.max(1, item.qty - 1))} className="hover:text-on-tertiary-container transition-colors">
              <Minus className="w-3 h-3" />
            </button>
            <span className="text-xs font-bold font-headline w-4 text-center">{String(item.qty).padStart(2, '0')}</span>
            <button onClick={() => onQtyChange(item._id, item.qty + 1)} className="hover:text-on-tertiary-container transition-colors">
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <button onClick={() => onRemove(item._id)} className="text-error p-2 rounded-full hover:bg-error/10 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
