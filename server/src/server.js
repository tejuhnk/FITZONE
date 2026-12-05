import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';

let server;

async function startServer() {
  try {
    await connectDB();
    server = app.listen(env.port, () => {
      console.log(`[Server] FITZONE API running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error.message);
    process.exit(1);
  }
}

function shutdown(signal) {
  console.log(`[Server] ${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(() => {
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
