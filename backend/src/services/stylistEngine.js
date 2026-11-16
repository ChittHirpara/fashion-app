const { ClothingItem } = require('../models/ClothingItem');
const { generateStylistChatWithGemini } = require('./geminiService');

/**
 * Intelligent Rule-Based Fallback when Gemini is unavailable or during offline testing
 */
function buildFallbackStylistResponse({ user, wardrobeItems, userMessage }) {
  const query = userMessage.toLowerCase().trim();

  // 1. Empty wardrobe handling
  if (!wardrobeItems || wardrobeItems.length === 0) {
    return {
      message:
        "Welcome to your ReWear AI styling studio! I'm here to help you style your existing pieces with editorial intention. Your digital wardrobe is currently empty—add 2 or 3 foundational pieces (such as a tailored trouser and a crisp shirt), and I'll immediately begin styling looks for you.",
      outfit: null,
      referencedClothingItemIds: [],
    };
  }

  const tops = wardrobeItems.filter((i) => i.category === 'tops');
  const bottoms = wardrobeItems.filter((i) => i.category === 'bottoms');
  const dresses = wardrobeItems.filter((i) => i.category === 'dresses');
  const shoes = wardrobeItems.filter((i) => i.category === 'shoes');
  const outerwear = wardrobeItems.filter((i) => i.category === 'outerwear');

  // 2. Specific Garment Mention
  let targetItem = null;
  for (const item of wardrobeItems) {
    const itemName = item.name.toLowerCase();
    const itemSub = (item.subcategory || '').toLowerCase();
    const itemColor = (item.primaryColor || '').toLowerCase();

    if (
      query.includes(itemName) ||
      (itemColor && query.includes(itemColor) && (query.includes('trouser') || query.includes('pant') || query.includes('shirt') || query.includes('blazer') || query.includes('coat'))) ||
      (itemSub && query.includes(itemSub))
    ) {
      targetItem = item;
      break;
    }
  }

  if (targetItem) {
    // Found a piece mentioned in the prompt! Pair it with a complementary item
    let partnerItem = null;
    let partnerRole = 'bottom';

    if (targetItem.category === 'tops') {
      partnerItem = bottoms[0] || null;
      partnerRole = 'bottom';
    } else if (targetItem.category === 'bottoms') {
      partnerItem = tops[0] || null;
      partnerRole = 'top';
    } else if (targetItem.category === 'outerwear') {
      partnerItem = tops[0] || bottoms[0] || null;
      partnerRole = partnerItem ? (partnerItem.category === 'tops' ? 'top' : 'bottom') : 'layer';
    }

    if (partnerItem) {
      const items = [
        {
          clothingItemId: String(targetItem._id),
          role: targetItem.category === 'tops' ? 'top' : targetItem.category === 'bottoms' ? 'bottom' : 'outerwear',
        },
        {
          clothingItemId: String(partnerItem._id),
          role: partnerRole,
        },
      ];

      if (shoes.length > 0) {
        items.push({ clothingItemId: String(shoes[0]._id), role: 'shoes' });
      }

      return {
        message: `Styling your **${targetItem.name}** is all about proportional balance and intentional contrast. I paired it with your **${partnerItem.name}** to create a relaxed yet polished silhouette that feels completely elevated.`,
        outfit: {
          name: `Curated ${targetItem.name} Ensemble`,
          description: `A sophisticated combination centering around your ${targetItem.name}, harmonized with ${partnerItem.name}.`,
          style: 'Minimalist',
          occasion: 'Everyday',
          matchScore: 93,
          stylingTips: [
            'Maintain a clean silhouette with gentle cuff roll or front tuck.',
            'Keep complementary accessories understated and warm-toned.',
          ],
          items,
        },
        referencedClothingItemIds: items.map((i) => i.clothingItemId),
      };
    }
  }

  // 3. Occasion or Style Queries (Office, College, Party, Date, Old Money, Minimalist)
  const isOffice = query.includes('office') || query.includes('work');
  const isCollege = query.includes('college') || query.includes('class') || query.includes('campus');
  const isParty = query.includes('party') || query.includes('night') || query.includes('date');
  const isOldMoney = query.includes('old money') || query.includes('luxury') || query.includes('quiet');

  if (isOffice || isCollege || isParty || isOldMoney || query.includes('what should i wear') || query.includes('suggest') || query.includes('outfit')) {
    const chosenOccasion = isOffice ? 'Office' : isCollege ? 'College' : isParty ? 'Party' : 'Everyday';
    const chosenStyle = isOldMoney ? 'Old Money' : isOffice ? 'Smart Casual' : 'Minimalist';

    if ((tops.length >= 1 && bottoms.length >= 1) || dresses.length >= 1) {
      let items = [];

      if (tops.length >= 1 && bottoms.length >= 1) {
        items = [
          { clothingItemId: String(tops[0]._id), role: 'top' },
          { clothingItemId: String(bottoms[0]._id), role: 'bottom' },
        ];
      } else if (dresses.length >= 1) {
        items = [{ clothingItemId: String(dresses[0]._id), role: 'dress' }];
      }

      if (shoes.length > 0) {
        items.push({ clothingItemId: String(shoes[0]._id), role: 'shoes' });
      }
      if (outerwear.length > 0 && (isOffice || isOldMoney)) {
        items.push({ clothingItemId: String(outerwear[0]._id), role: 'outerwear' });
      }

      return {
        message: `For your ${chosenOccasion.toLowerCase()} look with an ${chosenStyle.toLowerCase()} aesthetic, I've styled a cohesive combination from your wardrobe. The tones complement each other effortlessly while honoring your capsule proportions.`,
        outfit: {
          name: `${chosenStyle} ${chosenOccasion} Silhouette`,
          description: `A curated look balancing structure and comfort tailored for ${chosenOccasion.toLowerCase()}.`,
          style: chosenStyle,
          occasion: chosenOccasion,
          matchScore: 94,
          stylingTips: [
            'Focus on clean tailoring and crisp lines.',
            'Coordinate shoe tone with leather or metal accents.',
          ],
          items,
        },
        referencedClothingItemIds: items.map((i) => i.clothingItemId),
      };
    }
  }

  // 4. Fabric Care / General Fashion Questions
  if (query.includes('care') || query.includes('wash') || query.includes('linen') || query.includes('silk') || query.includes('wool')) {
    return {
      message:
        'When caring for luxury fabrics like linen, silk, and wool, always prioritize gentle cold washing or steaming over harsh detergent and high heat. Steaming preserves natural fiber elasticity and drape while extending the lifespan of your wardrobe by years.',
      outfit: null,
      referencedClothingItemIds: [],
    };
  }

  // 5. Default Conversational Stylist Reply
  return {
    message:
      "I'm here to help elevate your personal style! You can ask me what to wear for a specific occasion (like office or dinner), ask how to style a particular piece in your closet, or request a complete capsule combination.",
    outfit: null,
    referencedClothingItemIds: [],
  };
}

