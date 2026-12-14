import { configureStore } from '@reduxjs/toolkit';

import { medicineFormApi } from './medicine-form.api';


describe('Medicine Form API', () => {
    afterEach(() => {
        vitest.unstubAllGlobals();
    });

    it('dispatches GET medicine forms and stores the response', async () => {
        vitest.stubGlobal('Request', class {
            url: string;
            constructor(input: string, _init: RequestInit = {}) {
                this.url = new URL(input, 'http://localhost:3000').toString();
            }
        });
        vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(JSON.stringify([
            { id: 1, name: 'Tablet', unit: 'item' }
        ]), { status: 200, headers: { 'Content-Type': 'application/json' } })));
        const store = configureStore({
            reducer: { [medicineFormApi.reducerPath]: medicineFormApi.reducer },
            middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineFormApi.middleware)
        });

        const result = await store.dispatch(medicineFormApi.endpoints.getMedicineForms.initiate()).unwrap();

        expect(result).toStrictEqual([{ id: 1, name: 'Tablet', unit: 'item' }]);
    });

    it('should have correct reducerPath', () => {
        expect(medicineFormApi.reducerPath).toBe('medicineFormApi');
    });

    it('should have getMedicineForms query endpoint', () => {
        const { endpoints } = medicineFormApi;

        expect(endpoints.getMedicineForms).toBeDefined();
    });

    it('should export useGetMedicineFormsQuery hook', () => {
        expect(medicineFormApi.useGetMedicineFormsQuery).toBeDefined();
    });

    it('should have reducer path in store', () => {
        expect(medicineFormApi.reducerPath).toBeTruthy();
    });

    it('should have middleware', () => {
        expect(medicineFormApi.middleware).toBeDefined();
    });

    it('should have reducer', () => {
        expect(medicineFormApi.reducer).toBeDefined();
    });
});
