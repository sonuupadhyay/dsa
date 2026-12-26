import mongoose from 'mongoose';
import { beforeAll, afterAll, beforeEach } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';

export function setupTestDb() {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.OTP_PROVIDER = 'local_log';
    const testUri =
      process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nsc_platform_test';
    await connectDatabase(testUri);
  });

  beforeEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
    }
    await disconnectDatabase();
  });
}
