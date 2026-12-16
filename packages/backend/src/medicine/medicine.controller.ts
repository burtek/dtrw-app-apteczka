import type { FastifyPluginCallback } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod/v4';

import type { InsertMedicine } from '../database/schemas/medicines.js';
import { routeFp } from '../helpers/route-plugin.js';

import { insertMedicineSchema } from './medicine.schema.js';
import { meta as medicineServiceMeta } from './medicine.service.js';


const medicineController: FastifyPluginCallback = (instance, options, done) => {
    const f = instance.withTypeProvider<ZodTypeProvider>();

    f.get(
        '/',
        async () => await f.medicineService.getMedicines()
    );

    f.get(
        '/:id',
        {
            schema: {
                params: z.object({ id: z.coerce.number().int().positive() })
            }
        },
        async (req, reply) => {
            const medicine = await f.medicineService.getMedicine(req.params.id);
            if (medicine) {
                reply.send(medicine);
            }
            reply.callNotFound();
        }
    );

    f.post(
        '/',
        {
            schema: {
                body: insertMedicineSchema
            }
        },
        async (req, reply) => {
            const [medicine] = await f.medicineService.createMedicine(req.body);
            reply.code(201).send(medicine);
        }
    );

    f.patch(
        '/:id',
        {
            schema: {
                body: insertMedicineSchema.partial(),
                params: z.object({ id: z.coerce.number().int().positive() })
            }
        },
        async (req, reply) => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
            const updates = await f.medicineService.patchMedicine(req.params.id, req.body as InsertMedicine);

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
            const deleted = await f.medicineService.deleteMedicine(req.params.id);

            if (deleted.length === 0) {
                reply.callNotFound();
            } else {
                reply.code(200).send();
            }
        }
    );

    done();
};

export default routeFp(medicineController, {
    dependencies: [medicineServiceMeta.name],
    decorators: { fastify: [medicineServiceMeta.decorator] }
});
