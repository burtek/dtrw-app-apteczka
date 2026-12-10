import type { FastifyPluginCallback } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod/v4';

import type { InsertMedicineStock } from '../database/schemas/stock.js';
import { routeFp } from '../helpers/route-plugin.js';

import { insertMedicineStockSchema } from './medicine-stock.schema.js';
import { meta as medicineStockServiceMeta } from './medicine-stock.service.js';


const medicineStockController: FastifyPluginCallback = (instance, options, done) => {
    const f = instance.withTypeProvider<ZodTypeProvider>();

    f.get(
        '/',
        async () => await f.medicineStockService.getMedicineStocks()
    );

    f.get(
        '/:id',
        {
            schema: {
                params: z.object({ id: z.coerce.number().int().positive() })
            }
        },
        async (req, reply) => {
            const stock = await f.medicineStockService.getMedicineStock(req.params.id);
            if (stock) {
                reply.send(stock);
            }
            reply.callNotFound();
        }
    );

    f.post(
        '/',
        {
            schema: {
                body: insertMedicineStockSchema
            }
        },
        async (req, reply) => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
            await f.medicineStockService.addStock(req.body as InsertMedicineStock);
            reply.code(201).send();
        }
    );

    f.patch(
        '/:id',
        {
            schema: {
                body: insertMedicineStockSchema.partial(),
                params: z.object({ id: z.coerce.number().int().positive() })
            }
        },
        async (req, reply) => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
            const updates = await f.medicineStockService.patchMedicineStock(req.params.id, req.body as InsertMedicineStock);

            if (updates.length === 0) {
                reply.callNotFound();
            } else {
                reply.code(200).send();
            }
        }
    );

    f.delete(
        '/:id',
        {
            schema: {
                params: z.object({ id: z.coerce.number().int().positive() })
            }
        },
        async (req, reply) => {
            const deleted = await f.medicineStockService.deleteMedicineStock(req.params.id);

            if (deleted.length === 0) {
                reply.callNotFound();
            } else {
                reply.code(200).send();
            }
        }
    );

    done();
};

export default routeFp(medicineStockController, {
    dependencies: [medicineStockServiceMeta.name],
    decorators: { fastify: [medicineStockServiceMeta.decorator] }
});
