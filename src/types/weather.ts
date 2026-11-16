import { GeneratedOutfit } from './outfit';

export interface WeatherLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CurrentWeather {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  rainProbability: number;
  weatherCode: number;
  condition: string;
  category: string;
  icon: string;
  sunrise: string | null;
  sunset: string | null;
  tempMax: number;
  tempMin: number;
  time?: string;
  updatedAt: string;
}

export interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  weatherCode: number;
  condition: string;
  category: string;
  icon: string;
  rainProbability: number;
  precipitationSum?: number;
  sunrise: string | null;
  sunset: string | null;
}

export interface WeatherResponse {
  success: boolean;
  location: WeatherLocation;
  current: CurrentWeather;
  forecast: ForecastDay[];
  cached?: boolean;
}

export interface GeocodingCity {
  id: number;
  name: string;
  country: string;
  countryCode?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
  population?: number;
}

export interface WeatherOutfitRecommendationRequest {
  latitude?: number;
  longitude?: number;
  cityName?: string;
  countryName?: string;
  occasion?: string;
  style?: string;
  mood?: string;
  temperature?: number;
  condition?: string;
  rainProbability?: number;
  windSpeed?: number;
}

export interface WeatherOutfitRecommendationResponse {
  success: boolean;
  weather: CurrentWeather;
  location: WeatherLocation;
  weatherAdvice: string;
  outfits: GeneratedOutfit[];
  message?: string;
}

export interface WeatherSuitabilityCheckResponse {
  success: boolean;
  withinForecastHorizon: boolean;
  forecastDay?: ForecastDay;
  suitability: {
    isSuitable: boolean;
    advisoryType: 'optimal' | 'rain' | 'cold' | 'heat' | 'neutral';
    warning: string | null;
    recommendation: string | null;
  };
}
