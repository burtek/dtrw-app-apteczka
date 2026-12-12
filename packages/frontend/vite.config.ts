import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';


// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api': {
                target: 'http://localhost:4000',
                changeOrigin: true,
                rewrite: path => path.replace(/^\/api/, '')
            }
        },
        port: 3000
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './setup-tests.ts',
        coverage: {
            provider: 'v8',
            reporter: ['text', 'json', 'html', 'lcov'],
            exclude: [
                'node_modules/',
                'dist/',
                '**/*.test.ts',
                '**/*.test.tsx',
                '**/*.spec.ts',
                '**/*.spec.tsx',
                'setup-tests.ts'
            ]
        }
    }
});
