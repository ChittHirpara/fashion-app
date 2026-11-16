import { Platform } from 'react-native';
import * as Location from 'expo-location';

/**
 * ReWear AI - Location Service
 * Graceful permission checking and GPS coordinate retrieval with manual fallback
 */

export interface UserCoordinates {
  latitude: number;
  longitude: number;
}

export interface GeocodedAddress {
  city: string;
  country: string;
  region?: string;
}

/**
 * Check or request foreground location permissions
 */
export async function requestLocationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Location.getForegroundPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Location.requestForegroundPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  } catch (error) {
    console.warn('[LocationService] Permission check failed:', error);
    return false;
  }
}

/**
 * Retrieve current user GPS coordinates
 * Returns null if permission is denied, location unavailable, or on failure.
 */
export async function getCurrentCoordinates(): Promise<UserCoordinates | null> {
  try {
    const hasPermission = await requestLocationPermissions();
    if (!hasPermission) {
      return null;
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
    };
  } catch (error) {
    console.warn('[LocationService] Failed to obtain current position:', error);
    return null;
  }
}

/**
 * Reverse geocode coordinates to City & Country name
 */
export async function reverseGeocodeLocation(
  coords: UserCoordinates
): Promise<GeocodedAddress | null> {
  try {
    if (Platform.OS === 'web') {
      return null;
    }

    const addresses = await Location.reverseGeocodeAsync({
      latitude: coords.latitude,
      longitude: coords.longitude,
    });

    if (addresses && addresses.length > 0) {
      const addr = addresses[0];
      const city = addr.city || addr.subregion || addr.name || 'Current Location';
      const country = addr.country || '';
      const region = addr.region || '';
      return { city, country, region };
    }

    return null;
  } catch (error) {
    console.warn('[LocationService] Reverse geocoding failed:', error);
    return null;
  }
}
