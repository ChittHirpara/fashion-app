const { GoogleGenAI } = require('@google/genai');
const { VALID_CATEGORIES } = require('../models/ClothingItem');

const CLOTHING_SYSTEM_INSTRUCTION = `You are an expert luxury fashion stylist and digital wardrobe cataloger.
Analyze the provided clothing item photograph with high precision and return ONLY a valid JSON object matching this exact schema:
{
  "name": "concise editorial item name, e.g. 'Oversized Linen Shirt' or 'Tailored Pleated Trousers'",
  "category": "must be one of: tops, bottoms, dresses, outerwear, shoes, accessories",
  "subcategory": "specific garment type, e.g. shirt, t-shirt, jeans, trousers, blazer, trench coat, sneakers, handbag",
  "primaryColor": "dominant color name in lowercase, e.g. beige, black, navy, white, olive, brown",
  "secondaryColors": ["secondary colors if any, e.g. cream, gold"],
  "pattern": "solid, striped, plaid, floral, textured, or geometric",
  "occasions": ["array of matching occasions from: casual, office, college, party, wedding, travel, special events"],
  "styleTags": ["array of matching style tags from: minimalist, classic, streetwear, old money, sporty, ethnic, relaxed"]
}
Output pure JSON only. Do not include markdown formatting or commentary.`;

/**
 * Clean and parse AI JSON output safely
 */
const parseCleanJSON = (rawText) => {
  if (!rawText) throw new Error('Empty AI response');
  let cleaned = rawText.trim();
  // Strip markdown code fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  }
  return JSON.parse(cleaned);
};

/**
 * Validate and normalize AI analysis result
 */
const normalizeAnalysis = (data) => {
  let category = String(data.category || '').toLowerCase().trim();
  if (!VALID_CATEGORIES.includes(category)) {
    // Mapping common variants
    if (category.includes('pant') || category.includes('jean') || category.includes('trouser') || category.includes('skirt') || category.includes('short')) {
      category = 'bottoms';
    } else if (category.includes('jacket') || category.includes('coat') || category.includes('blazer') || category.includes('cardigan')) {
      category = 'outerwear';
    } else if (category.includes('boot') || category.includes('sneaker') || category.includes('heel') || category.includes('sandal') || category.includes('shoe')) {
      category = 'shoes';
    } else if (category.includes('bag') || category.includes('watch') || category.includes('hat') || category.includes('scarf') || category.includes('jewelry')) {
      category = 'accessories';
    } else if (category.includes('dress') || category.includes('gown')) {
      category = 'dresses';
    } else {
      category = 'tops';
    }
  }

  return {
    name: data.name ? String(data.name).trim() : 'Curated Clothing Piece',
    category,
    subcategory: data.subcategory ? String(data.subcategory).trim() : '',
    primaryColor: data.primaryColor ? String(data.primaryColor).toLowerCase().trim() : 'neutral',
    secondaryColors: Array.isArray(data.secondaryColors) ? data.secondaryColors.map(String) : [],
    pattern: data.pattern ? String(data.pattern).toLowerCase().trim() : 'solid',
    occasions: Array.isArray(data.occasions) && data.occasions.length > 0 ? data.occasions.map(String) : ['casual'],
    styleTags: Array.isArray(data.styleTags) && data.styleTags.length > 0 ? data.styleTags.map(String) : ['minimalist', 'classic'],
  };
};

/**
 * Analyze clothing item image with Gemini API
 * @param {Buffer} imageBuffer - Image file buffer
 * @param {string} mimetype - Image mimetype (e.g. image/jpeg, image/png)
 * @returns {Promise<object>} Structured clothing analysis
 */
const analyzeClothingImage = async (imageBuffer, mimetype = 'image/jpeg') => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.warn('[Gemini] GEMINI_API_KEY not set in environment. Using fallback intelligent heuristic analysis.');
    return {
      name: 'Curated Fashion Piece',
      category: 'tops',
      subcategory: 'shirt',
      primaryColor: 'beige',
      secondaryColors: ['white'],
      pattern: 'solid',
      occasions: ['casual', 'office'],
      styleTags: ['minimalist', 'classic'],
      isAiGenerated: false,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: CLOTHING_SYSTEM_INSTRUCTION },
            {
              inlineData: {
                data: imageBuffer.toString('base64'),
                mimeType: mimetype,
              },
            },
          ],
        },
      ],
    });

    const parsed = parseCleanJSON(response.text);
    return {
      ...normalizeAnalysis(parsed),
      isAiGenerated: true,
    };
  } catch (error) {
    console.error('[Gemini] Vision Analysis Error:', error.message);
    // Graceful fallback if Gemini quota is exceeded or processing fails
    return {
      name: 'Curated Fashion Piece',
      category: 'tops',
      subcategory: 'piece',
      primaryColor: 'neutral',
      secondaryColors: [],
      pattern: 'solid',
      occasions: ['casual'],
      styleTags: ['classic'],
      isAiGenerated: false,
    };
  }
};

