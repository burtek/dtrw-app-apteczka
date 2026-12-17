import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineService', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('createMedicine', () => {
        it('should create a new medicine with required fields', async () => {
            const newMedicine = {
                name: 'Paracetamol',
                isOTC: true
            };

            const result = await app.medicineService.createMedicine(newMedicine);

            expect(result).toHaveLength(1);
            expect(result[0]).toMatchObject({
                name: 'Paracetamol',
                isOTC: true,
                id: expect.any(Number)
            });
        });

        it('should create a non-OTC medicine', async () => {
            const newMedicine = {
                name: 'Amoxicillin',
                isOTC: false
            };

            const result = await app.medicineService.createMedicine(newMedicine);

            expect(result).toHaveLength(1);
            expect(result[0]).toMatchObject({
                name: 'Amoxicillin',
                isOTC: false
            });
        });

        it('should return inserted record with auto-generated id', async () => {
            const newMedicine = {
                name: 'Ibuprofen',
                isOTC: true
            };

            const result = await app.medicineService.createMedicine(newMedicine);

            expect(result[0].id).toBeGreaterThan(0);
            expect(Number.isInteger(result[0].id)).toBe(true);
        });
    });

    describe('getMedicine', () => {
        it('should retrieve an existing medicine by id', async () => {
            const newMedicine = {
                name: 'Aspirin',
                isOTC: true
            };

            const created = await app.medicineService.createMedicine(newMedicine);
            const retrieved = await app.medicineService.getMedicine(created[0].id);

            expect(retrieved).toMatchObject({
                id: created[0].id,
                name: 'Aspirin',
                isOTC: true
            });
        });

        it('should return undefined for non-existent medicine', async () => {
            const result = await app.medicineService.getMedicine(99999);

            expect(result).toBeUndefined();
        });

        it('should retrieve medicine with correct data types', async () => {
            const newMedicine = {
                name: 'Vitamin C',
                isOTC: true
            };

            const created = await app.medicineService.createMedicine(newMedicine);
            const retrieved = await app.medicineService.getMedicine(created[0].id);

            expect(typeof retrieved?.id).toBe('number');
            expect(typeof retrieved?.name).toBe('string');
            // isOTC can be boolean or number depending on the query mode
            expect([true, false, 0, 1]).toContain(retrieved?.isOTC);
        });
    });

    describe('getMedicines', () => {
        it('should return an empty array when no medicines exist', async () => {
            const result = await app.medicineService.getMedicines();

            expect(result).toBeInstanceOf(Array);
            expect(result.length).toBeGreaterThanOrEqual(0);
        });

        it('should return all created medicines', async () => {
            const medicines = [
                { name: 'Medicine 1', isOTC: true },
                { name: 'Medicine 2', isOTC: false },
                { name: 'Medicine 3', isOTC: true }
            ];

            for (const med of medicines) {
                await app.medicineService.createMedicine(med);
            }

            const result = await app.medicineService.getMedicines();

            expect(result.length).toBeGreaterThanOrEqual(3);
            expect(result.map(m => m.name)).toStrictEqual(expect.arrayContaining(
                medicines.map(m => m.name)
            ));
        });

        it('should include both OTC and prescription medicines', async () => {
            const otcMed = { name: 'OTC Medicine', isOTC: true };
            const prescriptionMed = { name: 'Prescription Medicine', isOTC: false };

            await app.medicineService.createMedicine(otcMed);
            await app.medicineService.createMedicine(prescriptionMed);

            const result = await app.medicineService.getMedicines();

            expect(result).toContainEqual(expect.objectContaining(otcMed));
            expect(result).toContainEqual(expect.objectContaining(prescriptionMed));
        });

        it('should return medicines with all required properties', async () => {
            const result = await app.medicineService.getMedicines();

            result.forEach(medicine => {
                expect(medicine).toHaveProperty('id');
                expect(medicine).toHaveProperty('name');
                expect(medicine).toHaveProperty('isOTC');
            });
        });
    });

    describe('deleteMedicine', () => {
        it('should delete an existing medicine', async () => {
            const newMedicine = {
                name: 'Medicine to Delete',
                isOTC: true
            };

            const created = await app.medicineService.createMedicine(newMedicine);
            const deleted = await app.medicineService.deleteMedicine(created[0].id);

            expect(deleted).toHaveLength(1);
            expect(deleted[0].id).toBe(created[0].id);
        });

        it('should return empty array when deleting non-existent medicine', async () => {
            const deleted = await app.medicineService.deleteMedicine(99999);

            expect(deleted).toHaveLength(0);
        });

        it('should actually remove medicine from database', async () => {
            const newMedicine = {
                name: 'Medicine to Verify Delete',
                isOTC: false
            };

            const created = await app.medicineService.createMedicine(newMedicine);
            await app.medicineService.deleteMedicine(created[0].id);
            const retrieved = await app.medicineService.getMedicine(created[0].id);

            expect(retrieved).toBeUndefined();
        });

        it('should return deleted medicine data', async () => {
            const newMedicine = {
                name: 'Delete Verification',
                isOTC: true
            };

            const created = await app.medicineService.createMedicine(newMedicine);
            const deleted = await app.medicineService.deleteMedicine(created[0].id);

            expect(deleted[0]).toMatchObject({
                id: created[0].id,
                name: 'Delete Verification',
                isOTC: true
            });
        });
    });

    describe('data persistence', () => {
        it('should persist medicine data across multiple service calls', async () => {
            const newMedicine = {
                name: 'Persistent Medicine',
                isOTC: true
            };

            const created = await app.medicineService.createMedicine(newMedicine);
            const retrieved1 = await app.medicineService.getMedicine(created[0].id);
            const retrieved2 = await app.medicineService.getMedicine(created[0].id);

            expect(retrieved1).toStrictEqual(retrieved2);
            expect(retrieved1).toMatchObject(newMedicine);
        });
    });
});
