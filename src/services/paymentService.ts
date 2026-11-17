import { apiClient } from './api';
import { RazorpayOrderResponse, VerifyPaymentPayload, Order, PaymentMethod } from '../types/order';

export const paymentService = {
  /**
   * Create Razorpay / Demo payment order
   */
  async createPaymentOrder(
    orderId: string,
    paymentMethod: PaymentMethod = 'razorpay'
  ): Promise<RazorpayOrderResponse> {
    const response = await apiClient.post<RazorpayOrderResponse>(
      '/payments/create-order',
      {
        orderId,
        paymentMethod,
      }
    );
    return response.data;
  },

  /**
   * Verify Razorpay signature or Demo instant simulation
   */
  async verifyPayment(
    payload: VerifyPaymentPayload
  ): Promise<{ success: boolean; message: string; order: Order; alreadyProcessed?: boolean }> {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      order: Order;
      alreadyProcessed?: boolean;
    }>('/payments/verify', payload);
    return response.data;
  },
};
