const { ClothingItem } = require('../models/ClothingItem');
const Outfit = require('../models/Outfit');
const OutfitSchedule = require('../models/OutfitSchedule');
const StylistConversation = require('../models/StylistConversation');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const STANDARD_CATEGORIES = ['tops', 'bottoms', 'outerwear', 'shoes', 'accessories', 'dresses'];

/**
 * Generate narrative editorial insights based strictly on factual statistics
 */
function generateEditorialFashionInsights({
  totalItems,
  utilizationRate,
  unwornCount,
  topCategory,
  topColor,
  topWornItem,
  totalConfirmedWears,
}) {
  const insights = [];

  if (totalItems === 0) {
    return [
      'Your wardrobe archive is ready to be digitized. Add your signature pieces to start unlocking analytics and wear insights.',
    ];
  }

  // 1. Utilization Insight
  if (utilizationRate >= 75) {
    insights.push(
      `Exceptional capsule efficiency: you actively rotate ${utilizationRate}% of your curated wardrobe.`
    );
  } else if (utilizationRate >= 40) {
    insights.push(
      `Healthy rotation: ${utilizationRate}% of your pieces have been worn. ${unwornCount} pieces are awaiting their first rotation.`
    );
  } else {
    insights.push(
      `High rediscovery potential: ${unwornCount} pieces have not yet been worn. Plan outfits around these to maximize your wardrobe.`
    );
  }

  // 2. Signature Color Insight
  if (topColor) {
    insights.push(
      `Signature Palette: ${topColor} is your dominant foundation, anchoring your most versatile combinations.`
    );
  }

  // 3. Category Leader
  if (topCategory && topCategory.totalWears > 0) {
    insights.push(
      `${topCategory.name.charAt(0).toUpperCase() + topCategory.name.slice(1)} leads your wear diary with ${topCategory.totalWears} confirmed rotation${topCategory.totalWears === 1 ? '' : 's'}.`
    );
  }

  // 4. Star Piece
  if (topWornItem && topWornItem.wearCount > 1) {
    insights.push(
      `Hero Piece: "${topWornItem.name}" is your most worn item, styled in ${topWornItem.wearCount} verified ensembles.`
    );
  }

  return insights;
}

/**
 * GET /api/analytics/overview
 * User-specific wardrobe overview metrics
 */
async function getAnalyticsOverview(req, res) {
  try {
    const userId = req.user._id;

    // Fetch user items
    const items = await ClothingItem.find({ userId }).lean();
    const totalClothingItems = items.length;

    // Total saved outfits
    const totalSavedOutfits = await Outfit.countDocuments({ userId });

    // Total confirmed wears from schedules
    const confirmedScheduleWears = await OutfitSchedule.countDocuments({
      userId,
      status: 'worn',
    });

    // Sum of all garment wearCounts
    const totalGarmentWears = items.reduce((acc, item) => acc + (item.wearCount || 0), 0);

    // Number of items worn at least once
    const wornItemsCount = items.filter((item) => (item.wearCount || 0) > 0).length;
    const unwornCount = totalClothingItems - wornItemsCount;

    // Wardrobe utilization percentage
    const wardrobeUtilization =
      totalClothingItems > 0 ? Math.round((wornItemsCount / totalClothingItems) * 100) : 0;

    // Most worn item
    const sortedByWear = [...items].sort((a, b) => (b.wearCount || 0) - (a.wearCount || 0));
    const topWornItem = sortedByWear.length > 0 && (sortedByWear[0].wearCount || 0) > 0 ? sortedByWear[0] : null;

    // Most popular color
    const colorCounts = {};
    items.forEach((item) => {
      const color = item.primaryColor ? item.primaryColor.trim() : null;
      if (color) {
        colorCounts[color] = (colorCounts[color] || 0) + 1;
      }
    });
    let topColor = null;
    let maxColorCount = 0;
    Object.entries(colorCounts).forEach(([color, count]) => {
      if (count > maxColorCount) {
        maxColorCount = count;
        topColor = color;
      }
    });

    // Category with most wear
    const categoryWears = {};
    items.forEach((item) => {
      const cat = (item.category || 'other').toLowerCase();
      categoryWears[cat] = (categoryWears[cat] || 0) + (item.wearCount || 0);
    });
    let topCategoryName = null;
    let topCategoryWears = 0;
    Object.entries(categoryWears).forEach(([cat, wears]) => {
      if (wears > topCategoryWears) {
        topCategoryWears = wears;
        topCategoryName = cat;
      }
    });

    // Generate narrative insights
    const insights = generateEditorialFashionInsights({
      totalItems: totalClothingItems,
      utilizationRate: wardrobeUtilization,
      unwornCount,
      topCategory: topCategoryName ? { name: topCategoryName, totalWears: topCategoryWears } : null,
      topColor,
      topWornItem,
      totalConfirmedWears: confirmedScheduleWears,
    });

    return res.status(200).json({
      success: true,
      overview: {
        totalClothingItems,
        totalSavedOutfits,
        confirmedOutfitsWorn: confirmedScheduleWears,
        totalGarmentWears,
        wardrobeUtilization,
        wornItemsCount,
        unwornGarmentsCount: unwornCount,
        topColor: topColor || 'Neutral',
        topCategory: topCategoryName || 'Tops',
        mostWornItem: topWornItem
          ? {
              _id: topWornItem._id,
              name: topWornItem.name,
              category: topWornItem.category,
              wearCount: topWornItem.wearCount || 0,
              imageUrl: topWornItem.imageUrl,
            }
          : null,
        insights,
      },
    });
  } catch (error) {
    console.error('[AnalyticsController] getAnalyticsOverview error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to compute wardrobe overview analytics.',
      error: error.message,
    });
  }
}

