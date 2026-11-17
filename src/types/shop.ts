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

export interface ProductVariant {
  id?: string;
  sku: string;
  color: string;
  colorCode: string;
  size: string;
  price: number;
  priceInPaise?: number;
  compareAtPrice?: number | null;
  compareAtPriceInPaise?: number | null;
  stock: number;
  inStock: boolean;
  images: string[];
  isActive?: boolean;
}

export interface SizeGuideItem {
  size: string;
  bustChest?: string;
  waist?: string;
  hip?: string;
  length?: string;
  sleeve?: string;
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
  material?: string;
  care?: string;
  careInstructions?: string;
  fitInformation?: string;
  sizeGuide?: SizeGuideItem[];
  details?: string[];
  sizes: string[];
  colors: ProductColor[];
  variants?: ProductVariant[];
  stock?: number;
  inStock?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  isActive?: boolean;
  matchedWardrobePieces?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CompatibleWardrobeItem {
  clothingItemId: string;
  name: string;
  category: string;
  subcategory?: string;
  imageUrl: string;
  primaryColor: string;
  colorMatches?: boolean;
  reason: string;
}

export interface WardrobeMatchResponse {
  success: boolean;
  hasWardrobe: boolean;
  productId: string;
  productName: string;
  compatibleItems: CompatibleWardrobeItem[];
  possibleOutfitCount: number;
  stylingSuggestions: string[];
  message?: string;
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
  _id?: string;
  id?: string;
  product: Product;
  size: string;
  color: string;
  quantity: number;
  sku: string;
  variantId?: string | null;
  price?: number;
  priceInPaise?: number;
  subtotal?: number;
  subtotalInPaise?: number;
  availableStock?: number;
  isOutOfStock?: boolean;
  exceedsStock?: boolean;
  addedAt?: string;
}

export interface CartSummary {
  subtotal: number;
  subtotalInPaise: number;
  deliveryFee: number;
  deliveryFeeInPaise: number;
  isDeliveryFree: boolean;
  freeDeliveryThreshold: number;
  freeDeliveryThresholdInPaise: number;
  discount: number;
  discountInPaise: number;
  total: number;
  totalInPaise: number;
  itemCount: number;
  warnings: string[];
}

export interface CartResponse {
  success: boolean;
  message?: string;
  cart: {
    _id?: string;
    items: CartItem[];
    summary: CartSummary;
    updatedAt?: string;
  };
}

export interface WishlistItem {
  _id?: string;
  product: Product;
  isAvailable?: boolean;
  addedAt?: string;
}

export interface WishlistResponse {
  success: boolean;
  count: number;
  isAdded?: boolean;
  message?: string;
  items: WishlistItem[];
}
