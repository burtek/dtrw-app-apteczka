import { configureStore } from '@reduxjs/toolkit';

import type { MedicineVariant } from './medicine-variant.api';
import { medicineVariantApi, selectGroupMedicineVariantByMedicine, selectMedicineVariantById, selectMedicineVariants } from './medicine-variant.api';


describe('Medicine Variant API', () => {
    afterEach(() => {
        vitest.unstubAllGlobals();
    });

    describe('endpoints', () => {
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

        it('dispatches PATCH variant for the supplied id with the correct body', async () => {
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
                id: 2,
                medicineId: 1,
                formId: 3,
                strength: '500',
                description: 'Variant',
                expirationOpenedRule: null
            };

            await store.dispatch(medicineVariantApi.endpoints.updateMedicineVariant.initiate(body)).unwrap();

            const [[request]] = vitest.mocked(fetch).mock.calls;

            expect.assert(typeof request === 'object');
            expect.assert(!(request instanceof URL));

            expect(request.method).toBe('PATCH');
            expect(request.url).toContain('/api/medicine-variant/2');
            expect(request.body).toBe(JSON.stringify({ medicineId: 1, formId: 3, strength: '500', description: 'Variant', expirationOpenedRule: null }));
        });

        it('should export hooks', () => {
            expect(medicineVariantApi.useGetMedicineVariantsQuery).toBeDefined();
            expect(medicineVariantApi.useAddVariantMutation).toBeDefined();
            expect(medicineVariantApi.useUpdateMedicineVariantMutation).toBeDefined();
            expect(medicineVariantApi.useDeleteMedicineVariantMutation).toBeDefined();
        });
    });

    it('should have correct reducerPath', () => {
        expect(medicineVariantApi.reducerPath).toBe('medicineVariantApi');
    });

    describe('selectors', () => {
        const data: MedicineVariant[] = [
            { id: 1, medicineId: 1, formId: 3, strength: '500', description: 'Variant 1', expirationOpenedRule: null },
            { id: 2, medicineId: 1, formId: 3, strength: '500', description: 'Variant 2', expirationOpenedRule: null },
            { id: 3, medicineId: 2, formId: 3, strength: '500', description: 'Variant 3', expirationOpenedRule: null }
        ];

        it('selectMedicineVariants', () => {
            expect(selectMedicineVariants({ data: undefined })).toStrictEqual([]);
            expect(selectMedicineVariants({ data })).toBe(data);
        });

        it('selectMedicineVariantById', () => {
            expect(selectMedicineVariantById({ data: undefined })).toStrictEqual({});
            expect(selectMedicineVariantById({ data })).toStrictEqual({
                1: data[0],
                2: data[1],
                3: data[2]
            });
        });

        it('selectGroupMedicineVariantByMedicine', () => {
            expect(selectGroupMedicineVariantByMedicine({ data: undefined })).toStrictEqualNullProto({});
            expect(selectGroupMedicineVariantByMedicine({ data })).toStrictEqualNullProto({
                1: [data[0], data[1]],
                2: [data[2]]
            });
        });
    });
});
