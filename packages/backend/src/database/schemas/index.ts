import { defineRelations } from 'drizzle-orm';

import { medicineForms } from './forms.js';
import { medicines } from './medicines.js';
import { medicineStocks } from './stock.js';


export const relations = defineRelations({ medicines, medicineForms, medicineStocks }, r => ({
    medicines: {
        stocks: r.many.medicineStocks({
            from: r.medicines.id,
            to: r.medicineStocks.medicineId
        })
    }
}));
