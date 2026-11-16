const mongoose = require('mongoose');

const outfitScheduleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    outfitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Outfit',
      required: [true, 'Outfit ID is required'],
      index: true,
    },
    scheduledDate: {
      type: Date,
      required: [true, 'Scheduled date is required'],
      index: true,
    },
    occasion: {
      type: String,
      trim: true,
      default: 'Everyday',
    },
    eventName: {
      type: String,
      trim: true,
      maxlength: [120, 'Event name cannot exceed 120 characters'],
      default: 'Planned Look',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['planned', 'worn', 'skipped'],
        message: '{VALUE} is not a valid schedule status',
      },
      default: 'planned',
      index: true,
    },
    reminderEnabled: {
      type: Boolean,
      default: false,
    },
    reminderTime: {
      type: String,
      default: '08:00',
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for performant calendar date range queries and wear history
outfitScheduleSchema.index({ userId: 1, scheduledDate: 1 });
outfitScheduleSchema.index({ userId: 1, status: 1 });
outfitScheduleSchema.index({ userId: 1, scheduledDate: 1, status: 1 });

const OutfitSchedule = mongoose.model('OutfitSchedule', outfitScheduleSchema);

module.exports = OutfitSchedule;
