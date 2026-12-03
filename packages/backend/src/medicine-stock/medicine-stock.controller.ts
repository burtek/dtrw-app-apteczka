import type { FastifyPluginCallback } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';

import { routeFp } from '../helpers/route-plugin.js';

import { meta as medicineStockServiceMeta } from './medicine-stock.service.js';


const medicineStockController: FastifyPluginCallback = (instance, options, done) => {
    const f = instance.withTypeProvider<ZodTypeProvider>();

    f.get(
        '/',
        async () => await f.medicineStockService.getMedicineStocks()
    );

    done();
};

export default routeFp(medicineStockController, {
    dependencies: [medicineStockServiceMeta.name],
    decorators: { fastify: [medicineStockServiceMeta.decorator] }
});
