/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { configureStore } from '@reduxjs/toolkit';

import type { Medicine } from './medicine.api';
import { medicineApi, selectMedicineById, selectMedicines } from './medicine.api';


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

    describe('endpoints', () => {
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

        it('dispatches PATCH medicine with the request body', async () => {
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
                id: 3,
                name: 'Paracetamol',
                isOTC: true
            }), { status: 200, headers: { 'Content-Type': 'application/json' } })));

            await store.dispatch(medicineApi.endpoints.updateMedicine.initiate({
                id: 3,
                name: 'Paracetamol',
                isOTC: true
            })).unwrap();

            const [[request]] = vitest.mocked(fetch).mock.calls;

            expect.assert(typeof request === 'object');
            expect.assert(!(request instanceof URL));

            expect(request.method).toBe('PATCH');
            expect(request.url).toContain('/api/medicine/3');
            expect(request.body).toBe(JSON.stringify({ name: 'Paracetamol', isOTC: true }));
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

        it('should export hooks', () => {
            expect(medicineApi.useGetMedicinesQuery).toBeDefined();
            expect(medicineApi.useAddMedicineMutation).toBeDefined();
            expect(medicineApi.useUpdateMedicineMutation).toBeDefined();
            expect(medicineApi.useDeleteMedicineMutation).toBeDefined();
        });
    });

    it('should have correct reducerPath', () => {
        expect(medicineApi.reducerPath).toBe('medicineApi');
    });

    describe('selectors', () => {
        const data: Medicine[] = [
            { id: 1, name: 'Paracetamol', isOTC: true },
            { id: 2, name: 'Ibuprofen', isOTC: false }
        ];

        it('selectMedicines', () => {
            expect(selectMedicines({ data: undefined })).toStrictEqual([]);
            expect(selectMedicines({ data })).toBe(data);
        });

        it('selectMedicineById', () => {
            expect(selectMedicineById({ data: undefined })).toStrictEqual({});
            expect(selectMedicineById({ data })).toStrictEqual({
                1: { id: 1, name: 'Paracetamol', isOTC: true },
                2: { id: 2, name: 'Ibuprofen', isOTC: false }
            });
        });
    });
});
