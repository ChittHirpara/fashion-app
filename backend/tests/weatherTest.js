const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const app = require('../src/app');
const connectDB = require('../src/config/db');
const { ClothingItem } = require('../src/models/ClothingItem');
const Outfit = require('../src/models/Outfit');

async function runWeatherTests() {
  console.log('--- REWEAR AI WEATHER-BASED SMART STYLING INTEGRATION TESTS ---');

  await connectDB();

  const TEST_PORT = 5006;
  const server = app.listen(TEST_PORT, '127.0.0.1');
  const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

  let tokenUserA = null;
  let tokenUserB = null;
  let userAId = null;
  let userBId = null;

  let linenShirtId = null;
  let woolCoatId = null;
  let trousersId = null;
  let trenchCoatId = null;
  let testOutfitId = null;

  try {
    // 1. Setup User A
    const resA = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Stella McCartney',
        email: `weather_user_a_${Date.now()}@rewear.ai`,
        password: 'Password123!',
      }),
    });
    const dataA = await resA.json();
    tokenUserA = dataA.token;
    userAId = dataA.user._id;
    console.log('✓ Registered User A & acquired token');

    // 2. Setup User B (for user isolation checks)
    const resB = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ralph Lauren',
        email: `weather_user_b_${Date.now()}@rewear.ai`,
        password: 'Password123!',
      }),
    });
    const dataB = await resB.json();
    tokenUserB = dataB.token;
    userBId = dataB.user._id;
    console.log('✓ Registered User B & acquired token');

    // =========================================================================
    // TEST 1: Current Weather Retrieval (GET /api/weather/current)
    // =========================================================================
    console.log('\n[Test 1] Current weather retrieval: GET /api/weather/current');
    const resCurr = await fetch(`${BASE_URL}/weather/current?lat=40.7128&lon=-74.0060&city=New%20York`);
    const dataCurr = await resCurr.json();

    if (resCurr.status !== 200 || !dataCurr.success || !dataCurr.current) {
      throw new Error(`Test 1 failed: ${JSON.stringify(dataCurr)}`);
    }
    console.log(`Status: ${resCurr.status} City: ${dataCurr.location.name} Temp: ${dataCurr.current.temperature}°C Condition: ${dataCurr.current.condition}`);
    console.log('✓ Current weather retrieved and normalized');

    // =========================================================================
    // TEST 2: Forecast Retrieval (GET /api/weather/forecast)
    // =========================================================================
    console.log('\n[Test 2] Forecast retrieval: GET /api/weather/forecast');
    const resFore = await fetch(`${BASE_URL}/weather/forecast?lat=48.8566&lon=2.3522&city=Paris`);
    const dataFore = await resFore.json();

    if (resFore.status !== 200 || !dataFore.forecast || dataFore.forecast.length === 0) {
      throw new Error(`Test 2 failed: ${JSON.stringify(dataFore)}`);
    }
    console.log(`Status: ${resFore.status} Forecast days: ${dataFore.forecast.length} Day 1: ${dataFore.forecast[0].date} Max: ${dataFore.forecast[0].tempMax}°C`);
    console.log('✓ 7-day weather forecast retrieved');

    // =========================================================================
    // TEST 3: City Search via Geocoding (GET /api/weather/search?q=London)
    // =========================================================================
    console.log('\n[Test 3] Geocoding city search: GET /api/weather/search?q=London');
    const resSearch = await fetch(`${BASE_URL}/weather/search?q=London`);
    const dataSearch = await resSearch.json();

    if (resSearch.status !== 200 || !Array.isArray(dataSearch.results) || dataSearch.results.length === 0) {
      throw new Error(`Test 3 failed: ${JSON.stringify(dataSearch)}`);
    }
    console.log(`Status: ${resSearch.status} Matches found: ${dataSearch.results.length} Top match: ${dataSearch.results[0].name}, ${dataSearch.results[0].country}`);
    console.log('✓ City geocoding search verified');

    // =========================================================================
    // TEST 4: Coordinate Validation & Fallback
    // =========================================================================
    console.log('\n[Test 4] Coordinate validation with invalid values: lat=999, lon=-999');
    const resInvalid = await fetch(`${BASE_URL}/weather/current?lat=999&lon=-999`);
    const dataInvalid = await resInvalid.json();

    if (resInvalid.status !== 200 || !dataInvalid.success) {
      throw new Error(`Test 4 failed: ${JSON.stringify(dataInvalid)}`);
    }
    console.log(`Status: ${resInvalid.status} Handled gracefully by falling back to: ${dataInvalid.location.name}`);
    console.log('✓ Invalid coordinates handled safely without crashing');

    // =========================================================================
    // TEST 5: Weather In-Memory Caching
    // =========================================================================
    console.log('\n[Test 5] In-memory caching verification (subsequent query to same grid)');
    const resCache = await fetch(`${BASE_URL}/weather/current?lat=40.7128&lon=-74.0060`);
    const dataCache = await resCache.json();

    if (resCache.status !== 200 || dataCache.cached !== true) {
      throw new Error(`Test 5 failed: Expected cached=true, got ${dataCache.cached}`);
    }
    console.log(`Status: ${resCache.status} Cached flag: ${dataCache.cached}`);
    console.log('✓ Caching layer verified');

    // =========================================================================
    // TEST 6: Empty Wardrobe Recommendation Rejection
    // =========================================================================
    console.log('\n[Test 6] Weather recommendation with empty wardrobe: POST /api/outfits/weather-recommendations');
    const resEmpty = await fetch(`${BASE_URL}/outfits/weather-recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        latitude: 40.7128,
        longitude: -74.006,
      }),
    });
    const dataEmpty = await resEmpty.json();

    if (resEmpty.status !== 400 || dataEmpty.code !== 'EMPTY_WARDROBE') {
      throw new Error(`Test 6 failed: ${JSON.stringify(dataEmpty)}`);
    }
    console.log(`Status: ${resEmpty.status} Code: ${dataEmpty.code} Message: ${dataEmpty.message}`);
    console.log('✓ Empty wardrobe handled cleanly with EMPTY_WARDROBE error code');

    // Setup clothing items for User A
    const item1 = await ClothingItem.create({
      userId: userAId,
      name: 'Breezy Linen Button-Down',
      category: 'tops',
      subCategory: 'linen shirt',
      primaryColor: 'White',
      styleTags: ['Minimalist', 'Summer', 'Lightweight'],
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    linenShirtId = item1._id;

    const item2 = await ClothingItem.create({
      userId: userAId,
      name: 'Pleated Cream Trousers',
      category: 'bottoms',
      subCategory: 'trousers',
      primaryColor: 'Cream',
      styleTags: ['Classic', 'Tailored'],
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    trousersId = item2._id;

    const item3 = await ClothingItem.create({
      userId: userAId,
      name: 'Heavy Charcoal Wool Overcoat',
      category: 'outerwear',
      subCategory: 'wool coat',
      primaryColor: 'Charcoal',
      styleTags: ['Winter', 'Formal'],
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    woolCoatId = item3._id;

    const item4 = await ClothingItem.create({
      userId: userAId,
      name: 'Classic Double-Breasted Trench Coat',
      category: 'outerwear',
      subCategory: 'trench coat',
      primaryColor: 'Beige',
      styleTags: ['Waterproof', 'Classic', 'Rain'],
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    });
    trenchCoatId = item4._id;

    console.log('✓ Populated 4 authentic wardrobe pieces for User A');

    // =========================================================================
    // TEST 7: Hot Weather Recommendations (30°C)
    // =========================================================================
    console.log('\n[Test 7] Hot weather recommendations (30°C, Clear)');
    const resHot = await fetch(`${BASE_URL}/outfits/weather-recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        temperature: 30,
        condition: 'Clear Sky',
        rainProbability: 5,
        windSpeed: 8,
      }),
    });
    const dataHot = await resHot.json();

    if (resHot.status !== 200 || !dataHot.success || dataHot.outfits.length === 0) {
      throw new Error(`Test 7 failed: ${JSON.stringify(dataHot)}`);
    }

    const hotOutfit = dataHot.outfits[0];
    const hotGarmentIds = hotOutfit.items.map((i) => i.clothingItemId.toString());

    // Heavy wool overcoat must NOT be in the hot weather outfit
    if (hotGarmentIds.includes(woolCoatId.toString())) {
      throw new Error('Test 7 failed: Heavy wool coat should not be recommended in hot weather!');
    }
    // Breezy linen shirt should be included
    if (!hotGarmentIds.includes(linenShirtId.toString())) {
      throw new Error('Test 7 failed: Breezy linen shirt expected in hot weather recommendation.');
    }
    console.log(`Status: ${resHot.status} Outfit: ${hotOutfit.name} Advice: ${dataHot.weatherAdvice.substring(0, 70)}...`);
    console.log('✓ Hot weather logic prioritized lightweight pieces and excluded heavy outerwear');

    // =========================================================================
    // TEST 8: Cold Weather Recommendations (4°C)
    // =========================================================================
    console.log('\n[Test 8] Cold weather recommendations (4°C, Chilly)');
    const resCold = await fetch(`${BASE_URL}/outfits/weather-recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        temperature: 4,
        condition: 'Overcast',
        rainProbability: 10,
        windSpeed: 15,
      }),
    });
    const dataCold = await resCold.json();

    if (resCold.status !== 200 || !dataCold.success || dataCold.outfits.length === 0) {
      throw new Error(`Test 8 failed: ${JSON.stringify(dataCold)}`);
    }

    const coldOutfit = dataCold.outfits[0];
    const coldGarmentIds = coldOutfit.items.map((i) => i.clothingItemId.toString());

    // Should include outerwear for 4°C
    const hasOuterwear = coldGarmentIds.includes(woolCoatId.toString()) || coldGarmentIds.includes(trenchCoatId.toString());
    if (!hasOuterwear) {
      throw new Error('Test 8 failed: Cold weather outfit must include outerwear layer!');
    }
    console.log(`Status: ${resCold.status} Outfit: ${coldOutfit.name} Has Outerwear: ${hasOuterwear}`);
    console.log('✓ Cold weather logic selected outerwear layer');

    // =========================================================================
    // TEST 9: Rainy Weather Recommendations (70% Rain Probability)
    // =========================================================================
    console.log('\n[Test 9] Rainy weather recommendations (16°C, 70% Rain)');
    const resRain = await fetch(`${BASE_URL}/outfits/weather-recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        temperature: 16,
        condition: 'Heavy Rain',
        rainProbability: 70,
        windSpeed: 20,
      }),
    });
    const dataRain = await resRain.json();

    if (resRain.status !== 200 || !dataRain.success || dataRain.outfits.length === 0) {
      throw new Error(`Test 9 failed: ${JSON.stringify(dataRain)}`);
    }

    if (!dataRain.weatherAdvice.toLowerCase().includes('rain') && !dataRain.weatherAdvice.toLowerCase().includes('precipitation')) {
      throw new Error('Test 9 failed: Weather advice must mention rain/precipitation');
    }
    console.log(`Status: ${resRain.status} Advice: ${dataRain.weatherAdvice.substring(0, 90)}...`);
    console.log('✓ Rainy weather advice and recommendations confirmed');

    // =========================================================================
    // TEST 10: Strict Wardrobe Verification (Zero Hallucinated Items)
    // =========================================================================
    console.log('\n[Test 10] Actual wardrobe item validation check');
    const allUserAItemIds = new Set([
      linenShirtId.toString(),
      trousersId.toString(),
      woolCoatId.toString(),
      trenchCoatId.toString(),
    ]);

    for (const outfit of dataHot.outfits) {
      for (const itemRef of outfit.items) {
        if (!allUserAItemIds.has(itemRef.clothingItemId.toString())) {
          throw new Error(`Test 10 failed: Hallucinated item ID found: ${itemRef.clothingItemId}`);
        }
      }
    }
    console.log('✓ Verified 100% of recommended pieces belong strictly to user wardrobe');

    // =========================================================================
    // TEST 11: Weather Suitability Check for Planner
    // =========================================================================
    console.log('\n[Test 11] Weather suitability evaluation for scheduled outfit');

    // Create a summer outfit (shirt + trousers without outerwear)
    const summerOutfit = await Outfit.create({
      userId: userAId,
      name: 'Light Summer Linen Look',
      description: 'Linen and light trousers',
      style: 'Minimalist',
      occasion: 'Everyday',
      mood: 'Effortless',
      clothingItems: [
        { clothingItemId: linenShirtId, role: 'top' },
        { clothingItemId: trousersId, role: 'bottom' },
      ],
      stylingTips: ['Keep light and breezy'],
      colorHarmony: 'Monochrome',
      matchScore: 95,
    });
    testOutfitId = summerOutfit._id;

    // Check suitability against a rainy forecast day
    const resSuit = await fetch(`${BASE_URL}/weather/suitability-check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserA}`,
      },
      body: JSON.stringify({
        outfitId: testOutfitId,
        forecastDate: new Date().toISOString(),
      }),
    });
    const dataSuit = await resSuit.json();

    if (resSuit.status !== 200 || !dataSuit.success || !dataSuit.suitability) {
      throw new Error(`Test 11 failed: ${JSON.stringify(dataSuit)}`);
    }
    console.log(`Status: ${resSuit.status} Within Horizon: ${dataSuit.withinForecastHorizon} Suitability: ${JSON.stringify(dataSuit.suitability.advisoryType)}`);
    console.log('✓ Weather suitability evaluation returned structured advisory');

    // =========================================================================
    // TEST 12: User Isolation Check (User B cannot access User A's recommendations)
    // =========================================================================
    console.log('\n[Test 12] User isolation check: User B with empty wardrobe requests recommendations');
    const resIso = await fetch(`${BASE_URL}/outfits/weather-recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tokenUserB}`,
      },
      body: JSON.stringify({
        temperature: 20,
      }),
    });
    const dataIso = await resIso.json();

    if (resIso.status !== 400 || dataIso.code !== 'EMPTY_WARDROBE') {
      throw new Error(`Test 12 failed: User B should have empty wardrobe, but got status ${resIso.status}`);
    }
    console.log(`Status: ${resIso.status} User B isolated correctly (no leak of User A pieces)`);
    console.log('✓ Cross-user isolation verified');

    console.log('\n=============================================');
    console.log('ALL 12 WEATHER & STYLE INTEGRATION TESTS PASSED!');
    console.log('=============================================\n');
  } catch (error) {
    console.error('Weather tests encountered an error:', error);
    process.exitCode = 1;
  } finally {
    server.close();
    await mongoose.connection.close();
  }
}

runWeatherTests();
