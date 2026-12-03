import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';

import { medicineFormApi } from './medicine-form.api';
import { medicineStockApi } from './medicine-stock.api';
import { medicineApi } from './medicine.api';


export const store = configureStore({
    reducer: {
        [medicineFormApi.reducerPath]: medicineFormApi.reducer,
        [medicineApi.reducerPath]: medicineApi.reducer,
        [medicineStockApi.reducerPath]: medicineStockApi.reducer
    },
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware().concat(
            medicineFormApi.middleware,
            medicineApi.middleware,
            medicineStockApi.middleware
        )
});

setupListeners(store.dispatch);
