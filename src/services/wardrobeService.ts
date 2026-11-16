import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import {
  ClothingCategory,
  ClothingItem,
  WardrobeResponse,
  AnalyzeResponse,
  CreateClothingItemData,
} from '../types/wardrobe';

export interface WardrobeFilterParams {
  category?: ClothingCategory;
  search?: string;
  favorite?: boolean;
  page?: number;
  limit?: number;
}

/**
 * Fetch wardrobe items with category filtering, search, and pagination
 */
export async function apiGetWardrobe(
  params?: WardrobeFilterParams
): Promise<WardrobeResponse> {
  const queryParams: Record<string, any> = {};

  if (params?.category && params.category !== 'all') {
    queryParams.category = params.category;
  }
  if (params?.search && params.search.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.favorite) {
    queryParams.favorite = true;
  }
  if (params?.page) {
    queryParams.page = params.page;
  }
  if (params?.limit) {
    queryParams.limit = params.limit;
  }

  const response = await apiClient.get<WardrobeResponse>(
    API_CONFIG.ENDPOINTS.WARDROBE.BASE,
    { params: queryParams }
  );
  return response.data;
}

/**
 * Fetch a single clothing item by ID
 */
export async function apiGetClothingItem(id: string): Promise<ClothingItem> {
  const response = await apiClient.get<{ success: boolean; item: ClothingItem }>(
    API_CONFIG.ENDPOINTS.WARDROBE.ITEM(id)
  );
  return response.data.item;
}

/**
 * Upload image and analyze with Gemini AI
 */
export async function apiAnalyzeClothing(
  imageUri: string
): Promise<AnalyzeResponse> {
  const formData = new FormData();

  const filename = imageUri.split('/').pop() || 'clothing_item.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';

  // React Native FormData file shape
  formData.append('image', {
    uri: imageUri,
    name: filename,
    type,
  } as any);

  const response = await apiClient.post<AnalyzeResponse>(
    API_CONFIG.ENDPOINTS.WARDROBE.ANALYZE,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return response.data;
}

/**
 * Create a new clothing item in the wardrobe
 */
export async function apiCreateClothingItem(
  data: CreateClothingItemData
): Promise<ClothingItem> {
  // If an imageUri was provided directly without prior analyze step
  if (data.imageUri && !data.imageUrl) {
    const formData = new FormData();
    const filename = data.imageUri.split('/').pop() || 'clothing_item.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';

    formData.append('image', {
      uri: data.imageUri,
      name: filename,
      type,
    } as any);

    formData.append('name', data.name);
    formData.append('category', data.category);
    if (data.subcategory) formData.append('subcategory', data.subcategory);
    if (data.primaryColor) formData.append('primaryColor', data.primaryColor);
    if (data.secondaryColors) {
      formData.append('secondaryColors', JSON.stringify(data.secondaryColors));
    }
    if (data.pattern) formData.append('pattern', data.pattern);
    if (data.occasions) formData.append('occasions', JSON.stringify(data.occasions));
    if (data.styleTags) formData.append('styleTags', JSON.stringify(data.styleTags));
    if (data.isFavorite !== undefined) {
      formData.append('isFavorite', String(data.isFavorite));
    }

    const response = await apiClient.post<{ success: boolean; item: ClothingItem }>(
      API_CONFIG.ENDPOINTS.WARDROBE.BASE,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response.data.item;
  }

  // JSON payload when image was already uploaded during analyze step
  const response = await apiClient.post<{ success: boolean; item: ClothingItem }>(
    API_CONFIG.ENDPOINTS.WARDROBE.BASE,
    data
  );
  return response.data.item;
}

/**
 * Update an existing clothing item
 */
export async function apiUpdateClothingItem(
  id: string,
  data: Partial<CreateClothingItemData>
): Promise<ClothingItem> {
  const response = await apiClient.put<{ success: boolean; item: ClothingItem }>(
    API_CONFIG.ENDPOINTS.WARDROBE.ITEM(id),
    data
  );
  return response.data.item;
}

/**
 * Delete a clothing item from the wardrobe
 */
export async function apiDeleteClothingItem(id: string): Promise<void> {
  await apiClient.delete(API_CONFIG.ENDPOINTS.WARDROBE.ITEM(id));
}

/**
 * Toggle favorite status of a clothing item
 */
export async function apiToggleFavorite(
  id: string
): Promise<{ isFavorite: boolean; item: ClothingItem }> {
  const response = await apiClient.patch<{
    success: boolean;
    isFavorite: boolean;
    item: ClothingItem;
  }>(API_CONFIG.ENDPOINTS.WARDROBE.FAVORITE(id));
  return response.data;
}

/**
 * Record wear count event
 */
export async function apiRecordWear(
  id: string
): Promise<{ wearCount: number; item: ClothingItem }> {
  const response = await apiClient.patch<{
    success: boolean;
    wearCount: number;
    item: ClothingItem;
  }>(API_CONFIG.ENDPOINTS.WARDROBE.WEAR(id));
  return response.data;
}
