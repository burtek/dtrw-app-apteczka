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

    async addStock({ medicineVariantId, fullAmount, currentAmount, expirationDefault, expirationOpened, tags, notes }: InsertMedicineStock) {
        await this.app.database.db.insert(medicineStocks)
            .values({ medicineVariantId, fullAmount, currentAmount, expirationDefault, expirationOpened, tags, notes, lastCheck: new Date() });
    }

    async getMedicineStock(id: number) {
        return await this.app.database.db.query.medicineStocks.findFirst({ where: { id } });
    }

    async getMedicineStocks() {
        return await this.app.database.db.query.medicineStocks.findMany();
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
