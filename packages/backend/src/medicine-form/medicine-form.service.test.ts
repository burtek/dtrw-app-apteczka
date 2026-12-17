import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineFormService', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('getForms', () => {
        it('should return an array of medicine forms', async () => {
            const result = await app.medicineFormService.getForms();

            expect(result).toBeInstanceOf(Array);
            expect(result.length).toBeGreaterThan(0);
        });

        it('should return seeded form types', async () => {
            const result = await app.medicineFormService.getForms();

            const formNames = result.map(f => f.name);

            expect(formNames).toContain('tabletka');
            expect(formNames).toContain('syrop');
            expect(formNames).toContain('spray do nosa');
            expect(formNames).toContain('maść');
        });

        it('should include required properties for each form', async () => {
            const result = await app.medicineFormService.getForms();

            result.forEach(form => {
                expect(form).toHaveProperty('id');
                expect(form).toHaveProperty('name');
                expect(form).toHaveProperty('unit');
            });
        });

        it('should have valid unit types', async () => {
            const result = await app.medicineFormService.getForms();

            const validUnitTypes = ['item', 'ml', '%'];

            result.forEach(form => {
                expect(validUnitTypes).toContain(form.unit);
            });
        });

        it('should return consistent results on multiple calls', async () => {
            const result1 = await app.medicineFormService.getForms();
            const result2 = await app.medicineFormService.getForms();

            expect(result1).toStrictEqual(result2);
        });

        it('should have specific form with specific unit type combinations', async () => {
            const result = await app.medicineFormService.getForms();

            const syrupForm = result.find(f => f.name === 'syrop');

            expect(syrupForm?.unit).toBe('ml');

            const tabletForm = result.find(f => f.name === 'tabletka');

            expect(tabletForm?.unit).toBe('item');

            const ointmentForm = result.find(f => f.name === 'maść');

            expect(ointmentForm?.unit).toBe('%');

            const noseSprayForm = result.find(f => f.name === 'spray do nosa');

            expect(noseSprayForm?.unit).toBe('%');
        });
    });
});
