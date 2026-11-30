const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const StorageConfig = require('../models/StorageConfig');
const { isDatabaseConnected } = require('../config/db');
const env = require('../config/env');

const LOCAL_CONFIG_DIR = path.resolve(__dirname, '../../data');
const LOCAL_CONFIG_PATH = path.join(LOCAL_CONFIG_DIR, 'config.json');

function createDefaultConfig() {
  return {
    key: 'default',
    totalCapacityGB: env.defaultCapacityGB,
    refreshIntervalSeconds: 30,
    warningThresholdPercent: 75,
    criticalThresholdPercent: 90,
    publicShare: {
      enabled: false,
      token: '',
      displayTitle: 'MongoDB Storage Analytics',
      showDatabaseName: false,
      showCollectionBreakdown: true,
      showDocumentCounts: true,
      showIndexStorage: true,
      showStorageCharts: true,
    },
    persistenceMode: 'default',
    updatedAt: new Date().toISOString(),
  };
}

function readLocalMirror() {
  try {
    if (!fs.existsSync(LOCAL_CONFIG_PATH)) {
      return null;
    }
    const raw = fs.readFileSync(LOCAL_CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (_err) {
    return null;
  }
}

function writeLocalMirror(config) {
  try {
    if (!fs.existsSync(LOCAL_CONFIG_DIR)) {
      fs.mkdirSync(LOCAL_CONFIG_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_CONFIG_PATH, JSON.stringify(config, null, 2), 'utf8');
  } catch (_err) {
    // Non-fatal fallback mirror error
  }
}

function normalizeConfig(doc, persistenceMode = 'mongodb') {
  const defaults = createDefaultConfig();
  const plain = doc && typeof doc.toObject === 'function' ? doc.toObject() : doc || {};
  const publicShare = plain.publicShare || {};

  return {
    totalCapacityGB:
      Number.isFinite(Number(plain.totalCapacityGB)) && Number(plain.totalCapacityGB) > 0
        ? Number(plain.totalCapacityGB)
        : defaults.totalCapacityGB,
    refreshIntervalSeconds:
      Number.isFinite(Number(plain.refreshIntervalSeconds)) &&
      Number(plain.refreshIntervalSeconds) >= 5
        ? Number(plain.refreshIntervalSeconds)
        : defaults.refreshIntervalSeconds,
    warningThresholdPercent:
      Number.isFinite(Number(plain.warningThresholdPercent))
        ? Number(plain.warningThresholdPercent)
        : defaults.warningThresholdPercent,
    criticalThresholdPercent:
      Number.isFinite(Number(plain.criticalThresholdPercent))
        ? Number(plain.criticalThresholdPercent)
        : defaults.criticalThresholdPercent,
    publicShare: {
      enabled: Boolean(publicShare.enabled),
      token: typeof publicShare.token === 'string' ? publicShare.token : '',
      displayTitle:
        typeof publicShare.displayTitle === 'string' && publicShare.displayTitle.trim()
          ? publicShare.displayTitle.trim()
          : defaults.publicShare.displayTitle,
      showDatabaseName:
        typeof publicShare.showDatabaseName === 'boolean'
          ? publicShare.showDatabaseName
          : defaults.publicShare.showDatabaseName,
      showCollectionBreakdown:
        typeof publicShare.showCollectionBreakdown === 'boolean'
          ? publicShare.showCollectionBreakdown
          : defaults.publicShare.showCollectionBreakdown,
      showDocumentCounts:
        typeof publicShare.showDocumentCounts === 'boolean'
          ? publicShare.showDocumentCounts
          : defaults.publicShare.showDocumentCounts,
      showIndexStorage:
        typeof publicShare.showIndexStorage === 'boolean'
          ? publicShare.showIndexStorage
          : defaults.publicShare.showIndexStorage,
      showStorageCharts:
        typeof publicShare.showStorageCharts === 'boolean'
          ? publicShare.showStorageCharts
          : defaults.publicShare.showStorageCharts,
    },
    persistenceMode,
    updatedAt: plain.updatedAt ? new Date(plain.updatedAt).toISOString() : new Date().toISOString(),
  };
}

function generateShareToken() {
  return crypto.randomBytes(24).toString('hex');
}

async function getConfig() {
  if (isDatabaseConnected()) {
    try {
      let doc = await StorageConfig.findOne({ key: 'default' }).lean();
      if (!doc) {
        const seed = readLocalMirror() || createDefaultConfig();
        doc = await StorageConfig.findOneAndUpdate(
          { key: 'default' },
          {
            $setOnInsert: {
              key: 'default',
              totalCapacityGB: seed.totalCapacityGB,
              refreshIntervalSeconds: seed.refreshIntervalSeconds,
              warningThresholdPercent: seed.warningThresholdPercent,
              criticalThresholdPercent: seed.criticalThresholdPercent,
              publicShare: seed.publicShare,
            },
          },
          { upsert: true, new: true, lean: true }
        );
      }
      const normalized = normalizeConfig(doc, 'mongodb');
      writeLocalMirror(normalized);
      return normalized;
    } catch (_err) {
      // Fall back to local file if connected user has read-only database permissions
    }
  }

  const local = readLocalMirror();
  if (local) {
    return normalizeConfig(local, 'local-file');
  }
  const initial = createDefaultConfig();
  writeLocalMirror(initial);
  return normalizeConfig(initial, 'local-file');
}

async function updateConfig(updates) {
  const current = await getConfig();

  const nextWarning =
    updates.warningThresholdPercent !== undefined
      ? Number(updates.warningThresholdPercent)
      : current.warningThresholdPercent;
  const nextCritical =
    updates.criticalThresholdPercent !== undefined
      ? Number(updates.criticalThresholdPercent)
      : current.criticalThresholdPercent;

  const merged = {
    totalCapacityGB:
      updates.totalCapacityGB !== undefined
        ? Number(updates.totalCapacityGB)
        : current.totalCapacityGB,
    refreshIntervalSeconds:
      updates.refreshIntervalSeconds !== undefined
        ? Number(updates.refreshIntervalSeconds)
        : current.refreshIntervalSeconds,
    warningThresholdPercent: Math.min(nextWarning, nextCritical - 1),
    criticalThresholdPercent: Math.max(nextCritical, nextWarning + 1),
    publicShare: {
      ...current.publicShare,
      ...(updates.publicShare || {}),
    },
  };

  if (merged.publicShare.enabled && !merged.publicShare.token) {
    merged.publicShare.token = generateShareToken();
  }

  if (isDatabaseConnected()) {
    try {
      const updatedDoc = await StorageConfig.findOneAndUpdate(
        { key: 'default' },
        {
          $set: {
            totalCapacityGB: merged.totalCapacityGB,
            refreshIntervalSeconds: merged.refreshIntervalSeconds,
            warningThresholdPercent: merged.warningThresholdPercent,
            criticalThresholdPercent: merged.criticalThresholdPercent,
            publicShare: merged.publicShare,
          },
        },
        { upsert: true, new: true, runValidators: true, lean: true }
      );
      const normalized = normalizeConfig(updatedDoc, 'mongodb');
      writeLocalMirror(normalized);
      return normalized;
    } catch (_err) {
      // Fallback to local mirror if MongoDB user is read-only
    }
  }

  const fallbackConfig = normalizeConfig(
    { ...merged, updatedAt: new Date().toISOString() },
    'local-file'
  );
  writeLocalMirror(fallbackConfig);
  return fallbackConfig;
}

async function regenerateShareToken() {
  const current = await getConfig();
  return updateConfig({
    publicShare: {
      ...current.publicShare,
      enabled: true,
      token: generateShareToken(),
    },
  });
}

async function getConfigByPublicToken(token) {
  if (!token || typeof token !== 'string' || token.length < 16) {
    return null;
  }

  const config = await getConfig();
  if (!config.publicShare.enabled || !config.publicShare.token) {
    return null;
  }

  // Timing-safe comparison to prevent token timing side-channels
  const expectedBuf = Buffer.from(config.publicShare.token, 'utf8');
  const providedBuf = Buffer.from(token, 'utf8');
  if (expectedBuf.length !== providedBuf.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) {
    return null;
  }

  return config;
}

module.exports = {
  getConfig,
  updateConfig,
  regenerateShareToken,
  getConfigByPublicToken,
  generateShareToken,
};
