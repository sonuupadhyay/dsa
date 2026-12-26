import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

export async function connectDatabase(uri?: string): Promise<void> {
  const targetUri = uri ?? env.MONGODB_URI;
  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB connection error', { error: err.message });
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });

  await mongoose.connect(targetUri, {
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 20,
  });

  logger.info('MongoDB connected', {
    dbName: mongoose.connection.name,
    host: mongoose.connection.host,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseHealth(): { state: string; connected: boolean } {
  const states: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const code = mongoose.connection.readyState;
  return {
    state: states[code] ?? 'unknown',
    connected: code === 1,
  };
}
