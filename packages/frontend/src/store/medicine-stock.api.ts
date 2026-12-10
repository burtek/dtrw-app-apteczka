import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';


export const medicineStockApi = createApi({
    baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
    tagTypes: ['MEDICINE_STOCK'],
    reducerPath: 'medicineStockApi',
    endpoints: build => ({
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        getMedicineStocks: build.query<MedicineStock[], void>({
            query: () => '/medicine-stock',
            providesTags: (res = []) => [
                { id: 'LIST', type: 'MEDICINE_STOCK' },
                ...res.map(r => ({ id: r.id, type: 'MEDICINE_STOCK' as const }))
            ]
        }),
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        addMedicineStock: build.mutation<void, Omit<MedicineStock, 'id' | 'lastCheck'>>({
            query: body => ({ url: '/medicine-stock', method: 'POST', body }),
            invalidatesTags: [{ id: 'LIST', type: 'MEDICINE_STOCK' }]
        }),
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        updateMedicineStockAmount: build.mutation<void, Pick<MedicineStock, 'id'> & Partial<Omit<MedicineStock, 'id' | 'lastCheck'>>>({
            query: ({ id, ...body }) => ({ url: `/medicine-stock/${id}`, method: 'PATCH', body }),
            invalidatesTags: (_response, _error, { id }) => [{ id, type: 'MEDICINE_STOCK' }]
        }),
        // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
        deleteMedicineStockEntry: build.mutation<void, { id: number }>({
            query: ({ id }) => ({ url: `/medicine-stock/${id}`, method: 'DELETE' }),
            invalidatesTags: (_response, _error, { id }) => [{ id, type: 'MEDICINE_STOCK' }, { id: 'LIST', type: 'MEDICINE_STOCK' }]
        })
    })
});

export interface MedicineStock {
    id: number;
    medicineVariantId: number;
    fullAmount: number;
    currentAmount: number;
    expirationDefault: string;
    expirationOpened: string | null;
    tags: string[];
    notes: string | null;
    lastCheck: string;
}

export const {
    useGetMedicineStocksQuery,
    useAddMedicineStockMutation,
    useUpdateMedicineStockAmountMutation,
    useDeleteMedicineStockEntryMutation
} = medicineStockApi;
