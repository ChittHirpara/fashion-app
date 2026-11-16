/**
 * ReWear AI - Weather-Based Fashion Engine
 * Analyzes meteorological metrics (temperature, humidity, rain, wind)
 * and evaluates digital wardrobe items for meteorological and editorial suitability.
 */

/**
 * Determine temperature tier
 */
function getTemperatureTier(temp) {
  if (temp >= 25) return 'HOT';
  if (temp >= 18) return 'WARM';
  if (temp >= 10) return 'COOL';
  return 'COLD';
}

/**
 * Generate editorial styling advice based on weather metrics
 */
function generateWeatherStylingAdvice({
  temperature,
  feelsLike,
  condition,
  rainProbability,
  windSpeed,
}) {
  const tier = getTemperatureTier(temperature);
  const isRainy = rainProbability >= 40 || condition.toLowerCase().includes('rain');
  const isWindy = windSpeed >= 22;

  let advice = '';

  switch (tier) {
    case 'HOT':
      advice = `Sunlit warmth at ${temperature}°C calls for breathable, unrestrictive silhouettes. Favor lightweight cotton or linen shirting paired with tailored shorts or light trousers. Avoid heavy layering and opt for effortless movement.`;
      break;
    case 'WARM':
      advice = `Mild, temperate conditions (${temperature}°C) offer the ultimate styling versatility. An airy button-down or classic knit tee pairs effortlessly with tailored chinos or pleated trousers. Bring a lightweight cardigan or unstructured blazer for the evening breeze.`;
      break;
    case 'COOL':
      advice = `Crisp air (${temperature}°C) demands intentional midweight layering. Style fine-gauge knitwear under an iconic trench coat or tailored wool blazer with structured denim or wool trousers.`;
      break;
    case 'COLD':
      advice = `Chilly climate at ${temperature}°C (feels like ${feelsLike}°C) requires structured warmth. Anchor your silhouette with a statement wool coat or padded outerwear over warm knitwear and finished with resilient leather boots.`;
      break;
  }

  if (isRainy) {
    advice += ` Precipitation is probable (${rainProbability}% chance of rain). Shield your ensemble with a water-repellent trench and choose closed leather footwear over delicate canvas or suede.`;
  }

  if (isWindy && !isRainy) {
    advice += ` Brisk winds (${windSpeed} km/h) are expected. Choose structured garments with clean, tailored lines over loose, billowing fabrics.`;
  }

  return advice;
}

/**
 * Score a single clothing item for weather suitability
 * Returns score from 0 to 100
 */
function scoreGarmentForWeather(item, { temperature, rainProbability, windSpeed }) {
  const tier = getTemperatureTier(temperature);
  const category = (item.category || '').toLowerCase();
  const subCategory = (item.subCategory || '').toLowerCase();
  const name = (item.name || '').toLowerCase();
  const tags = (item.styleTags || []).map((t) => t.toLowerCase());

  let score = 70; // baseline

  // Helper check
  const textIncludes = (...words) => {
    return words.some(
      (w) => subCategory.includes(w) || name.includes(w) || tags.includes(w)
    );
  };

  if (tier === 'HOT') {
    // Favor light tops, breathable pieces, shorts, skirts, sandals
    if (category === 'outerwear') {
      if (textIncludes('coat', 'parka', 'wool', 'puffer', 'down', 'trench')) {
        score -= 50; // strongly penalize heavy outerwear in hot weather
      } else {
        score -= 25;
      }
    }
    if (textIncludes('wool', 'fleece', 'knit', 'sweater', 'turtleneck', 'hoodie')) {
      score -= 40;
    }
    if (textIncludes('linen', 'cotton', 'silk', 'short', 'tank', 'tee', 't-shirt', 'sundress', 'sandal')) {
      score += 25;
    }
    if (textIncludes('shorts', 'skirt', 'bermuda')) {
      score += 20;
    }
  } else if (tier === 'WARM') {
    // Mild, versatile
    if (textIncludes('parka', 'heavy', 'down', 'puffer')) {
      score -= 30;
    }
    if (category === 'outerwear' && textIncludes('blazer', 'cardigan', 'light', 'denim')) {
      score += 15;
    }
    if (textIncludes('shirt', 'blouse', 'tee', 'chino', 'dress', 'loafer', 'sneaker')) {
      score += 15;
    }
  } else if (tier === 'COOL') {
    // Midweight, knitwear, trench, light coat
    if (textIncludes('tank', 'crop', 'shorts', 'sandal', 'flip flop')) {
      score -= 35;
    }
    if (category === 'outerwear' && textIncludes('trench', 'blazer', 'jacket', 'coat')) {
      score += 25;
    }
    if (textIncludes('sweater', 'knit', 'long sleeve', 'cardigan', 'trouser', 'jeans', 'boot')) {
      score += 20;
    }
  } else if (tier === 'COLD') {
    // Heavy outerwear, wool, cashmere, boots
    if (textIncludes('tank', 'crop', 'shorts', 'sandal', 'slides', 'sleeveless', 'linen')) {
      score -= 50;
    }
    if (category === 'outerwear') {
      score += 30;
      if (textIncludes('wool', 'coat', 'parka', 'down', 'puffer', 'overcoat')) {
        score += 15;
      }
    }
    if (textIncludes('wool', 'cashmere', 'knit', 'turtleneck', 'sweater', 'fleece', 'boot', 'boots')) {
      score += 25;
    }
    if (category === 'shoes' && textIncludes('boot', 'leather', 'sneaker')) {
      score += 15;
    }
  }

  // Rain adjustments
  if (rainProbability >= 40) {
    if (category === 'outerwear' && textIncludes('trench', 'rain', 'waterproof', 'jacket')) {
      score += 20;
    }
    if (category === 'shoes') {
      if (textIncludes('boot', 'leather', 'waterproof')) {
        score += 15;
      }
      if (textIncludes('canvas', 'suede', 'sandal', 'open')) {
        score -= 30;
      }
    }
  }

  // Wind adjustments
  if (windSpeed >= 22) {
    if (category === 'outerwear' && textIncludes('jacket', 'coat', 'trench', 'windbreaker')) {
      score += 10;
    }
  }

  return Math.max(10, Math.min(100, score));
}

