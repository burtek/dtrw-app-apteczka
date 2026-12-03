import type { FastifyInstance } from 'fastify';

import { setupApp } from 'tests/setup-app';


describe('MedicineFormController', () => {
    let app: FastifyInstance;

    beforeEach(async () => {
        app = await setupApp();
    });

    it('should return medicine form list', async () => {
        const response = await app.inject({
            method: 'GET',
            url: '/medicine-form'
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toStrictEqual(expect.any(Array));
    });
});