/**
 * Process a stylist chat message with Gemini 2.5 Flash and robust fallback
 */
async function processStylistChat({ user, conversationHistory = [], userMessage }) {
  // 1. Fetch user's actual MongoDB wardrobe
  const wardrobeItems = await ClothingItem.find({ userId: user._id }).lean();

  const itemMap = new Map();
  wardrobeItems.forEach((item) => {
    itemMap.set(String(item._id), item);
  });

  // 2. Call Gemini AI
  let geminiReply = null;
  try {
    geminiReply = await generateStylistChatWithGemini({
      user,
      wardrobeItems,
      conversationHistory,
      userMessage,
    });
  } catch (err) {
    console.warn('[StylistEngine] Gemini error:', err.message);
  }

  // 3. Post-validate Gemini Response
  if (geminiReply && typeof geminiReply.message === 'string') {
    let validatedOutfit = null;
    const validatedIds = new Set();

    if (geminiReply.outfit && Array.isArray(geminiReply.outfit.items)) {
      const validItems = [];
      let hasTop = false;
      let hasBottom = false;
      let hasDress = false;

      for (const it of geminiReply.outfit.items) {
        const idStr = String(it.clothingItemId || it.id || '');
        if (itemMap.has(idStr)) {
          const realGarment = itemMap.get(idStr);
          if (realGarment.category === 'tops') hasTop = true;
          if (realGarment.category === 'bottoms') hasBottom = true;
          if (realGarment.category === 'dresses') hasDress = true;

          validItems.push({
            clothingItemId: idStr,
            role: String(it.role || realGarment.category || 'top').toLowerCase(),
          });
          validatedIds.add(idStr);
        }
      }

      // Check category compatibility: must have (top + bottom) or (dress)
      if ((hasTop && hasBottom) || hasDress) {
        validatedOutfit = {
          name: String(geminiReply.outfit.name || 'Curated Look').trim(),
          description: String(geminiReply.outfit.description || '').trim(),
          style: String(geminiReply.outfit.style || 'Minimalist').trim(),
          occasion: String(geminiReply.outfit.occasion || 'Everyday').trim(),
          matchScore: typeof geminiReply.outfit.matchScore === 'number'
            ? Math.min(99, Math.max(70, Math.round(geminiReply.outfit.matchScore)))
            : 90,
          stylingTips: Array.isArray(geminiReply.outfit.stylingTips)
            ? geminiReply.outfit.stylingTips.map(String)
            : [],
          items: validItems,
        };
      }
    }

    // Also collect referenced item IDs if specified
    if (Array.isArray(geminiReply.referencedClothingItemIds)) {
      geminiReply.referencedClothingItemIds.forEach((id) => {
        const idStr = String(id);
        if (itemMap.has(idStr)) validatedIds.add(idStr);
      });
    }

    return {
      message: geminiReply.message.trim(),
      outfit: validatedOutfit,
      referencedClothingItemIds: Array.from(validatedIds),
    };
  }

  // 4. Fallback Stylist Response if Gemini is null/unavailable
  const fallback = buildFallbackStylistResponse({
    user,
    wardrobeItems,
    userMessage,
  });

  return fallback;
}

module.exports = {
  processStylistChat,
  buildFallbackStylistResponse,
};
