import { render, screen } from '@testing-library/react';

import { AddStockModalProvider } from '../../context/addStockModal';
import * as medicineFormApi from '../../store/medicine-form.api';
import * as medicineStockApi from '../../store/medicine-stock.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';
import * as medicineApi from '../../store/medicine.api';

import { MainTableView } from '.';


vitest.mock('../../store/medicine.api');
vitest.mock('../../store/medicine-form.api');
vitest.mock('../../store/medicine-variant.api');
vitest.mock('../../store/medicine-stock.api');

describe('MainTableView', () => {
    beforeEach(() => {
        vitest.clearAllMocks();

        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        // Mock mutation hooks
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineStockApi.useDeleteMedicineStockEntryMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useDeleteMedicineVariantMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useDeleteMedicineMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as any);
    });

    function renderWithProvider(component: React.ReactElement) {
        return render(
            <AddStockModalProvider>
                {component}
            </AddStockModalProvider>
        );
    }

    it('should render table component', () => {
        renderWithProvider(<MainTableView />);

        expect(screen.getByRole('table')).toBeInTheDocument();
    });

    it('should display table headers', () => {
        renderWithProvider(<MainTableView />);

        expect(screen.getByText('Nazwa')).toBeInTheDocument();
        expect(screen.getByText('Forma')).toBeInTheDocument();
        expect(screen.getByText('Opis')).toBeInTheDocument();
        expect(screen.getByText('Zużycie')).toBeInTheDocument();
        expect(screen.getByText('Data ważności')).toBeInTheDocument();
        expect(screen.getByText('Na receptę')).toBeInTheDocument();
        expect(screen.getByText('Inwentaryzacja')).toBeInTheDocument();
    });

    it('should display medicines data when available', () => {
        const mockMedicines = [
            { id: 1, name: 'Paracetamol', isOTC: true }
        ];
        const mockVariants = [
            { id: 1, medicineId: 1, formId: 1, strength: '500 mg', description: 'Tablet', expirationOpenedRule: null }
        ];
        const mockForms = [
            { id: 1, name: 'Tablet', unit: 'item' }
        ];
        const mockStocks = [
            {
                id: 1,
                medicineVariantId: 1,
                fullAmount: 20,
                currentAmount: 15,
                expirationDefault: '2027-01-01',
                expirationOpened: null,
                tags: [],
                notes: 'Test',
                lastCheck: new Date().toISOString()
            }
        ];

        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: mockStocks,
            isFetching: false
        } as any);

        renderWithProvider(<MainTableView />);

        expect(screen.getByText('Paracetamol')).toBeInTheDocument();

        const tabletElements = screen.getAllByText('Tablet');

        expect(tabletElements.length).toBeGreaterThan(0);
        expect(screen.getByText('15/20')).toBeInTheDocument();
    });

    it('should show loading state when fetching data', () => {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: undefined,
            isFetching: true
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        renderWithProvider(<MainTableView />);

        const table = screen.getByRole('table');

        expect(table).toBeInTheDocument();
    });

    it('should handle medicines without stock', () => {
        const mockMedicines = [
            { id: 1, name: 'Aspirin', isOTC: true }
        ];
        const mockVariants = [
            { id: 1, medicineId: 1, formId: 1, strength: '500 mg', description: 'Tablet', expirationOpenedRule: null }
        ];
        const mockForms = [
            { id: 1, name: 'Tablet', unit: 'item' }
        ];

        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        renderWithProvider(<MainTableView />);

        expect(screen.getByText('Aspirin')).toBeInTheDocument();

        const tabletElements = screen.getAllByText('Tablet');

        expect(tabletElements.length).toBeGreaterThan(0);

        const brakElements = screen.getAllByText('brak');

        expect(brakElements.length).toBeGreaterThan(0);
    });

    it('should display multiple medicines with different forms', () => {
        const mockMedicines = [
            { id: 1, name: 'Paracetamol', isOTC: true },
            { id: 2, name: 'Ibuprofen', isOTC: true }
        ];
        const mockVariants = [
            { id: 1, medicineId: 1, formId: 1, strength: '500 mg', description: 'Tablet', expirationOpenedRule: null },
            { id: 2, medicineId: 2, formId: 2, strength: '200 mg', description: 'Syrup', expirationOpenedRule: null }
        ];
        const mockForms = [
            { id: 1, name: 'Tablet', unit: 'item' },
            { id: 2, name: 'Syrup', unit: 'ml' }
        ];

        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        } as any);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        renderWithProvider(<MainTableView />);

        expect(screen.getByText('Paracetamol')).toBeInTheDocument();
        expect(screen.getByText('Ibuprofen')).toBeInTheDocument();
    });
});
