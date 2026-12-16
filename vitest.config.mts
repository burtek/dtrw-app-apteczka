import { defineConfig } from 'vitest/config';


export default defineConfig({
    test: {
        projects: ['packages/*'],
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html', 'lcov'],
            reportOnFailure: true,
            thresholds: {
                lines: 85,
                statements: 85,
                functions: 85,
                branches: 85
            },
            watermarks: {
                lines: [85, 95],
                statements: [85, 95],
                functions: [85, 95],
                branches: [85, 95]
            },
            include: ['packages/*/src/**/*.{ts,tsx}'],
            exclude: [
                'packages/backend/src/database/schemas/*'
            ]
        }
    }
});
