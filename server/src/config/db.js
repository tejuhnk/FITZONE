import mongoose from 'mongoose';
import env from './env.js';

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDBStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    state: READY_STATES[readyState] || 'unknown',
  };
}

export async function connectDB() {
  if (!env.mongoUri) {
    console.warn('[DB] MONGODB_URI is not set. Skipping MongoDB connection.');
    return null;
  }

  mongoose.connection.on('error', (err) => {
    console.error('[DB] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected.');
  });

  const conn = await mongoose.connect(env.mongoUri, {
    dbName: 'fitzone',
  });
  console.log(`[DB] Connected to MongoDB Atlas (db: ${conn.connection.name})`);
  return conn;
}
