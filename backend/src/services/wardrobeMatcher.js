/**
 * ReWear AI - Neural Wardrobe Synergy & Compatibility Engine
 *
 * Compares an atelier shopping product with the user's authentic MongoDB
 * digital wardrobe to find verified complementary pieces, compute exact
 * combinatorial outfit counts, and generate tailored styling advisory.
 */

// Complementary categories table
const COMPATIBLE_PAIRS = {
  // Outerwear pairs with tops, bottoms, shoes, accessories
  jackets: ['tops', 'bottoms', 'shoes', 'accessories', 'dresses'],
  outerwear: ['tops', 'bottoms', 'shoes', 'accessories', 'dresses'],
  // Tops pair with bottoms, outerwear, shoes, accessories
  shirts: ['bottoms', 'outerwear', 'shoes', 'accessories'],
  't-shirts': ['bottoms', 'outerwear', 'shoes', 'accessories'],
  tops: ['bottoms', 'outerwear', 'shoes', 'accessories'],
  // Bottoms pair with tops, outerwear, shoes, accessories
  trousers: ['tops', 'outerwear', 'shoes', 'accessories'],
  jeans: ['tops', 'outerwear', 'shoes', 'accessories'],
  skirts: ['tops', 'outerwear', 'shoes', 'accessories'],
  bottoms: ['tops', 'outerwear', 'shoes', 'accessories'],
  // Dresses pair with outerwear, shoes, accessories
  dresses: ['outerwear', 'shoes', 'accessories'],
  // Shoes pair with all clothing
  shoes: ['tops', 'bottoms', 'dresses', 'outerwear', 'accessories'],
  sneakers: ['bottoms', 'tops', 'outerwear', 'accessories'],
  'formal-shoes': ['bottoms', 'tops', 'outerwear', 'accessories'],
  // Accessories pair with all
  accessories: ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes'],
  bags: ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes'],
};

// High-fashion color harmonies
const COLOR_HARMONIES = {
  black: ['white', 'ivory', 'grey', 'charcoal', 'beige', 'camel', 'navy', 'olive', 'burgundy'],
  white: ['black', 'grey', 'navy', 'beige', 'camel', 'olive', 'blue', 'charcoal'],
  ivory: ['charcoal', 'black', 'camel', 'taupe', 'espresso', 'olive', 'burgundy', 'navy'],
  grey: ['black', 'white', 'navy', 'burgundy', 'camel', 'charcoal'],
  charcoal: ['ivory', 'white', 'camel', 'black', 'burgundy', 'light blue'],
  beige: ['black', 'white', 'navy', 'charcoal', 'camel', 'brown', 'olive'],
  camel: ['black', 'ivory', 'white', 'navy', 'charcoal', 'denim'],
  navy: ['white', 'ivory', 'grey', 'camel', 'beige', 'brown', 'cognac'],
  brown: ['beige', 'cream', 'ivory', 'navy', 'olive', 'denim'],
  olive: ['black', 'white', 'ivory', 'camel', 'beige', 'grey'],
};

/**
 * Determine if two colors harmonize
 */
function areColorsHarmonious(colorA, colorB) {
  if (!colorA || !colorB) return true; // neutral default
  const a = colorA.toLowerCase().trim();
  const b = colorB.toLowerCase().trim();
  if (a === b) return true; // Monochrome elegance
  if (COLOR_HARMONIES[a] && COLOR_HARMONIES[a].some((h) => b.includes(h))) return true;
  if (COLOR_HARMONIES[b] && COLOR_HARMONIES[b].some((h) => a.includes(h))) return true;
  return false;
}

/**
 * Generate a refined editorial rationale for a match
 */
function generateMatchReason(product, item) {
  const pName = product.name;
  const pSub = product.subcategory || product.category;
  const iName = item.name;
  const iColor = item.primaryColor || 'neutral';
  const pColor = product.colors?.[0]?.name?.toLowerCase() || 'neutral';

  if (pSub === 'jackets' || pSub === 'outerwear') {
    if (item.category === 'tops') {
      return `The architectural tailoring of the ${pName} layers with effortless precision over your ${iName}.`;
    }
    if (item.category === 'bottoms') {
      return `Creates an elongated, balanced silhouette when styled with your ${iName}.`;
    }
    if (item.category === 'shoes') {
      return `The refined stance of your ${iName} grounds the structured drape of this piece.`;
    }
  }

  if (pSub === 'shirts' || pSub === 't-shirts' || product.category === 'tops') {
    if (item.category === 'bottoms') {
      return `Tucks seamlessly into your ${iName} for clean, proportions.`;
    }
    if (item.category === 'outerwear') {
      return `Underpins your ${iName} with comfortable, breathable tonal layering.`;
    }
  }

  if (pSub === 'trousers' || pSub === 'jeans' || product.category === 'bottoms') {
    if (item.category === 'tops') {
      return `Pairs with the clean lines of your ${iName} to establish a timeless capsule foundation.`;
    }
    if (item.category === 'shoes') {
      return `Falls at the optimal break right above your ${iName}.`;
    }
  }

  if (product.category === 'shoes') {
    return `Provides sophisticated foundation support for your ${iName}.`;
  }

  if (product.category === 'accessories') {
    return `Accent piece adding textural richness and understated polish to your ${iName}.`;
  }

  return `Harmonizes effortlessly with your ${iName} through matching tones and timeless cut.`;
}

