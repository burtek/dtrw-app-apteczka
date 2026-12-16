import { createInsertSchema } from 'drizzle-zod';
import z from 'zod/v4';

import { medicines } from '../database/schemas/medicines.js';


export const insertMedicineSchema = createInsertSchema(medicines)
    .extend({ name: z.string().nonempty() });
