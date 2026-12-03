import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        app = await setupApp();
    });

    it('should return medicine list', async () => {
        const response = await app.inject({
            method: 'GET',
            url: '/medicine'
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toStrictEqual(expect.any(Array));
    });
});
