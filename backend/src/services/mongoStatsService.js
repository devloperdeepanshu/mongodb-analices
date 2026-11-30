const mongoose = require('mongoose');
const env = require('../config/env');
const {
  connectDatabase,
  isDatabaseConnected,
  getLastConnectionError,
} = require('../config/db');
const { sanitizeErrorMessage } = require('../utils/sanitizeError');
const { bytesToGB, bytesToMB, roundTo } = require('../utils/storageCalculations');

const INTERNAL_CONFIG_COLLECTION = '_storage_analytics_configs';

let cachedSnapshot = null;
let cachedAtMs = 0;

/**
 * Fetches collection-level storage statistics using collStats command,
 * falling back to $collStats aggregation pipeline on newer Atlas / MongoDB tiers.
 */
async function fetchSingleCollectionStats(db, collectionName) {
  try {
    const raw = await db.command({ collStats: collectionName });
    const count = Number(raw.count) || 0;
    const dataSize = Number(raw.size) || 0;
    const storageSize = Number(raw.storageSize) || 0;
    const indexSize = Number(raw.totalIndexSize) || 0;
    const totalSize = storageSize + indexSize;
    const avgObjSize =
      Number(raw.avgObjSize) || (count > 0 ? Math.round(dataSize / count) : 0);

    return {
      name: collectionName,
      documents: count,
      dataSize,
      storageSize,
      indexSize,
      totalSize,
      avgObjSize,
      indexCount: Number(raw.nindexes) || 0,
      dataSizeMB: bytesToMB(dataSize),
      storageSizeMB: bytesToMB(storageSize),
      indexSizeMB: bytesToMB(indexSize),
      totalSizeMB: bytesToMB(totalSize),
    };
  } catch (_collStatsErr) {
    // Fallback for MongoDB 7+/8+ or restricted command tiers via $collStats pipeline
    const pipelineResult = await db
      .collection(collectionName)
      .aggregate([{ $collStats: { storageStats: {} } }])
      .toArray();

    const stats = (pipelineResult[0] && pipelineResult[0].storageStats) || {};
    const count = Number(stats.count) || 0;
    const dataSize = Number(stats.size) || 0;
    const storageSize = Number(stats.storageSize) || 0;
    const indexSize = Number(stats.totalIndexSize) || 0;
    const totalSize = storageSize + indexSize;
    const avgObjSize =
      Number(stats.avgObjSize) || (count > 0 ? Math.round(dataSize / count) : 0);

    return {
      name: collectionName,
      documents: count,
      dataSize,
      storageSize,
      indexSize,
      totalSize,
      avgObjSize,
      indexCount: Number(stats.nindexes) || 0,
      dataSizeMB: bytesToMB(dataSize),
      storageSizeMB: bytesToMB(storageSize),
      indexSizeMB: bytesToMB(indexSize),
      totalSizeMB: bytesToMB(totalSize),
    };
  }
}

/**
 * Fetches live db.stats() and per-collection statistics from MongoDB.
 */
async function fetchLiveDatabaseStats({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedSnapshot && now - cachedAtMs < env.statsCacheTtlMs) {
    return {
      ...cachedSnapshot,
      fromCache: true,
    };
  }

  if (!isDatabaseConnected()) {
    await connectDatabase();
  }

  if (!isDatabaseConnected()) {
    const errorMessage =
      getLastConnectionError() || 'Unable to connect to the MongoDB database.';
    const error = new Error(errorMessage);
    error.statusCode = 503;
    throw error;
  }

  try {
    const db = mongoose.connection.db;
    const dbName = db.databaseName;

    const [dbStats, rawCollections] = await Promise.all([
      db.stats(),
      db.listCollections({}, { nameOnly: true }).toArray(),
    ]);

    const userCollectionNames = rawCollections
      .map((col) => col.name)
      .filter(
        (name) =>
          name &&
          !name.startsWith('system.') &&
          name !== INTERNAL_CONFIG_COLLECTION
      )
      .sort((a, b) => a.localeCompare(b));

    const collectionResults = await Promise.all(
      userCollectionNames.map(async (name) => {
        try {
          return await fetchSingleCollectionStats(db, name);
        } catch (_err) {
          return {
            name,
            documents: 0,
            dataSize: 0,
            storageSize: 0,
            indexSize: 0,
            totalSize: 0,
            avgObjSize: 0,
            indexCount: 0,
            dataSizeMB: 0,
            storageSizeMB: 0,
            indexSizeMB: 0,
            totalSizeMB: 0,
            statsUnavailable: true,
          };
        }
      })
    );

    const dataSize = Number(dbStats.dataSize) || 0;
    const storageSize = Number(dbStats.storageSize) || 0;
    const indexSize = Number(dbStats.indexSize) || 0;
    // Actual storage consumed on disk = allocated collection storage + index storage
    const actualUsedBytes =
      Number(dbStats.totalSize) > 0 ? Number(dbStats.totalSize) : storageSize + indexSize;
    const totalDocuments =
      Number(dbStats.objects) ||
      collectionResults.reduce((sum, col) => sum + col.documents, 0);
    const totalCollections = userCollectionNames.length;
    const avgObjSize =
      Number(dbStats.avgObjSize) ||
      (totalDocuments > 0 ? Math.round(dataSize / totalDocuments) : 0);

    // Annotate each collection with percentage of total database storage
    const collections = collectionResults
      .map((col) => ({
        ...col,
        storageSharePercent:
          actualUsedBytes > 0
            ? roundTo((col.totalSize / actualUsedBytes) * 100, 2)
            : 0,
      }))
      .sort((a, b) => b.totalSize - a.totalSize);

    const snapshot = {
      connected: true,
      databaseName: dbName,
      lastSyncedAt: new Date().toISOString(),
      fromCache: false,
      database: {
        name: dbName,
        collectionsCount: totalCollections,
        totalDocuments,
        dataSize,
        storageSize,
        indexSize,
        actualUsedBytes,
        avgObjSize,
        dataSizeGB: bytesToGB(dataSize),
        storageSizeGB: bytesToGB(storageSize),
        indexSizeGB: bytesToGB(indexSize),
        actualUsedGB: bytesToGB(actualUsedBytes),
        fsUsedSize: Number(dbStats.fsUsedSize) || null,
        fsTotalSize: Number(dbStats.fsTotalSize) || null,
      },
      collections,
    };

    cachedSnapshot = snapshot;
    cachedAtMs = Date.now();
    return snapshot;
  } catch (err) {
    const safeError = new Error(
      sanitizeErrorMessage(err, 'Failed to retrieve MongoDB storage statistics.')
    );
    safeError.statusCode = 502;
    throw safeError;
  }
}

function clearStatsCache() {
  cachedSnapshot = null;
  cachedAtMs = 0;
}

module.exports = {
  fetchLiveDatabaseStats,
  clearStatsCache,
};
