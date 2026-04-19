import { Heart } from 'lucide-react';
import { motion } from 'motion/react';
import type { WishlistItem } from '../../types';

interface WishlistCardProps {
  item: WishlistItem;
  onRemove?: () => void;
  onMoveToBag?: () => void;
}

export default function WishlistCard({ item, onRemove, onMoveToBag }: WishlistCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="group bg-surface-container-lowest rounded-3xl overflow-hidden transition-all duration-300"
    >
      <div className="relative h-72 overflow-hidden">
        {item.thumbnail ? (
          <img
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            src={item.thumbnail}
          />
        ) : (
          <div className="w-full h-full bg-surface-container-high" />
        )}
        <button
          onClick={onRemove}
          className="absolute top-4 right-4 w-10 h-10 bg-white/80 backdrop-blur-md rounded-full flex items-center justify-center text-primary active:scale-90 transition-all"
        >
          <Heart className="w-5 h-5 fill-primary" />
        </button>
      </div>
      <div className="p-6">
        <p className="text-[10px] font-bold tracking-widest text-on-tertiary-container uppercase mb-2 capitalize">{item.category}</p>
        <h3 className="font-headline font-bold text-lg mb-1">{item.title}</h3>
        <p className="text-primary font-black text-xl mb-6">${item.price.toLocaleString()}</p>
        <button
          onClick={onMoveToBag}
          className="w-full py-3 bg-primary text-on-primary rounded-lg font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300"
        >
          Move to Bag
        </button>
      </div>
    </motion.div>
  );
}