/**
 * Filter and sort wardrobe items by weather suitability
 */
function rankWardrobeForWeather(items, weatherContext) {
  return items
    .map((item) => ({
      item,
      score: scoreGarmentForWeather(item, weatherContext),
    }))
    .sort((a, b) => b.score - a.score);
}

/**
 * Check weather suitability of a scheduled outfit for an upcoming forecast
 */
function evaluateOutfitForecastSuitability(outfit, forecastDay) {
  if (!forecastDay || !outfit || !outfit.clothingItems) {
    return {
      isSuitable: true,
      advisoryType: 'neutral',
      warning: null,
      recommendation: null,
    };
  }

  const temp = forecastDay.tempMax ?? 20;
  const rainProb = forecastDay.rainProbability ?? 0;
  const garments = outfit.clothingItems
    .map((ci) => (typeof ci.clothingItemId === 'object' ? ci.clothingItemId : null))
    .filter(Boolean);

  const hasOuterwear = garments.some((g) => (g.category || '').toLowerCase() === 'outerwear');
  const hasWarmKnit = garments.some((g) => {
    const text = `${g.name || ''} ${g.subCategory || ''}`.toLowerCase();
    return text.includes('sweater') || text.includes('knit') || text.includes('wool') || text.includes('cashmere');
  });
  const hasBootsOrClosedShoes = garments.some((g) => {
    const text = `${g.name || ''} ${g.subCategory || ''}`.toLowerCase();
    return text.includes('boot') || text.includes('leather') || text.includes('sneaker');
  });
  const hasSandalsOrOpen = garments.some((g) => {
    const text = `${g.name || ''} ${g.subCategory || ''}`.toLowerCase();
    return text.includes('sandal') || text.includes('slide') || text.includes('open');
  });

  // Rain Advisory
  if (rainProb >= 40) {
    if (!hasOuterwear) {
      return {
        isSuitable: false,
        advisoryType: 'rain',
        warning: `Rain anticipated (${rainProb}% probability).`,
        recommendation: 'Add a trench coat or tailored waterproof outerwear to shield this look.',
      };
    }
    if (hasSandalsOrOpen) {
      return {
        isSuitable: false,
        advisoryType: 'rain',
        warning: `Rain anticipated (${rainProb}% probability).`,
        recommendation: 'Swap lightweight sandals for resilient leather footwear or boots.',
      };
    }
  }

  // Cold Weather Advisory
  if (temp < 12) {
    if (!hasOuterwear && !hasWarmKnit) {
      return {
        isSuitable: false,
        advisoryType: 'cold',
        warning: `Cold temperature forecast (${temp}°C).`,
        recommendation: 'This ensemble lacks thermal layering. Layer with a wool overcoat or cashmere sweater.',
      };
    }
  }

  // Hot Weather Advisory
  if (temp >= 26) {
    const hasHeavyCoat = garments.some((g) => {
      const text = `${g.name || ''} ${g.subCategory || ''}`.toLowerCase();
      return text.includes('wool coat') || text.includes('parka') || text.includes('puffer') || text.includes('down');
    });
    if (hasHeavyCoat) {
      return {
        isSuitable: false,
        advisoryType: 'heat',
        warning: `Warm temperatures forecast (${temp}°C).`,
        recommendation: 'Heavy outerwear will feel uncomfortable. Swap for an unlined shirt or light blazer.',
      };
    }
  }

  return {
    isSuitable: true,
    advisoryType: 'optimal',
    warning: null,
    recommendation: 'This ensemble harmonizes with the projected weather conditions.',
  };
}

/**
 * Resilient Algorithmic Weather Outfit Generator
 * Combines authentic items from the user's wardrobe matching weather criteria
 */
