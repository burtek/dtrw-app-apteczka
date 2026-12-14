/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-empty-object-type */
import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';
import '@testing-library/jest-dom';


// import '@testing-library/jest-dom/vitest';


// Remove this and restore the import above once https://github.com/testing-library/jest-dom/issues/738 is resolved
declare module 'vitest' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface Assertion<R extends void | Promise<void> = void, T = unknown> extends TestingLibraryMatchers<any, R> {}
    interface AsymmetricMatchersContaining extends TestingLibraryMatchers<any, any> {}
}

// Mock window.matchMedia for Ant Design components
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vitest.fn(),
        removeListener: vitest.fn(),
        addEventListener: vitest.fn(),
        removeEventListener: vitest.fn(),
        dispatchEvent: vitest.fn()
    })
});

/* eslint-disable @typescript-eslint/no-empty-function, @stylistic/curly-newline */
class ResizeObserverMock {
    disconnect(): void {}
    observe(): void {}
    unobserve(): void {}
}
/* eslint-enable @typescript-eslint/no-empty-function */

Object.defineProperty(globalThis, 'ResizeObserver', {
    writable: true,
    value: ResizeObserverMock
});
