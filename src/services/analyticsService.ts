import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import {
  AnalyticsOverview,
  CategoryAnalyticItem,
  RankedClothingItem,
  MonthlyActivityItem,
} from '../types/analytics';

/**
 * Fetch high-level wardrobe metrics & factual editorial insights
 */
export async function apiGetAnalyticsOverview(): Promise<{
  success: boolean;
  overview: AnalyticsOverview;
}> {
  const response = await apiClient.get<{
    success: boolean;
    overview: AnalyticsOverview;
  }>(API_CONFIG.ENDPOINTS.ANALYTICS.OVERVIEW);
  return response.data;
}

/**
 * Fetch category distribution and wear utilization
 */
export async function apiGetCategoryAnalytics(): Promise<{
  success: boolean;
  totalItems: number;
  categories: CategoryAnalyticItem[];
}> {
  const response = await apiClient.get<{
    success: boolean;
    totalItems: number;
    categories: CategoryAnalyticItem[];
  }>(API_CONFIG.ENDPOINTS.ANALYTICS.CATEGORIES);
  return response.data;
}

/**
 * Fetch most worn pieces in wardrobe
 */
export async function apiGetMostWornClothing(
  limit = 5
): Promise<{ success: boolean; count: number; items: RankedClothingItem[] }> {
  const response = await apiClient.get<{
    success: boolean;
    count: number;
    items: RankedClothingItem[];
  }>(API_CONFIG.ENDPOINTS.ANALYTICS.MOST_WORN, {
    params: { limit },
  });
  return response.data;
}

/**
 * Fetch least worn / unworn pieces (great for capsule rediscovery)
 */
export async function apiGetLeastWornClothing(
  limit = 5
): Promise<{ success: boolean; count: number; items: RankedClothingItem[] }> {
  const response = await apiClient.get<{
    success: boolean;
    count: number;
    items: RankedClothingItem[];
  }>(API_CONFIG.ENDPOINTS.ANALYTICS.LEAST_WORN, {
    params: { limit },
  });
  return response.data;
}

/**
 * Fetch monthly confirmed wear activity for the past 6 months
 */
export async function apiGetMonthlyActivity(): Promise<{
  success: boolean;
  monthlyActivity: MonthlyActivityItem[];
  totalWornCount: number;
}> {
  const response = await apiClient.get<{
    success: boolean;
    monthlyActivity: MonthlyActivityItem[];
    totalWornCount: number;
  }>(API_CONFIG.ENDPOINTS.ANALYTICS.MONTHLY_ACTIVITY);
  return response.data;
}
