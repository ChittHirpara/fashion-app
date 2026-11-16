const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createSchedule,
  getSchedules,
  getScheduleById,
  updateSchedule,
  deleteSchedule,
  updateScheduleStatus,
  getWearHistory,
} = require('../controllers/plannerController');

const router = express.Router();

// All planner endpoints are protected by JWT Bearer token
router.use(protect);

// Wear History & Analytics
router.get('/history', getWearHistory);

// Schedule CRUD
router.post('/', createSchedule);
router.get('/', getSchedules);
router.get('/:id', getScheduleById);
router.put('/:id', updateSchedule);
router.delete('/:id', deleteSchedule);

// Status transition (planned -> worn -> skipped)
router.patch('/:id/status', updateScheduleStatus);

module.exports = router;
