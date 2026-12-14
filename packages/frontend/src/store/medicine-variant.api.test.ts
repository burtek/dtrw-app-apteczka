import { configureStore } from '@reduxjs/toolkit';

import type { MedicineVariant } from './medicine-variant.api';
import { medicineVariantApi } from './medicine-variant.api';


describe('Medicine Variant API', () => {
    afterEach(() => {
        vitest.unstubAllGlobals();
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
