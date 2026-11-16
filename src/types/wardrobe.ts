/**
 * ReWear AI - Digital Wardrobe Types
 */

export type ClothingCategory =
  | 'all'
  | 'tops'
  | 'bottoms'
  | 'dresses'
  | 'outerwear'
  | 'shoes'
  | 'accessories';

export interface ClothingItem {
  _id: string;
  userId: string;
  imageUrl: string;
  cloudinaryPublicId?: string;
  name: string;
  category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories';
  subcategory?: string;
  primaryColor?: string;
  secondaryColors?: string[];
  pattern?: string;
  occasions?: string[];
  styleTags?: string[];
  isFavorite: boolean;
  wearCount: number;
  lastWornAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WardrobeResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  totalPages: number;
  items: ClothingItem[];
}

export interface AnalyzeResult {
  name: string;
  category: 'tops' | 'bottoms' | 'dresses' | 'outerwear' | 'shoes' | 'accessories';
  subcategory: string;
  primaryColor: string;
  secondaryColors: string[];
  pattern: string;
  occasions: string[];
  styleTags: string[];
  isAiGenerated?: boolean;
  aiError?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  message?: string;
  imageUrl: string;
  cloudinaryPublicId: string;
  analysis: AnalyzeResult;
}

export interface CreateClothingItemData {
  name: string;
  category: string;
  subcategory?: string;
  primaryColor?: string;
  secondaryColors?: string[];
  pattern?: string;
  occasions?: string[];
  styleTags?: string[];
  imageUrl?: string;
  cloudinaryPublicId?: string;
  isFavorite?: boolean;
  imageUri?: string;
}
