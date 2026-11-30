const app = require('./app');
const env = require('./config/env');
const { connectDatabase, isDatabaseConnected, getLastConnectionError } = require('./config/db');

async function startServer() {
  await connectDatabase();

  if (isDatabaseConnected()) {
    console.log('[MongoDB] Connected to configured database.');
  } else {
    console.warn(
      `[MongoDB] Initial connection warning: ${getLastConnectionError() || 'Not connected'}`
    );
  }

  app.listen(env.port, () => {
    console.log(
      `[Server] MongoDB Storage Analytics API listening on port ${env.port} (${env.nodeEnv})`
    );
  });
}

startServer();