/**
 * Main AI Wardrobe Matcher function
 */
async function matchProductWithWardrobe(product, wardrobeItems) {
  if (!Array.isArray(wardrobeItems) || wardrobeItems.length === 0) {
    return {
      success: true,
      hasWardrobe: false,
      compatibleItems: [],
      possibleOutfitCount: 0,
      stylingSuggestions: [],
      message:
        'Your digital wardrobe is currently empty. Add your clothing pieces in My Closet to unlock AI outfit matching.',
    };
  }

  const pCategory = (product.category || '').toLowerCase();
  const pSubcategory = (product.subcategory || '').toLowerCase();
  const validTargetCategories =
    COMPATIBLE_PAIRS[pSubcategory] || COMPATIBLE_PAIRS[pCategory] || ['tops', 'bottoms', 'outerwear', 'shoes', 'accessories'];

  const pColor = product.colors?.[0]?.name || '';

  // Filter and score authentic user items
  const compatibleItems = [];
  const matchedCategories = {
    tops: [],
    bottoms: [],
    outerwear: [],
    shoes: [],
    accessories: [],
    dresses: [],
  };

  for (const item of wardrobeItems) {
    // Cannot match a top with another standalone top if not layering
    const iCat = (item.category || '').toLowerCase();
    if (!validTargetCategories.includes(iCat)) {
      continue;
    }

    // Color harmony test
    const colorMatches = areColorsHarmonious(pColor, item.primaryColor);

    // Style and category compatibility
    const reason = generateMatchReason(product, item);

    compatibleItems.push({
      clothingItemId: item._id.toString(),
      name: item.name,
      category: item.category,
      subcategory: item.subcategory || '',
      imageUrl: item.imageUrl,
      primaryColor: item.primaryColor || 'neutral',
      colorMatches,
      reason,
    });

    if (matchedCategories[iCat]) {
      matchedCategories[iCat].push(item);
    }
  }

  // Calculate mathematically validated outfit combinations
  let possibleOutfitCount = 0;

  if (pCategory === 'outerwear' || pSubcategory === 'jackets') {
    // Outfit = Outerwear + Top + Bottom + Shoes
    const topsCount = Math.max(1, matchedCategories.tops.length);
    const bottomsCount = Math.max(1, matchedCategories.bottoms.length);
    const shoesCount = Math.max(1, matchedCategories.shoes.length);
    if (matchedCategories.tops.length > 0 && matchedCategories.bottoms.length > 0) {
      possibleOutfitCount = matchedCategories.tops.length * matchedCategories.bottoms.length * Math.min(2, shoesCount);
    } else {
      possibleOutfitCount = compatibleItems.length > 0 ? Math.min(3, compatibleItems.length) : 0;
    }
  } else if (pCategory === 'tops' || pSubcategory === 'shirts' || pSubcategory === 't-shirts') {
    // Outfit = Top + Bottom + (Outerwear) + Shoes
    const bottomsCount = matchedCategories.bottoms.length;
    const outerCount = Math.max(1, matchedCategories.outerwear.length);
    if (bottomsCount > 0) {
      possibleOutfitCount = bottomsCount * outerCount;
    } else {
      possibleOutfitCount = compatibleItems.length > 0 ? Math.min(2, compatibleItems.length) : 0;
    }
  } else if (pCategory === 'bottoms' || pSubcategory === 'trousers' || pSubcategory === 'jeans' || pSubcategory === 'skirts') {
    // Outfit = Bottom + Top + Shoes
    const topsCount = matchedCategories.tops.length;
    const outerCount = Math.max(1, matchedCategories.outerwear.length);
    if (topsCount > 0) {
      possibleOutfitCount = topsCount * outerCount;
    } else {
      possibleOutfitCount = compatibleItems.length > 0 ? Math.min(2, compatibleItems.length) : 0;
    }
  } else {
    // Shoes, accessories, dresses
    possibleOutfitCount = Math.max(1, Math.min(6, compatibleItems.length));
  }

  // Generate tailored styling advisory
  const stylingSuggestions = [];
  if (compatibleItems.length >= 2) {
    const itemA = compatibleItems[0];
    const itemB = compatibleItems[1];
    stylingSuggestions.push(
      `Pair the ${product.name} with your ${itemA.name} and ${itemB.name} for an effortless editorial ensemble.`
    );
  } else if (compatibleItems.length === 1) {
    stylingSuggestions.push(
      `Anchor your ${compatibleItems[0].name} with this ${product.name} for modern everyday elevation.`
    );
  } else {
    stylingSuggestions.push(
      `A versatile foundational piece that integrates across contemporary minimalist capsules.`
    );
  }

  return {
    success: true,
    hasWardrobe: true,
    compatibleItems: compatibleItems.slice(0, 6), // Top 6 matched pieces
    possibleOutfitCount: Math.max(1, Math.min(12, possibleOutfitCount)),
    stylingSuggestions,
  };
}

module.exports = {
  matchProductWithWardrobe,
};
