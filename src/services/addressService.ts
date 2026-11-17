import { apiClient } from './api';
import { Address } from '../types/order';

export const addressService = {
  /**
   * Get user's saved addresses
   */
  async getAddresses(): Promise<{ success: boolean; addresses: Address[] }> {
    const response = await apiClient.get<{ success: boolean; addresses: Address[] }>(
      '/users/addresses'
    );
    return response.data;
  },

  /**
   * Add a new delivery address
   */
  async addAddress(
    address: Omit<Address, '_id'>
  ): Promise<{ success: boolean; message: string; address: Address; addresses: Address[] }> {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      address: Address;
      addresses: Address[];
    }>('/users/addresses', address);
    return response.data;
  },

  /**
   * Update existing address
   */
  async updateAddress(
    addressId: string,
    address: Partial<Address>
  ): Promise<{ success: boolean; message: string; address: Address; addresses: Address[] }> {
    const response = await apiClient.put<{
      success: boolean;
      message: string;
      address: Address;
      addresses: Address[];
    }>(`/users/addresses/${addressId}`, address);
    return response.data;
  },

  /**
   * Delete address
   */
  async deleteAddress(
    addressId: string
  ): Promise<{ success: boolean; message: string; addresses: Address[] }> {
    const response = await apiClient.delete<{
      success: boolean;
      message: string;
      addresses: Address[];
    }>(`/users/addresses/${addressId}`);
    return response.data;
  },

  /**
   * Set address as default
   */
  async setDefaultAddress(
    addressId: string
  ): Promise<{ success: boolean; message: string; addresses: Address[] }> {
    const response = await apiClient.patch<{
      success: boolean;
      message: string;
      addresses: Address[];
    }>(`/users/addresses/${addressId}/default`);
    return response.data;
  },
};
