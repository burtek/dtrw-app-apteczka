import { createInsertSchema } from 'drizzle-zod';

import { medicineVariants } from '../database/schemas/variant.js';


export const insertMedicineVariantSchema = createInsertSchema(medicineVariants);
