import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import type { MedicineForm } from './medicine-form.api';
import type { MedicineStock } from './medicine-stock.api';
import type { MedicineVariant } from './medicine-variant.api';


export const medicineApi = createApi({
    baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
    tagTypes: ['MEDICINE'],
    reducerPath: 'medicineApi',
    endpoints: build => ({
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        getMedicines: build.query<Medicine[], void>({
            query: () => '/medicine',
            providesTags: (res = []) => [
                { id: 'LIST', type: 'MEDICINE' },
                ...res.map(r => ({ id: r.id, type: 'MEDICINE' as const }))
            ]
        })
    })
});

export interface Medicine {
    id: number;
    name: string;
    isOTC: boolean;
    variants: Array<MedicineVariant & {
        stock: MedicineStock[];
        form: MedicineForm | null;
    }>;
}

export const { useGetMedicinesQuery } = medicineApi;
