import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineVariantController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('GET /medicine-variant', () => {
        it('should return medicine variant list', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-variant'
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toStrictEqual(expect.any(Array));
        });

        it('should return array with correct properties', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-variant'
            });

            expect(response.statusCode).toBe(200);

            const variants = response.json<any[]>();
            variants.forEach(variant => {
                expect(variant).toHaveProperty('id');
                expect(variant).toHaveProperty('medicineId');
                expect(variant).toHaveProperty('formId');
                expect(variant).toHaveProperty('strength');
            });
        });
    });

    describe('GET /medicine-variant/:id', () => {
        it('should return a single variant by id', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Test Medicine',
                isOTC: true
            });

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '500 mg',
                    description: 'Test variant',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const created = createResponse.json<{ id: number }>();
            const variantId = created.id;

            const response = await app.inject({
                method: 'GET',
                url: `/medicine-variant/${variantId}`
            });

            expect(response.statusCode).toBe(200);

            const variant = response.json();

            expect(variant).toMatchObject({
                id: variantId,
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg'
            });
        });

        it('should return 404 for non-existent variant', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-variant/99999'
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-variant/invalid'
            });

            expect(response.statusCode).toBe(400);
        });
    });

    describe('POST /medicine-variant', () => {
        it('should create a new variant with valid data', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Test Medicine',
                isOTC: true
            });

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '500 mg',
                    description: 'Test variant',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            expect(response.statusCode).toBe(201);

            const variant = response.json();

            expect(variant).toMatchObject({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                id: expect.any(Number)
            });
        });

        it('should return 400 for missing medicineId', async () => {
            const forms = await app.medicineFormService.getForms();

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    formId: forms[0].id,
                    strength: '500 mg',
                    description: 'Test',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for missing formId', async () => {
            const medicine = await app.medicineService.createMedicine({
                name: 'Test',
                isOTC: true
            });

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    strength: '500 mg',
                    description: 'Test',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should allow creating variant without strength', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Test',
                isOTC: true
            });

            const response = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    description: 'Test',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            expect(response.statusCode).toBe(201);

            // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
            const variant = JSON.parse(response.body) as { strength: null | string };

            expect(variant.strength).toBeNull();
        });

        it('should persist created variant', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Persistent',
                isOTC: true
            });

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '500 mg',
                    description: 'Persistent variant',
                    expirationOpenedRule: { amount: 21, unit: 'day' }
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const created = createResponse.json<{ id: number }>();

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine-variant/${created.id}`
            });

            expect(getResponse.statusCode).toBe(200);

            const retrieved = getResponse.json();

            expect(retrieved).toMatchObject({
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg'
            });
        });
    });

    describe('PATCH /medicine-variant/:id', () => {
        it('should update an existing variant', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Patch Variant Medicine',
                isOTC: true
            });
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '250 mg',
                    description: 'Original variant',
                    expirationOpenedRule: { amount: 14, unit: 'day' }
                }
            });

            const created = createResponse.json<{ id: number }>();

            const patchResponse = await app.inject({
                method: 'PATCH',
                url: `/medicine-variant/${created.id}`,
                payload: {
                    strength: '500 mg',
                    description: 'Updated variant',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            expect(patchResponse.statusCode).toBe(200);

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine-variant/${created.id}`
            });

            expect(getResponse.json()).toMatchObject({
                id: created.id,
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Updated variant',
                expirationOpenedRule: { amount: 30, unit: 'day' }
            });
        });

        it('should allow partial updates', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Partial Patch Variant Medicine',
                isOTC: false
            });
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '100 mg',
                    description: 'Original description',
                    expirationOpenedRule: { amount: 7, unit: 'day' }
                }
            });

            const created = createResponse.json<{ id: number }>();

            const patchResponse = await app.inject({
                method: 'PATCH',
                url: `/medicine-variant/${created.id}`,
                payload: {
                    description: 'Updated description'
                }
            });

            expect(patchResponse.statusCode).toBe(200);

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine-variant/${created.id}`
            });

            expect(getResponse.json()).toMatchObject({
                id: created.id,
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '100 mg',
                description: 'Updated description',
                expirationOpenedRule: { amount: 7, unit: 'day' }
            });
        });

        it('should return 404 when patching non-existent variant', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine-variant/99999',
                payload: {
                    strength: '500 mg'
                }
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine-variant/invalid',
                payload: {
                    strength: '500 mg'
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for negative id', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine-variant/-1',
                payload: {
                    strength: '500 mg'
                }
            });

            expect(response.statusCode).toBe(400);
        });
    });

    describe('DELETE /medicine-variant/:id', () => {
        it('should delete an existing variant', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Variant to Delete',
                isOTC: true
            });

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '500 mg',
                    description: 'Delete test',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const created = createResponse.json<{ id: number }>();

            const deleteResponse = await app.inject({
                method: 'DELETE',
                url: `/medicine-variant/${created.id}`
            });

            expect(deleteResponse.statusCode).toBe(200);
        });

        it('should return 404 when deleting non-existent variant', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine-variant/99999'
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine-variant/invalid'
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for negative id', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine-variant/-1'
            });

            expect(response.statusCode).toBe(400);
        });

        it('should actually remove variant from database', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Variant Verify Delete',
                isOTC: true
            });

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '500 mg',
                    description: 'Verify delete',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            const created = createResponse.json<{ id: number }>();

            const deleteResponse = await app.inject({
                method: 'DELETE',
                url: `/medicine-variant/${created.id}`
            });

            expect(deleteResponse.statusCode).toBe(200);

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine-variant/${created.id}`
            });

            expect(getResponse.statusCode).toBe(404);
        });

        it('should return 404 on second delete attempt', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Variant Delete Twice',
                isOTC: true
            });

            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine-variant',
                payload: {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '500 mg',
                    description: 'Double delete test',
                    expirationOpenedRule: { amount: 30, unit: 'day' }
                }
            });

            const created = createResponse.json<{ id: number }>();

            const deleteResponse1 = await app.inject({
                method: 'DELETE',
                url: `/medicine-variant/${created.id}`
            });

            expect(deleteResponse1.statusCode).toBe(200);

            const deleteResponse2 = await app.inject({
                method: 'DELETE',
                url: `/medicine-variant/${created.id}`
            });

            expect(deleteResponse2.statusCode).toBe(404);
        });
    });
});
