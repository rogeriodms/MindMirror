import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      'llama.rn': path.resolve(__dirname, 'src/__tests__/mocks/llama.rn.ts'),
      'whisper.rn': path.resolve(__dirname, 'src/__tests__/mocks/whisper.rn.ts'),
    },
  },
});
