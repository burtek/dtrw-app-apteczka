import { configureStore } from '@reduxjs/toolkit';

import type { MedicineStock } from './medicine-stock.api';
import { medicineStockApi, selectGroupMedicineStockByVariant, selectMedicineStock, selectMedicineStockById } from './medicine-stock.api';


describe('Medicine Stock API', () => {
    afterEach(() => {
        vitest.unstubAllGlobals();
    });

    describe('endpoints', () => {
        it('dispatches GET stocks and stores the response', async () => {
            vitest.stubGlobal('Request', class {
                method: string;
                url: string;
                constructor(input: string, init: RequestInit = {}) {
                    this.url = new URL(input, 'http://localhost:3000').toString();
                    // eslint-disable-next-line jest/no-conditional-in-test
                    this.method = init.method ?? 'GET';
                }
            });
            const responseData = [{
                id: 1,
                medicineVariantId: 2,
                fullAmount: 20,
                currentAmount: 15,
                expirationDefault: '2027-01-01',
                expirationOpened: null,
                tags: ['home'],
                notes: null,
                lastCheck: '2026-12-01T10:30:00Z'
            }];
            vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(JSON.stringify(responseData), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            })));
            const store = configureStore({
                reducer: { [medicineStockApi.reducerPath]: medicineStockApi.reducer },
                middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineStockApi.middleware)
            });

            const result = await store.dispatch(medicineStockApi.endpoints.getMedicineStocks.initiate()).unwrap();

            expect(result).toStrictEqual(responseData);

            const [[request]] = vitest.mocked(fetch).mock.calls;

            expect.assert(typeof request === 'object');
            expect.assert(!(request instanceof URL));
            expect(request.method).toBe('GET');
            expect(request.url).toContain('/api/medicine-stock');
        });

        it('dispatches POST stock with the request body', async () => {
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
            vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(null, { status: 204 })));
            const store = configureStore({
                reducer: { [medicineStockApi.reducerPath]: medicineStockApi.reducer },
                middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineStockApi.middleware)
            });
            const body = {
                medicineVariantId: 2,
                fullAmount: 20,
                currentAmount: 20,
                expirationDefault: '2027-01-01',
                expirationOpened: null,
                tags: [],
                notes: 'new stock'
            };

            await store.dispatch(medicineStockApi.endpoints.addMedicineStock.initiate(body)).unwrap();

            const [[request]] = vitest.mocked(fetch).mock.calls;

            expect.assert(typeof request === 'object');
            expect.assert(!(request instanceof URL));
            expect(request.method).toBe('POST');
            expect(request.body).toBe(JSON.stringify(body));
            expect(request.url).toContain('/api/medicine-stock');
        });

        it('dispatches DELETE stock for the supplied id', async () => {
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
            const store = configureStore({
                reducer: { [medicineStockApi.reducerPath]: medicineStockApi.reducer },
                middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineStockApi.middleware)
            });

            await store.dispatch(medicineStockApi.endpoints.deleteMedicineStockEntry.initiate({ id: 7 })).unwrap();

            const [[request]] = vitest.mocked(fetch).mock.calls;

            expect.assert(typeof request === 'object');
            expect.assert(!(request instanceof URL));
            expect(request.method).toBe('DELETE');
            expect(request.url).toContain('/api/medicine-stock/7');
        });

        it('dispatches PATCH stock and sends only the supplied fields', async () => {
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
            vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(null, { status: 200 })));
            const store = configureStore({
                reducer: { [medicineStockApi.reducerPath]: medicineStockApi.reducer },
                middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineStockApi.middleware)
            });

            await store.dispatch(medicineStockApi.endpoints.updateMedicineStock.initiate({
                id: 10,
                currentAmount: 8,
                tags: ['selected']
            })).unwrap();

            const [[request]] = vitest.mocked(fetch).mock.calls;

            expect.assert(typeof request === 'object');
            expect.assert(!(request instanceof URL));

            expect(request.method).toBe('PATCH');
            expect(request.body).toBe(JSON.stringify({ currentAmount: 8, tags: ['selected'] }));
            expect(request.url).toContain('/api/medicine-stock/10');
        });

        it('should export hooks', () => {
            expect(medicineStockApi.useGetMedicineStocksQuery).toBeDefined();
            expect(medicineStockApi.useAddMedicineStockMutation).toBeDefined();
            expect(medicineStockApi.useUpdateMedicineStockMutation).toBeDefined();
            expect(medicineStockApi.useDeleteMedicineStockEntryMutation).toBeDefined();
        });
    });

    it('should have correct reducerPath', () => {
        expect(medicineStockApi.reducerPath).toBe('medicineStockApi');
    });

    describe('selectors', () => {
        const data: MedicineStock[] = [
            { id: 1, medicineVariantId: 1, fullAmount: 20, currentAmount: 8, tags: [], expirationDefault: '2024-06-08', expirationOpened: null, notes: '', lastCheck: '2024-06-01' },
            { id: 2, medicineVariantId: 2, fullAmount: 10, currentAmount: 5, tags: [], expirationDefault: '2024-06-12', expirationOpened: null, notes: '', lastCheck: '2024-06-01' },
            { id: 3, medicineVariantId: 1, fullAmount: 15, currentAmount: 7, tags: [], expirationDefault: '2024-06-15', expirationOpened: null, notes: '', lastCheck: '2024-06-01' }
        ];

        it('selectMedicineStock', () => {
            expect(selectMedicineStock({ data: undefined })).toStrictEqual([]);
            expect(selectMedicineStock({ data })).toBe(data);
        });

        it('selectMedicineStockById', () => {
            expect(selectMedicineStockById({ data: undefined })).toStrictEqual({});
            expect(selectMedicineStockById({ data })).toStrictEqual({
                1: data[0],
                2: data[1],
                3: data[2]
            });
        });

        it('selectGroupMedicineStockByVariant', () => {
            expect(selectGroupMedicineStockByVariant({ data: undefined })).toStrictEqualNullProto({});
            expect(selectGroupMedicineStockByVariant({ data })).toStrictEqualNullProto({
                1: [data[0], data[2]],
                2: [data[1]]
            });
        });
    });
});
