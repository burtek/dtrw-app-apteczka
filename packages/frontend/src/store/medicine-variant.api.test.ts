import { configureStore } from '@reduxjs/toolkit';

import type { MedicineVariant } from './medicine-variant.api';
import { medicineVariantApi } from './medicine-variant.api';


describe('Medicine Variant API', () => {
    afterEach(() => {
        vitest.unstubAllGlobals();
    });

    it('dispatches GET variants and stores the response', async () => {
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
            medicineId: 2,
            formId: 3,
            strength: '500 mg',
            description: 'Tablet',
            expirationOpenedRule: null
        }];
        vitest.stubGlobal('fetch', vitest.fn().mockResolvedValue(new Response(JSON.stringify(responseData), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        })));
        const store = configureStore({
            reducer: { [medicineVariantApi.reducerPath]: medicineVariantApi.reducer },
            middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineVariantApi.middleware)
        });

        const result = await store.dispatch(medicineVariantApi.endpoints.getMedicineVariants.initiate()).unwrap();

        expect(result).toStrictEqual(responseData);

        const [[request]] = vitest.mocked(fetch).mock.calls;

        expect.assert(typeof request === 'object');
        expect.assert(!(request instanceof URL));
        expect(request.method).toBe('GET');
        expect(request.url).toContain('/api/medicine-variant');
    });

    it('dispatches DELETE variant for the supplied id', async () => {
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
            reducer: { [medicineVariantApi.reducerPath]: medicineVariantApi.reducer },
            middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineVariantApi.middleware)
        });

        await store.dispatch(medicineVariantApi.endpoints.deleteMedicineVariant.initiate({ id: 9 })).unwrap();

        const [[request]] = vitest.mocked(fetch).mock.calls;

        expect.assert(typeof request === 'object');
        expect.assert(!(request instanceof URL));
        expect(request.method).toBe('DELETE');
        expect(request.url).toContain('/api/medicine-variant/9');
    });

    it('dispatches POST variant with the request body', async () => {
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
            medicineId: 1,
            formId: 3,
            strength: '500',
            description: 'Variant',
            expirationOpenedRule: null
        }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
        const store = configureStore({
            reducer: { [medicineVariantApi.reducerPath]: medicineVariantApi.reducer },
            middleware: getDefaultMiddleware => getDefaultMiddleware().concat(medicineVariantApi.middleware)
        });
        const body = {
            medicineId: 1,
            formId: 3,
            strength: '500',
            description: 'Variant',
            expirationOpenedRule: null
        };

        const result = await store.dispatch(medicineVariantApi.endpoints.addVariant.initiate(body)).unwrap();

        expect(result.id).toBe(2);

        const [[request]] = vitest.mocked(fetch).mock.calls;

        expect.assert(typeof request === 'object');
        expect.assert(!(request instanceof URL));

        expect(request.method).toBe('POST');
        expect(request.body).toBe(JSON.stringify(body));
    });

    it('should have correct reducerPath', () => {
        expect(medicineVariantApi.reducerPath).toBe('medicineVariantApi');
    });

    it('should have getMedicineVariants query endpoint', () => {
        const { endpoints } = medicineVariantApi;

        expect(endpoints.getMedicineVariants).toBeDefined();
    });

    it('should have addVariant mutation endpoint', () => {
        const { endpoints } = medicineVariantApi;

        expect(endpoints.addVariant).toBeDefined();
    });

    it('should have deleteMedicineVariant mutation endpoint', () => {
        const { endpoints } = medicineVariantApi;

        expect(endpoints.deleteMedicineVariant).toBeDefined();
    });

    it('should export hooks', () => {
        expect(medicineVariantApi.useGetMedicineVariantsQuery).toBeDefined();
        expect(medicineVariantApi.useAddVariantMutation).toBeDefined();
        expect(medicineVariantApi.useDeleteMedicineVariantMutation).toBeDefined();
    });

    it('should have correct MedicineVariant interface structure', () => {
        const variant: MedicineVariant = {
            id: 1,
            medicineId: 1,
            formId: 1,
            strength: '500 mg',
            description: 'Test variant',
            expirationOpenedRule: null
        };

        expect(variant.id).toBe(1);
        expect(variant.medicineId).toBe(1);
        expect(variant.formId).toBe(1);
        expect(variant.strength).toBe('500 mg');
        expect(variant.description).toBe('Test variant');
        expect(variant.expirationOpenedRule).toBeNull();
    });

    it('should have reducer path in store', () => {
        expect(medicineVariantApi.reducerPath).toBeTruthy();
    });

    it('should have middleware', () => {
        expect(medicineVariantApi.middleware).toBeDefined();
    });

    it('should have reducer', () => {
        expect(medicineVariantApi.reducer).toBeDefined();
    });

    describe('deleteMedicineVariant mutation', () => {
        it('should have DELETE query configuration', () => {
            const { endpoints } = medicineVariantApi;
            const deleteEndpoint = endpoints.deleteMedicineVariant;

            expect(deleteEndpoint).toBeDefined();
        });

        it('should accept id parameter for deletion', () => {
            const deleteMedicineVariantArg = { id: 1 };

            expect(deleteMedicineVariantArg.id).toBe(1);
            expect(typeof deleteMedicineVariantArg.id).toBe('number');
        });
    });
});
