const { GoogleGenAI } = require('@google/genai');
const { VALID_CATEGORIES } = require('../models/ClothingItem');

const SYSTEM_INSTRUCTION = `You are an expert luxury fashion stylist and digital wardrobe cataloger.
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
            { text: SYSTEM_INSTRUCTION },
            {
              inlineData: {
                mimeType: mimetype,
                data: imageBuffer.toString('base64'),
              },
            },
          ],
        },
      ],
    });

    const responseText = response.text;
    const parsedData = parseCleanJSON(responseText);
    const normalized = normalizeAnalysis(parsedData);

    return {
      ...normalized,
      isAiGenerated: true,
    };
  } catch (error) {
    console.error('[Gemini] Error analyzing clothing image:', error.message);
    // Graceful fallback so upload / add flow is never blocked
    return {
      name: 'Curated Fashion Piece',
      category: 'tops',
      subcategory: 'shirt',
      primaryColor: 'neutral',
      secondaryColors: [],
      pattern: 'solid',
      occasions: ['casual', 'everyday'],
      styleTags: ['minimalist', 'timeless'],
      isAiGenerated: false,
      aiError: error.message,
    };
  }
};

module.exports = {
  analyzeClothingImage,
};
