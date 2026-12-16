import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineFormController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        ({ app } = await setupApp());
    });

    describe('GET /medicine-form', () => {
        it('should return medicine form list', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-form'
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toStrictEqual(expect.any(Array));
        });

        it('should return array with correct properties', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-form'
            });

            expect(response.statusCode).toBe(200);

            const forms = response.json<any[]>();

            expect(forms.length).toBeGreaterThan(0);

            forms.forEach(form => {
                expect(form).toHaveProperty('id');
                expect(form).toHaveProperty('name');
                expect(form).toHaveProperty('unit');
            });
        });

        it('should return seeded form types', async () => {
            const response = await app.inject({
                method: 'GET',
                url: '/medicine-form'
            });

            expect(response.statusCode).toBe(200);

            const forms = response.json<{ name: string }[]>();
            const formNames = forms.map(f => f.name);

            expect(formNames).toContain('tabletka');
            expect(formNames).toContain('syrop');
            expect(formNames).toContain('spray do nosa');
        });

        it('should return consistent results on multiple calls', async () => {
            const response1 = await app.inject({
                method: 'GET',
                url: '/medicine-form'
            });

            const response2 = await app.inject({
                method: 'GET',
                url: '/medicine-form'
            });

            expect(response1.statusCode).toBe(200);
            expect(response2.statusCode).toBe(200);
            expect(response1.json()).toStrictEqual(response2.json());
        });
    });
});
