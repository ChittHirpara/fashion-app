/**
 * ReWear AI - Weather Service
 * Integrates with Open-Meteo Live APIs (Forecast & Geocoding)
 * Includes in-memory TTL caching, input validation, and normalized responses.
 */

// In-memory weather cache (15-minute TTL per coordinate grid)
const weatherCache = new Map();
const CACHE_TTL_MS = 15 * 60 * 1000;

// Default Fashion Capital: New York City
const DEFAULT_LOCATION = {
  name: 'New York',
  country: 'United States',
  latitude: 40.7128,
  longitude: -74.006,
  timezone: 'America/New_York',
};

/**
 * WMO Weather interpretation codes (WW)
 * https://open-meteo.com/en/docs
 */
const WMO_CODE_MAP = {
  0: { condition: 'Clear Sky', icon: 'sun', category: 'clear' },
  1: { condition: 'Mainly Clear', icon: 'cloud-sun', category: 'partly-cloudy' },
  2: { condition: 'Partly Cloudy', icon: 'cloud-sun', category: 'partly-cloudy' },
  3: { condition: 'Overcast', icon: 'cloud', category: 'cloudy' },
  45: { condition: 'Fog', icon: 'cloud-fog', category: 'fog' },
  48: { condition: 'Depositing Rime Fog', icon: 'cloud-fog', category: 'fog' },
  51: { condition: 'Light Drizzle', icon: 'cloud-drizzle', category: 'rain' },
  53: { condition: 'Moderate Drizzle', icon: 'cloud-drizzle', category: 'rain' },
  55: { condition: 'Dense Drizzle', icon: 'cloud-drizzle', category: 'rain' },
  56: { condition: 'Light Freezing Drizzle', icon: 'cloud-snow', category: 'snow' },
  57: { condition: 'Dense Freezing Drizzle', icon: 'cloud-snow', category: 'snow' },
  61: { condition: 'Slight Rain', icon: 'cloud-rain', category: 'rain' },
  63: { condition: 'Moderate Rain', icon: 'cloud-rain', category: 'rain' },
  65: { condition: 'Heavy Rain', icon: 'cloud-rain', category: 'rain' },
  66: { condition: 'Light Freezing Rain', icon: 'cloud-snow', category: 'snow' },
  67: { condition: 'Heavy Freezing Rain', icon: 'cloud-snow', category: 'snow' },
  71: { condition: 'Slight Snow Fall', icon: 'snowflake', category: 'snow' },
  73: { condition: 'Moderate Snow Fall', icon: 'snowflake', category: 'snow' },
  75: { condition: 'Heavy Snow Fall', icon: 'snowflake', category: 'snow' },
  77: { condition: 'Snow Grains', icon: 'snowflake', category: 'snow' },
  80: { condition: 'Slight Rain Showers', icon: 'cloud-rain', category: 'rain' },
  81: { condition: 'Moderate Rain Showers', icon: 'cloud-rain', category: 'rain' },
  82: { condition: 'Violent Rain Showers', icon: 'cloud-rain', category: 'rain' },
  85: { condition: 'Slight Snow Showers', icon: 'snowflake', category: 'snow' },
  86: { condition: 'Heavy Snow Showers', icon: 'snowflake', category: 'snow' },
  95: { condition: 'Thunderstorm', icon: 'cloud-lightning', category: 'storm' },
  96: { condition: 'Thunderstorm with Slight Hail', icon: 'cloud-lightning', category: 'storm' },
  99: { condition: 'Thunderstorm with Heavy Hail', icon: 'cloud-lightning', category: 'storm' },
};

/**
 * Interpret WMO weather code into human-friendly condition and icon
 */
function interpretWeatherCode(code) {
  return (
    WMO_CODE_MAP[code] || {
      condition: 'Partly Cloudy',
      icon: 'cloud-sun',
      category: 'partly-cloudy',
    }
  );
}

/**
 * Validate numeric latitude (-90 to 90) and longitude (-180 to 180)
 */
function validateCoordinates(lat, lon) {
  const numLat = parseFloat(lat);
  const numLon = parseFloat(lon);

  if (isNaN(numLat) || isNaN(numLon)) {
    return { valid: false, error: 'Latitude and longitude must be valid numbers.' };
  }
  if (numLat < -90 || numLat > 90) {
    return { valid: false, error: 'Latitude must be between -90 and 90.' };
  }
  if (numLon < -180 || numLon > 180) {
    return { valid: false, error: 'Longitude must be between -180 and 180.' };
  }

  return { valid: true, latitude: numLat, longitude: numLon };
}

/**
 * Cache key generator based on 2-decimal rounded coordinates (~1.1km grid)
 */