/**
 * Generate outfit combinations with Gemini 2.5 Flash using authentic wardrobe items
 * @param {object} params
 * @param {Array} params.candidateItems - Array of actual items from user's MongoDB
 * @param {object} params.preferences - Styling preferences (occasion, style, mood, colors, etc.)
 * @returns {Promise<Array>} Array of raw outfit combinations from Gemini
 */
const generateOutfitsWithGemini = async ({ candidateItems, preferences = {} }) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('[Gemini] GEMINI_API_KEY not set in environment. Using algorithmic styling engine.');
    return null;
  }

  const candidateMetadata = candidateItems.map((item) => ({
    id: String(item._id),
    name: item.name,
    category: item.category,
    subcategory: item.subcategory,
    primaryColor: item.primaryColor,
    secondaryColors: item.secondaryColors,
    pattern: item.pattern,
    occasions: item.occasions,
    styleTags: item.styleTags,
  }));

  const prompt = `You are an elite haute-couture personal stylist and capsule wardrobe consultant for ReWear AI.
Given the user's authentic digital wardrobe items, curate up to 3 distinct, high-fashion outfit combinations tailored specifically for:
- Occasion: ${preferences.occasion || 'Everyday'}
- Style Aesthetic: ${preferences.style || 'Minimalist'}
- Mood: ${preferences.mood || 'Effortless'}
- Weather: ${preferences.weather || 'Mild'}
- Preferred Colors: ${preferences.preferredColors && preferences.preferredColors.length > 0 ? preferences.preferredColors.join(', ') : 'Any'}

AVAILABLE WARDROBE CANDIDATE ITEMS:
${JSON.stringify(candidateMetadata, null, 2)}

CRITICAL STYLING RULES:
1. You MUST ONLY pick items from the provided list. Every 'clothingItemId' in your response must exactly match one of the candidate IDs. NEVER invent or fabricate IDs.
2. A valid outfit MUST contain either:
   - One 'top' AND one 'bottom', OR
   - One 'dress'.
   Optionally include one 'shoes', one 'outerwear', and one 'accessories' from the list if available and harmonious.
3. Return up to 3 distinct outfits with unique names, styling tips, and color harmony insights.
4. Output ONLY a valid JSON object matching this schema:
{
  "outfits": [
    {
      "name": "Editorial Outfit Name, e.g. 'Quiet Luxury Silhouette'",
      "description": "Editorial explanation of the outfit harmony and why it fits the occasion",
      "style": "${preferences.style || 'Minimalist'}",
      "occasion": "${preferences.occasion || 'Everyday'}",
      "mood": "${preferences.mood || 'Effortless'}",
      "items": [
        { "clothingItemId": "EXACT_ID_FROM_CANDIDATE_LIST", "role": "top" },
        { "clothingItemId": "EXACT_ID_FROM_CANDIDATE_LIST", "role": "bottom" },
        { "clothingItemId": "EXACT_ID_FROM_CANDIDATE_LIST", "role": "shoes" }
      ],
      "colorHarmony": "Description of color balance",
      "stylingTips": ["Actionable styling tip 1", "Actionable styling tip 2"],
      "matchScore": 92
    }
  ]
}
Output pure JSON only. Do not include markdown fences or extraneous text.`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const parsed = parseCleanJSON(response.text);
    if (parsed && Array.isArray(parsed.outfits)) {
      return parsed.outfits;
    }
    return null;
  } catch (error) {
    console.warn('[Gemini] Outfit generation error:', error.message);
    return null;
  }
};

module.exports = {
  analyzeClothingImage,
  generateOutfitsWithGemini,
  parseCleanJSON,
  normalizeAnalysis,
};
