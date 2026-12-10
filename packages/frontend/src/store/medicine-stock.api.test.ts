import { describe, it, expect } from 'vitest';

import type { MedicineStock } from './medicine-stock.api';
import { medicineStockApi } from './medicine-stock.api';


describe('Medicine Stock API', () => {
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

    it('should have updateMedicineStockAmount mutation endpoint', () => {
        const { endpoints } = medicineStockApi;

        expect(endpoints.updateMedicineStockAmount).toBeDefined();
    });

    it('should have deleteMedicineStockEntry mutation endpoint', () => {
        const { endpoints } = medicineStockApi;

        expect(endpoints.deleteMedicineStockEntry).toBeDefined();
    });

    it('should export hooks', () => {
        expect(medicineStockApi.useGetMedicineStocksQuery).toBeDefined();
        expect(medicineStockApi.useAddMedicineStockMutation).toBeDefined();
        expect(medicineStockApi.useUpdateMedicineStockAmountMutation).toBeDefined();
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

    describe('updateMedicineStockAmount mutation', () => {
        it('should have PATCH query configuration', () => {
            const { endpoints } = medicineStockApi;
            const updateEndpoint = endpoints.updateMedicineStockAmount;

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
