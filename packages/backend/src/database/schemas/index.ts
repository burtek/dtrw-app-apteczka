import { defineRelations } from 'drizzle-orm';

import { medicineForms } from './forms.js';
import { medicines } from './medicines.js';
import { medicineStocks } from './stock.js';
import { medicineVariants } from './variant.js';


export const relations = defineRelations({ medicineVariants, medicines, medicineForms, medicineStocks }, r => ({
    medicineVariants: {
        stock: r.many.medicineStocks({
            from: r.medicineVariants.id,
            to: r.medicineStocks.medicineVariantId
        }),
        form: r.one.medicineForms({
            from: r.medicineVariants.formId,
            to: r.medicineForms.id
        }),
        medicine: r.one.medicines({
            from: r.medicineVariants.medicineId,
            to: r.medicines.id
        })
    },
    medicines: {
        variants: r.many.medicineVariants({
            from: r.medicines.id,
            to: r.medicineVariants.medicineId
        })
    },
    medicineStocks: {
        variant: r.one.medicineVariants({
            from: r.medicineStocks.medicineVariantId,
            to: r.medicineVariants.id
        })
    }
}));
