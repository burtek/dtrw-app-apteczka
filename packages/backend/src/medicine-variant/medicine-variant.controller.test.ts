import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineVariantController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        app = await setupApp();
    });

    it('should return medicine variant list', async () => {
        const response = await app.inject({
            method: 'GET',
            url: '/medicine-variant'
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toStrictEqual(expect.any(Array));
    });
});
