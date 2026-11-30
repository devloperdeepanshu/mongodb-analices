const rateLimit = require('express-rate-limit');

const publicRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // 60 requests per minute per IP on public endpoints
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests to the public analytics endpoint. Please wait a moment and try again.',
  },
});

const adminRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Rate limit exceeded for admin endpoints. Please retry shortly.',
  },
});

module.exports = {
  publicRateLimiter,
  adminRateLimiter,
};
