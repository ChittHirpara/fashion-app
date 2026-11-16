export interface AnalyticsOverview {
  totalClothingItems: number;
  totalSavedOutfits: number;
  confirmedOutfitsWorn: number;
  totalGarmentWears: number;
  wardrobeUtilization: number;
  wornItemsCount: number;
  unwornGarmentsCount: number;
  topColor: string;
  topCategory: string;
  mostWornItem: {
    _id: string;
    name: string;
    category: string;
    wearCount: number;
    imageUrl: string;
  } | null;
  insights: string[];
}

export interface CategoryAnalyticItem {
  category: string;
  displayName: string;
  itemCount: number;
  totalWears: number;
  percentage: number;
  utilization: number;
}

export interface RankedClothingItem {
  _id: string;
  name: string;
  category: string;
  subcategory?: string;
  primaryColor?: string;
  imageUrl: string;
  wearCount: number;
  lastWornAt?: string | null;
  createdAt?: string;
  isFavorite?: boolean;
}

export interface MonthlyActivityItem {
  key: string;
  month: string;
  year: number;
  wearCount: number;
}
