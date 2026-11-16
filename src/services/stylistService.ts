import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import {
  ConversationsListResponse,
  SendStylistMessageRequest,
  SendStylistMessageResponse,
  StylistConversation,
} from '../types/stylist';

/**
 * Send a message to the AI Stylist (create or continue conversation)
 */
export async function apiSendStylistMessage(
  data: SendStylistMessageRequest
): Promise<SendStylistMessageResponse> {
  const response = await apiClient.post<SendStylistMessageResponse>(
    API_CONFIG.ENDPOINTS.STYLIST.CHAT,
    data
  );
  return response.data;
}

/**
 * Fetch list of past stylist conversations for the authenticated user
 */
export async function apiGetStylistConversations(): Promise<ConversationsListResponse> {
  const response = await apiClient.get<ConversationsListResponse>(
    API_CONFIG.ENDPOINTS.STYLIST.CONVERSATIONS
  );
  return response.data;
}

/**
 * Fetch a full stylist conversation by ID with populated clothing pieces
 */
export async function apiGetStylistConversation(
  id: string
): Promise<StylistConversation> {
  const response = await apiClient.get<{
    success: boolean;
    conversation: StylistConversation;
  }>(API_CONFIG.ENDPOINTS.STYLIST.CONVERSATION(id));
  return response.data.conversation;
}

/**
 * Delete a conversation by ID
 */
export async function apiDeleteStylistConversation(id: string): Promise<void> {
  await apiClient.delete(API_CONFIG.ENDPOINTS.STYLIST.CONVERSATION(id));
}
