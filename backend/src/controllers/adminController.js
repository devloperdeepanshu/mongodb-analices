const env = require('../config/env');
const { isDatabaseConnected, getLastConnectionError } = require('../config/db');
const { fetchLiveDatabaseStats } = require('../services/mongoStatsService');
const {
  getConfig,
  updateConfig,
  regenerateShareToken,
} = require('../services/configService');
const { calculateCapacityMetrics } = require('../utils/storageCalculations');

async function getHealthStatus(_req, res) {
  return res.json({
    success: true,
    status: 'ok',
    databaseConnected: isDatabaseConnected(),
    databaseError: isDatabaseConnected() ? null : getLastConnectionError(),
    adminAuthRequired: Boolean(env.adminAccessKey),
    timestamp: new Date().toISOString(),
  });
}

async function verifyAdminAccess(_req, res) {
  return res.json({
    success: true,
    authenticated: true,
    adminAuthRequired: Boolean(env.adminAccessKey),
  });
}

async function getDashboardStats(req, res, next) {
  try {
    const forceRefresh = req.query.refresh === 'true';
    const config = await getConfig();

    let stats;
    try {
      stats = await fetchLiveDatabaseStats({ forceRefresh });
    } catch (dbErr) {
      return res.status(dbErr.statusCode || 503).json({
        success: false,
        connected: false,
        error: dbErr.message,
        config,
        lastSyncedAt: new Date().toISOString(),
      });
    }

    const capacity = calculateCapacityMetrics(
      stats.database.actualUsedBytes,
      config.totalCapacityGB,
      {
        warningThresholdPercent: config.warningThresholdPercent,
        criticalThresholdPercent: config.criticalThresholdPercent,
      }
    );

    return res.json({
      success: true,
      connected: true,
      lastSyncedAt: stats.lastSyncedAt,
      fromCache: stats.fromCache,
      database: stats.database,
      collections: stats.collections,
      capacity,
      config,
    });
  } catch (err) {
    return next(err);
  }
}

async function getSettings(_req, res, next) {
  try {
    const config = await getConfig();
    return res.json({
      success: true,
      config,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateCapacityLimit(req, res, next) {
  try {
    const { totalCapacityGB } = req.body;
    const updatedConfig = await updateConfig({ totalCapacityGB });

    let capacity = null;
    try {
      const stats = await fetchLiveDatabaseStats({ forceRefresh: false });
      capacity = calculateCapacityMetrics(
        stats.database.actualUsedBytes,
        updatedConfig.totalCapacityGB,
        {
          warningThresholdPercent: updatedConfig.warningThresholdPercent,
          criticalThresholdPercent: updatedConfig.criticalThresholdPercent,
        }
      );
    } catch (_statsErr) {
      // Capacity config still saved even if DB stats are temporarily unavailable
    }

    return res.json({
      success: true,
      message: 'Storage capacity limit updated successfully.',
      config: updatedConfig,
      capacity,
    });
  } catch (err) {
    return next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const updatedConfig = await updateConfig(req.body);

    let capacity = null;
    try {
      const stats = await fetchLiveDatabaseStats({ forceRefresh: false });
      capacity = calculateCapacityMetrics(
        stats.database.actualUsedBytes,
        updatedConfig.totalCapacityGB,
        {
          warningThresholdPercent: updatedConfig.warningThresholdPercent,
          criticalThresholdPercent: updatedConfig.criticalThresholdPercent,
        }
      );
    } catch (_statsErr) {
      // Ignore if DB stats unavailable
    }

    return res.json({
      success: true,
      message: 'Dashboard settings updated successfully.',
      config: updatedConfig,
      capacity,
    });
  } catch (err) {
    return next(err);
  }
}

async function regeneratePublicShare(req, res, next) {
  try {
    const updatedConfig = await regenerateShareToken();
    return res.json({
      success: true,
      message: 'New public dashboard share link generated.',
      config: updatedConfig,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getHealthStatus,
  verifyAdminAccess,
  getDashboardStats,
  getSettings,
  updateCapacityLimit,
  updateSettings,
  regeneratePublicShare,
};
