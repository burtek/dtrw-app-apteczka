import { createInsertSchema } from 'drizzle-zod';

import { medicineStocks } from '../database/schemas/stock.js';


export const insertMedicineStockSchema = createInsertSchema(medicineStocks).omit({ lastCheck: true });
