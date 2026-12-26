import { render } from '@testing-library/react';
import { ConfigProvider } from 'antd';

import App from './App';
import { AddStockModalProvider } from './context/addStockModal';
import { getAppTheme } from './theme';


vitest.mock(import('./store/medicine.api'), async importOriginal => ({
    ...await importOriginal(),
    useGetMedicinesQuery: vitest.fn().mockReturnValue({ data: [], isLoading: false }),
    useAddMedicineMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }]),
    useUpdateMedicineMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }]),
    useDeleteMedicineMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }])
}));
vitest.mock(import('./store/medicine-form.api'), async importOriginal => ({
    ...await importOriginal(),
    useGetMedicineFormsQuery: vitest.fn().mockReturnValue({ data: [], isLoading: false })
}));
vitest.mock(import('./store/medicine-variant.api'), async importOriginal => ({
    ...await importOriginal(),
    useGetMedicineVariantsQuery: vitest.fn().mockReturnValue({ data: [], isLoading: false }),
    useAddVariantMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }]),
    useUpdateMedicineVariantMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }]),
    useDeleteMedicineVariantMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }])
}));
vitest.mock(import('./store/medicine-stock.api'), async importOriginal => ({
    ...await importOriginal(),
    useGetMedicineStocksQuery: vitest.fn().mockReturnValue({ data: [], isLoading: false }),
    useAddMedicineStockMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }]),
    useUpdateMedicineStockMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }]),
    useDeleteMedicineStockEntryMutation: vitest.fn().mockReturnValue([vitest.fn(), { isLoading: false }])
}));

describe('App', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <ConfigProvider theme={getAppTheme(false)}>
            <AddStockModalProvider>
                {children}
            </AddStockModalProvider>
        </ConfigProvider>
    );

    it('renders', () => {
        const { container } = render(<App />, { wrapper });

        expect(container).not.toBeEmptyDOMElement();
    });

    it.todo('App tabs and contents');
});
