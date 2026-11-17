import { apiClient } from './api';
import {
  Product,
  ProductFilterParams,
  ProductsResponse,
  CategoriesResponse,
  CategoryItem,
  ProductVariant,
  WardrobeMatchResponse,
} from '../types/shop';
import { PRODUCTS_CATALOG } from '../data/shopData';

export const productService = {
  /**
   * Fetch products catalog with dynamic filters, sorting, search & pagination
   */
  async getProducts(params: ProductFilterParams = {}): Promise<ProductsResponse> {
    try {
      const response = await apiClient.get<ProductsResponse>('/products', {
        params,
      });
      return response.data;
    } catch (error) {
      console.warn('[ProductService] Backend getProducts failed, using local catalog fallback:', error);
      let filtered = [...PRODUCTS_CATALOG];

      if (params.category && params.category !== 'all') {
        if (params.category === 'new-arrivals') {
          filtered = filtered.filter((p) => p.isNewArrival);
        } else if (params.category === 'clothing') {
          filtered = filtered.filter((p) => ['women', 'men', 'clothing'].includes(p.category));
        } else {
          filtered = filtered.filter((p) => p.category === params.category);
        }
      }

      if (params.search || params.q) {
        const queryStr = (params.search || params.q || '').toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(queryStr) ||
            p.description.toLowerCase().includes(queryStr)
        );
      }

      if (params.sort === 'price_asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (params.sort === 'price_desc') {
        filtered.sort((a, b) => b.price - a.price);
      }

      const page = params.page || 1;
      const limit = params.limit || 12;
      const start = (page - 1) * limit;
      const sliced = filtered.slice(start, start + limit);

      return {
        success: true,
        count: sliced.length,
        total: filtered.length,
        page,
        totalPages: Math.ceil(filtered.length / limit) || 1,
        hasMore: start + limit < filtered.length,
        products: sliced,
      };
    }
  },

  /**
   * Fetch product details by ID or Slug
   */
  async getProductById(idOrSlug: string): Promise<Product | null> {
    try {
      const response = await apiClient.get<{ success: boolean; product: Product }>(
        `/products/${idOrSlug}`
      );
      return response.data.product;
    } catch (error) {
      console.warn(`[ProductService] Failed to fetch product ${idOrSlug}, using local fallback:`, error);
      const fallback = PRODUCTS_CATALOG.find(
        (p) => p.id === idOrSlug || p.slug === idOrSlug
      );
      return fallback || null;
    }
  },

  /**
   * Fetch related atelier pieces
   */
  async getRelatedProducts(idOrSlug: string, limit = 4): Promise<Product[]> {
    try {
      const response = await apiClient.get<{ success: boolean; products: Product[] }>(
        `/products/${idOrSlug}/related`,
        { params: { limit } }
      );
      return response.data.products || [];
    } catch (error) {
      console.warn(`[ProductService] Failed to fetch related products for ${idOrSlug}:`, error);
      return PRODUCTS_CATALOG.filter((p) => p.id !== idOrSlug && p.slug !== idOrSlug).slice(0, limit);
    }
  },

  /**
   * Fetch discrete product variants
   */
  async getProductVariants(idOrSlug: string): Promise<ProductVariant[]> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        variants: ProductVariant[];
      }>(`/products/${idOrSlug}/variants`);
      return response.data.variants || [];
    } catch (error) {
      console.warn(`[ProductService] Failed to fetch variants for ${idOrSlug}:`, error);
      return [];
    }
  },

  /**
   * Assess AI Wardrobe compatibility with user's actual digital wardrobe
   */
  async matchWardrobe(idOrSlug: string): Promise<WardrobeMatchResponse> {
    try {
      const response = await apiClient.post<WardrobeMatchResponse>(
        `/products/${idOrSlug}/wardrobe-match`
      );
      return response.data;
    } catch (error: any) {
      console.warn(`[ProductService] Wardrobe match failed for ${idOrSlug}:`, error);
      return {
        success: false,
        hasWardrobe: false,
        productId: idOrSlug,
        productName: '',
        compatibleItems: [],
        possibleOutfitCount: 0,
        stylingSuggestions: [],
        message: 'Could not connect to digital wardrobe.',
      };
    }
  },

  /**
   * Fetch dynamic authoritative category configuration with live product counts
   */
  async getCategories(): Promise<CategoryItem[]> {
    try {
      const response = await apiClient.get<CategoriesResponse>('/products/categories');
      return response.data.categories;
    } catch (error) {
      console.warn('[ProductService] Failed to fetch categories, using fallback:', error);
      return [
        { id: 'all', name: 'All', slug: 'all', count: PRODUCTS_CATALOG.length, subcategories: [] },
        { id: 'new-arrivals', name: 'New Arrivals', slug: 'new-arrivals', count: 8, subcategories: [] },
        { id: 'clothing', name: 'Clothing', slug: 'clothing', count: 12, subcategories: [] },
        { id: 'shoes', name: 'Shoes', slug: 'shoes', count: 4, subcategories: [] },
        { id: 'accessories', name: 'Accessories', slug: 'accessories', count: 4, subcategories: [] },
      ];
    }
  },

  /**
   * Search products with debouncing and keyword suggestions
   */
  async searchProducts(
    q: string,
    limit = 12
  ): Promise<{ products: Product[]; suggestions: string[]; total: number }> {
    try {
      const response = await apiClient.get<{
        success: boolean;
        total: number;
        suggestions: string[];
        products: Product[];
      }>('/products/search', {
        params: { q, limit },
      });
      return {
        products: response.data.products || [],
        suggestions: response.data.suggestions || [],
        total: response.data.total || 0,
      };
    } catch (error) {
      console.warn('[ProductService] Search failed, falling back to local filter:', error);
      const term = q.toLowerCase();
      const matched = PRODUCTS_CATALOG.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term)
      );
      return {
        products: matched.slice(0, limit),
        suggestions: ['Blazer', 'Cashmere', 'Trousers'],
        total: matched.length,
      };
    }
  },

  /**
   * Get featured products for homepage and curations
   */
  async getFeaturedProducts(limit = 8): Promise<Product[]> {
    try {
      const response = await apiClient.get<{ success: boolean; products: Product[] }>(
        '/products/featured',
        { params: { limit } }
      );
      return response.data.products;
    } catch (error) {
      console.warn('[ProductService] Featured query failed, using local fallback:', error);
      return PRODUCTS_CATALOG.filter((p) => p.isBestSeller || p.isNewArrival).slice(0, limit);
    }
  },

  /**
   * Get new arrivals
   */
  async getNewArrivals(limit = 8): Promise<Product[]> {
    try {
      const response = await apiClient.get<{ success: boolean; products: Product[] }>(
        '/products/new-arrivals',
        { params: { limit } }
      );
      return response.data.products;
    } catch (error) {
      console.warn('[ProductService] New arrivals query failed, using local fallback:', error);
      return PRODUCTS_CATALOG.filter((p) => p.isNewArrival).slice(0, limit);
    }
  },
};
