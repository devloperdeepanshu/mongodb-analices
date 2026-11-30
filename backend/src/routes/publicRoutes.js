const express = require('express');
const { publicRateLimiter } = require('../middleware/rateLimiter');
const { validatePublicTokenParam } = require('../middleware/validateRequest');
const { getPublicDashboard } = require('../controllers/publicController');

const router = express.Router();

router.use(publicRateLimiter);

router.get('/dashboard/:token', validatePublicTokenParam, getPublicDashboard);

module.exports = router;
