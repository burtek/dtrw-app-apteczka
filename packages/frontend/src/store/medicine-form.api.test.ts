import { describe, it, expect } from 'vitest';

import { medicineFormApi } from './medicine-form.api';


describe('Medicine Form API', () => {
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
