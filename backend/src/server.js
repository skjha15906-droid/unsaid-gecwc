const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`[Server] UNSAID - GECWC API running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
