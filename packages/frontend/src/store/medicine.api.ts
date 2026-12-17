import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { keyBy } from 'es-toolkit';
import { createSelector } from 'reselect';

import { getOr } from './general-selectors';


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
        }),
        addMedicine: build.mutation<Medicine, Omit<Medicine, 'id'>>({
            query: body => ({ url: '/medicine', method: 'POST', body }),
            invalidatesTags: [{ id: 'LIST', type: 'MEDICINE' }]
        }),
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        updateMedicine: build.mutation<void, Pick<Medicine, 'id'> & Partial<Omit<Medicine, 'id'>>>({
            query: ({ id, ...body }) => ({ url: `/medicine/${id}`, method: 'PATCH', body }),
            invalidatesTags: (_response, _error, { id }) => [{ id, type: 'MEDICINE' }]
        }),
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        deleteMedicine: build.mutation<void, { id: number }>({
            query: ({ id }) => ({ url: `/medicine/${id}`, method: 'DELETE' }),
            invalidatesTags: (_response, _error, { id }) => [{ id, type: 'MEDICINE' }, { id: 'LIST', type: 'MEDICINE' }]
        })
    })
});

export interface Medicine {
    id: number;
    name: string;
    isOTC: boolean;
}

export const {
    useGetMedicinesQuery,
    useAddMedicineMutation,
    useUpdateMedicineMutation,
    useDeleteMedicineMutation
} = medicineApi;

export const selectMedicines = createSelector(({ data }: { data?: Medicine[] }) => data, getOr([]));
export const selectMedicineById = createSelector(selectMedicines, data => keyBy(data, d => d.id));
