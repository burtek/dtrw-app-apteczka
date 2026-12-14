import path from 'node:path';
import { defineConfig, mergeConfig } from 'vitest/config';

import baseConfig from './vitest.config.mjs';


export default mergeConfig(
    baseConfig,
    defineConfig({
        test: {
            reporters: ['default', 'github-actions', 'json'],
            outputFile: {
                json: './coverage/test-results.json',
            },
            coverage: {
                reporter: [
                    // 'text', 'json', 'lcov', 'json-summary', // mergeConfigs concats arrays, so this don't need to be redefined if already in base config
                    [
                        path.resolve(import.meta.dirname, './scripts/per-package-reporter.mjs'),
                        { packagesDir: 'packages' },
                    ],
                ]
            }
        }
    })
);