function generateAlgorithmicWeatherOutfits(wardrobeItems, weatherContext, occasion = 'Everyday') {
  const ranked = rankWardrobeForWeather(wardrobeItems, weatherContext);
  const byCategory = {
    tops: ranked.filter((r) => (r.item.category || '').toLowerCase() === 'tops'),
    bottoms: ranked.filter((r) => (r.item.category || '').toLowerCase() === 'bottoms'),
    dresses: ranked.filter((r) => (r.item.category || '').toLowerCase() === 'dresses'),
    outerwear: ranked.filter((r) => (r.item.category || '').toLowerCase() === 'outerwear'),
    shoes: ranked.filter((r) => (r.item.category || '').toLowerCase() === 'shoes'),
    accessories: ranked.filter((r) => (r.item.category || '').toLowerCase() === 'accessories'),
  };

  const outfits = [];
  const tier = getTemperatureTier(weatherContext.temperature);
  const advice = generateWeatherStylingAdvice(weatherContext);

  // Strategy 1: Top + Bottom + Shoes (+ Outerwear if cold/rainy)
  if (byCategory.tops.length > 0 && byCategory.bottoms.length > 0) {
    const top = byCategory.tops[0].item;
    const bottom = byCategory.bottoms[0].item;
    const shoes = byCategory.shoes[0]?.item || null;
    const outerwear =
      (tier === 'COLD' || tier === 'COOL' || weatherContext.rainProbability >= 40) &&
      byCategory.outerwear.length > 0
        ? byCategory.outerwear[0].item
        : null;

    const items = [
      { clothingItemId: top._id, role: 'top', item: top },
      { clothingItemId: bottom._id, role: 'bottom', item: bottom },
    ];
    if (outerwear) {
      items.push({ clothingItemId: outerwear._id, role: 'outerwear', item: outerwear });
    }
    if (shoes) {
      items.push({ clothingItemId: shoes._id, role: 'shoes', item: shoes });
    }

    outfits.push({
      name: `${tier === 'HOT' ? 'Breezy' : tier === 'COLD' ? 'Insulated' : 'Tailored'} ${occasion} Ensemble`,
      description: `Curated for ${weatherContext.temperature}°C ${weatherContext.condition}. Balances weather defense with effortless tailoring.`,
      style: top.styleTags?.[0] || 'Minimalist',
      occasion,
      mood: 'Effortless',
      items,
      stylingTips: [
        `Optimal for ${weatherContext.temperature}°C with ${weatherContext.rainProbability}% precipitation chance.`,
        'Balanced proportions keep this look sharp from morning commute to evening dinner.',
      ],
      colorHarmony: `${top.primaryColor || 'Neutral'} paired with ${bottom.primaryColor || 'Neutral'}`,
      matchScore: Math.min(98, Math.round((byCategory.tops[0].score + byCategory.bottoms[0].score) / 2)),
    });
  }

  // Strategy 2: Second combo or Dress alternative
  if (byCategory.dresses.length > 0 && tier !== 'COLD') {
    const dress = byCategory.dresses[0].item;
    const shoes = byCategory.shoes[0]?.item || null;
    const outerwear =
      (tier === 'COOL' || weatherContext.rainProbability >= 40) && byCategory.outerwear.length > 0
        ? byCategory.outerwear[0].item
        : null;

    const items = [{ clothingItemId: dress._id, role: 'dress', item: dress }];
    if (outerwear) items.push({ clothingItemId: outerwear._id, role: 'outerwear', item: outerwear });
    if (shoes) items.push({ clothingItemId: shoes._id, role: 'shoes', item: shoes });

    outfits.push({
      name: `Editorial ${dress.name} Weather Look`,
      description: `A fluid silhouette styled specifically for ${weatherContext.condition} at ${weatherContext.temperature}°C.`,
      style: dress.styleTags?.[0] || 'Elegant',
      occasion,
      mood: 'Sophisticated',
      items,
      stylingTips: [
        'A single standout silhouette allows accessories and outerwear to provide subtle temperature calibration.',
      ],
      colorHarmony: dress.primaryColor || 'Monochrome',
      matchScore: 92,
    });
  } else if (byCategory.tops.length > 1 && byCategory.bottoms.length > 0) {
    const top = byCategory.tops[1].item;
    const bottom = byCategory.bottoms[0].item;
    const shoes = byCategory.shoes[0]?.item || null;

    const items = [
      { clothingItemId: top._id, role: 'top', item: top },
      { clothingItemId: bottom._id, role: 'bottom', item: bottom },
    ];
    if (shoes) items.push({ clothingItemId: shoes._id, role: 'shoes', item: shoes });

    outfits.push({
      name: `Casual Weather-Ready ${occasion} Edit`,
      description: `Relaxed pairing thoughtfully calibrated for ${weatherContext.temperature}°C.`,
      style: 'Casual',
      occasion,
      mood: 'Relaxed',
      items,
      stylingTips: [
        'Breathable materials provide temperature comfort throughout variable daytime hours.',
      ],
      colorHarmony: 'Classic Neutral Harmony',
      matchScore: 88,
    });
  }

  return {
    outfits,
    weatherAdvice: advice,
  };
}

module.exports = {
  getTemperatureTier,
  generateWeatherStylingAdvice,
  scoreGarmentForWeather,
  rankWardrobeForWeather,
  evaluateOutfitForecastSuitability,
  generateAlgorithmicWeatherOutfits,
};
