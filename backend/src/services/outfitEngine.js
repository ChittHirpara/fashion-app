const { ClothingItem } = require('../models/ClothingItem');
const { generateOutfitsWithGemini } = require('./geminiService');

/**
 * Color Harmony Combinations for Stylist Matching
 */
const HARMONIOUS_PAIRS = [
  ['black', 'white'],
  ['black', 'grey'],
  ['black', 'beige'],
  ['navy', 'white'],
  ['navy', 'beige'],
  ['navy', 'tan'],
  ['beige', 'white'],
  ['beige', 'cream'],
  ['camel', 'black'],
  ['camel', 'white'],
  ['olive', 'cream'],
  ['olive', 'black'],
  ['brown', 'cream'],
  ['grey', 'white'],
];

/**
 * Check if two colors form an editorial harmony
 */
function checkColorHarmony(color1, color2) {
  if (!color1 || !color2) return true;
  const c1 = color1.toLowerCase().trim();
  const c2 = color2.toLowerCase().trim();
  if (c1 === c2) return true; // Monochromatic
  return HARMONIOUS_PAIRS.some(
    ([a, b]) => (a === c1 && b === c2) || (a === c2 && b === c1)
  );
}

/**
 * Check if the user's wardrobe has sufficient pieces to style an outfit
 */
function checkWardrobeSufficiency(items) {
  const categories = {
    tops: items.filter((i) => i.category === 'tops'),
    bottoms: items.filter((i) => i.category === 'bottoms'),
    dresses: items.filter((i) => i.category === 'dresses'),
    shoes: items.filter((i) => i.category === 'shoes'),
    outerwear: items.filter((i) => i.category === 'outerwear'),
    accessories: items.filter((i) => i.category === 'accessories'),
  };

  const hasTopAndBottom = categories.tops.length >= 1 && categories.bottoms.length >= 1;
  const hasDress = categories.dresses.length >= 1;

  return {
    isSufficient: hasTopAndBottom || hasDress,
    categories,
    missingSummary: !hasTopAndBottom && !hasDress
      ? 'You need at least one top and one bottom, or a dress, in your digital wardrobe to generate outfits.'
      : null,
  };
}

/**
 * Deterministic fallback styling engine when AI is unavailable or produces malformed combinations
 */
