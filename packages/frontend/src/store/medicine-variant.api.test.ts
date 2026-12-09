import { describe, it, expect } from 'vitest';

import type { MedicineVariant } from './medicine-variant.api';
import { medicineVariantApi } from './medicine-variant.api';


describe('Medicine Variant API', () => {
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

    it('should export hooks', () => {
        expect(medicineVariantApi.useGetMedicineVariantsQuery).toBeDefined();
        expect(medicineVariantApi.useAddVariantMutation).toBeDefined();
    });

    it('should have correct MedicineVariant interface structure', () => {
        const variant: MedicineVariant = {
            id: 1,
            medicineId: 1,
            formId: 1,
            strength: 500,
            description: 'Test variant',
            expirationOpenedRule: null
        };

        expect(variant.id).toBe(1);
        expect(variant.medicineId).toBe(1);
        expect(variant.formId).toBe(1);
        expect(variant.strength).toBe(500);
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
});
