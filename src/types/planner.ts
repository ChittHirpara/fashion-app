import { Outfit } from './outfit';
import { ClothingItem } from './wardrobe';

export type ScheduleStatus = 'planned' | 'worn' | 'skipped';

export interface OutfitSchedule {
  _id: string;
  userId: string;
  outfitId: Outfit | string;
  scheduledDate: string;
  occasion: string;
  eventName?: string;
  notes?: string;
  status: ScheduleStatus;
  reminderEnabled: boolean;
  reminderTime?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduleRequest {
  outfitId: string;
  scheduledDate: string;
  occasion?: string;
  eventName?: string;
  notes?: string;
  reminderEnabled?: boolean;
  reminderTime?: string;
}

export interface UpdateScheduleRequest {
  scheduledDate?: string;
  occasion?: string;
  eventName?: string;
  notes?: string;
  reminderEnabled?: boolean;
  reminderTime?: string;
  status?: ScheduleStatus;
}

export interface WearHistoryItem {
  _id: string;
  scheduledDate: string;
  occasion: string;
  eventName?: string;
  notes?: string;
  outfit: Outfit | null;
}

export interface FrequentlyWornOutfit {
  outfitId: string;
  name: string;
  style?: string;
  occasion?: string;
  clothingItems?: {
    clothingItemId: ClothingItem | string;
    role: string;
  }[];
  wearCount: number;
  lastWornAt?: string;
}

export interface WearHistoryResponse {
  history: WearHistoryItem[];
  frequentlyWorn: FrequentlyWornOutfit[];
  totalWornCount: number;
}
