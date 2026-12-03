import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';


export const medicineFormApi = createApi({
    baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
    tagTypes: ['MED_FORM'],
    reducerPath: 'medicineFormApi',
    endpoints: build => ({
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        getMedicineForms: build.query<MedicineForm[], void>({
            query: () => '/medicine-form',
            providesTags: [{ id: 'LIST', type: 'MED_FORM' }]
        })
    })
});

export interface MedicineForm {
    id: number;
    name: string;
    unit: 'item' | 'ml' | '%';
}

export const { useGetMedicineFormsQuery } = medicineFormApi;
