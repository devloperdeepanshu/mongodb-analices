const mongoose = require('mongoose');

const publicShareSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },
    token: {
      type: String,
      default: '',
      index: true,
    },
    displayTitle: {
      type: String,
      default: 'MongoDB Storage Analytics',
      trim: true,
      maxlength: 120,
    },
    showDatabaseName: {
      type: Boolean,
      default: false,
    },
    showCollectionBreakdown: {
      type: Boolean,
      default: true,
    },
    showDocumentCounts: {
      type: Boolean,
      default: true,
    },
    showIndexStorage: {
      type: Boolean,
      default: true,
    },
    showStorageCharts: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const storageConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
    },
    totalCapacityGB: {
      type: Number,
      required: true,
      min: 0.01,
      max: 1000000,
      default: 10,
    },
    refreshIntervalSeconds: {
      type: Number,
      min: 5,
      max: 3600,
      default: 30,
    },
    warningThresholdPercent: {
      type: Number,
      min: 1,
      max: 99,
      default: 75,
    },
    criticalThresholdPercent: {
      type: Number,
      min: 2,
      max: 100,
      default: 90,
    },
    publicShare: {
      type: publicShareSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    collection: '_storage_analytics_configs',
  }
);

const StorageConfig = mongoose.model('StorageConfig', storageConfigSchema);

module.exports = StorageConfig;