function getCacheKey(lat, lon) {
  return `${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

/**
 * Fetch raw live weather from Open-Meteo Forecast API
 */
async function fetchOpenMeteoForecast(latitude, longitude, timezone = 'auto') {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,precipitation_sum&timezone=${encodeURIComponent(
    timezone
  )}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Search cities using Open-Meteo Geocoding API
 */
async function searchGeocodingCities(query, limit = 5) {
  if (!query || typeof query !== 'string' || query.trim().length === 0) {
    return [];
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    query.trim()
  )}&count=${Math.min(limit, 10)}&language=en&format=json`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Geocoding API error ${response.status}`);
    }

    const data = await response.json();
    if (!data.results || !Array.isArray(data.results)) {
      return [];
    }

    return data.results.map((item) => ({
      id: item.id,
      name: item.name,
      country: item.country || '',
      countryCode: item.country_code || '',
      admin1: item.admin1 || '',
      latitude: item.latitude,
      longitude: item.longitude,
      timezone: item.timezone || 'auto',
      population: item.population || 0,
    }));
  } catch (err) {
    console.warn('[WeatherService] Geocoding search failed:', err.message);
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Get normalized full weather data (current + 7-day forecast) with caching
 */
async function getWeatherData({ latitude, longitude, cityName, countryName, timezone = 'auto' }) {
  // Coordinate fallback if omitted
  let lat = latitude !== undefined && latitude !== null ? parseFloat(latitude) : DEFAULT_LOCATION.latitude;
  let lon = longitude !== undefined && longitude !== null ? parseFloat(longitude) : DEFAULT_LOCATION.longitude;

  const validation = validateCoordinates(lat, lon);
  if (!validation.valid) {
    lat = DEFAULT_LOCATION.latitude;
    lon = DEFAULT_LOCATION.longitude;
  } else {
    lat = validation.latitude;
    lon = validation.longitude;
  }

  const cacheKey = getCacheKey(lat, lon);
  const now = Date.now();

  // Check cache
  if (weatherCache.has(cacheKey)) {
    const cached = weatherCache.get(cacheKey);
    if (now - cached.timestamp < CACHE_TTL_MS) {
      // Return cached with updated location label if provided
      return {
        ...cached.data,
        location: {
          ...cached.data.location,
          name: cityName || cached.data.location.name,
          country: countryName || cached.data.location.country,
        },
        cached: true,
      };
    }
  }

  // Fetch from live Open-Meteo
  const raw = await fetchOpenMeteoForecast(lat, lon, timezone);

  const currentWmo = interpretWeatherCode(raw.current?.weather_code ?? 0);
  const dailyTime = raw.daily?.time || [];

  const current = {
    temperature: Math.round(raw.current?.temperature_2m ?? 20),
    feelsLike: Math.round(raw.current?.apparent_temperature ?? raw.current?.temperature_2m ?? 20),
    humidity: Math.round(raw.current?.relative_humidity_2m ?? 50),
    windSpeed: Math.round(raw.current?.wind_speed_10m ?? 10),
    precipitation: raw.current?.precipitation ?? 0,
    rainProbability: raw.daily?.precipitation_probability_max?.[0] ?? 0,
    weatherCode: raw.current?.weather_code ?? 0,
    condition: currentWmo.condition,
    category: currentWmo.category,
    icon: currentWmo.icon,
    sunrise: raw.daily?.sunrise?.[0] || null,
    sunset: raw.daily?.sunset?.[0] || null,
    tempMax: Math.round(raw.daily?.temperature_2m_max?.[0] ?? 22),
    tempMin: Math.round(raw.daily?.temperature_2m_min?.[0] ?? 15),
    time: raw.current?.time || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const forecast = dailyTime.map((dateStr, idx) => {
    const code = raw.daily?.weather_code?.[idx] ?? 0;
    const wmo = interpretWeatherCode(code);
    return {
      date: dateStr,
      tempMax: Math.round(raw.daily?.temperature_2m_max?.[idx] ?? current.tempMax),
      tempMin: Math.round(raw.daily?.temperature_2m_min?.[idx] ?? current.tempMin),
      weatherCode: code,
      condition: wmo.condition,
      category: wmo.category,
      icon: wmo.icon,
      rainProbability: raw.daily?.precipitation_probability_max?.[idx] ?? 0,
      precipitationSum: raw.daily?.precipitation_sum?.[idx] ?? 0,
      sunrise: raw.daily?.sunrise?.[idx] || null,
      sunset: raw.daily?.sunset?.[idx] || null,
    };
  });

  const location = {
    name: cityName || DEFAULT_LOCATION.name,
    country: countryName || DEFAULT_LOCATION.country,
    latitude: lat,
    longitude: lon,
    timezone: raw.timezone || timezone || DEFAULT_LOCATION.timezone,
  };

  const normalized = {
    location,
    current,
    forecast,
    cached: false,
  };

  // Save to cache
  weatherCache.set(cacheKey, {
    timestamp: now,
    data: normalized,
  });

  return normalized;
}

module.exports = {
  getWeatherData,
  searchGeocodingCities,
  validateCoordinates,
  interpretWeatherCode,
  DEFAULT_LOCATION,
  _weatherCache: weatherCache, // for testing cache expiration
};
