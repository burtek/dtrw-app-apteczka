import { resolve } from 'node:path';

import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';


config({ path: resolve(import.meta.dirname, '.env.test') });

// https://vite.dev/config/
export default defineConfig({
    resolve: { tsconfigPaths: true },
    test: {
        globals: true,
        environment: 'node',
        maxWorkers: 1,
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html', 'lcov'],
            exclude: [
                'node_modules/',
                'dist/',
                '**/*.test.ts',
                '**/*.spec.ts'
            ]
        }
    }
});
