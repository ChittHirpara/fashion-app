import { Order, OrderStatus } from './order';
import { Product, ProductVariant } from './shop';

export interface AdminRevenue {
  totalPaise: number;
  totalRupees: number;
  paidOrdersCount: number;
}

export interface AdminStats {
  products: {
    total: number;
    active: number;
    inactive: number;
  };
  orders: {
    total: number;
    pending: number;
    delivered: number;
    cancelled: number;
    byStatus: Record<string, number>;
  };
  customers: {
    total: number;
    newThisMonth: number;
  };
  inventory: {
    lowStockCount: number;
    outOfStockCount: number;
  };
  revenue: AdminRevenue;
}

export interface BestSellerProduct {
  productId: string;
  productName: string;
  productImage: string;
  totalQuantity: number;
  totalRevenuePaise: number;
  totalRevenueRupees: number;
}

export interface InventoryItem {
  variantId: string;
  sku: string;
  productId: string;
  productName: string;
  productImage: string;
  category: string;
  color: string;
  size: string;
  pricePaise: number;
  priceRupees: number;
  stock: number;
  inStock: boolean;
  isActive: boolean;
}

export interface AdminDashboardData {
  stats: AdminStats;
  recentOrders: Order[];
  lowStockItems: InventoryItem[];
  bestSellers: BestSellerProduct[];
}

export interface AdminCustomer {
  _id: string;
  fullName: string;
  email: string;
  role: 'customer' | 'admin';
  stylePreferences?: string[];
  favoriteColors?: string[];
  createdAt: string;
  totalOrders: number;
  totalSpentPaise: number;
  totalSpentRupees: number;
  lastOrderDate: string | null;
}

export interface ProductFormData {
  name: string;
  subtitle?: string;
  price: number; // in Rupees
  compareAtPrice?: number;
  category: string;
  subcategory?: string;
  gender: 'men' | 'women' | 'unisex';
  collection: string;
  imageUrl: string;
  additionalImages?: string[];
  description: string;
  composition?: string;
  material?: string;
  care?: string;
  fitInformation?: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  variants?: Partial<ProductVariant>[];
  stock?: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isActive?: boolean;
}
