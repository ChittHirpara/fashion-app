const {
  getWeatherData,
  searchGeocodingCities,
  validateCoordinates,
  DEFAULT_LOCATION,
} = require('../services/weatherService');
const {
  generateWeatherStylingAdvice,
  rankWardrobeForWeather,
  generateAlgorithmicWeatherOutfits,
  evaluateOutfitForecastSuitability,
} = require('../services/weatherStylingEngine');
const { ClothingItem } = require('../models/ClothingItem');
const Outfit = require('../models/Outfit');

/**
 * GET /api/weather/current
 * Fetch normalized live current weather & forecast
 */
async function getCurrentWeather(req, res) {
  try {
    const { lat, lon, city, country, timezone } = req.query;

    const data = await getWeatherData({
      latitude: lat,
      longitude: lon,
      cityName: city,
      countryName: country,
      timezone: timezone || 'auto',
    });

    return res.status(200).json({
      success: true,
      ...data,
    });
  } catch (error) {
    console.error('[WeatherController] Error in getCurrentWeather:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve current weather data. Please try again later.',
      error: error.message,
    });
  }
}

/**
 * GET /api/weather/forecast
 * Fetch 7-day weather forecast
 */
async function getForecast(req, res) {
  try {
    const { lat, lon, city, country, timezone } = req.query;

    const data = await getWeatherData({
      latitude: lat,
      longitude: lon,
      cityName: city,
      countryName: country,
      timezone: timezone || 'auto',
    });

    return res.status(200).json({
      success: true,
      location: data.location,
      current: data.current,
      forecast: data.forecast,
      cached: data.cached,
    });
  } catch (error) {
    console.error('[WeatherController] Error in getForecast:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve forecast data.',
      error: error.message,
    });
  }
}

/**
 * GET /api/weather/search
 * Search cities for manual location selection
 */
async function searchCities(req, res) {
  try {
    const query = req.query.q || req.query.query;
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'City search query parameter "q" is required.',
      });
    }

    const results = await searchGeocodingCities(query.trim(), 8);
    return res.status(200).json({
      success: true,
      results,
    });
  } catch (error) {
    console.error('[WeatherController] Error in searchCities:', error);
    return res.status(500).json({
      success: false,
      message: 'City search failed.',
      error: error.message,
    });
  }
}

/**
 * POST /api/outfits/weather-recommendations
 * Curate weather-ready outfits using user's actual MongoDB wardrobe items
 */
