const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parsePositiveNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const env = {
  port: parsePositiveNumber(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  mongodbDbName: (process.env.MONGODB_DB_NAME || '').trim() || undefined,
  corsOrigins: (
    process.env.CORS_ORIGIN ||
    'https://mongodb-analices.onrender.com,http://localhost:3000'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  adminAccessKey: (process.env.ADMIN_ACCESS_KEY || '').trim(),
  defaultCapacityGB: parsePositiveNumber(process.env.DEFAULT_CAPACITY_GB, 10),
  statsCacheTtlMs: parsePositiveNumber(process.env.STATS_CACHE_TTL_MS, 5000),
};

module.exports = env;
