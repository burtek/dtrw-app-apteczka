import { createInsertSchema } from 'drizzle-zod';

import { medicines } from '../database/schemas/medicines.js';


export const insertMedicineSchema = createInsertSchema(medicines);
