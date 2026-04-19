import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterSidebar from '../components/collections/FilterSidebar';
import CollectionsToolbar from '../components/collections/CollectionsToolbar';
import type { SortOption } from '../components/collections/CollectionsToolbar';
import ProductCard from '../components/collections/ProductCard';
import Pagination from '../components/collections/Pagination';
import { productApi, userApi } from '../api/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types';

// Skeleton card for loading state
function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-3/4 bg-surface-container-high rounded-xl mb-6" />
      <div className="h-3 bg-surface-container-high rounded w-1/3 mb-2" />
      <div className="h-5 bg-surface-container-high rounded w-2/3" />
    </div>
  );
}

export default function CollectionsPage() {
  const { addItem } = useCart();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [wishlist, setWishlist] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    userApi.getWishlist().then((items) => setWishlist(new Set(items.map((i) => i._id)))).catch(() => {});
  }, [user]);

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<SortOption>(() =>
    (searchParams.get('sort') as SortOption) ?? 'popular'
  );
  const [page, setPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [search, setSearch] = useState('');

  const abortRef = useRef<AbortController | null>(null);

  const fetchProducts = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError('');
    try {
      const data = await productApi.getAll(
        {
          page,
          limit: 12,
          ...(selectedCategory && { category: selectedCategory }),
          ...(search && { search }),
        },
        controller.signal,
      );
      setProducts(data.products);
      setTotal(data.total);
      setPages(data.pages);
      setLoading(false);
    } catch (err) {
      if (err instanceof Error && err.name === 'CanceledError') return;
      setError(err instanceof Error ? err.message : 'Failed to load products');
      setLoading(false);
    }
  }, [page, selectedCategory, search]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleWishlist = async (product: Product) => {
    if (!user) return;
    const inWishlist = wishlist.has(product._id);
    try {
      if (inWishlist) {
        await userApi.removeFromWishlist(product._id);
        setWishlist((prev) => { const s = new Set(prev); s.delete(product._id); return s; });
      } else {
        await userApi.addToWishlist(product._id);
        setWishlist((prev) => new Set(prev).add(product._id));
      }
    } catch {}
  };

  const handleAddToCart = async (product: Product) => {
    await addItem({
      product: product._id,
      title: product.title,
      thumbnail: product.thumbnail ?? '',
      price: product.price,
      qty: 1,
    });
  };

  const handlePageChange = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sortedProducts = useMemo(() => {
    const arr = [...products];
    switch (sort) {
      case 'price_asc':  return arr.sort((a, b) => a.price - b.price);
      case 'price_desc': return arr.sort((a, b) => b.price - a.price);
      case 'rating':     return arr.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      case 'newest':     return arr.reverse();
      default:           return arr;
    }
  }, [products, sort]);

  return (
    <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-8 pt-8 md:pt-12 pb-24">
      <div className="mb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-on-tertiary-container font-label text-xs uppercase tracking-widest font-semibold mb-4 block">
              Archive 2024
            </span>
            <h1 className="text-5xl md:text-7xl font-headline font-extrabold tracking-tighter text-primary leading-none">
              YOUR DAILY <span className="text-on-surface-variant font-light italic">Ritual</span>
            </h1>
          </div>
          <span className="text-on-surface-variant text-sm font-medium">
            {loading ? '...' : `${total} Curated Items`}
          </span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-16">
        <FilterSidebar
          selectedSize={selectedSize}
          onSizeChange={setSelectedSize}
          selectedCategory={selectedCategory}
          onCategoryChange={(cat) => { setSelectedCategory(cat); setPage(1); }}
          search={search}
          onSearchChange={(s) => { setSearch(s); setPage(1); }}
        />

        <div className="flex-1">
          <CollectionsToolbar view={view} onViewChange={setView} sort={sort} onSortChange={(s) => { setSort(s); setPage(1); }} />

          {error && (
            <div className="text-error text-sm font-semibold bg-error-container/30 px-4 py-3 rounded-xl mb-8">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-y-16 gap-x-8">
            {loading
              ? Array.from({ length: 12 }).map((_, i) => <ProductSkeleton key={i} />)
              : sortedProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    onWishlist={handleWishlist}
                    wishlisted={wishlist.has(product._id)}
                  />
                ))
            }
          </div>

          {!loading && products.length === 0 && !error && (
            <div className="text-center py-24 text-on-surface-variant font-medium">
              No products found.
            </div>
          )}

          {!loading && pages > 1 && (
            <Pagination currentPage={page} totalPages={pages} onPageChange={handlePageChange} />
          )}
        </div>
      </div>
    </main>
  );
}
