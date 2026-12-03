import type { FastifyInstance, FastifyPluginCallback } from 'fastify';
import fp from 'fastify-plugin';

import { meta as databaseProviderMeta } from '../database/database.provider.js';


const name = 'medicine-service';
const decorator = 'medicineService';
export const meta = { name, decorator } as const;

class MedicineService {
    constructor(private readonly app: FastifyInstance) {
    }

    async getMedicine(id: number) {
        return await this.app.database.db.query.medicines.findFirst({ where: { id } });
    }

    async getMedicines() {
        return await this.app.database.db.query.medicines.findMany();
    }

    async getMedicinesExpanded() {
        return await this.app.database.db.query.medicines.findMany({
            with: {
                variants: {
                    with: {
                        stock: true,
                        form: true
                    }
                }
            }
        });
    }
}

const medicineService: FastifyPluginCallback = (app, opts, done) => {
    const service = new MedicineService(app);

    app.decorate(decorator, service);

    done();
};

export default fp(medicineService, {
    dependencies: [databaseProviderMeta.name],
    decorators: { fastify: [databaseProviderMeta.decorator] },
    name
});

declare module 'fastify' {
    interface FastifyInstance {
        [decorator]: MedicineService;
    }
}
