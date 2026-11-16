const mongoose = require('mongoose');
const OutfitSchedule = require('../models/OutfitSchedule');
const Outfit = require('../models/Outfit');
const { ClothingItem } = require('../models/ClothingItem');

/**
 * Schedule an outfit on the style calendar
 * POST /api/planner
 */
const createSchedule = async (req, res, next) => {
  try {
    const {
      outfitId,
      scheduledDate,
      occasion,
      eventName,
      notes,
      reminderEnabled,
      reminderTime,
    } = req.body;

    if (!outfitId) {
      return res.status(400).json({
        success: false,
        message: 'Outfit ID is required to schedule a look',
      });
    }

    if (!scheduledDate) {
      return res.status(400).json({
        success: false,
        message: 'Scheduled date is required',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(outfitId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid outfit ID format',
      });
    }

    // Verify outfit ownership
    const outfit = await Outfit.findOne({
      _id: outfitId,
      userId: req.user._id,
    });

    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found or access denied',
      });
    }

    const dateObj = new Date(scheduledDate);
    if (isNaN(dateObj.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid scheduled date format',
      });
    }

    // Duplicate scheduling protection: check if same outfit is already scheduled for same day
    const startOfDay = new Date(dateObj);
    startOfDay.setUTCHours(0, 0, 0, 0);
    const endOfDay = new Date(dateObj);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const existing = await OutfitSchedule.findOne({
      userId: req.user._id,
      outfitId,
      scheduledDate: { $gte: startOfDay, $lte: endOfDay },
      status: { $ne: 'skipped' },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        code: 'DUPLICATE_SCHEDULE',
        message: 'This outfit is already scheduled for this date.',
        existingScheduleId: existing._id,
      });
    }

    const schedule = new OutfitSchedule({
      userId: req.user._id,
      outfitId,
      scheduledDate: dateObj,
      occasion: occasion ? occasion.trim() : outfit.occasion || 'Everyday',
      eventName: eventName && eventName.trim() ? eventName.trim() : 'Planned Look',
      notes: notes ? notes.trim() : '',
      reminderEnabled: !!reminderEnabled,
      reminderTime: reminderTime || '08:00',
      status: 'planned',
    });

    await schedule.save();
    await schedule.populate({
      path: 'outfitId',
      populate: { path: 'clothingItems.clothingItemId' },
    });

    return res.status(201).json({
      success: true,
      message: 'Outfit scheduled on your calendar',
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve outfit schedules with optional date range and status filters
 * GET /api/planner
 */
const getSchedules = async (req, res, next) => {
  try {
    const { startDate, endDate, month, year, status } = req.query;

    const query = { userId: req.user._id };

    if (startDate && endDate) {
      query.scheduledDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      const start = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0));
      const end = new Date(Date.UTC(y, m, 0, 23, 59, 59, 999));
      query.scheduledDate = { $gte: start, $lte: end };
    }

    if (status && ['planned', 'worn', 'skipped'].includes(status.toLowerCase())) {
      query.status = status.toLowerCase();
    }

    const schedules = await OutfitSchedule.find(query)
      .populate({
        path: 'outfitId',
        populate: { path: 'clothingItems.clothingItemId' },
      })
      .sort({ scheduledDate: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: schedules.length,
      schedules,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve single schedule by ID
 * GET /api/planner/:id
 */
const getScheduleById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule ID format',
      });
    }

    const schedule = await OutfitSchedule.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate({
      path: 'outfitId',
      populate: { path: 'clothingItems.clothingItemId' },
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Scheduled outfit not found or access denied',
      });
    }

    return res.status(200).json({
      success: true,
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing outfit schedule
 * PUT /api/planner/:id
 */
const updateSchedule = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule ID format',
      });
    }

    const schedule = await OutfitSchedule.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found or access denied',
      });
    }

    const {
      outfitId,
      scheduledDate,
      occasion,
      eventName,
      notes,
      reminderEnabled,
      reminderTime,
    } = req.body;

    if (outfitId && outfitId !== String(schedule.outfitId)) {
      if (!mongoose.Types.ObjectId.isValid(outfitId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid outfit ID',
        });
      }
      const ownedOutfit = await Outfit.findOne({
        _id: outfitId,
        userId: req.user._id,
      });
      if (!ownedOutfit) {
        return res.status(403).json({
          success: false,
          message: 'Outfit not found in your collection',
        });
      }
      schedule.outfitId = outfitId;
    }

    if (scheduledDate) {
      const d = new Date(scheduledDate);
      if (isNaN(d.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid scheduled date',
        });
      }
      schedule.scheduledDate = d;
    }

    if (occasion !== undefined) schedule.occasion = occasion.trim();
    if (eventName !== undefined) schedule.eventName = eventName.trim();
    if (notes !== undefined) schedule.notes = notes.trim();
    if (reminderEnabled !== undefined) schedule.reminderEnabled = !!reminderEnabled;
    if (reminderTime !== undefined) schedule.reminderTime = reminderTime;

    await schedule.save();
    await schedule.populate({
      path: 'outfitId',
      populate: { path: 'clothingItems.clothingItemId' },
    });

    return res.status(200).json({
      success: true,
      message: 'Schedule updated successfully',
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a scheduled outfit
 * DELETE /api/planner/:id
 */
const deleteSchedule = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule ID format',
      });
    }

    const schedule = await OutfitSchedule.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found or access denied',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Scheduled look removed from your calendar',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update schedule status with atomic wear tracking integration
 * PATCH /api/planner/:id/status
 */
const updateScheduleStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['planned', 'worn', 'skipped'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be planned, worn, or skipped.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid schedule ID format',
      });
    }

    const schedule = await OutfitSchedule.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: 'Schedule not found or access denied',
      });
    }

    const previousStatus = schedule.status;

    // Wear confirmation: only increment wear metrics if transitioning to 'worn' from non-worn
    let garmentsUpdatedCount = 0;
    if (status === 'worn' && previousStatus !== 'worn') {
      const outfit = await Outfit.findById(schedule.outfitId);
      if (outfit && Array.isArray(outfit.clothingItems)) {
        const itemIds = outfit.clothingItems.map((ci) => ci.clothingItemId);
        const now = new Date();

        const updateResult = await ClothingItem.updateMany(
          { _id: { $in: itemIds }, userId: req.user._id },
          {
            $inc: { wearCount: 1 },
            $set: { lastWornAt: now },
          }
        );
        garmentsUpdatedCount = updateResult.modifiedCount;
      }
    }

    schedule.status = status;
    await schedule.save();
    await schedule.populate({
      path: 'outfitId',
      populate: { path: 'clothingItems.clothingItemId' },
    });

    return res.status(200).json({
      success: true,
      message: `Outfit marked as ${status}`,
      previousStatus,
      status: schedule.status,
      garmentsUpdatedCount,
      schedule,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Wear History and frequently worn outfits statistics
 * GET /api/planner/history
 */
const getWearHistory = async (req, res, next) => {
  try {
    const { occasion, startDate, endDate } = req.query;

    const query = {
      userId: req.user._id,
      status: 'worn',
    };

    if (occasion && occasion.toLowerCase() !== 'all') {
      query.occasion = new RegExp(`^${occasion.trim()}$`, 'i');
    }

    if (startDate && endDate) {
      query.scheduledDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const history = await OutfitSchedule.find(query)
      .populate({
        path: 'outfitId',
        populate: { path: 'clothingItems.clothingItemId' },
      })
      .sort({ scheduledDate: -1 })
      .lean();

    // Compute frequently worn outfits statistics
    const outfitWearCountMap = new Map();
    history.forEach((sch) => {
      if (!sch.outfitId) return;
      const oId = String(sch.outfitId._id);
      const cur = outfitWearCountMap.get(oId) || {
        outfit: sch.outfitId,
        wearCount: 0,
        lastWornDate: sch.scheduledDate,
      };
      cur.wearCount += 1;
      if (new Date(sch.scheduledDate) > new Date(cur.lastWornDate)) {
        cur.lastWornDate = sch.scheduledDate;
      }
      outfitWearCountMap.set(oId, cur);
    });

    const frequentlyWornOutfits = Array.from(outfitWearCountMap.values()).sort(
      (a, b) => b.wearCount - a.wearCount
    );

    return res.status(200).json({
      success: true,
      count: history.length,
      history,
      frequentlyWornOutfits,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSchedule,
  getSchedules,
  getScheduleById,
  updateSchedule,
  deleteSchedule,
  updateScheduleStatus,
  getWearHistory,
};
