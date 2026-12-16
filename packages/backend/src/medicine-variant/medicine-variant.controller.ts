import type { FastifyPluginCallback } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod/v4';

import type { InsertMedicineVariant } from '../database/schemas/variant.js';
import { routeFp } from '../helpers/route-plugin.js';

import { insertMedicineVariantSchema } from './medicine-variant.schema.js';
import { meta as medicineVariantServiceMeta } from './medicine-variant.service.js';


const medicineVariantController: FastifyPluginCallback = (instance, options, done) => {
    const f = instance.withTypeProvider<ZodTypeProvider>();

    f.get(
        '/',
        async () => await f.medicineVariantService.getMedicineVariants()
    );

    f.get(
        '/:id',
        {
            schema: {
                params: z.object({ id: z.coerce.number().int().positive() })
            }
        },
        async (req, reply) => {
            const variant = await f.medicineVariantService.getMedicineVariant(req.params.id);
            if (variant) {
                reply.send(variant);
            }
            reply.callNotFound();
        }
    );

    f.post(
        '/',
        {
            schema: {
                body: insertMedicineVariantSchema
            }
        },
        async (req, reply) => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
            const [medicine] = await f.medicineVariantService.createMedicineVariant(req.body as InsertMedicineVariant);
            reply.code(201).send(medicine);
        }
    );

    f.patch(
        '/:id',
        {
            schema: {
                body: insertMedicineVariantSchema.partial(),
                params: z.object({ id: z.coerce.number().int().positive() })
            }
        },
        async (req, reply) => {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
            const updates = await f.medicineVariantService.patchMedicineVariant(req.params.id, req.body as InsertMedicineVariant);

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
            const deleted = await f.medicineVariantService.deleteMedicineVariant(req.params.id);

            if (deleted.length === 0) {
                reply.callNotFound();
            } else {
                reply.code(200).send();
            }
        }
    );

    done();
};

export default routeFp(medicineVariantController, {
    dependencies: [medicineVariantServiceMeta.name],
    decorators: { fastify: [medicineVariantServiceMeta.decorator] }
});
