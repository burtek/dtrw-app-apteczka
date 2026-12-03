import type { FastifyPluginCallback } from 'fastify';
import type { ZodTypeProvider } from 'fastify-type-provider-zod';

import { routeFp } from '../helpers/route-plugin.js';

import { meta as medicineFormServiceMeta } from './medicine-form.service.js';


const medicineFormController: FastifyPluginCallback = (instance, options, done) => {
    const f = instance.withTypeProvider<ZodTypeProvider>();

    f.get(
        '/',
        async () => await f.medicineFormService.getForms()
    );

    done();
};

export default routeFp(medicineFormController, {
    dependencies: [medicineFormServiceMeta.name],
    decorators: { fastify: [medicineFormServiceMeta.decorator] }
});
