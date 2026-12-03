import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';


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
    description: string;
    isOTC: boolean;
}

export const { useGetMedicinesQuery } = medicineApi;
