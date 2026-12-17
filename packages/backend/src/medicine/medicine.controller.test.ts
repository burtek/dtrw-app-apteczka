import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('GET /medicine', () => {
        it('should return medicine list', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine'
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toStrictEqual(expect.any(Array));
        });

        it('should return array with correct properties', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine'
            });

            expect(response.statusCode).toBe(200);

            const medicines = response.json<any[]>();
            medicines.forEach(medicine => {
                expect(medicine).toHaveProperty('id');
                expect(medicine).toHaveProperty('name');
                expect(medicine).toHaveProperty('isOTC');
            });
        });
    });

    describe('GET /medicine/:id', () => {
        it('should return a single medicine by id', async () => {
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Test Medicine',
                    isOTC: true
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const created = createResponse.json<{ id: number }>();
            const medicineId = created.id;

            const response = await app.inject({
                method: 'GET',
                url: `/medicine/${medicineId}`
            });

            expect(response.statusCode).toBe(200);

            const medicine = response.json<unknown>();

            expect(medicine).toMatchObject({
                id: medicineId,
                name: 'Test Medicine',
                isOTC: true
            });
        });

        it('should return 404 for non-existent medicine', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine/99999'
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine/invalid'
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for negative id', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine/-1'
            });

            expect(response.statusCode).toBe(400);
        });
    });

    describe('POST /medicine', () => {
        it('should create a new medicine with valid data', async () => {
            const response = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Paracetamol',
                    isOTC: true
                }
            });

            expect(response.statusCode).toBe(201);

            const medicine = response.json<unknown>();

            expect(medicine).toMatchObject({
                name: 'Paracetamol',
                isOTC: true,
                id: expect.any(Number)
            });
        });

        it('should create a non-OTC medicine', async () => {
            const response = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Amoxicillin',
                    isOTC: false
                }
            });

            expect(response.statusCode).toBe(201);

            const medicine = response.json<unknown>();

            expect(medicine).toMatchObject({
                name: 'Amoxicillin',
                isOTC: false
            });
        });

        it('should return 400 for missing name', async () => {
            const response = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    isOTC: true
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for missing isOTC', async () => {
            const response = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Test Medicine'
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should persist created medicine', async () => {
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Persistent Medicine',
                    isOTC: true
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const created = createResponse.json<{ id: number }>();

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine/${created.id}`
            });

            expect(getResponse.statusCode).toBe(200);

            const retrieved = getResponse.json<unknown>();

            expect(retrieved).toMatchObject({
                name: 'Persistent Medicine',
                isOTC: true
            });
        });

        it('should allow multiple medicines with the same name', async () => {
            const name = 'Duplicate Name';

            const response1 = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: { name, isOTC: true }
            });

            const response2 = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: { name, isOTC: false }
            });

            expect(response1.statusCode).toBe(201);
            expect(response2.statusCode).toBe(201);

            const medicine1 = response1.json<{ id: number; name: string }>();
            const medicine2 = response2.json<{ id: number; name: string }>();

            expect(medicine1.id).not.toBe(medicine2.id);
            expect(medicine1.name).toBe(medicine2.name);
        });
    });

    describe('PATCH /medicine/:id', () => {
        it('should update an existing medicine', async () => {
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Original Medicine',
                    isOTC: true
                }
            });

            const created = createResponse.json<{ id: number }>();

            const patchResponse = await app.inject({
                method: 'PATCH',
                url: `/medicine/${created.id}`,
                payload: {
                    name: 'Updated Medicine',
                    isOTC: false
                }
            });

            expect(patchResponse.statusCode).toBe(200);

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine/${created.id}`
            });

            expect(getResponse.json()).toMatchObject({
                id: created.id,
                name: 'Updated Medicine',
                isOTC: false
            });
        });

        it('should allow partial updates', async () => {
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Partially Updated Medicine',
                    isOTC: true
                }
            });

            const created = createResponse.json<{ id: number }>();

            const patchResponse = await app.inject({
                method: 'PATCH',
                url: `/medicine/${created.id}`,
                payload: {
                    name: 'Renamed Medicine'
                }
            });

            expect(patchResponse.statusCode).toBe(200);

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine/${created.id}`
            });

            expect(getResponse.json()).toMatchObject({
                id: created.id,
                name: 'Renamed Medicine',
                isOTC: true
            });
        });

        it('should return 404 when patching non-existent medicine', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine/99999',
                payload: {
                    name: 'Missing Medicine'
                }
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine/invalid',
                payload: {
                    name: 'Invalid Medicine'
                }
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for negative id', async () => {
            const response = await app.inject({
                method: 'PATCH',
                url: '/medicine/-1',
                payload: {
                    name: 'Negative Medicine'
                }
            });

            expect(response.statusCode).toBe(400);
        });
    });

    describe('DELETE /medicine/:id', () => {
        it('should delete an existing medicine', async () => {
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Medicine to Delete',
                    isOTC: true
                }
            });

            expect(createResponse.statusCode).toBe(201);

            const created = createResponse.json<{ id: number }>();

            const deleteResponse = await app.inject({
                method: 'DELETE',
                url: `/medicine/${created.id}`
            });

            expect(deleteResponse.statusCode).toBe(200);
        });

        it('should return 404 when deleting non-existent medicine', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine/99999'
            });

            expect(response.statusCode).toBe(404);
        });

        it('should return 400 for invalid id parameter', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine/invalid'
            });

            expect(response.statusCode).toBe(400);
        });

        it('should return 400 for negative id', async () => {
            const response = await app.inject({
                method: 'DELETE',
                url: '/medicine/-1'
            });

            expect(response.statusCode).toBe(400);
        });

        it('should actually remove medicine from database', async () => {
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Medicine to Verify Delete',
                    isOTC: true
                }
            });

            const created = createResponse.json<{ id: number }>();

            const deleteResponse = await app.inject({
                method: 'DELETE',
                url: `/medicine/${created.id}`
            });

            expect(deleteResponse.statusCode).toBe(200);

            const getResponse = await app.inject({
                method: 'GET',
                url: `/medicine/${created.id}`
            });

            expect(getResponse.statusCode).toBe(404);
        });

        it('should allow deleting medicine multiple times without error', async () => {
            const createResponse = await app.inject({
                method: 'POST',
                url: '/medicine',
                payload: {
                    name: 'Medicine to Delete Twice',
                    isOTC: true
                }
            });

            const created = createResponse.json<{ id: number }>();

            const deleteResponse1 = await app.inject({
                method: 'DELETE',
                url: `/medicine/${created.id}`
            });

            expect(deleteResponse1.statusCode).toBe(200);

            const deleteResponse2 = await app.inject({
                method: 'DELETE',
                url: `/medicine/${created.id}`
            });

            expect(deleteResponse2.statusCode).toBe(404);
        });
    });
});
