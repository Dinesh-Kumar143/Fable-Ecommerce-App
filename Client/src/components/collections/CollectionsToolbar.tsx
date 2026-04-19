import { Grid, LayoutList, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export type SortOption = 'popular' | 'price_asc' | 'price_desc' | 'newest' | 'rating';

const SORT_LABELS: Record<SortOption, string> = {
  popular:    'Popular',
  price_asc:  'Price: Low to High',
  price_desc: 'Price: High to Low',
  newest:     'Newest',
  rating:     'Top Rated',
};

interface CollectionsToolbarProps {
  view: 'grid' | 'list';
  onViewChange: (view: 'grid' | 'list') => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export default function CollectionsToolbar({ view, onViewChange, sort, onSortChange }: CollectionsToolbarProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between mb-10 bg-surface-container-low/30 px-6 py-4 rounded-xl">
      {/* Sort dropdown */}
      <div className="relative mb-4 sm:mb-0" ref={ref}>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider hover:text-on-tertiary-container transition-colors"
        >
          <span>Sort: {SORT_LABELS[sort]}</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>

        {open && (
          <div className="absolute top-full left-0 mt-2 w-52 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/10 z-20 overflow-hidden">
            {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
              <button
                key={key}
                onClick={() => { onSortChange(key); setOpen(false); }}
                className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors hover:bg-surface-container-low ${
                  sort === key ? 'text-on-tertiary-container font-semibold bg-surface-container-low' : 'text-on-surface-variant'
                }`}
              >
                {SORT_LABELS[key]}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* View toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onViewChange('grid')}
          className={`p-2 rounded-lg transition-colors ${view === 'grid' ? 'text-primary bg-surface-container-high' : 'text-outline hover:text-primary'}`}
        >
          <Grid className="w-5 h-5" />
        </button>
        <button
          onClick={() => onViewChange('list')}
          className={`p-2 rounded-lg transition-colors ${view === 'list' ? 'text-primary bg-surface-container-high' : 'text-outline hover:text-primary'}`}
        >
          <LayoutList className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