function buildAlgorithmicOutfits({ candidateItems, preferences, maxOutfits = 3 }) {
  const tops = candidateItems.filter((i) => i.category === 'tops');
  const bottoms = candidateItems.filter((i) => i.category === 'bottoms');
  const dresses = candidateItems.filter((i) => i.category === 'dresses');
  const shoes = candidateItems.filter((i) => i.category === 'shoes');
  const outerwear = candidateItems.filter((i) => i.category === 'outerwear');
  const accessories = candidateItems.filter((i) => i.category === 'accessories');

  const outfits = [];
  const targetOccasion = preferences.occasion || 'Everyday';
  const targetStyle = preferences.style || 'Minimalist';
  const targetMood = preferences.mood || 'Effortless';

  // Strategy A: Top + Bottom combinations
  for (let t = 0; t < tops.length && outfits.length < maxOutfits; t++) {
    const top = tops[t];
    for (let b = 0; b < bottoms.length && outfits.length < maxOutfits; b++) {
      const bottom = bottoms[b];

      // Avoid repeating exact top+bottom pairs
      const pairExists = outfits.some((o) =>
        o.items.some((it) => it.clothingItemId === String(top._id)) &&
        o.items.some((it) => it.clothingItemId === String(bottom._id))
      );
      if (pairExists) continue;

      const outfitItems = [
        { clothingItemId: String(top._id), role: 'top', item: top },
        { clothingItemId: String(bottom._id), role: 'bottom', item: bottom },
      ];

      // Pair Shoes if available
      if (shoes.length > 0) {
        const shoe = shoes[outfits.length % shoes.length];
        outfitItems.push({
          clothingItemId: String(shoe._id),
          role: 'shoes',
          item: shoe,
        });
      }

      // Add Layer / Outerwear if appropriate
      if (outerwear.length > 0 && outfits.length % 2 === 1) {
        const coat = outerwear[outfits.length % outerwear.length];
        outfitItems.push({
          clothingItemId: String(coat._id),
          role: 'outerwear',
          item: coat,
        });
      }

      // Add Accessories if requested and available
      if (preferences.includeAccessories !== false && accessories.length > 0) {
        const acc = accessories[outfits.length % accessories.length];
        outfitItems.push({
          clothingItemId: String(acc._id),
          role: 'accessories',
          item: acc,
        });
      }

      const matchScore = Math.min(97, Math.max(82, 85 + (outfits.length === 0 ? 9 : outfits.length === 1 ? 6 : 3)));
      const titles = [
        `The ${targetStyle} Silhouette`,
        `Curated ${targetOccasion} Ensemble`,
        `${targetMood} Capsule Balance`,
      ];

      outfits.push({
        name: titles[outfits.length] || `${targetStyle} Look`,
        description: `A thoughtfully balanced ${targetStyle.toLowerCase()} combination harmonized for ${targetOccasion.toLowerCase()} moments.`,
        style: targetStyle,
        occasion: targetOccasion,
        mood: targetMood,
        items: outfitItems,
        colorHarmony: `${top.primaryColor || 'Neutral'} paired gracefully with ${bottom.primaryColor || 'complementary tones'}`,
        stylingTips: [
          'Style with confidence and relaxed posture.',
          'Keep hardware and accents aligned with the overall mood.',
        ],
        matchScore,
      });
    }
  }

  // Strategy B: Dress combinations if needed or available
  if (dresses.length > 0 && outfits.length < maxOutfits) {
    for (let d = 0; d < dresses.length && outfits.length < maxOutfits; d++) {
      const dress = dresses[d];
      const outfitItems = [
        { clothingItemId: String(dress._id), role: 'dress', item: dress },
      ];

      if (shoes.length > 0) {
        const shoe = shoes[d % shoes.length];
        outfitItems.push({ clothingItemId: String(shoe._id), role: 'shoes', item: shoe });
      }

      if (outerwear.length > 0) {
        const coat = outerwear[d % outerwear.length];
        outfitItems.push({ clothingItemId: String(coat._id), role: 'outerwear', item: coat });
      }

      if (preferences.includeAccessories !== false && accessories.length > 0) {
        const acc = accessories[d % accessories.length];
        outfitItems.push({ clothingItemId: String(acc._id), role: 'accessories', item: acc });
      }

      outfits.push({
        name: `Monochrome ${dress.subcategory || 'Dress'} Edit`,
        description: `An effortless one-piece composition styled with intention for ${targetOccasion.toLowerCase()}.`,
        style: targetStyle,
        occasion: targetOccasion,
        mood: targetMood,
        items: outfitItems,
        colorHarmony: `Fluid ${dress.primaryColor || 'single-tone'} palette`,
        stylingTips: ['Let the silhouette of the dress lead the composition.'],
        matchScore: 91,
      });
    }
  }

  return outfits;
}

/**
 * Generate outfit recommendations for an authenticated user using their actual MongoDB items
 */
