import { eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyPluginCallback } from 'fastify';
import fp from 'fastify-plugin';

import { meta as databaseProviderMeta } from '../database/database.provider.js';
import type { InsertMedicine } from '../database/schemas/medicines.js';
import { medicines } from '../database/schemas/medicines.js';


const name = 'medicine-service';
const decorator = 'medicineService';
export const meta = { name, decorator } as const;

class MedicineService {
    constructor(private readonly app: FastifyInstance) {
    }

    async createMedicine({ name: medicineName, isOTC }: Omit<InsertMedicine, 'id'>) {
        return await this.app.database.db.insert(medicines).values({ name: medicineName, isOTC }).returning();
    }

    async deleteMedicine(id: number) {
        return await this.app.database.db.delete(medicines)
            .where(eq(medicines.id, id))
            .returning();
    }

    async getMedicine(id: number) {
        return await this.app.database.db.query.medicines.findFirst({ where: { id } });
    }

    async getMedicines() {
        return await this.app.database.db.query.medicines.findMany();
    }

    async patchMedicine(id: number, values: Omit<InsertMedicine, 'id'>) {
        return await this.app.database.db.update(medicines)
            // id reset in case `values` changes it by accident or maliciously
            .set({ ...values, id })
            .where(eq(medicines.id, id))
            .returning();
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
