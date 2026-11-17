import { apiClient } from './api';
import { WishlistResponse } from '../types/shop';

export const wishlistService = {
  /**
   * Get authenticated user's wishlist from backend
   */
  async getWishlist(): Promise<WishlistResponse> {
    const response = await apiClient.get<WishlistResponse>('/wishlist');
    return response.data;
  },

  /**
   * Add a product to the authenticated user's wishlist
   */
  async addToWishlist(productId: string): Promise<WishlistResponse> {
    const response = await apiClient.post<WishlistResponse>(`/wishlist/${productId}`);
    return response.data;
  },

  /**
   * Remove a product from the authenticated user's wishlist
   */
  async removeFromWishlist(
    productId: string
  ): Promise<{ success: boolean; message: string; count: number }> {
    const response = await apiClient.delete<{
      success: boolean;
      message: string;
      count: number;
    }>(`/wishlist/${productId}`);
    return response.data;
  },

  /**
   * Clear all items from the wishlist
   */
  async clearWishlist(): Promise<{ success: boolean; message: string; count: number }> {
    const response = await apiClient.delete<{
      success: boolean;
      message: string;
      count: number;
    }>('/wishlist');
    return response.data;
  },
};
