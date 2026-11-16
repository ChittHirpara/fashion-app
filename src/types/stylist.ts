import { ClothingItem } from './wardrobe';

export interface StylistOutfitItem {
  clothingItemId: ClothingItem | string;
  role: string;
}

export interface StylistOutfit {
  name: string;
  description: string;
  style: string;
  occasion: string;
  matchScore: number;
  stylingTips: string[];
  items: StylistOutfitItem[];
}

export interface StylistMessage {
  _id?: string;
  role: 'user' | 'assistant';
  content: string;
  referencedOutfit?: StylistOutfit | null;
  referencedClothingItems?: (ClothingItem | string)[];
  createdAt?: string;
}

export interface StylistConversation {
  _id: string;
  userId: string;
  title: string;
  messages: StylistMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface StylistConversationSummary {
  _id: string;
  title: string;
  messageCount: number;
  lastMessage?: {
    role: string;
    content: string;
    createdAt: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface SendStylistMessageRequest {
  message: string;
  conversationId?: string;
}

export interface SendStylistMessageResponse {
  success: boolean;
  conversationId: string;
  message: StylistMessage;
  conversation: StylistConversation;
}

export interface ConversationsListResponse {
  success: boolean;
  count: number;
  conversations: StylistConversationSummary[];
}
