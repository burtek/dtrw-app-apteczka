import type { FastifyPluginCallback } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';

import { routeFp } from '../helpers/route-plugin.js';

import { meta as medicineServiceMeta } from './medicine.service.js';


const medicineController: FastifyPluginCallback = (instance, options, done) => {
    const f = instance.withTypeProvider<ZodTypeProvider>();

    f.get(
        '/',
        async () => await f.medicineService.getMedicinesExpanded()
    );

    done();
};

export default routeFp(medicineController, {
    dependencies: [medicineServiceMeta.name],
    decorators: { fastify: [medicineServiceMeta.decorator] }
});
