export interface Product {
  _id: string;
  title: string;
  category: string;
  price: number;
  thumbnail?: string;
  images?: string[];
  availabilityStatus?: 'In Stock' | 'Low Stock' | 'Out of Stock';
  discountPercentage?: number;
  rating?: number;
  stock?: number;
  brand?: string;
  tags?: string[];
  description?: string;
  archived?: boolean;
  sku?: string;
  weight?: number;
  warrantyInformation?: string;
  shippingInformation?: string;
  returnPolicy?: string;
  minimumOrderQuantity?: number;
}

export interface CartItem {
  _id: string;
  product: string | Product;
  title: string;
  variant: string;
  price: number;
  qty: number;
  thumbnail: string;
}

export interface Order {
  _id: string;
  user?: { name: string; email: string } | string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  status: 'pending' | 'processing' | 'in_transit' | 'delivered' | 'cancelled';
  progress: number;
  estimatedDelivery?: string;
  createdAt: string;
}

export interface WishlistItem {
  _id: string;
  title: string;
  category: string;
  price: number;
  thumbnail?: string;
  availabilityStatus?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  membership: 'standard' | 'pro';
  avatar: string;
  address?: {
    street?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
}

export interface AuthResponse {
  user: User;
}

export interface ApiError {
  message: string;
  errors?: { msg: string; path: string }[];
}

export interface ShippingAddress {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
}

