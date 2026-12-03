import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';


export const medicineVariantApi = createApi({
    baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
    tagTypes: ['MEDICINE_VARIANT'],
    reducerPath: 'medicineVariantApi',
    endpoints: build => ({
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        getMedicineVariants: build.query<MedicineVariant[], void>({
            query: () => '/medicine-variant',
            providesTags: (res = []) => [
                { id: 'LIST', type: 'MEDICINE_VARIANT' },
                ...res.map(r => ({ id: r.id, type: 'MEDICINE_VARIANT' as const }))
            ]
        })
    })
});

export interface MedicineVariant {
    id: number;
    medicineId: number | null;
    formId: number | null;
    strength: number;
    description: string;
    expirationOpenedRule: { amount: number; unit: 'day' | 'week' | 'month' } | null;
}

export const { useGetMedicineVariantsQuery } = medicineVariantApi;
