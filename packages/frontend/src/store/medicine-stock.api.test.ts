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

    it('should export hooks', () => {
        expect(medicineStockApi.useGetMedicineStocksQuery).toBeDefined();
        expect(medicineStockApi.useAddMedicineStockMutation).toBeDefined();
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
});
