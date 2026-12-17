import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


function expectDefined<T>(value: T | null | undefined): asserts value is T {
    expect(value).toBeDefined();
}

describe('MedicineStockService', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('addStock', () => {
        it('should add stock with required fields', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Stock Test',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Test',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 90);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                currentAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: ['storage', 'room-temp'],
                notes: 'Store in cool place'
            };

            await app.medicineStockService.addStock(stockData);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expect(addedStock).toBeDefined();
            expect(addedStock).toMatchObject({
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                currentAmount: 20,
                tags: ['storage', 'room-temp'],
                notes: 'Store in cool place'
            });
        });

        it('should add stock with minimal data', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Minimal Stock',
                isOTC: false
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[1].id,
                strength: '500 mg',
                description: 'Minimal test',
                expirationOpenedRule: { amount: 14, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 60);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 10,
                currentAmount: 10,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            };

            await app.medicineStockService.addStock(stockData);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expect(addedStock?.medicineVariantId).toBe(variant[0].id);
        });

        it('should track lastCheck timestamp when adding stock', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Timestamp Test',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Timestamp check',
                expirationOpenedRule: { amount: 7, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 30);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 5,
                currentAmount: 5,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            };

            const beforeTime = new Date();
            await app.medicineStockService.addStock(stockData);
            const afterTime = new Date();

            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expect(addedStock?.lastCheck).toBeDefined();

            expectDefined(addedStock);

            const lastCheckTime = new Date(addedStock.lastCheck);

            expect(lastCheckTime.getTime()).toBeGreaterThanOrEqual(beforeTime.getTime() - 1000);
            expect(lastCheckTime.getTime()).toBeLessThanOrEqual(afterTime.getTime() + 1000);
        });
    });

    describe('getMedicineStock', () => {
        it('should retrieve an existing stock item by id', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Retrieve Stock',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Retrieve test',
                expirationOpenedRule: { amount: 21, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 120);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 15,
                currentAmount: 12,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: ['urgent-use'],
                notes: 'Low stock'
            };

            await app.medicineStockService.addStock(stockData);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expectDefined(addedStock);

            const retrieved = await app.medicineStockService.getMedicineStock(addedStock.id);

            expect(retrieved).toMatchObject({
                medicineVariantId: variant[0].id,
                fullAmount: 15,
                currentAmount: 12,
                tags: ['urgent-use'],
                notes: 'Low stock'
            });
        });

        it('should return undefined for non-existent stock item', async () => {
            const result = await app.medicineStockService.getMedicineStock(99999);

            expect(result).toBeUndefined();
        });

        it('should retrieve stock with all properties', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Properties Stock',
                isOTC: false
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[1].id,
                strength: '500 mg',
                description: 'Properties check',
                expirationOpenedRule: { amount: 10, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 45);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 8,
                currentAmount: 6,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: ['keep-dry'],
                notes: 'Handle with care'
            };

            await app.medicineStockService.addStock(stockData);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expectDefined(addedStock);

            const retrieved = await app.medicineStockService.getMedicineStock(addedStock.id);

            expect(retrieved).toHaveProperty('id');
            expect(retrieved).toHaveProperty('medicineVariantId');
            expect(retrieved).toHaveProperty('fullAmount');
            expect(retrieved).toHaveProperty('currentAmount');
            expect(retrieved).toHaveProperty('expirationDefault');
            expect(retrieved).toHaveProperty('lastCheck');
        });
    });

    describe('deleteMedicineStock', () => {
        it('should delete an existing stock item', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Stock to Delete',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Delete test',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 90);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                currentAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            };

            await app.medicineStockService.addStock(stockData);
            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expectDefined(addedStock);

            const deleted = await app.medicineStockService.deleteMedicineStock(addedStock.id);

            expect(deleted).toHaveLength(1);
            expect(deleted[0].id).toBe(addedStock.id);
        });

        it('should return empty array when deleting non-existent stock item', async () => {
            const deleted = await app.medicineStockService.deleteMedicineStock(99999);

            expect(deleted).toHaveLength(0);
        });

        it('should actually remove stock from database', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Stock Verify Delete',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Verify delete',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 90);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                currentAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            };

            await app.medicineStockService.addStock(stockData);
            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expectDefined(addedStock);

            await app.medicineStockService.deleteMedicineStock(addedStock.id);
            const retrieved = await app.medicineStockService.getMedicineStock(addedStock.id);

            expect(retrieved).toBeUndefined();
        });
    });

    describe('patchMedicineStock', () => {
        it('should update stock currentAmount', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Stock to Patch',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Patch test',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 90);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                currentAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            };

            await app.medicineStockService.addStock(stockData);
            const stocks = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks.find(s => s.medicineVariantId === variant[0].id);

            expectDefined(addedStock);

            const updated = await app.medicineStockService.patchMedicineStock(addedStock.id, {
                currentAmount: 15,
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            });

            expect(updated).toHaveLength(1);
            expect(updated[0].currentAmount).toBe(15);
        });

        it('should return empty array when patching non-existent stock', async () => {
            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 90);

            const updated = await app.medicineStockService.patchMedicineStock(99999, {
                currentAmount: 10,
                medicineVariantId: 1,
                fullAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            });

            expect(updated).toHaveLength(0);
        });

        it('should update lastCheck timestamp when patching', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Stock Patch Timestamp',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Timestamp test',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 90);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                currentAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            };

            await app.medicineStockService.addStock(stockData);
            const stocks1 = await app.medicineStockService.getMedicineStocks();
            const addedStock = stocks1.find(s => s.medicineVariantId === variant[0].id);

            expectDefined(addedStock);

            const originalLastCheck = addedStock.lastCheck;

            await new Promise(resolve => {
                setTimeout(resolve, 100);
            });

            await app.medicineStockService.patchMedicineStock(addedStock.id, {
                currentAmount: 10,
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: [],
                notes: null
            });

            const stocks2 = await app.medicineStockService.getMedicineStocks();
            const updatedStock = stocks2.find(s => s.id === addedStock.id);

            expectDefined(updatedStock);

            expect(updatedStock.lastCheck).not.toBe(originalLastCheck);
        });
    });

    describe('getMedicineStocks', () => {
        it('should return all stock items', async () => {
            const result = await app.medicineStockService.getMedicineStocks();

            expect(result).toBeInstanceOf(Array);
        });

        it('should return all added stock items', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine1 = await app.medicineService.createMedicine({
                name: 'Multi Stock 1',
                isOTC: true
            });
            const medicine2 = await app.medicineService.createMedicine({
                name: 'Multi Stock 2',
                isOTC: false
            });

            const variant1 = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine1[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Multi 1',
                expirationOpenedRule: { amount: 15, unit: 'day' }
            });
            const variant2 = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine2[0].id,
                formId: forms[1].id,
                strength: '500 mg',
                description: 'Multi 2',
                expirationOpenedRule: { amount: 25, unit: 'day' }
            });

            const expirationDate1 = new Date();
            expirationDate1.setDate(expirationDate1.getDate() + 70);

            const expirationDate2 = new Date();
            expirationDate2.setDate(expirationDate2.getDate() + 100);

            const stock1Data = {
                medicineVariantId: variant1[0].id,
                fullAmount: 12,
                currentAmount: 10,
                expirationDefault: expirationDate1.toISOString(),
                expirationOpened: null,
                tags: ['stock1-tag'],
                notes: 'Note 1'
            };

            const stock2Data = {
                medicineVariantId: variant2[0].id,
                fullAmount: 20,
                currentAmount: 18,
                expirationDefault: expirationDate2.toISOString(),
                expirationOpened: null,
                tags: ['stock2-tag'],
                notes: 'Note 2'
            };

            await app.medicineStockService.addStock(stock1Data);
            await app.medicineStockService.addStock(stock2Data);

            const result = await app.medicineStockService.getMedicineStocks();

            expect(result.some(s => s.medicineVariantId === variant1[0].id)).toBe(true);
            expect(result.some(s => s.medicineVariantId === variant2[0].id)).toBe(true);
        });

        it('should return stock items with correct properties', async () => {
            const result = await app.medicineStockService.getMedicineStocks();

            result.forEach(stock => {
                expect(stock).toHaveProperty('id');
                expect(stock).toHaveProperty('medicineVariantId');
                expect(stock).toHaveProperty('fullAmount');
                expect(stock).toHaveProperty('currentAmount');
                expect(stock).toHaveProperty('lastCheck');
            });
        });
    });

    describe('data persistence', () => {
        it('should persist stock data across multiple service calls', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Persistence Stock',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Persistence test',
                expirationOpenedRule: { amount: 18, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 55);

            const stockData = {
                medicineVariantId: variant[0].id,
                fullAmount: 25,
                currentAmount: 22,
                expirationDefault: expirationDate.toISOString(),
                expirationOpened: null,
                tags: ['persistent-tag'],
                notes: 'Persistent note'
            };

            await app.medicineStockService.addStock(stockData);

            const stocks1 = await app.medicineStockService.getMedicineStocks();
            const stock1 = stocks1.find(s => s.medicineVariantId === variant[0].id);

            expectDefined(stock1);

            const retrieved = await app.medicineStockService.getMedicineStock(stock1.id);

            const stocks2 = await app.medicineStockService.getMedicineStocks();
            const stock2 = stocks2.find(s => s.medicineVariantId === variant[0].id);

            expect(stock1).toStrictEqual(stock2);
            expect(retrieved).toMatchObject(stockData);
        });
    });
});
