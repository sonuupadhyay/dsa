import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 20000,
    hookTimeout: 20000,
    sequence: {
      concurrent: false,
    },
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/nsc_platform_test',
      TEST_MONGODB_URI: 'mongodb://127.0.0.1:27017/nsc_platform_test',
      JWT_ACCESS_SECRET: 'test_access_secret_key_for_vitest_at_least_32_characters_long',
      JWT_REFRESH_SECRET: 'test_refresh_secret_key_for_vitest_at_least_32_characters_long',
      OTP_PROVIDER: 'local_log',
      BCRYPT_SALT_ROUNDS: '4',
    },
  },
});
