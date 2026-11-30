const crypto = require('crypto');
const env = require('../config/env');

function safeCompare(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Protects admin-only endpoints when ADMIN_ACCESS_KEY is configured in .env.
 */
function requireAdminAuth(req, res, next) {
  if (!env.adminAccessKey) {
    return next();
  }

  const providedKey = req.headers['x-admin-key'];
  if (!providedKey || typeof providedKey !== 'string') {
    return res.status(401).json({
      success: false,
      adminAuthRequired: true,
      error: 'Administrator access key is required.',
    });
  }

  if (!safeCompare(providedKey.trim(), env.adminAccessKey)) {
    return res.status(403).json({
      success: false,
      adminAuthRequired: true,
      error: 'Invalid administrator access key.',
    });
  }

  return next();
}

module.exports = {
  requireAdminAuth,
};
