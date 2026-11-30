const express = require('express');
const { requireAdminAuth } = require('../middleware/adminAuth');
const { adminRateLimiter } = require('../middleware/rateLimiter');
const {
  validateCapacityUpdate,
  validateConfigUpdate,
} = require('../middleware/validateRequest');
const {
  verifyAdminAccess,
  getDashboardStats,
  getSettings,
  updateCapacityLimit,
  updateSettings,
  regeneratePublicShare,
} = require('../controllers/adminController');

const router = express.Router();

router.use(adminRateLimiter);
router.use(requireAdminAuth);

router.get('/verify', verifyAdminAccess);
router.get('/stats', getDashboardStats);
router.get('/config', getSettings);
router.put('/capacity', validateCapacityUpdate, updateCapacityLimit);
router.put('/config', validateConfigUpdate, updateSettings);
router.post('/share/regenerate', regeneratePublicShare);

module.exports = router;
