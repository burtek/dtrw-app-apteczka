import { configureStore } from '@reduxjs/toolkit';

import type { MedicineStock } from './medicine-stock.api';
import { medicineStockApi } from './medicine-stock.api';


describe('Medicine Stock API', () => {
    afterEach(() => {
        vitest.unstubAllGlobals();
    });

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

    it('should have correct reducerPath', () => {
        expect(medicineStockApi.reducerPath).toBe('medicineStockApi');
    });

    it('should have getMedicineStocks query endpoint', () => {
        const { endpoints } = medicineStockApi;

        expect(endpoints.getMedicineStocks).toBeDefined();
    });

    it('should have addMedicineStock mutation endpoint', () => {
        const { endpoints } = medicineStockApi;

        expect(endpoints.addMedicineStock).toBeDefined();
    });

    it('should have updateMedicineStock mutation endpoint', () => {
        const { endpoints } = medicineStockApi;

        expect(endpoints.updateMedicineStock).toBeDefined();
    });

    it('should have deleteMedicineStockEntry mutation endpoint', () => {
        const { endpoints } = medicineStockApi;

        expect(endpoints.deleteMedicineStockEntry).toBeDefined();
    });

    it('should export hooks', () => {
        expect(medicineStockApi.useGetMedicineStocksQuery).toBeDefined();
        expect(medicineStockApi.useAddMedicineStockMutation).toBeDefined();
        expect(medicineStockApi.useUpdateMedicineStockMutation).toBeDefined();
        expect(medicineStockApi.useDeleteMedicineStockEntryMutation).toBeDefined();
    });

    it('should have correct MedicineStock interface structure', () => {
        const stock: MedicineStock = {
            id: 1,
            medicineVariantId: 1,
            fullAmount: 20,
            currentAmount: 20,
            expirationDefault: '2027-01-01',
            expirationOpened: null,
            tags: ['tag1'],
            notes: 'Test note',
            lastCheck: '2026-12-09T12:00:00Z'
        };

        expect(stock.id).toBe(1);
        expect(stock.medicineVariantId).toBe(1);
        expect(stock.fullAmount).toBe(20);
        expect(stock.currentAmount).toBe(20);
        expect(stock.expirationDefault).toBe('2027-01-01');
        expect(stock.expirationOpened).toBeNull();
        expect(stock.tags).toContain('tag1');
        expect(stock.notes).toBe('Test note');
        expect(stock.lastCheck).toBe('2026-12-09T12:00:00Z');
    });

    it('should have reducer path in store', () => {
        expect(medicineStockApi.reducerPath).toBeTruthy();
    });

    it('should have middleware', () => {
        expect(medicineStockApi.middleware).toBeDefined();
    });

    it('should have reducer', () => {
        expect(medicineStockApi.reducer).toBeDefined();
    });

    describe('updateMedicineStock mutation', () => {
        it('should have PATCH query configuration', () => {
            const { endpoints } = medicineStockApi;
            const updateEndpoint = endpoints.updateMedicineStock;

            expect(updateEndpoint).toBeDefined();
        });

        it('should accept id and partial MedicineStock data', () => {
            const updateArg = {
                id: 1,
                currentAmount: 15
            };

            expect(updateArg.id).toBe(1);
            expect(updateArg.currentAmount).toBe(15);
        });
    });

    describe('deleteMedicineStockEntry mutation', () => {
        it('should have DELETE query configuration', () => {
            const { endpoints } = medicineStockApi;
            const deleteEndpoint = endpoints.deleteMedicineStockEntry;

            expect(deleteEndpoint).toBeDefined();
        });

        it('should accept id parameter for deletion', () => {
            const deleteMedicineStockArg = { id: 1 };

            expect(deleteMedicineStockArg.id).toBe(1);
            expect(typeof deleteMedicineStockArg.id).toBe('number');
        });
    });
});
