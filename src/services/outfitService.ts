import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import {
  GenerateOutfitRequest,
  GenerateOutfitResponse,
  Outfit,
  SavedOutfitsResponse,
  SaveOutfitRequest,
} from '../types/outfit';

/**
 * Generate outfit recommendations with Gemini AI / Algorithmic fallback
 * using authentic pieces from the user's wardrobe
 */
export async function apiGenerateOutfits(
  request: GenerateOutfitRequest
): Promise<GenerateOutfitResponse> {
  const response = await apiClient.post<GenerateOutfitResponse>(
    API_CONFIG.ENDPOINTS.OUTFITS.GENERATE,
    request
  );
  return response.data;
}

/**
 * Save an outfit recommendation to MongoDB
 */
export async function apiSaveOutfit(
  request: SaveOutfitRequest
): Promise<{ success: boolean; outfit: Outfit }> {
  const response = await apiClient.post<{ success: boolean; outfit: Outfit }>(
    API_CONFIG.ENDPOINTS.OUTFITS.BASE,
    request
  );
  return response.data;
}

/**
 * Fetch saved outfits with filtering and pagination
 */
export async function apiGetSavedOutfits(params?: {
  favorite?: boolean;
  occasion?: string;
  page?: number;
  limit?: number;
}): Promise<SavedOutfitsResponse> {
  const queryParams: Record<string, any> = {};

  if (params?.favorite) {
    queryParams.favorite = true;
  }
  if (params?.occasion && params.occasion.toLowerCase() !== 'all') {
    queryParams.occasion = params.occasion;
  }
  if (params?.page) {
    queryParams.page = params.page;
  }
  if (params?.limit) {
    queryParams.limit = params.limit;
  }

  const response = await apiClient.get<SavedOutfitsResponse>(
    API_CONFIG.ENDPOINTS.OUTFITS.BASE,
    { params: queryParams }
  );
  return response.data;
}

/**
 * Fetch a single saved outfit by ID
 */
export async function apiGetOutfitById(id: string): Promise<Outfit> {
  const response = await apiClient.get<{ success: boolean; outfit: Outfit }>(
    API_CONFIG.ENDPOINTS.OUTFITS.ITEM(id)
  );
  return response.data.outfit;
}

/**
 * Toggle favorite status of a saved outfit
 */
export async function apiToggleOutfitFavorite(
  id: string
): Promise<{ isFavorite: boolean; outfit: Outfit }> {
  const response = await apiClient.post<{
    success: boolean;
    isFavorite: boolean;
    outfit: Outfit;
  }>(API_CONFIG.ENDPOINTS.OUTFITS.FAVORITE(id));
  return response.data;
}

/**
 * Delete a saved outfit
 */
export async function apiDeleteOutfit(id: string): Promise<void> {
  await apiClient.delete(API_CONFIG.ENDPOINTS.OUTFITS.ITEM(id));
}

/**
 * Confirm that user wore this outfit today (+1 wearCount on all constituent garments)
 */
export async function apiMarkOutfitWorn(
  id: string
): Promise<{ success: boolean; message: string; updatedItemCount: number }> {
  const response = await apiClient.post<{
    success: boolean;
    message: string;
    updatedItemCount: number;
  }>(API_CONFIG.ENDPOINTS.OUTFITS.WEAR(id));
  return response.data;
}
