/**
 * ReWear AI - E-Commerce Shopping Types
 */

export type ProductCategory =
  | 'all'
  | 'women'
  | 'men'
  | 'shoes'
  | 'accessories'
  | 'new-arrivals';

export type ProductCollection =
  | 'Everyday Essentials'
  | 'Urban Minimal'
  | 'Quiet Luxury'
  | 'Modern Classics'
  | 'Seasonal Edit';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  price: number; // in INR (₹)
  originalPrice?: number;
  category: 'women' | 'men' | 'shoes' | 'accessories' | 'new-arrivals';
  collection: ProductCollection;
  imageUrl: string;
  additionalImages?: string[];
  description: string;
  composition?: string;
  care?: string;
  sizes: string[];
  colors: ProductColor[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  matchedWardrobePieces?: string[];
}

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface WishlistItem {
  product: Product;
  addedAt: string;
}
