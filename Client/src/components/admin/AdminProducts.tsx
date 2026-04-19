import { useEffect, useState, useCallback, useRef } from 'react';
import { productApi } from '../../api/api';
import type { Product } from '../../types';
import { Pencil, Trash2, Archive, ArchiveRestore, Search } from 'lucide-react';

interface Props { onEdit: (p: Product) => void; }

const STATUS_COLORS: Record<string, string> = {
  'In Stock':     'bg-green-100 text-green-700',
  'Low Stock':    'bg-yellow-100 text-yellow-700',
  'Out of Stock': 'bg-red-100 text-red-700',
};

export default function AdminProducts({ onEdit }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const abortRef = useRef<AbortController | null>(null);

  const fetch = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const data = await productApi.getAllAdmin({ page, limit: 20, search: search || undefined }, controller.signal);
      setProducts(data.products);
      setTotal(data.total);
      setLoading(false);
    } catch (err) {
      if (err instanceof Error && err.name === 'CanceledError') return;
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetch(); }, [fetch]);

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this product?')) return;
    await productApi.remove(id);
    fetch();
  };

  const handleArchive = async (id: string) => {
    await productApi.toggleArchive(id);
    fetch();
  };

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-headline font-extrabold tracking-tight">Products</h2>
          <p className="text-on-surface-variant text-sm mt-1">{total} total items</p>
        </div>
        <div className="relative w-full sm:w-64">
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="w-full bg-surface-container-high/60 border border-outline-variant/30 focus:border-on-tertiary-container outline-none px-4 py-2.5 rounded-xl text-sm pr-10"
          />
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant/50" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 bg-surface-container-high rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-surface-container-lowest rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-outline-variant/10 text-left">
                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Product</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Category</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Price</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Discount</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Stock</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Status</th>
                    <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/10">
                  {products.map((p) => {
                    const effectivePrice = p.price * (1 - (p.discountPercentage ?? 0) / 100);
                    return (
                      <tr key={p._id} className={`hover:bg-surface-container-low/50 transition-colors ${p.archived ? 'opacity-50' : ''}`}>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
                              {p.thumbnail && <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />}
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-primary line-clamp-1">{p.title}</p>
                              {p.archived && <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">Archived</span>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-on-surface-variant capitalize">{p.category}</td>
                        <td className="px-4 py-4">
                          <p className="font-bold text-sm">${effectivePrice.toFixed(2)}</p>
                          {(p.discountPercentage ?? 0) > 0 && (
                            <p className="text-[10px] text-on-surface-variant line-through">${p.price.toFixed(2)}</p>
                          )}
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold text-on-tertiary-container">
                          {p.discountPercentage ? `${p.discountPercentage}%` : '—'}
                        </td>
                        <td className="px-4 py-4 text-sm font-semibold">{p.stock ?? 0}</td>
                        <td className="px-4 py-4">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${STATUS_COLORS[p.availabilityStatus ?? 'In Stock'] ?? 'bg-surface-container-high text-on-surface-variant'}`}>
                            {p.availabilityStatus ?? 'In Stock'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <button onClick={() => onEdit(p)} className="p-2 rounded-lg hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-primary">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleArchive(p._id)} className="p-2 rounded-lg hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-on-tertiary-container" title={p.archived ? 'Restore' : 'Archive'}>
                              {p.archived ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                            </button>
                            <button onClick={() => handleDelete(p._id)} className="p-2 rounded-lg hover:bg-error/10 transition-colors text-on-surface-variant hover:text-error">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {products.map((p) => {
              const effectivePrice = p.price * (1 - (p.discountPercentage ?? 0) / 100);
              return (
                <div key={p._id} className={`bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/10 ${p.archived ? 'opacity-50' : ''}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-container-high shrink-0">
                      {p.thumbnail && <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-primary truncate">{p.title}</p>
                      <p className="text-xs text-on-surface-variant capitalize">{p.category}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${STATUS_COLORS[p.availabilityStatus ?? 'In Stock'] ?? 'bg-surface-container-high text-on-surface-variant'}`}>
                      {p.availabilityStatus ?? 'In Stock'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm">
                      <span className="font-bold">${effectivePrice.toFixed(2)}</span>
                      {(p.discountPercentage ?? 0) > 0 && (
                        <span className="text-on-tertiary-container font-semibold text-xs">{p.discountPercentage}% off</span>
                      )}
                      <span className="text-on-surface-variant">Stock: {p.stock ?? 0}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => onEdit(p)} className="p-2 rounded-lg hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-primary">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleArchive(p._id)} className="p-2 rounded-lg hover:bg-surface-container-high transition-colors text-on-surface-variant hover:text-on-tertiary-container">
                        {p.archived ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="p-2 rounded-lg hover:bg-error/10 transition-colors text-on-surface-variant hover:text-error">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Pagination */}
      {total > 20 && (
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {Array.from({ length: Math.ceil(total / 20) }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-bold transition-colors ${page === p ? 'bg-primary text-on-primary' : 'bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
