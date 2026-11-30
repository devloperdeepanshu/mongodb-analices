const { getConfigByPublicToken } = require('../services/configService');
const { fetchLiveDatabaseStats } = require('../services/mongoStatsService');
const { calculateCapacityMetrics } = require('../utils/storageCalculations');

/**
 * Returns strictly read-only, sanitized storage analytics for a valid public share token.
 * Respects every visibility toggle configured by the administrator and never leaks
 * database credentials, connection strings, or admin configuration.
 */
async function getPublicDashboard(req, res, next) {
  try {
    const { token } = req.params;
    const config = await getConfigByPublicToken(token);

    if (!config) {
      return res.status(404).json({
        success: false,
        error: 'This public dashboard link is invalid, disabled, or has expired.',
      });
    }

    const visibility = config.publicShare;
    let stats;
    try {
      stats = await fetchLiveDatabaseStats({ forceRefresh: false });
    } catch (dbErr) {
      return res.status(dbErr.statusCode || 503).json({
        success: false,
        connected: false,
        error: 'Storage metrics are temporarily unavailable. Please try again shortly.',
        displayTitle: visibility.displayTitle,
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

    const safeDatabase = {
      name: visibility.showDatabaseName ? stats.database.name : 'Protected Database',
      collectionsCount: stats.database.collectionsCount,
      dataSize: stats.database.dataSize,
      storageSize: stats.database.storageSize,
      actualUsedBytes: stats.database.actualUsedBytes,
      dataSizeGB: stats.database.dataSizeGB,
      storageSizeGB: stats.database.storageSizeGB,
      actualUsedGB: stats.database.actualUsedGB,
    };

    if (visibility.showDocumentCounts) {
      safeDatabase.totalDocuments = stats.database.totalDocuments;
      safeDatabase.avgObjSize = stats.database.avgObjSize;
    }

    if (visibility.showIndexStorage) {
      safeDatabase.indexSize = stats.database.indexSize;
      safeDatabase.indexSizeGB = stats.database.indexSizeGB;
    }

    const safeCollections = visibility.showCollectionBreakdown
      ? stats.collections.map((col) => {
          const item = {
            name: col.name,
            dataSize: col.dataSize,
            storageSize: col.storageSize,
            totalSize: col.totalSize,
            dataSizeMB: col.dataSizeMB,
            storageSizeMB: col.storageSizeMB,
            totalSizeMB: col.totalSizeMB,
            storageSharePercent: col.storageSharePercent,
          };
          if (visibility.showDocumentCounts) {
            item.documents = col.documents;
            item.avgObjSize = col.avgObjSize;
          }
          if (visibility.showIndexStorage) {
            item.indexSize = col.indexSize;
            item.indexSizeMB = col.indexSizeMB;
            item.indexCount = col.indexCount;
          }
          return item;
        })
      : [];

    return res.json({
      success: true,
      readOnly: true,
      connected: true,
      displayTitle: visibility.displayTitle,
      lastSyncedAt: stats.lastSyncedAt,
      refreshIntervalSeconds: config.refreshIntervalSeconds,
      visibility: {
        showDatabaseName: visibility.showDatabaseName,
        showCollectionBreakdown: visibility.showCollectionBreakdown,
        showDocumentCounts: visibility.showDocumentCounts,
        showIndexStorage: visibility.showIndexStorage,
        showStorageCharts: visibility.showStorageCharts,
      },
      capacity: {
        configuredCapacityGB: capacity.configuredCapacityGB,
        configuredCapacityBytes: capacity.configuredCapacityBytes,
        actualUsedBytes: capacity.actualUsedBytes,
        actualUsedGB: capacity.actualUsedGB,
        remainingBytes: capacity.remainingBytes,
        remainingGB: capacity.remainingGB,
        overageBytes: capacity.overageBytes,
        overageGB: capacity.overageGB,
        usagePercent: capacity.usagePercent,
        clampedUsagePercent: capacity.clampedUsagePercent,
        healthStatus: capacity.healthStatus,
        isExceeded: capacity.isExceeded,
      },
      database: safeDatabase,
      collections: safeCollections,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getPublicDashboard,
};
