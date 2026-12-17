import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineVariantService', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('createMedicineVariant', () => {
        it('should create a new medicine variant with required fields', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Test Medicine',
                isOTC: true
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Standard variant',
                expirationOpenedRule: { amount: 30, unit: 'day' as const }
            };

            const result = await app.medicineVariantService.createMedicineVariant(newVariant);

            expect(result).toHaveLength(1);
            expect(result[0]).toMatchObject({
                medicineId: newVariant.medicineId,
                formId: newVariant.formId,
                strength: '500 mg',
                description: 'Standard variant',
                expirationOpenedRule: { amount: 30, unit: 'day' as const },
                id: expect.any(Number)
            });
        });

        it('should create variant with description', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Minimal Test',
                isOTC: false
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '100 mg',
                description: 'Standard strength variant',
                expirationOpenedRule: { amount: 7, unit: 'day' as const }
            };

            const result = await app.medicineVariantService.createMedicineVariant(newVariant);

            expect(result[0].medicineId).toBe(medicine[0].id);
            expect(result[0].formId).toBe(forms[0].id);
            expect(result[0].description).toBe('Standard strength variant');
        });

        it('should return inserted record with auto-generated id', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'ID Test',
                isOTC: true
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '250 mg',
                description: 'ID test variant',
                expirationOpenedRule: { amount: 14, unit: 'day' as const }
            };

            const result = await app.medicineVariantService.createMedicineVariant(newVariant);

            expect(result[0].id).toBeGreaterThan(0);
            expect(Number.isInteger(result[0].id)).toBe(true);
        });
    });

    describe('getMedicineVariant', () => {
        it('should retrieve an existing variant by id', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Retrieve Test',
                isOTC: true
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '750 mg',
                description: 'Retrieve test variant',
                expirationOpenedRule: { amount: 21, unit: 'day' as const }
            };

            const created = await app.medicineVariantService.createMedicineVariant(newVariant);
            const retrieved = await app.medicineVariantService.getMedicineVariant(created[0].id);

            expect(retrieved).toMatchObject(newVariant);
            expect(retrieved?.id).toBe(created[0].id);
        });

        it('should return undefined for non-existent variant', async () => {
            const result = await app.medicineVariantService.getMedicineVariant(99999);

            expect(result).toBeUndefined();
        });

        it('should retrieve variant with all properties', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Properties Test',
                isOTC: false
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[1].id,
                strength: '1000 mg',
                description: 'Properties test',
                expirationOpenedRule: { amount: 28, unit: 'day' as const }
            };

            const created = await app.medicineVariantService.createMedicineVariant(newVariant);
            const retrieved = await app.medicineVariantService.getMedicineVariant(created[0].id);

            expect(retrieved).toHaveProperty('id');
            expect(retrieved).toHaveProperty('medicineId');
            expect(retrieved).toHaveProperty('formId');
            expect(retrieved).toHaveProperty('strength');
            expect(retrieved).toHaveProperty('description');
            expect(retrieved).toHaveProperty('expirationOpenedRule');
        });
    });

    describe('deleteMedicineVariant', () => {
        it('should delete an existing variant', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Variant to Delete',
                isOTC: true
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '500 mg',
                description: 'Delete test',
                expirationOpenedRule: { amount: 30, unit: 'day' as const }
            };

            const created = await app.medicineVariantService.createMedicineVariant(newVariant);
            const deleted = await app.medicineVariantService.deleteMedicineVariant(created[0].id);

            expect(deleted).toHaveLength(1);
            expect(deleted[0].id).toBe(created[0].id);
        });

        it('should return empty array when deleting non-existent variant', async () => {
            const deleted = await app.medicineVariantService.deleteMedicineVariant(99999);

            expect(deleted).toHaveLength(0);
        });

        it('should actually remove variant from database', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Variant Verify Delete',
                isOTC: false
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '250 mg',
                description: 'Verify delete',
                expirationOpenedRule: { amount: 14, unit: 'day' as const }
            };

            const created = await app.medicineVariantService.createMedicineVariant(newVariant);
            await app.medicineVariantService.deleteMedicineVariant(created[0].id);
            const retrieved = await app.medicineVariantService.getMedicineVariant(created[0].id);

            expect(retrieved).toBeUndefined();
        });

        it('should return deleted variant data', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Variant Delete Verify Data',
                isOTC: true
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '750 mg',
                description: 'Delete data check',
                expirationOpenedRule: { amount: 21, unit: 'day' as const }
            };

            const created = await app.medicineVariantService.createMedicineVariant(newVariant);
            const deleted = await app.medicineVariantService.deleteMedicineVariant(created[0].id);

            expect(deleted[0]).toMatchObject({
                id: created[0].id,
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '750 mg'
            });
        });
    });

    describe('getMedicineVariants', () => {
        it('should return all variants', async () => {
            const result = await app.medicineVariantService.getMedicineVariants();

            expect(result).toBeInstanceOf(Array);
        });

        it('should return all created variants', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Multi Variant Test',
                isOTC: true
            });

            const variants = [
                {
                    medicineId: medicine[0].id,
                    formId: forms[0].id,
                    strength: '100 mg',
                    description: 'Variant 1',
                    expirationOpenedRule: { amount: 10, unit: 'day' as const }
                },
                {
                    medicineId: medicine[0].id,
                    formId: forms[1].id,
                    strength: '200 mg',
                    description: 'Variant 2',
                    expirationOpenedRule: { amount: 20, unit: 'day' as const }
                }
            ];

            const createdIds: number[] = [];
            for (const variant of variants) {
                const created = await app.medicineVariantService.createMedicineVariant(variant);
                createdIds.push(created[0].id);
            }

            const result = await app.medicineVariantService.getMedicineVariants();

            createdIds.forEach(id => {
                expect(result.map(v => v.id)).toContain(id);
            });
        });

        it('should return variants with correct properties', async () => {
            const result = await app.medicineVariantService.getMedicineVariants();

            result.forEach(variant => {
                expect(variant).toHaveProperty('id');
                expect(variant).toHaveProperty('medicineId');
                expect(variant).toHaveProperty('formId');
                expect(variant).toHaveProperty('strength');
            });
        });
    });

    describe('data persistence', () => {
        it('should persist variant data across multiple service calls', async () => {
            const forms = await app.medicineFormService.getForms();
            const medicine = await app.medicineService.createMedicine({
                name: 'Persistence Test',
                isOTC: true
            });

            const newVariant = {
                medicineId: medicine[0].id,
                formId: forms[0].id,
                strength: '333 mg',
                description: 'Persistence check',
                expirationOpenedRule: { amount: 15, unit: 'day' as const }
            };

            const created = await app.medicineVariantService.createMedicineVariant(newVariant);
            const retrieved1 = await app.medicineVariantService.getMedicineVariant(created[0].id);
            const retrieved2 = await app.medicineVariantService.getMedicineVariant(created[0].id);

            expect(retrieved1).toStrictEqual(retrieved2);
            expect(retrieved1).toMatchObject(newVariant);
        });
    });
});
