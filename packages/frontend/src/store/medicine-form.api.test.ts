import { configureStore } from '@reduxjs/toolkit';

import type { MedicineForm } from './medicine-form.api';
import { medicineFormApi, selectFormOptions, selectForms, selectFormsById, selectFormsByName } from './medicine-form.api';


describe('Medicine Form API', () => {
    afterEach(() => {
        vitest.unstubAllGlobals();
    });

    describe('endpoints', () => {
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

        it('should export hooks', () => {
            expect(medicineFormApi.useGetMedicineFormsQuery).toBeDefined();
        });
    });

    it('should have correct reducerPath', () => {
        expect(medicineFormApi.reducerPath).toBe('medicineFormApi');
    });

    describe('selectors', () => {
        const data: MedicineForm[] = [
            { id: 1, name: 'Tablet', unit: 'item' },
            { id: 2, name: 'Capsule', unit: 'item' }
        ];

        it('selectForms', () => {
            expect(selectForms({ data: undefined })).toStrictEqual([]);
            expect(selectForms({ data })).toBe(data);
        });

        it('selectFormsById', () => {
            expect(selectFormsById({ data: undefined })).toStrictEqual({});
            expect(selectFormsById({ data })).toStrictEqual({
                1: { id: 1, name: 'Tablet', unit: 'item' },
                2: { id: 2, name: 'Capsule', unit: 'item' }
            });
        });

        it('selectFormsByName', () => {
            expect(selectFormsByName({ data: undefined })).toStrictEqual({});
            expect(selectFormsByName({ data })).toStrictEqual({
                // eslint-disable-next-line @typescript-eslint/naming-convention
                Tablet: { id: 1, name: 'Tablet', unit: 'item' },
                // eslint-disable-next-line @typescript-eslint/naming-convention
                Capsule: { id: 2, name: 'Capsule', unit: 'item' }
            });
        });

        it('selectFormOptions', () => {
            expect(selectFormOptions({ data: undefined })).toStrictEqual([]);
            expect(selectFormOptions({ data })).toStrictEqual([
                { value: 1, label: 'Tablet' },
                { value: 2, label: 'Capsule' }
            ]);
        });
    });
});
