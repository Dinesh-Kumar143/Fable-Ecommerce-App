import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { productApi } from '../../api/api';

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

interface FilterSidebarProps {
  selectedSize?: string;
  onSizeChange?: (size: string) => void;
  selectedCategory?: string;
  onCategoryChange?: (cat: string) => void;
  search?: string;
  onSearchChange?: (s: string) => void;
}

export default function FilterSidebar({
  selectedSize = '',
  onSizeChange,
  selectedCategory = '',
  onCategoryChange,
  search = '',
  onSearchChange,
}: FilterSidebarProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    productApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  const content = (
    <div className="space-y-8">
      {/* Search */}
      <div>
        <h3 className="font-headline font-bold text-sm uppercase tracking-widest mb-4">Search</h3>
        <div className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none transition-colors px-4 py-3 rounded-xl text-sm font-medium pr-10"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/50" />
        </div>
      </div>

      {/* Category */}
      <div>
        <h3 className="font-headline font-bold text-sm uppercase tracking-widest mb-5">Category</h3>
        <ul className="space-y-3">
          <li
            onClick={() => onCategoryChange?.('')}
            className={`cursor-pointer text-sm transition-colors capitalize ${!selectedCategory ? 'text-on-tertiary-container font-semibold' : 'text-on-surface-variant hover:text-on-tertiary-container'}`}
          >
            All
          </li>
          {categories.map((cat) => (
            <li
              key={cat}
              onClick={() => onCategoryChange?.(cat)}
              className={`cursor-pointer text-sm transition-colors capitalize ${selectedCategory === cat ? 'text-on-tertiary-container font-semibold' : 'text-on-surface-variant hover:text-on-tertiary-container'}`}
            >
              {cat}
            </li>
          ))}
        </ul>
      </div>

      {/* Size */}
      <div>
        <h3 className="font-headline font-bold text-sm uppercase tracking-widest mb-5">Size</h3>
        <div className="grid grid-cols-5 gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              onClick={() => onSizeChange?.(selectedSize === size ? '' : size)}
              className={`py-2.5 text-xs font-bold transition-colors uppercase rounded-lg ${
                size === selectedSize ? 'bg-primary text-on-primary' : 'bg-surface-container-low hover:bg-surface-container-highest'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <aside className="w-full lg:w-64 shrink-0">
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="lg:hidden w-full flex items-center justify-between px-4 py-3 bg-surface-container-high/60 border border-outline-variant/30 rounded-xl text-sm font-bold mb-4"
      >
        <span className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" />
          Filters {selectedCategory && `· ${selectedCategory}`}
        </span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Mobile collapsible */}
      <div className={`lg:hidden ${open ? 'block' : 'hidden'} mb-6 p-4 bg-surface-container-lowest rounded-2xl border border-outline-variant/10`}>
        {content}
      </div>

      {/* Desktop always visible */}
      <div className="hidden lg:block">
        {content}
      </div>
    </aside>
  );
}
