const dns = require('dns');
const mongoose = require('mongoose');
const env = require('./env');
const { sanitizeErrorMessage } = require('../utils/sanitizeError');

let lastConnectionError = null;
let isConnecting = false;

mongoose.set('strictQuery', true);

function isLoopbackDnsOnly() {
  try {
    const servers = dns.getServers();
    return (
      servers.length > 0 &&
      servers.every((srv) => srv === '127.0.0.1' || srv === '::1')
    );
  } catch (_err) {
    return false;
  }
}

/**
 * Establishes and maintains a connection to the configured MongoDB database.
 * Never logs or exposes the raw connection string.
 */
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    lastConnectionError = null;
    return mongoose.connection;
  }

  if (!env.mongodbUri) {
    lastConnectionError =
      'MONGODB_URI is not configured in backend/.env. Set a valid MongoDB Atlas connection string.';
    return null;
  }

  if (isConnecting) {
    return null;
  }

  isConnecting = true;
  try {
    // On Windows/Node when local DNS is loopback-only, mongodb+srv:// SRV lookups fail with ECONNREFUSED
    if (env.mongodbUri.startsWith('mongodb+srv://') && isLoopbackDnsOnly()) {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    }

    const connectOptions = {
      dbName: env.mongodbDbName,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 20000,
      maxPoolSize: 5,
    };

    try {
      await mongoose.connect(env.mongodbUri, connectOptions);
    } catch (firstErr) {
      const isSrvError =
        env.mongodbUri.startsWith('mongodb+srv://') &&
        /querySrv|ECONNREFUSED|ETIMEOUT|ESERVFAIL/i.test(firstErr.message || '');

      if (!isSrvError) {
        throw firstErr;
      }

      // Retry once with public DNS resolvers for SRV lookup
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(env.mongodbUri, connectOptions);
    }

    lastConnectionError = null;
    return mongoose.connection;
  } catch (err) {
    lastConnectionError = sanitizeErrorMessage(
      err,
      'Failed to connect to MongoDB database.'
    );
    return null;
  } finally {
    isConnecting = false;
  }
}

mongoose.connection.on('connected', () => {
  lastConnectionError = null;
});

mongoose.connection.on('error', (err) => {
  lastConnectionError = sanitizeErrorMessage(err, 'MongoDB connection error.');
});

mongoose.connection.on('disconnected', () => {
  if (!lastConnectionError) {
    lastConnectionError = 'Disconnected from MongoDB database.';
  }
});

function isDatabaseConnected() {
  return mongoose.connection.readyState === 1 && Boolean(mongoose.connection.db);
}

function getLastConnectionError() {
  return lastConnectionError;
}

module.exports = {
  connectDatabase,
  isDatabaseConnected,
  getLastConnectionError,
};