/**
 * GET /api/analytics/categories
 * Distribution and utilization breakdown by category
 */
async function getCategoryAnalytics(req, res) {
  try {
    const userId = req.user._id;
    const items = await ClothingItem.find({ userId }).lean();
    const totalItems = items.length;

    // Group items by category
    const catMap = {};
    STANDARD_CATEGORIES.forEach((cat) => {
      catMap[cat] = {
        category: cat,
        displayName: cat.charAt(0).toUpperCase() + cat.slice(1),
        itemCount: 0,
        totalWears: 0,
        wornItemsCount: 0,
        items: [],
      };
    });

    items.forEach((item) => {
      const cat = (item.category || 'other').toLowerCase();
      if (!catMap[cat]) {
        catMap[cat] = {
          category: cat,
          displayName: cat.charAt(0).toUpperCase() + cat.slice(1),
          itemCount: 0,
          totalWears: 0,
          wornItemsCount: 0,
          items: [],
        };
      }
      catMap[cat].itemCount += 1;
      catMap[cat].totalWears += item.wearCount || 0;
      if ((item.wearCount || 0) > 0) {
        catMap[cat].wornItemsCount += 1;
      }
      catMap[cat].items.push(item);
    });

    const categories = Object.values(catMap).map((catObj) => {
      const percentage = totalItems > 0 ? Math.round((catObj.itemCount / totalItems) * 100) : 0;
      const utilization =
        catObj.itemCount > 0 ? Math.round((catObj.wornItemsCount / catObj.itemCount) * 100) : 0;

      return {
        category: catObj.category,
        displayName: catObj.displayName,
        itemCount: catObj.itemCount,
        totalWears: catObj.totalWears,
        percentage,
        utilization,
      };
    });

    return res.status(200).json({
      success: true,
      totalItems,
      categories,
    });
  } catch (error) {
    console.error('[AnalyticsController] getCategoryAnalytics error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to aggregate category analytics.',
      error: error.message,
    });
  }
}

/**
 * GET /api/analytics/most-worn
 * Top worn garments in the user's digital wardrobe
 */
async function getMostWornClothing(req, res) {
  try {
    const userId = req.user._id;
    const limit = Math.min(parseInt(req.query.limit, 10) || 5, 20);

    const mostWorn = await ClothingItem.find({
      userId,
      wearCount: { $gt: 0 },
    })
      .sort({ wearCount: -1, lastWornAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      count: mostWorn.length,
      items: mostWorn.map((item) => ({
        _id: item._id,
        name: item.name,
        category: item.category,
        subcategory: item.subcategory,
        primaryColor: item.primaryColor,
        imageUrl: item.imageUrl,
        wearCount: item.wearCount || 0,
        lastWornAt: item.lastWornAt || null,
        isFavorite: item.isFavorite || false,
      })),
    });
  } catch (error) {
    console.error('[AnalyticsController] getMostWornClothing error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve most worn pieces.',
      error: error.message,
    });
  }
}

/**
 * GET /api/analytics/least-worn
 * Least worn / unworn garments (great for capsule rediscovery)
 */
async function getLeastWornClothing(req, res) {
  try {
    const userId = req.user._id;
    const limit = Math.min(parseInt(req.query.limit, 10) || 5, 20);

    const leastWorn = await ClothingItem.find({ userId })
      .sort({ wearCount: 1, createdAt: 1 })
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      count: leastWorn.length,
      items: leastWorn.map((item) => ({
        _id: item._id,
        name: item.name,
        category: item.category,
        subcategory: item.subcategory,
        primaryColor: item.primaryColor,
        imageUrl: item.imageUrl,
        wearCount: item.wearCount || 0,
        createdAt: item.createdAt,
        isFavorite: item.isFavorite || false,
      })),
    });
  } catch (error) {
    console.error('[AnalyticsController] getLeastWornClothing error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve least worn pieces.',
      error: error.message,
    });
  }
}

/**
 * GET /api/analytics/monthly-activity
 * Monthly confirmed wears breakdown for the past 6 months
 */
async function getMonthlyActivity(req, res) {
  try {
    const userId = req.user._id;

    // Fetch all worn schedules for the user
    const wornSchedules = await OutfitSchedule.find({
      userId,
      status: 'worn',
    })
      .select('scheduledDate')
      .lean();

    // Group by month for past 6 months
    const now = new Date();
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const monthIdx = d.getMonth();
      const label = MONTH_NAMES[monthIdx];
      const key = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;

      months.push({
        key,
        month: label,
        year,
        wearCount: 0,
      });
    }

    const monthMap = new Map();
    months.forEach((m) => monthMap.set(m.key, m));

    wornSchedules.forEach((s) => {
      if (s.scheduledDate) {
        const d = new Date(s.scheduledDate);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (monthMap.has(key)) {
          monthMap.get(key).wearCount += 1;
        }
      }
    });

    return res.status(200).json({
      success: true,
      monthlyActivity: months,
      totalWornCount: wornSchedules.length,
    });
  } catch (error) {
    console.error('[AnalyticsController] getMonthlyActivity error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to aggregate monthly activity.',
      error: error.message,
    });
  }
}

module.exports = {
  getAnalyticsOverview,
  getCategoryAnalytics,
  getMostWornClothing,
  getLeastWornClothing,
  getMonthlyActivity,
};
