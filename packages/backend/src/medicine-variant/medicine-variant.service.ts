import { eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyPluginCallback } from 'fastify';
import fp from 'fastify-plugin';

import { meta as databaseProviderMeta } from '../database/database.provider.js';
import type { InsertMedicineVariant } from '../database/schemas/variant.js';
import { medicineVariants } from '../database/schemas/variant.js';


const name = 'medicine-variant-service';
const decorator = 'medicineVariantService';
export const meta = { name, decorator } as const;

class MedicineVariantService {
    constructor(private readonly app: FastifyInstance) {
    }

    async createMedicineVariant({ medicineId, formId, strength, description, expirationOpenedRule }: Omit<InsertMedicineVariant, 'id'>) {
        return await this.app.database.db.insert(medicineVariants)
            .values({ medicineId, formId, strength, description, expirationOpenedRule }).returning();
    }

    async deleteMedicineVariant(id: number) {
        return await this.app.database.db.delete(medicineVariants)
            .where(eq(medicineVariants.id, id))
            .returning();
    }

    async getMedicineVariant(id: number) {
        return await this.app.database.db.query.medicineVariants.findFirst({ where: { id } });
    }

    async getMedicineVariants() {
        return await this.app.database.db.query.medicineVariants.findMany();
    }

    async patchMedicineVariant(id: number, values: Omit<InsertMedicineVariant, 'id'>) {
        return await this.app.database.db.update(medicineVariants)
            // id reset in case `values` changes it by accident or maliciously
            .set({ ...values, id })
            .where(eq(medicineVariants.id, id))
            .returning();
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
