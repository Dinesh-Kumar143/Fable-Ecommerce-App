import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Globe } from 'lucide-react';
import { motion } from 'motion/react';
import ProfileHeader from '../components/dashboard/ProfileHeader';
import OrderCard from '../components/dashboard/OrderCard';
import SecurityPanel from '../components/dashboard/SecurityPanel';
import WishlistCard from '../components/dashboard/WishlistCard';
import EditProfileModal from '../components/dashboard/EditProfileModal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderApi, userApi } from '../api/api';
import type { Order, WishlistItem } from '../types';

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-surface-container-high rounded-xl ${className}`} />;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { addItem } = useCart();

  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingWishlist, setLoadingWishlist] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) { navigate(`/auth?redirect=/dashboard`); return; }

    orderApi.getMine()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));

    userApi.getWishlist()
      .then(setWishlist)
      .catch(() => setWishlist([]))
      .finally(() => setLoadingWishlist(false));
  }, [user, loading, navigate]);

  const handleRemoveWishlist = async (id: string) => {
    await userApi.removeFromWishlist(id);
    setWishlist((prev) => prev.filter((i) => i._id !== id));
  };

  const handleMoveToBag = async (item: WishlistItem) => {
    await addItem({
      product: item._id,
      title: item.title,
      thumbnail: item.thumbnail ?? '',
      price: item.price,
      qty: 1,
    });
    await handleRemoveWishlist(item._id);
  };

  if (loading || !user) return null;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-12">
      <ProfileHeader
        name={user.name}
        membership={user.membership.toUpperCase()}
        since="2024"
        location={user.address?.city ? `${user.address.city}, ${user.address.country ?? ''}` : 'Worldwide'}
        onEditProfile={() => setEditOpen(true)}
      />
      <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-8 bg-surface-container-lowest rounded-4xl p-8 shadow-xl shadow-on-surface/5"
        >
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-2xl font-headline font-extrabold tracking-tight">Recent Orders</h2>
            <button className="text-on-tertiary-container font-bold text-sm flex items-center gap-2 hover:underline">
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loadingOrders ? (
            <div className="space-y-6">
              {[1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 text-on-surface-variant">
              <p className="font-medium mb-3">No orders yet.</p>
              <button onClick={() => navigate('/')} className="text-on-tertiary-container font-bold text-sm hover:underline">
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.slice(0, 5).map((order) => (
                <OrderCard key={order._id} order={order} />
              ))}
            </div>
          )}
        </motion.div>

        <SecurityPanel />

        {/* Wishlist */}
        <div className="lg:col-span-12 mt-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-headline font-black tracking-tighter">Your Wishlist</h2>
              <p className="text-on-surface-variant mt-2 font-medium">Curated selections for your next archive update.</p>
            </div>
            <button className="bg-surface-container-highest text-primary px-6 py-3 rounded-full font-bold text-sm flex items-center gap-2 hover:bg-surface-dim transition-all">
              <Sparkles className="w-4 h-4" />
              Ask Fable AI
            </button>
          </div>

          {loadingWishlist ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-96" />)}
            </div>
          ) : wishlist.length === 0 ? (
            <div className="text-center py-12 text-on-surface-variant font-medium">
              Your wishlist is empty. Heart a product to save it here.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {wishlist.map((item) => (
                <WishlistCard
                  key={item._id}
                  item={item}
                  onRemove={() => handleRemoveWishlist(item._id)}
                  onMoveToBag={() => handleMoveToBag(item)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
        <span className="text-slate-500 text-[10px] font-semibold tracking-widest">© 2024 FABLE. ALL RIGHTS RESERVED.</span>
        <div className="flex items-center gap-6">
          <Globe className="w-5 h-5 text-on-surface-variant" />
          <span className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase">United Kingdom / GBP</span>
        </div>
      </div>
    </main>
  );
}
