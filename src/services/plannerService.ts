import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import {
  OutfitSchedule,
  CreateScheduleRequest,
  UpdateScheduleRequest,
  ScheduleStatus,
  WearHistoryResponse,
} from '../types/planner';

/**
 * Schedule an outfit to the calendar
 */
export async function apiCreateSchedule(
  request: CreateScheduleRequest
): Promise<{ success: boolean; schedule: OutfitSchedule }> {
  const response = await apiClient.post<{ success: boolean; schedule: OutfitSchedule }>(
    API_CONFIG.ENDPOINTS.PLANNER.BASE,
    request
  );
  return response.data;
}

/**
 * Fetch scheduled outfits with optional filters (month/year, date range, or status)
 */
export async function apiGetSchedules(params?: {
  startDate?: string;
  endDate?: string;
  month?: number;
  year?: number;
  status?: ScheduleStatus;
}): Promise<{ success: boolean; schedules: OutfitSchedule[] }> {
  const queryParams: Record<string, any> = {};

  if (params?.startDate) queryParams.startDate = params.startDate;
  if (params?.endDate) queryParams.endDate = params.endDate;
  if (params?.month) queryParams.month = params.month;
  if (params?.year) queryParams.year = params.year;
  if (params?.status) queryParams.status = params.status;

  const response = await apiClient.get<{ success: boolean; schedules: OutfitSchedule[] }>(
    API_CONFIG.ENDPOINTS.PLANNER.BASE,
    { params: queryParams }
  );
  return response.data;
}

/**
 * Get single scheduled outfit by ID
 */
export async function apiGetScheduleById(
  id: string
): Promise<{ success: boolean; schedule: OutfitSchedule }> {
  const response = await apiClient.get<{ success: boolean; schedule: OutfitSchedule }>(
    API_CONFIG.ENDPOINTS.PLANNER.ITEM(id)
  );
  return response.data;
}

/**
 * Update an existing scheduled outfit
 */
export async function apiUpdateSchedule(
  id: string,
  updates: UpdateScheduleRequest
): Promise<{ success: boolean; schedule: OutfitSchedule }> {
  const response = await apiClient.put<{ success: boolean; schedule: OutfitSchedule }>(
    API_CONFIG.ENDPOINTS.PLANNER.ITEM(id),
    updates
  );
  return response.data;
}

/**
 * Remove an outfit from the schedule
 */
export async function apiDeleteSchedule(
  id: string
): Promise<{ success: boolean; message: string }> {
  const response = await apiClient.delete<{ success: boolean; message: string }>(
    API_CONFIG.ENDPOINTS.PLANNER.ITEM(id)
  );
  return response.data;
}

/**
 * Update outfit schedule status ('planned' | 'worn' | 'skipped')
 * Transitioning to 'worn' automatically records wear and increments clothing item wear count.
 */
export async function apiUpdateScheduleStatus(
  id: string,
  status: ScheduleStatus
): Promise<{ success: boolean; schedule: OutfitSchedule }> {
  const response = await apiClient.patch<{ success: boolean; schedule: OutfitSchedule }>(
    API_CONFIG.ENDPOINTS.PLANNER.STATUS(id),
    { status }
  );
  return response.data;
}

/**
 * Fetch wear history and frequently worn outfit statistics
 */
export async function apiGetWearHistory(params?: {
  occasion?: string;
}): Promise<{ success: boolean } & WearHistoryResponse> {
  const queryParams: Record<string, any> = {};
  if (params?.occasion && params.occasion !== 'All') {
    queryParams.occasion = params.occasion;
  }

  const response = await apiClient.get<{ success: boolean } & WearHistoryResponse>(
    API_CONFIG.ENDPOINTS.PLANNER.HISTORY,
    { params: queryParams }
  );
  return response.data;
}
