import '@testing-library/jest-dom/vitest';
import 'vitest';
import { configure } from '@testing-library/react';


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

configure({ reactStrictMode: true });

expect.extend({
    toStrictEqualNullProto(received: unknown, expected: Record<PropertyKey, unknown>) {
        const nullProtoExpected: unknown = Object.assign(Object.create(null), expected);
        const pass = this.equals(received, nullProtoExpected, this.customTesters, true);

        return {
            pass,
            message: () =>
                `expected ${this.utils.printReceived(received)} ${
                    pass ? 'not ' : ''
                }to strictly equal null-prototype ${this.utils.printExpected(nullProtoExpected)}`,
            actual: received,
            expected: nullProtoExpected
        };
    }
});


interface CustomMatchers<R = unknown> {
    toStrictEqualNullProto: (expected: Record<PropertyKey, unknown>) => R;
}

declare module 'vitest' {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars
    interface Assertion<R extends void | Promise<void> = void, T = unknown> extends CustomMatchers<T> {}
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface AsymmetricMatchersContaining extends CustomMatchers {}
}
