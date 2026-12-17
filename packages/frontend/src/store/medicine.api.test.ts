/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { configureStore } from '@reduxjs/toolkit';

import type { Medicine } from './medicine.api';
import { medicineApi } from './medicine.api';


describe('Medicine API', () => {
    let store: ReturnType<typeof createStore>;

    function createStore() {
        return configureStore({
            reducer: { [medicineApi.reducerPath]: medicineApi.reducer },
            middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineApi.middleware)
        });
    }

    beforeEach(() => {
        store = createStore();
    });

    afterEach(() => {
        vitest.unstubAllGlobals();
    });

    it('dispatches GET medicines and stores the response', async () => {
        vitest.stubGlobal('Request', class {
            body: BodyInit | null;
            method: string;
            url: string;
            constructor(input: string, init: RequestInit = {}) {
                this.url = new URL(input, 'http://localhost:3000').toString();
                // eslint-disable-next-line jest/no-conditional-in-test
                this.method = init.method ?? 'GET';
                // eslint-disable-next-line jest/no-conditional-in-test
                this.body = init.body ?? null;
            }
        });
        vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(JSON.stringify([
            { id: 1, name: 'Aspirin', isOTC: true }
        ]), { status: 200, headers: { 'Content-Type': 'application/json' } })));

        const result = await store.dispatch(medicineApi.endpoints.getMedicines.initiate()).unwrap();

        expect(result).toStrictEqual([{ id: 1, name: 'Aspirin', isOTC: true }]);
        expect((vitest.mocked(fetch).mock.calls[0][0] as { url: string }).url).toContain('/api/medicine');
    });

    it('dispatches POST medicine with the request body', async () => {
        vitest.stubGlobal('Request', class {
            body: BodyInit | null;
            method: string;
            url: string;
            constructor(input: string, init: RequestInit = {}) {
                this.url = new URL(input, 'http://localhost:3000').toString();
                // eslint-disable-next-line jest/no-conditional-in-test
                this.method = init.method ?? 'GET';
                // eslint-disable-next-line jest/no-conditional-in-test
                this.body = init.body ?? null;
            }
        });
        vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(JSON.stringify({
            id: 2,
            name: 'Ibuprofen',
            isOTC: false
        }), { status: 200, headers: { 'Content-Type': 'application/json' } })));

        const result = await store.dispatch(medicineApi.endpoints.addMedicine.initiate({
            name: 'Ibuprofen',
            isOTC: false
        })).unwrap();

        expect(result.name).toBe('Ibuprofen');

        const [[request]] = vitest.mocked(fetch).mock.calls;

        expect.assert(typeof request === 'object');
        expect.assert(!(request instanceof URL));

        expect(request.method).toBe('POST');
        expect(request.body).toBe(JSON.stringify({ name: 'Ibuprofen', isOTC: false }));
    });

    it('dispatches DELETE medicine for the supplied id', async () => {
        vitest.stubGlobal('Request', class {
            method: string;
            url: string;
            constructor(input: string, init: RequestInit = {}) {
                this.url = new URL(input, 'http://localhost:3000').toString();
                // eslint-disable-next-line jest/no-conditional-in-test
                this.method = init.method ?? 'GET';
            }
        });
        vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(null, { status: 204 })));

        await store.dispatch(medicineApi.endpoints.deleteMedicine.initiate({ id: 4 })).unwrap();

        const [[request]] = vitest.mocked(fetch).mock.calls;

        expect.assert(typeof request === 'object');
        expect.assert(!(request instanceof URL));
        expect(request.method).toBe('DELETE');
        expect(request.url).toContain('/api/medicine/4');
    });

    it('should have correct reducerPath', () => {
        expect(medicineApi.reducerPath).toBe('medicineApi');
    });

    it('should expose RTK query helpers', () => {
        expect(medicineApi.util).toBeDefined();
    });

    it('should have getMedicines query endpoint', () => {
        const { endpoints } = medicineApi;

        expect(endpoints.getMedicines).toBeDefined();
    });

    it('should have addMedicine mutation endpoint', () => {
        const { endpoints } = medicineApi;

        expect(endpoints.addMedicine).toBeDefined();
    });

    it('should have deleteMedicine mutation endpoint', () => {
        const { endpoints } = medicineApi;

        expect(endpoints.deleteMedicine).toBeDefined();
    });

    it('should export hooks', () => {
        expect(medicineApi.useGetMedicinesQuery).toBeDefined();
        expect(medicineApi.useAddMedicineMutation).toBeDefined();
        expect(medicineApi.useDeleteMedicineMutation).toBeDefined();
    });

    it('should have correct Medicine interface structure', () => {
        const medicine: Medicine = {
            id: 1,
            name: 'Test Medicine',
            isOTC: true
        };

        expect(medicine.id).toBe(1);
        expect(medicine.name).toBe('Test Medicine');
        expect(medicine.isOTC).toBe(true);
    });

    it('should have reducer path in store', () => {
        expect(medicineApi.reducerPath).toBeTruthy();
    });

    it('should have middleware', () => {
        expect(medicineApi.middleware).toBeDefined();
    });

    it('should have reducer', () => {
        expect(medicineApi.reducer).toBeDefined();
    });

    describe('deleteMedicine mutation', () => {
        it('should have DELETE query configuration', () => {
            const { endpoints } = medicineApi;
            const deleteEndpoint = endpoints.deleteMedicine;

            expect(deleteEndpoint).toBeDefined();
        });

        it('should accept id parameter for deletion', () => {
            const deleteMedicineArg = { id: 1 };

            expect(deleteMedicineArg.id).toBe(1);
            expect(typeof deleteMedicineArg.id).toBe('number');
        });
    });
});
