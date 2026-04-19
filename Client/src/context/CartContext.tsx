import { createContext, useContext, useEffect, useState } from 'react';
import type { CartItem } from '../types';
import { cartApi } from '../api/api';
import { useAuth } from './AuthContext';

// Guest cart stored in localStorage
const GUEST_KEY = 'fable_guest_cart';

const loadGuest = (): CartItem[] => {
  try { return JSON.parse(localStorage.getItem(GUEST_KEY) ?? '[]'); } catch { return []; }
};
const saveGuest = (items: CartItem[]) => localStorage.setItem(GUEST_KEY, JSON.stringify(items));
const clearGuest = () => localStorage.removeItem(GUEST_KEY);

interface AddItemPayload {
  product: string;
  title: string;
  thumbnail: string;
  variant?: string;
  price: number;
  qty: number;
}

interface CartContextType {
  items: CartItem[];
  count: number;
  loading: boolean;
  addItem: (item: AddItemPayload) => Promise<void>;
  updateQty: (itemId: string, qty: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refresh: () => Promise<void>;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Sync: when user logs in, merge guest cart into server cart then clear guest
  const mergeGuestCart = async () => {
    const guest = loadGuest();
    if (!guest.length) return;
    for (const item of guest) {
      try {
        await cartApi.add({
          product: typeof item.product === 'string' ? item.product : (item.product as { _id: string })._id,
          title: item.title,
          thumbnail: item.thumbnail,
          variant: item.variant,
          price: item.price,
          qty: item.qty,
        });
      } catch { /* skip failed items */ }
    }
    clearGuest();
  };

  const refresh = async () => {
    if (!user) { setItems(loadGuest()); return; }
    try {
      const data = await cartApi.get();
      setItems(data.items ?? []);
    } catch { setItems([]); }
  };

  useEffect(() => {
    if (user) {
      mergeGuestCart().then(refresh);
    } else {
      setItems(loadGuest());
    }
  }, [user]);

  const addItem = async (payload: AddItemPayload) => {
    if (!user) {
      // Guest: store in localStorage
      const guest = loadGuest();
      const existing = guest.find(
        (i) => i.product === payload.product && i.variant === (payload.variant ?? '')
      );
      if (existing) {
        existing.qty += payload.qty;
      } else {
        guest.push({
          _id: `guest_${Date.now()}`,
          product: payload.product,
          title: payload.title,
          thumbnail: payload.thumbnail,
          variant: payload.variant ?? '',
          price: payload.price,
          qty: payload.qty,
        });
      }
      saveGuest(guest);
      setItems([...guest]);
      return;
    }
    setLoading(true);
    try {
      const data = await cartApi.add(payload);
      setItems(data.items ?? []);
    } finally { setLoading(false); }
  };

  const updateQty = async (itemId: string, qty: number) => {
    if (!user) {
      const guest = loadGuest().map((i) => i._id === itemId ? { ...i, qty } : i);
      saveGuest(guest);
      setItems(guest);
      return;
    }
    const data = await cartApi.updateQty(itemId, qty);
    setItems(data.items ?? []);
  };

  const removeItem = async (itemId: string) => {
    if (!user) {
      const guest = loadGuest().filter((i) => i._id !== itemId);
      saveGuest(guest);
      setItems(guest);
      return;
    }
    const data = await cartApi.remove(itemId);
    setItems(data.items ?? []);
  };

  const clearCart = async () => {
    if (!user) { clearGuest(); setItems([]); return; }
    await cartApi.clear();
    setItems([]);
  };

  return (
    <CartContext.Provider value={{
      items,
      count: items.reduce((s, i) => s + i.qty, 0),
      loading,
      addItem, updateQty, removeItem, clearCart, refresh,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
