import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineStockController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('GET /medicine-stock', () => {
        it('should return medicine stock list', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-stock'
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toStrictEqual(expect.any(Array));
        });

        it('should return array with correct properties', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-stock'
            });

            expect(response.statusCode).toBe(200);

            const stocks = response.json<any[]>();
            stocks.forEach(stock => {
                expect(stock).toHaveProperty('id');
                expect(stock).toHaveProperty('medicineVariantId');
                expect(stock).toHaveProperty('fullAmount');
                expect(stock).toHaveProperty('currentAmount');
                expect(stock).toHaveProperty('lastCheck');
            });
        });
    });

    describe('GET /medicine-stock/:id', () => {
        it('should return a single stock item by id', async () => {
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

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    expirationOpened: null,
                    tags: ['test-tag'],
                    notes: 'Test stock'
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const stock = stocks.find(s => s.medicineVariantId === variant[0].id);

            const response = await app.inject({
                method: 'GET',
                url: `/medicine-stock/${stock?.id}`
            });

            expect(response.statusCode).toBe(200);

            const retrieved = response.json<unknown>();

            expect(retrieved).toMatchObject({
                medicineVariantId: variant[0].id,
                fullAmount: 20,
                currentAmount: 20,
                tags: ['test-tag']
            });
        });

        it('should return 404 for non-existent stock', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-stock/99999'
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-stock/invalid'
            });

            expect(response.statusCode).toBe(400);
        });
    });

    describe('POST /medicine-stock', () => {
        it('should create new stock with valid data', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Create Stock Test',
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

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    expirationOpened: null,
                    tags: ['storage', 'room-temp'],
                    notes: 'Store in cool place'
                }
            });

            expect(response.statusCode).toBe(201);
        });

        it('should create stock with minimal data', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Minimal Stock',
                isOTC: false
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Test',
                expirationOpenedRule: { amount: 14, unit: 'day' }
            });

            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 60);

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 10,
                    currentAmount: 10,
                    expirationDefault: expirationDate.toISOString(),
                    tags: [],
                    notes: null
                }
            });

            expect(response.statusCode).toBe(201);
        });

        it('should return 400 for missing medicineVariantId', async () => {
            const expirationDate = new Date();
            expirationDate.setDate(expirationDate.getDate() + 90);

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    tags: [],
                    notes: null
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for missing fullAmount', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Test',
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

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    tags: [],
                    notes: null
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for missing expirationDefault', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Test',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Test',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    tags: [],
                    notes: null
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should allow multiple stock items for same variant', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Multi Stock',
                isOTC: true
            });
            const variant = await app.medicineVariantService.createMedicineVariant({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Test',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });

            const expirationDate1 = new Date();
            expirationDate1.setDate(expirationDate1.getDate() + 90);

            const expirationDate2 = new Date();
            expirationDate2.setDate(expirationDate2.getDate() + 180);

            const response1 = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate1.toISOString(),
                    tags: ['batch1'],
                    notes: null
                }
            });

            const response2 = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 15,
                    currentAmount: 15,
                    expirationDefault: expirationDate2.toISOString(),
                    tags: ['batch2'],
                    notes: null
                }
            });

            expect(response1.statusCode).toBe(201);
            expect(response2.statusCode).toBe(201);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const variantStocks = stocks.filter(s => s.medicineVariantId === variant[0].id);

            expect(variantStocks.length).toBeGreaterThanOrEqual(2);
        });
    });

    describe('PATCH /medicine-stock/:id', () => {
        it('should update stock currentAmount', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Patch Stock Test',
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

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    expirationOpened: null,
                    tags: [],
                    notes: null
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const stock = stocks.find(s => s.medicineVariantId === variant[0].id);

            const patchResponse = await app.inject({
                method: 'PATCH',
                url: `/medicine-stock/${stock?.id}`,
                payload: {
                    currentAmount: 15
                }
            });

            expect(patchResponse.statusCode).toBe(200);

            const updatedStocks = await app.medicineStockService.getMedicineStocks();
            const updatedStock = updatedStocks.find(s => s.id === stock?.id);

            expect(updatedStock?.currentAmount).toBe(15);
        });

        it('should return 404 when patching non-existent stock', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine-stock/99999',
                payload: {
                    currentAmount: 10
                }
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine-stock/invalid',
                payload: {
                    currentAmount: 10
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for negative id', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine-stock/-1',
                payload: {
                    currentAmount: 10
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should allow partial updates', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Partial Update Stock',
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

            await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    expirationOpened: null,
                    tags: ['original'],
                    notes: 'Original note'
                }
            });

            const stocks = await app.medicineStockService.getMedicineStocks();
            const stock = stocks.find(s => s.medicineVariantId === variant[0].id);

            const patchResponse = await app.inject({
                method: 'PATCH',
                url: `/medicine-stock/${stock?.id}`,
                payload: {
                    notes: 'Updated note'
                }
            });

            expect(patchResponse.statusCode).toBe(200);

            const updatedStocks = await app.medicineStockService.getMedicineStocks();
            const updatedStock = updatedStocks.find(s => s.id === stock?.id);

            expect(updatedStock?.notes).toBe('Updated note');
        });
    });

    describe('DELETE /medicine-stock/:id', () => {
        it('should delete an existing stock item', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Delete Stock Test',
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

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    expirationOpened: null,
                    tags: [],
                    notes: null
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const stocks = await app.medicineStockService.getMedicineStocks();
            const stock = stocks.find(s => s.medicineVariantId === variant[0].id);

            const deleteResponse = await app.inject({
                method: 'DELETE',
                url: `/medicine-stock/${stock?.id}`
            });

            expect(deleteResponse.statusCode).toBe(200);
        });

        it('should return 404 when deleting non-existent stock', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine-stock/99999'
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine-stock/invalid'
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for negative id', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine-stock/-1'
            });

            expect(response.statusCode).toBe(400);
        });

        it('should actually remove stock from database', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Verify Delete Stock',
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

            await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    expirationOpened: null,
                    tags: [],
                    notes: null
                }
            });

            const stocks1 = await app.medicineStockService.getMedicineStocks();
            const stock = stocks1.find(s => s.medicineVariantId === variant[0].id);

            const deleteResponse = await app.inject({
                method: 'DELETE',
                url: `/medicine-stock/${stock?.id}`
            });

            expect(deleteResponse.statusCode).toBe(200);

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine-stock/${stock?.id}`
            });

            expect(getResponse.statusCode).toBe(404);
        });

        it('should return 404 on second delete attempt', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Double Delete Stock',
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

            await app.inject({
                method: 'POST',
                url: '/medicine-stock',
                payload: {
                    medicineVariantId: variant[0].id,
                    fullAmount: 20,
                    currentAmount: 20,
                    expirationDefault: expirationDate.toISOString(),
                    expirationOpened: null,
                    tags: [],
                    notes: null
                }
            });

            const stocks = await app.medicineStockService.getMedicineStocks();
            const stock = stocks.find(s => s.medicineVariantId === variant[0].id);

            const deleteResponse1 = await app.inject({
                method: 'DELETE',
                url: `/medicine-stock/${stock?.id}`
            });

            expect(deleteResponse1.statusCode).toBe(200);

            const deleteResponse2 = await app.inject({
                method: 'DELETE',
                url: `/medicine-stock/${stock?.id}`
            });

            expect(deleteResponse2.statusCode).toBe(404);
        });
    });
});
