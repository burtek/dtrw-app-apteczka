import { eq } from 'drizzle-orm';
import type { FastifyInstance, FastifyPluginCallback } from 'fastify';
import fp from 'fastify-plugin';

import { meta as databaseProviderMeta } from '../database/database.provider.js';
import type { InsertMedicineStock } from '../database/schemas/stock.js';
import { medicineStocks } from '../database/schemas/stock.js';


const name = 'medicine-stock-service';
const decorator = 'medicineStockService';
export const meta = { name, decorator } as const;

class MedicineStockService {
    constructor(private readonly app: FastifyInstance) {
    }

    async addStock(entry: Omit<InsertMedicineStock, 'id' | 'lastCheck'>) {
        await this.app.database.db.insert(medicineStocks)
            .values({ ...entry, lastCheck: new Date() });
    }

    async deleteMedicineStock(id: number) {
        return await this.app.database.db.delete(medicineStocks)
            .where(eq(medicineStocks.id, id))
            .returning();
    }

    async getMedicineStock(id: number) {
        return await this.app.database.db.query.medicineStocks.findFirst({ where: { id } });
    }

    async getMedicineStocks() {
        return await this.app.database.db.query.medicineStocks.findMany();
    }

    async patchMedicineStock(id: number, values: Omit<InsertMedicineStock, 'id' | 'lastCheck'>) {
        return await this.app.database.db.update(medicineStocks)
            // id reset in case `values` changes it by accident or maliciously
            .set({ ...values, id, lastCheck: new Date() })
            .where(eq(medicineStocks.id, id))
            .returning();
    }
}

const medicineStockService: FastifyPluginCallback = (app, opts, done) => {
    const service = new MedicineStockService(app);

    app.decorate(decorator, service);

    done();
};

export default fp(medicineStockService, {
    dependencies: [databaseProviderMeta.name],
    decorators: { fastify: [databaseProviderMeta.decorator] },
    name
});

declare module 'fastify' {
    interface FastifyInstance {
        [decorator]: MedicineStockService;
    }
}