async function generateOutfitsForUser(userId, preferences = {}) {
  // 1. Fetch user's entire digital wardrobe from MongoDB
  const allItems = await ClothingItem.find({ userId }).lean();

  if (!allItems || allItems.length === 0) {
    return {
      success: false,
      code: 'EMPTY_WARDROBE',
      message: 'Your digital wardrobe is empty. Add a few pieces first to let your AI stylist generate outfits.',
      outfits: [],
    };
  }

  // 2. Check Wardrobe Sufficiency
  const sufficiency = checkWardrobeSufficiency(allItems);
  if (!sufficiency.isSufficient) {
    return {
      success: false,
      code: 'INSUFFICIENT_WARDROBE',
      message: sufficiency.missingSummary,
      outfits: [],
    };
  }

  // 3. Filter candidates based on preferences
  let candidates = [...allItems];

  // Exclude recently worn items if requested (worn within last 3 days)
  if (preferences.excludeRecentlyWorn) {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    const filtered = candidates.filter((item) => {
      if (!item.lastWornAt) return true;
      return new Date(item.lastWornAt) < threeDaysAgo;
    });

    // Only apply filter if sufficiency is preserved
    if (checkWardrobeSufficiency(filtered).isSufficient) {
      candidates = filtered;
    }
  }

  // Filter out accessories if excluded
  if (preferences.includeAccessories === false) {
    candidates = candidates.filter((item) => item.category !== 'accessories');
  }

  // Map of candidate items for rapid lookup and validation
  const itemMap = new Map();
  candidates.forEach((item) => {
    itemMap.set(String(item._id), item);
  });

  // 4. Try generating with Gemini AI
  let aiOutfits = null;
  try {
    aiOutfits = await generateOutfitsWithGemini({
      candidateItems: candidates,
      preferences,
    });
  } catch (err) {
    console.warn('[OutfitEngine] Gemini generation error, falling back to algorithmic stylist:', err.message);
  }

  let finalOutfits = [];

  // 5. Validate Gemini AI Output
  if (Array.isArray(aiOutfits) && aiOutfits.length > 0) {
    for (const rawOutfit of aiOutfits) {
      if (!Array.isArray(rawOutfit.items) || rawOutfit.items.length < 2) continue;

      const validatedItems = [];
      let hasTop = false;
      let hasBottom = false;
      let hasDress = false;

      const usedIds = new Set();

      for (const itemRef of rawOutfit.items) {
        const idStr = String(itemRef.clothingItemId || itemRef.id || '');
        if (!itemMap.has(idStr) || usedIds.has(idStr)) continue;

        const realItem = itemMap.get(idStr);
        usedIds.add(idStr);

        let role = String(itemRef.role || realItem.category || 'top').toLowerCase();
        if (realItem.category === 'tops') {
          hasTop = true;
          role = 'top';
        } else if (realItem.category === 'bottoms') {
          hasBottom = true;
          role = 'bottom';
        } else if (realItem.category === 'dresses') {
          hasDress = true;
          role = 'dress';
        } else if (realItem.category === 'shoes') {
          role = 'shoes';
        } else if (realItem.category === 'outerwear') {
          role = 'outerwear';
        } else if (realItem.category === 'accessories') {
          role = 'accessories';
        }

        validatedItems.push({
          clothingItemId: idStr,
          role,
          item: realItem,
        });
      }

      // Check category validity
      if ((hasTop && hasBottom) || hasDress) {
        finalOutfits.push({
          name: String(rawOutfit.name || 'Editorial Ensemble').trim(),
          description: String(rawOutfit.description || 'Curated fashion combination.').trim(),
          style: String(rawOutfit.style || preferences.style || 'Minimalist').trim(),
          occasion: String(rawOutfit.occasion || preferences.occasion || 'Everyday').trim(),
          mood: String(rawOutfit.mood || preferences.mood || 'Effortless').trim(),
          items: validatedItems,
          colorHarmony: String(rawOutfit.colorHarmony || 'Balanced and harmonious tones').trim(),
          stylingTips: Array.isArray(rawOutfit.stylingTips) && rawOutfit.stylingTips.length > 0
            ? rawOutfit.stylingTips.map(String)
            : ['Pair with confident, subtle accessories.'],
          matchScore: typeof rawOutfit.matchScore === 'number'
            ? Math.min(99, Math.max(70, Math.round(rawOutfit.matchScore)))
            : 88,
        });
      }
    }
  }

  // 6. If AI yielded fewer than 1 valid outfit, fall back to our Algorithmic Stylist
  if (finalOutfits.length === 0) {
    finalOutfits = buildAlgorithmicOutfits({
      candidateItems: candidates,
      preferences,
      maxOutfits: 3,
    });
  }

  return {
    success: true,
    count: finalOutfits.length,
    outfits: finalOutfits,
  };
}

module.exports = {
  checkWardrobeSufficiency,
  buildAlgorithmicOutfits,
  generateOutfitsForUser,
};
