import { createAuthDecorator } from '@dtrw/fastify-shared/plugins/authelia';
import { createPluginRegistry } from '@dtrw/fastify-shared/registry/registry';
import type { FastifyServerOptions } from 'fastify';
import { fastify } from 'fastify';
import { fastifyRawBody } from 'fastify-raw-body';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';

import databaseProvider from './database/database.provider.js';
import { errorHandler } from './errors/handler.js';
import healthController from './health/health.controller.js';
import healthService from './health/health.service.js';
import medicineController from './medicine/medicine.controller.js';
import medicineService from './medicine/medicine.service.js';
import medicineFormController from './medicine-form/medicine-form.controller.js';
import medicineFormService from './medicine-form/medicine-form.service.js';
import medicineStockController from './medicine-stock/medicine-stock.controller.js';
import medicineStockService from './medicine-stock/medicine-stock.service.js';
import medicineVariantController from './medicine-variant/medicine-variant.controller.js';
import medicineVariantService from './medicine-variant/medicine-variant.service.js';


export async function createApp(opts: FastifyServerOptions = {}) {
    const app = fastify(opts);

    await app.register(fastifyRawBody, {
        field: 'rawBody',
        global: false,
        encoding: false,
        runFirst: true
    });

    app.setErrorHandler(errorHandler);

    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);

    // Decorators
    app.register(createAuthDecorator());

    // Services
    createPluginRegistry(app)
        .use(healthService)
        .use(medicineFormService)
        .use(medicineService)
        .use(medicineStockService)
        .use(medicineVariantService)
        .use(databaseProvider)
        .registerAll();

    // Controllers
    app.register(healthController, { prefix: '/health' });
    app.register(medicineFormController, { prefix: '/medicine-form' });
    app.register(medicineController, { prefix: '/medicine' });
    app.register(medicineStockController, { prefix: '/medicine-stock' });
    app.register(medicineVariantController, { prefix: '/medicine-variant' });

    return {
        app,
        async shutdown(signal: string) {
            app.log.info(`Received ${signal}, shutting down gracefully...`);
            try {
                await app.close();
                app.log.info('Fastify closed. Bye!');
                // eslint-disable-next-line n/no-process-exit
                process.exit(0);
            } catch (err) {
                app.log.error(err, 'Error during shutdown');
                throw err;
            }
        }
    };
}
