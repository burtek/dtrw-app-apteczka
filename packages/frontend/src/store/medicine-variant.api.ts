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
        }),
        addVariant: build.mutation<MedicineVariant, Omit<MedicineVariant, 'id'>>({
            query: body => ({ url: '/medicine-variant', method: 'POST', body }),
            invalidatesTags: [{ id: 'LIST', type: 'MEDICINE_VARIANT' }]
        }),
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        deleteMedicineVariant: build.mutation<void, { id: number }>({
            query: ({ id }) => ({ url: `/medicine-variant/${id}`, method: 'DELETE' }),
            invalidatesTags: (_response, _error, { id }) => [{ id, type: 'MEDICINE_VARIANT' }, { id: 'LIST', type: 'MEDICINE_VARIANT' }]
        })
    })
});

export interface MedicineVariant {
    id: number;
    medicineId: number;
    formId: number;
    strength: string | null;
    description: string;
    expirationOpenedRule: { amount: number; unit: 'day' | 'week' | 'month' } | null;
}

export const {
    useGetMedicineVariantsQuery,
    useAddVariantMutation,
    useDeleteMedicineVariantMutation
} = medicineVariantApi;
