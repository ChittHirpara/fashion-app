import { apiClient } from './api';
import { CartResponse } from '../types/shop';

export interface AddToCartPayload {
  productId: string;
  sku?: string;
  variantId?: string | null;
  size?: string;
  color?: string;
  quantity?: number;
}

export const cartService = {
  /**
   * Fetch authenticated user's cart and live summary from backend
   */
  async getCart(): Promise<CartResponse> {
    const response = await apiClient.get<CartResponse>('/cart');
    return response.data;
  },

  /**
   * Add variant / product to shopping bag
   */
  async addToCart(payload: AddToCartPayload): Promise<CartResponse> {
    const response = await apiClient.post<CartResponse>('/cart/items', payload);
    return response.data;
  },

  /**
   * Update item quantity in shopping bag
   */
  async updateCartItem(itemId: string, quantity: number): Promise<CartResponse> {
    const response = await apiClient.patch<CartResponse>(`/cart/items/${itemId}`, {
      quantity,
    });
    return response.data;
  },

  /**
   * Remove item from shopping bag
   */
  async removeCartItem(itemId: string): Promise<CartResponse> {
    const response = await apiClient.delete<CartResponse>(`/cart/items/${itemId}`);
    return response.data;
  },

  /**
   * Clear entire shopping bag
   */
  async clearCart(): Promise<CartResponse> {
    const response = await apiClient.delete<CartResponse>('/cart');
    return response.data;
  },

  /**
   * Merge guest items into user's cart upon login
   */
  async mergeCart(items: any[]): Promise<CartResponse> {
    const response = await apiClient.post<CartResponse>('/cart/merge', { items });
    return response.data;
  },
};
