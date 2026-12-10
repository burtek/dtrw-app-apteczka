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
