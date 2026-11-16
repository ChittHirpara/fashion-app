import { apiClient } from './api';
import { API_CONFIG } from '../constants/api';
import {
  WeatherResponse,
  GeocodingCity,
  WeatherOutfitRecommendationRequest,
  WeatherOutfitRecommendationResponse,
  WeatherSuitabilityCheckResponse,
} from '../types/weather';

/**
 * Fetch current live weather and 7-day forecast
 */
export async function apiGetCurrentWeather(params?: {
  lat?: number;
  lon?: number;
  city?: string;
  country?: string;
}): Promise<WeatherResponse> {
  const queryParams: Record<string, any> = {};
  if (params?.lat !== undefined) queryParams.lat = params.lat;
  if (params?.lon !== undefined) queryParams.lon = params.lon;
  if (params?.city) queryParams.city = params.city;
  if (params?.country) queryParams.country = params.country;

  const response = await apiClient.get<WeatherResponse>(
    API_CONFIG.ENDPOINTS.WEATHER.CURRENT,
    { params: queryParams }
  );
  return response.data;
}

/**
 * Fetch 7-day forecast
 */
export async function apiGetForecast(params?: {
  lat?: number;
  lon?: number;
  city?: string;
  country?: string;
}): Promise<WeatherResponse> {
  const queryParams: Record<string, any> = {};
  if (params?.lat !== undefined) queryParams.lat = params.lat;
  if (params?.lon !== undefined) queryParams.lon = params.lon;
  if (params?.city) queryParams.city = params.city;
  if (params?.country) queryParams.country = params.country;

  const response = await apiClient.get<WeatherResponse>(
    API_CONFIG.ENDPOINTS.WEATHER.FORECAST,
    { params: queryParams }
  );
  return response.data;
}

/**
 * Search cities for manual location selection via Open-Meteo Geocoding
 */
export async function apiSearchCities(
  query: string
): Promise<{ success: boolean; results: GeocodingCity[] }> {
  const response = await apiClient.get<{ success: boolean; results: GeocodingCity[] }>(
    API_CONFIG.ENDPOINTS.WEATHER.SEARCH,
    { params: { q: query } }
  );
  return response.data;
}

/**
 * Generate weather-aware outfit recommendations using authentic wardrobe items
 */
export async function apiGetWeatherRecommendations(
  request: WeatherOutfitRecommendationRequest
): Promise<WeatherOutfitRecommendationResponse> {
  const response = await apiClient.post<WeatherOutfitRecommendationResponse>(
    API_CONFIG.ENDPOINTS.WEATHER.RECOMMENDATIONS,
    request
  );
  return response.data;
}

/**
 * Check forecast suitability of a scheduled outfit for an upcoming date
 */
export async function apiCheckWeatherSuitability(params: {
  outfitId: string;
  forecastDate?: string;
  latitude?: number;
  longitude?: number;
}): Promise<WeatherSuitabilityCheckResponse> {
  const response = await apiClient.post<WeatherSuitabilityCheckResponse>(
    API_CONFIG.ENDPOINTS.WEATHER.SUITABILITY,
    params
  );
  return response.data;
}
