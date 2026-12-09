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
    useAddMedicineStockMutation
} = medicineStockApi;
