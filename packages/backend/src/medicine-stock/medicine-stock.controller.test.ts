import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineStockController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        app = await setupApp();
    });

    it('should return medicine stock list', async () => {
        const response = await app.inject({
            method: 'GET',
            url: '/medicine-stock'
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toStrictEqual(expect.any(Array));
    });
});
