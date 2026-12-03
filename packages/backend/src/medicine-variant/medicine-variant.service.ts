import type { FastifyInstance, FastifyPluginCallback } from 'fastify';
import fp from 'fastify-plugin';

import { meta as databaseProviderMeta } from '../database/database.provider.js';


const name = 'medicine-variant-service';
const decorator = 'medicineVariantService';
export const meta = { name, decorator } as const;

class MedicineVariantService {
    constructor(private readonly app: FastifyInstance) {
    }

    async getMedicineVariant(id: number) {
        return await this.app.database.db.query.medicineVariants.findFirst({ where: { id } });
    }

    async getMedicineVariants() {
        return await this.app.database.db.query.medicineVariants.findMany();
    }
}

const medicineVariantService: FastifyPluginCallback = (app, opts, done) => {
    const service = new MedicineVariantService(app);

    app.decorate(decorator, service);

    done();
};

export default fp(medicineVariantService, {
    dependencies: [databaseProviderMeta.name],
    decorators: { fastify: [databaseProviderMeta.decorator] },
    name
});

declare module 'fastify' {
    interface FastifyInstance {
        [decorator]: MedicineVariantService;
    }
}
