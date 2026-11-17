/**
 * ReWear AI - E-Commerce Shopping Types
 */

export type ProductCategory =
  | 'all'
  | 'new-arrivals'
  | 'clothing'
  | 'women'
  | 'men'
  | 'shoes'
  | 'accessories';

export type ProductSubcategory =
  | 't-shirts'
  | 'shirts'
  | 'trousers'
  | 'jeans'
  | 'jackets'
  | 'dresses'
  | 'skirts'
  | 'sneakers'
  | 'formal-shoes'
  | 'bags'
  | 'accessories';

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
  _id?: string;
  slug?: string;
  name: string;
  subtitle?: string;
  price: number; // in INR (₹)
  priceInPaise?: number;
  originalPrice?: number;
  compareAtPrice?: number;
  compareAtPriceInPaise?: number;
  category: ProductCategory | string;
  subcategory?: ProductSubcategory | string;
  gender?: 'men' | 'women' | 'unisex';
  collection: ProductCollection | string;
  imageUrl: string;
  images?: string[];
  additionalImages?: string[];
  description: string;
  composition?: string;
  care?: string;
  sizes: string[];
  colors: ProductColor[];
  stock?: number;
  inStock?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  matchedWardrobePieces?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SubcategoryItem {
  id: string;
  name: string;
  slug: string;
  count?: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  count?: number;
  subcategories: SubcategoryItem[];
}

export type ProductSortOption =
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'featured';

export interface ProductFilterParams {
  category?: string;
  subcategory?: string;
  gender?: 'men' | 'women' | 'unisex' | 'all';
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  inStock?: boolean;
  sort?: ProductSortOption;
  search?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface ProductsResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
  products: Product[];
}

export interface CategoriesResponse {
  success: boolean;
  totalActiveProducts: number;
  categories: CategoryItem[];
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
