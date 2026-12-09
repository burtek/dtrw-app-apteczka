import { describe, it, expect, vi } from 'vitest';

import { medicineFormApi } from './medicine-form.api';
import { medicineStockApi } from './medicine-stock.api';
import { medicineVariantApi } from './medicine-variant.api';
import { medicineApi } from './medicine.api';
import { store } from './store';


describe('Redux Store', () => {
    it('should have all API reducers configured', () => {
        const state = store.getState();

        expect(state).toHaveProperty(medicineApi.reducerPath);
        expect(state).toHaveProperty(medicineFormApi.reducerPath);
        expect(state).toHaveProperty(medicineVariantApi.reducerPath);
        expect(state).toHaveProperty(medicineStockApi.reducerPath);
    });

    it('should have correct initial state for medicine API', () => {
        const state = store.getState();
        const medicineState = state[medicineApi.reducerPath];

        expect(medicineState).toBeDefined();
        expect(medicineState.queries).toBeDefined();
        expect(medicineState.mutations).toBeDefined();
    });

    it('should have correct initial state for medicine form API', () => {
        const state = store.getState();
        const formState = state[medicineFormApi.reducerPath];

        expect(formState).toBeDefined();
        expect(formState.queries).toBeDefined();
    });

    it('should have correct initial state for medicine variant API', () => {
        const state = store.getState();
        const variantState = state[medicineVariantApi.reducerPath];

        expect(variantState).toBeDefined();
        expect(variantState.queries).toBeDefined();
        expect(variantState.mutations).toBeDefined();
    });

    it('should have correct initial state for medicine stock API', () => {
        const state = store.getState();
        const stockState = state[medicineStockApi.reducerPath];

        expect(stockState).toBeDefined();
        expect(stockState.queries).toBeDefined();
        expect(stockState.mutations).toBeDefined();
    });

    it('should be able to dispatch actions', () => {
        const dispatchSpy = vi.spyOn(store, 'dispatch');

        store.dispatch({ type: 'TEST_ACTION' });

        expect(dispatchSpy).toHaveBeenCalled();

        dispatchSpy.mockRestore();
    });

    it('should have subscribe functionality', () => {
        const listener = vi.fn();
        const unsubscribe = store.subscribe(listener);

        store.dispatch({ type: 'TEST_ACTION' });

        expect(listener).toHaveBeenCalled();

        unsubscribe();
    });
});
