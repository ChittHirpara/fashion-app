import { apiClient } from './api';
import { CreateOrderPayload, Order } from '../types/order';

export const orderService = {
  /**
   * Create new order from bag items
   */
  async createOrder(
    payload: CreateOrderPayload
  ): Promise<{ success: boolean; message: string; order: Order }> {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      order: Order;
    }>('/orders', payload);
    return response.data;
  },

  /**
   * Get authenticated user's order history
   */
  async getOrders(): Promise<{ success: boolean; count: number; orders: Order[] }> {
    const response = await apiClient.get<{
      success: boolean;
      count: number;
      orders: Order[];
    }>('/orders');
    return response.data;
  },

  /**
   * Get specific order details by ID
   */
  async getOrderById(orderId: string): Promise<{ success: boolean; order: Order }> {
    const response = await apiClient.get<{ success: boolean; order: Order }>(
      `/orders/${orderId}`
    );
    return response.data;
  },

  /**
   * Cancel an order
   */
  async cancelOrder(
    orderId: string,
    reason?: string
  ): Promise<{ success: boolean; message: string; order: Order }> {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      order: Order;
    }>(`/orders/${orderId}/cancel`, { reason });
    return response.data;
  },
};
