import { ClothingItem } from './wardrobe';

export type OutfitRole =
  | 'top'
  | 'bottom'
  | 'shoes'
  | 'outerwear'
  | 'accessories'
  | 'dress'
  | 'layer';

export interface GeneratedOutfitItem {
  clothingItemId: string;
  role: OutfitRole;
  item: ClothingItem;
}

export interface GeneratedOutfit {
  name: string;
  description: string;
  style: string;
  occasion: string;
  mood: string;
  items: GeneratedOutfitItem[];
  stylingTips: string[];
  colorHarmony: string;
  matchScore: number;
}

export interface OutfitSavedItemRef {
  clothingItemId: ClothingItem | string;
  role: OutfitRole;
}

export interface Outfit {
  _id: string;
  userId: string;
  name: string;
  description: string;
  style: string;
  occasion: string;
  mood: string;
  clothingItems: OutfitSavedItemRef[];
  stylingTips: string[];
  colorHarmony: string;
  matchScore: number;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GenerateOutfitRequest {
  occasion?: string;
  style?: string;
  mood?: string;
  weather?: string;
  preferredColors?: string[];
  includeAccessories?: boolean;
  excludeRecentlyWorn?: boolean;
  preferredItemIds?: string[];
}

export interface GenerateOutfitResponse {
  success: boolean;
  count: number;
  outfits: GeneratedOutfit[];
  code?: string;
  message?: string;
}

export interface SavedOutfitsResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  totalPages: number;
  outfits: Outfit[];
}

export interface SaveOutfitRequest {
  name: string;
  description?: string;
  style?: string;
  occasion?: string;
  mood?: string;
  clothingItems: {
    clothingItemId: string;
    role: string;
  }[];
  stylingTips?: string[];
  colorHarmony?: string;
  matchScore?: number;
}
