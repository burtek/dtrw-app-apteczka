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
            }
        }
    }
});
