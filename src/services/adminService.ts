import { apiClient } from './api';
import {
  AdminDashboardData,
  AdminCustomer,
  InventoryItem,
  ProductFormData,
} from '../types/admin';
import { Order, OrderStatus } from '../types/order';
import { Product } from '../types/shop';

export const adminService = {
  /**
   * Fetch overview stats, KPIs, recent orders, and inventory alerts
   */
  async getDashboard(): Promise<AdminDashboardData> {
    const response = await apiClient.get<{ success: boolean; data: AdminDashboardData }>(
      '/api/admin/dashboard'
    );
    return response.data.data;
  },

  /**
   * Fetch paginated products for admin management
   */
  async getProducts(params?: {
    search?: string;
    category?: string;
    isActive?: boolean | string;
    page?: number;
    limit?: number;
  }): Promise<{ products: Product[]; total: number; page: number; totalPages: number }> {
    const response = await apiClient.get<{
      success: boolean;
      products: Product[];
      total: number;
      page: number;
      totalPages: number;
    }>('/api/admin/products', { params });
    return response.data;
  },

  /**
   * Create a new product with variants
   */
  async createProduct(productData: ProductFormData): Promise<Product> {
    const response = await apiClient.post<{
      success: boolean;
      message: string;
      product: Product;
    }>('/api/admin/products', productData);
    return response.data.product;
  },

  /**
   * Update an existing product
   */
  async updateProduct(id: string, productData: Partial<ProductFormData>): Promise<Product> {
    const response = await apiClient.patch<{
      success: boolean;
      message: string;
      product: Product;
    }>(`/api/admin/products/${id}`, productData);
    return response.data.product;
  },

  /**
   * Soft-deactivate or delete a product
   */
  async deleteProduct(id: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete<{ success: boolean; message: string }>(
      `/api/admin/products/${id}`
    );
    return response.data;
  },

  /**
   * Fetch inventory items with stock levels
   */
  async getInventory(params?: {
    search?: string;
    lowStockOnly?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{
    inventory: InventoryItem[];
    count: number;
    lowStockCount: number;
    outOfStockCount: number;
  }> {
    const response = await apiClient.get<{
      success: boolean;
      inventory: InventoryItem[];
      count: number;
      lowStockCount: number;
      outOfStockCount: number;
    }>('/api/admin/inventory', { params });
    return response.data;
  },

  /**
   * Update variant stock count
   */
  async updateInventoryStock(
    variantId: string,
    stock: number,
    price?: number
  ): Promise<{ success: boolean; message: string; totalProductStock: number }> {
    const response = await apiClient.patch<{
      success: boolean;
      message: string;
      totalProductStock: number;
    }>(`/api/admin/inventory/${variantId}`, { stock, price });
    return response.data;
  },

  /**
   * Fetch paginated orders for fulfillment management
   */
  async getOrders(params?: {
    status?: string;
    paymentStatus?: string;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ orders: Order[]; total: number; page: number; totalPages: number }> {
    const response = await apiClient.get<{
      success: boolean;
      orders: Order[];
      total: number;
      page: number;
      totalPages: number;
    }>('/api/admin/orders', { params });
    return response.data;
  },

  /**
   * Advance order fulfillment status
   */
  async updateOrderStatus(
    orderId: string,
    orderStatus: OrderStatus,
    cancellationReason?: string
  ): Promise<Order> {
    const response = await apiClient.patch<{
      success: boolean;
      message: string;
      order: Order;
    }>(`/api/admin/orders/${orderId}/status`, { orderStatus, cancellationReason });
    return response.data.order;
  },

  /**
   * Fetch registered customers with verified spending
   */
  async getCustomers(params?: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ customers: AdminCustomer[]; total: number; page: number; totalPages: number }> {
    const response = await apiClient.get<{
      success: boolean;
      customers: AdminCustomer[];
      total: number;
      page: number;
      totalPages: number;
    }>('/api/admin/customers', { params });
    return response.data;
  },
};
