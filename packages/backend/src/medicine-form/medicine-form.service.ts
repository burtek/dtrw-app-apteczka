import type { FastifyInstance, FastifyPluginCallback } from 'fastify';
import fp from 'fastify-plugin';

import { meta as databaseProviderMeta } from '../database/database.provider.js';


const name = 'medicine-form-service';
const decorator = 'medicineFormService';
export const meta = { name, decorator } as const;

class MedicineFormService {
    constructor(private readonly app: FastifyInstance) {
    }

    async getForms() {
        return await this.app.database.db.query.medicineForms.findMany();
    }
}

const medicineFormService: FastifyPluginCallback = (app, opts, done) => {
    const service = new MedicineFormService(app);

    app.decorate(decorator, service);

    done();
};

export default fp(medicineFormService, {
    dependencies: [databaseProviderMeta.name],
    decorators: { fastify: [databaseProviderMeta.decorator] },
    name
});

declare module 'fastify' {
    interface FastifyInstance {
        [decorator]: MedicineFormService;
    }
}
