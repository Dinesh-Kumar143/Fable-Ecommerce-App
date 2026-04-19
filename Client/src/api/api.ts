import axios from 'axios';
import type { User, AuthResponse, Product, CartItem, Order, WishlistItem, ShippingAddress } from '../types';

// ── Axios instance ────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  withCredentials: true, // send httpOnly cookies on every request
  headers: { 'Content-Type': 'application/json' },
});

// ── Response interceptor: unwrap data, normalise errors ──────────────────────
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const message =
      error.response?.data?.message ??
      error.response?.data?.errors?.[0]?.msg ??
      'Backend Data connection error';
    return Promise.reject(new Error(message));
  }
);

// ── AUTH ─────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (name: string, email: string, password: string) =>
    api.post<AuthResponse>('/auth/register', { name, email, password }).then((r) => r.data),

  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }).then((r) => r.data),

  logout: () =>
    api.post('/auth/logout').then((r) => r.data),

  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/auth/forgot-password', { email }).then((r) => r.data),

  verifyOtp: (email: string, otp: string) =>
    api.post<{ resetToken: string }>('/auth/verify-otp', { email, otp }).then((r) => r.data),

  resetPassword: (resetToken: string, newPassword: string) =>
    api.post<{ message: string }>('/auth/reset-password', { resetToken, newPassword }).then((r) => r.data),
};

// ── USERS ─────────────────────────────────────────────────────────────────────
export interface UserWithStats extends User {
  orderCount: number;
  totalRevenue: number;
}

export const userApi = {
  getProfile: () =>
    api.get<User>('/users/profile').then((r) => r.data),

  updateProfile: (data: Partial<Pick<User, 'name' | 'email' | 'avatar'>> & { address?: object }) =>
    api.put<User>('/users/profile', data).then((r) => r.data),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/users/password', { currentPassword, newPassword }).then((r) => r.data),

  getWishlist: () =>
    api.get<WishlistItem[]>('/users/wishlist').then((r) => r.data),

  addToWishlist: (productId: string) =>
    api.post<WishlistItem[]>('/users/wishlist', { productId }).then((r) => r.data),

  removeFromWishlist: (productId: string) =>
    api.delete<WishlistItem[]>(`/users/wishlist/${productId}`).then((r) => r.data),

  // Admin
  getAllWithStats: () =>
    api.get<UserWithStats[]>('/users/stats').then((r) => r.data),

  updateRole: (id: string, role: 'user' | 'admin') =>
    api.put<User>(`/users/${id}/role`, { role }).then((r) => r.data),

  deleteUser: (id: string) =>
    api.delete(`/users/${id}`).then((r) => r.data),
};

// ── PRODUCTS ──────────────────────────────────────────────────────────────────
export interface ProductsQuery {
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  tag?: string;
  search?: string;
  availabilityStatus?: string;
  page?: number;
  limit?: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  pages: number;
}

export const productApi = {
  getAll: (params?: ProductsQuery, signal?: AbortSignal) =>
    api.get<ProductsResponse>('/products', { params, signal }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Product>(`/products/${id}`).then((r) => r.data),

  getCategories: () =>
    api.get<string[]>('/products/categories').then((r) => r.data),

  // Admin
  getAllAdmin: (params?: ProductsQuery, signal?: AbortSignal) =>
    api.get<ProductsResponse>('/products/admin/all', { params, signal }).then((r) => r.data),

  create: (data: Partial<Product>) =>
    api.post<Product>('/products', data).then((r) => r.data),

  update: (id: string, data: Partial<Product>) =>
    api.put<Product>(`/products/${id}`, data).then((r) => r.data),

  toggleArchive: (id: string) =>
    api.patch<{ archived: boolean; message: string }>(`/products/${id}/archive`).then((r) => r.data),

  remove: (id: string) =>
    api.delete(`/products/${id}`).then((r) => r.data),
};

// ── CART ──────────────────────────────────────────────────────────────────────
export interface CartResponse {
  items: CartItem[];
}

export const cartApi = {
  get: () =>
    api.get<{ items: CartItem[] }>('/cart').then((r) => r.data),

  add: (item: { product: string; title: string; thumbnail: string; variant?: string; price: number; qty: number }) =>
    api.post<{ items: CartItem[] }>('/cart', item).then((r) => r.data),

  updateQty: (itemId: string, qty: number) =>
    api.put<{ items: CartItem[] }>(`/cart/${itemId}`, { qty }).then((r) => r.data),

  remove: (itemId: string) =>
    api.delete<{ items: CartItem[] }>(`/cart/${itemId}`).then((r) => r.data),

  clear: () =>
    api.delete('/cart/clear').then((r) => r.data),
};

// ── ORDERS ────────────────────────────────────────────────────────────────────
export interface CreateOrderPayload {
  items: { product: string; qty: number; variant?: string }[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
}

export const orderApi = {
  create: (payload: CreateOrderPayload) =>
    api.post<Order>('/orders', payload).then((r) => r.data),

  getMine: () =>
    api.get<Order[]>('/orders/mine').then((r) => r.data),

  getById: (id: string) =>
    api.get<Order>(`/orders/${id}`).then((r) => r.data),

  // Admin
  getAll: () =>
    api.get<Order[]>('/orders').then((r) => r.data),

  updateStatus: (id: string, status: string, progress?: number, estimatedDelivery?: string) =>
    api.put<Order>(`/orders/${id}/status`, { status, progress, estimatedDelivery }).then((r) => r.data),
};

export default api;