async function getWeatherOutfitRecommendations(req, res) {
  try {
    const userId = req.user._id;
    const {
      latitude,
      longitude,
      cityName,
      countryName,
      occasion = 'Everyday',
      style,
      mood = 'Effortless',
      temperature: overrideTemp,
      condition: overrideCondition,
      rainProbability: overrideRain,
      windSpeed: overrideWind,
    } = req.body;

    // 1. Fetch or synthesize weather context
    let weatherData;
    try {
      weatherData = await getWeatherData({
        latitude,
        longitude,
        cityName,
        countryName,
      });
    } catch (wErr) {
      console.warn('[WeatherController] Weather fetch error, falling back:', wErr.message);
      weatherData = {
        location: { ...DEFAULT_LOCATION, name: cityName || DEFAULT_LOCATION.name },
        current: {
          temperature: overrideTemp !== undefined ? overrideTemp : 20,
          feelsLike: overrideTemp !== undefined ? overrideTemp : 20,
          humidity: 50,
          windSpeed: overrideWind !== undefined ? overrideWind : 10,
          rainProbability: overrideRain !== undefined ? overrideRain : 10,
          condition: overrideCondition || 'Partly Cloudy',
          weatherCode: 2,
          icon: 'cloud-sun',
        },
        forecast: [],
      };
    }

    // Apply any explicit overrides if supplied in body (useful for testing or specific scenarios)
    const activeWeather = {
      ...weatherData.current,
      temperature: overrideTemp !== undefined ? Number(overrideTemp) : weatherData.current.temperature,
      condition: overrideCondition || weatherData.current.condition,
      rainProbability: overrideRain !== undefined ? Number(overrideRain) : weatherData.current.rainProbability,
      windSpeed: overrideWind !== undefined ? Number(overrideWind) : weatherData.current.windSpeed,
    };

    // 2. Fetch user's digital wardrobe
    const wardrobeItems = await ClothingItem.find({ userId }).lean();

    if (!wardrobeItems || wardrobeItems.length === 0) {
      return res.status(400).json({
        success: false,
        code: 'EMPTY_WARDROBE',
        message:
          'Your wardrobe is currently empty. Add clothes in the Wardrobe tab so we can style you for today’s weather.',
        weather: activeWeather,
        location: weatherData.location,
      });
    }

    if (wardrobeItems.length < 2) {
      return res.status(400).json({
        success: false,
        code: 'INSUFFICIENT_WARDROBE',
        message:
          'Please add at least 2 complementary pieces (e.g. top and bottom) to generate weather-ready ensembles.',
        weather: activeWeather,
        location: weatherData.location,
      });
    }

    // 3. Generate weather advice & styling
    const weatherAdvice = generateWeatherStylingAdvice(activeWeather);

    // 4. Curate outfits using weather styling engine
    // (If Gemini is enabled, we could enrich, but the weather engine provides instant, robust, grounded curation)
    const { outfits } = generateAlgorithmicWeatherOutfits(
      wardrobeItems,
      activeWeather,
      occasion
    );

    // 5. Strict wardrobe validation: Ensure every referenced item ID exists in user's wardrobe
    const validWardrobeIds = new Set(wardrobeItems.map((item) => item._id.toString()));

    const validatedOutfits = outfits.filter((outfit) => {
      if (!outfit.items || outfit.items.length === 0) return false;
      return outfit.items.every((it) => validWardrobeIds.has(it.clothingItemId.toString()));
    });

    if (validatedOutfits.length === 0) {
      return res.status(200).json({
        success: true,
        weather: activeWeather,
        location: weatherData.location,
        weatherAdvice,
        message:
          'We analyzed your wardrobe, but found no suitable combinations for these specific weather conditions. Consider adding pieces suited for this climate.',
        outfits: [],
      });
    }

    return res.status(200).json({
      success: true,
      weather: activeWeather,
      location: weatherData.location,
      weatherAdvice,
      outfits: validatedOutfits,
    });
  } catch (error) {
    console.error('[WeatherController] Error in getWeatherOutfitRecommendations:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate weather-based recommendations.',
      error: error.message,
    });
  }
}

/**
 * POST /api/weather/suitability-check
 * Check suitability of an outfit against a specific forecast date
 */
async function checkOutfitWeatherSuitability(req, res) {
  try {
    const { outfitId, forecastDate, latitude, longitude } = req.body;

    if (!outfitId) {
      return res.status(400).json({
        success: false,
        message: 'outfitId is required.',
      });
    }

    const outfit = await Outfit.findOne({ _id: outfitId, userId: req.user._id })
      .populate('clothingItems.clothingItemId')
      .lean();

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found.',
      });
    }

    // Fetch forecast
    const weatherData = await getWeatherData({
      latitude,
      longitude,
    });

    const targetDatePart = (forecastDate || new Date().toISOString()).split('T')[0];
    const forecastDay = weatherData.forecast.find((f) => f.date === targetDatePart);

    if (!forecastDay) {
      return res.status(200).json({
        success: true,
        withinForecastHorizon: false,
        message: 'Date is beyond the 7-day live forecast horizon.',
        suitability: {
          isSuitable: true,
          advisoryType: 'neutral',
          warning: null,
          recommendation: null,
        },
      });
    }

    const evaluation = evaluateOutfitForecastSuitability(outfit, forecastDay);

    return res.status(200).json({
      success: true,
      withinForecastHorizon: true,
      forecastDay,
      suitability: evaluation,
    });
  } catch (error) {
    console.error('[WeatherController] Suitability check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to evaluate weather suitability.',
      error: error.message,
    });
  }
}

module.exports = {
  getCurrentWeather,
  getForecast,
  searchCities,
  getWeatherOutfitRecommendations,
  checkOutfitWeatherSuitability,
};
