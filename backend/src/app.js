const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const adminRoutes = require('./routes/adminRoutes');
const publicRoutes = require('./routes/publicRoutes');
const { getHealthStatus } = require('./controllers/adminController');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

const normalizedCorsOrigins = env.corsOrigins.map((origin) =>
  origin.replace(/\/+$/, '')
);

const DEV_LOCAL_ORIGIN_REGEX =
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i;

const corsOptions = {
  origin(origin, callback) {
    // Allow requests with no origin (server-to-server, curl, same-origin)
    if (!origin) {
      return callback(null, true);
    }

    const cleanOrigin = origin.replace(/\/+$/, '');
    if (normalizedCorsOrigins.includes(cleanOrigin)) {
      return callback(null, true);
    }

    // In development, allow localhost / 127.0.0.1 / LAN ports (e.g. :3000, :3001)
    if (env.nodeEnv !== 'production' && DEV_LOCAL_ORIGIN_REGEX.test(cleanOrigin)) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  methods: ['GET', 'PUT', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'x-admin-key'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(express.json({ limit: '64kb' }));

app.get('/api/health', getHealthStatus);
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
