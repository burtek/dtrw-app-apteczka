import type { FastifyPluginCallback } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';

import { routeFp } from '../helpers/route-plugin.js';

import { meta as medicineVariantServiceMeta } from './medicine-variant.service.js';


const medicineVariantController: FastifyPluginCallback = (instance, options, done) => {
    const f = instance.withTypeProvider<ZodTypeProvider>();

    f.get(
        '/',
        async () => await f.medicineVariantService.getMedicineVariants()
    );

    done();
};

export default routeFp(medicineVariantController, {
    dependencies: [medicineVariantServiceMeta.name],
    decorators: { fastify: [medicineVariantServiceMeta.decorator] }
});
