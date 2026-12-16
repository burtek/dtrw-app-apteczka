import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { createSelector } from '@reduxjs/toolkit/react';
import { keyBy } from 'es-toolkit';

import { getOr } from './general-selectors';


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

export const selectForms = createSelector(({ data }: { data?: MedicineForm[] }) => data, getOr([]));
export const selectFormsById = createSelector(selectForms, data => keyBy(data, d => d.id));
export const selectFormsByName = createSelector(selectForms, data => keyBy(data, d => d.name));

export const selectFormOptions = createSelector(selectForms, data => data.map(form => ({ value: form.id, label: form.name })));
