import { Heart, Eye } from 'lucide-react';
import { motion } from 'motion/react';
import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  onAddToCart?: (product: Product) => void;
  onWishlist?: (product: Product) => void;
  wishlisted?: boolean;
}

export default function ProductCard({ product, onAddToCart, onWishlist, wishlisted = false }: ProductCardProps) {
  const image = product.thumbnail ?? product.images?.[0] ?? '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative"
    >
      <div className="aspect-square overflow-hidden bg-surface-container-low rounded-xl mb-4 relative">
        {image ? (
          <img
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            src={image}
          />
        ) : (
          <div className="w-full h-full bg-surface-container-high flex items-center justify-center text-on-surface-variant text-xs">
            No image
          </div>
        )}

        {product.availabilityStatus === 'Low Stock' && (
          <div className="absolute top-4 left-4">
            <span className="bg-primary text-on-primary text-[10px] font-black px-3 py-1 uppercase tracking-tighter">
              Low Stock
            </span>
          </div>
        )}

        <div className="absolute top-3 right-3 flex flex-col gap-2 translate-x-4 opacity-0 pointer-events-none group-hover:translate-x-0 group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300">
          <button
            onClick={() => onWishlist?.(product)}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all duration-200 ${
              wishlisted
                ? 'bg-primary text-white'
                : 'bg-white text-primary hover:bg-primary hover:text-white'
            }`}
          >
            <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} />
          </button>
        </div>

        {/* Desktop hover button */}
        <button
          onClick={() => onAddToCart?.(product)}
          className="hidden md:block absolute bottom-4 inset-x-4 py-2.5 bg-on-tertiary-container text-white font-headline font-bold text-[10px] uppercase tracking-widest translate-y-4 opacity-0 pointer-events-none group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-500 rounded-lg"
        >
          Quick Add — ${product.price.toLocaleString()}
        </button>
      </div>

      <div className="flex justify-between items-start mt-1">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-0.5">
            {product.category}
          </p>
          <h4 className="font-headline font-bold text-sm leading-tight group-hover:text-on-tertiary-container transition-colors">
            {product.title}
          </h4>
        </div>
        <p className="font-bold text-sm shrink-0 ml-2">${product.price.toLocaleString()}</p>
      </div>

      {/* Mobile add to cart button */}
      <button
        onClick={() => onAddToCart?.(product)}
        className="md:hidden mt-3 w-full py-2.5 bg-on-tertiary-container text-white font-headline font-bold text-[10px] uppercase tracking-widest rounded-lg active:scale-95 transition-transform"
      >
        Add to Cart
      </button>
    </motion.div>
  );
}
