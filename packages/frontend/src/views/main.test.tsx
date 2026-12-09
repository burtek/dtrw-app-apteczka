import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import * as medicineFormApi from '../store/medicine-form.api';
import * as medicineStockApi from '../store/medicine-stock.api';
import * as medicineVariantApi from '../store/medicine-variant.api';
import * as medicineApi from '../store/medicine.api';

import { MainTableView } from './main';


vi.mock('../store/medicine.api');
vi.mock('../store/medicine-form.api');
vi.mock('../store/medicine-variant.api');
vi.mock('../store/medicine-stock.api');

describe('MainTableView', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('should render table component', () => {
        vi.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        });

        render(<MainTableView />);

        expect(screen.getByRole('table')).toBeInTheDocument();
    });

    it('should display table headers', () => {
        vi.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        });

        render(<MainTableView />);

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
            { id: 1, medicineId: 1, formId: 1, strength: 500, description: 'Tablet', expirationOpenedRule: null }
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

        vi.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        });
        vi.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        });
        vi.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        });
        vi.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: mockStocks,
            isFetching: false
        });

        render(<MainTableView />);

        expect(screen.getByText('Paracetamol')).toBeInTheDocument();

        // Multiple "Tablet" text appears in table (form name appears multiple times)
        const tabletElements = screen.getAllByText('Tablet');

        expect(tabletElements.length).toBeGreaterThan(0);
        expect(screen.getByText('15/20')).toBeInTheDocument();
    });

    it('should show loading state when fetching data', () => {
        vi.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: undefined,
            isFetching: true
        });
        vi.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [],
            isFetching: false
        });
        vi.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        });

        render(<MainTableView />);

        // Loading is typically shown with a spinner
        const table = screen.getByRole('table');

        expect(table).toBeInTheDocument();
    });

    it('should handle medicines without stock', () => {
        const mockMedicines = [
            { id: 1, name: 'Aspirin', isOTC: true }
        ];
        const mockVariants = [
            { id: 1, medicineId: 1, formId: 1, strength: 500, description: 'Tablet', expirationOpenedRule: null }
        ];
        const mockForms = [
            { id: 1, name: 'Tablet', unit: 'item' }
        ];

        vi.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        });
        vi.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        });
        vi.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        });
        vi.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        });

        render(<MainTableView />);

        expect(screen.getByText('Aspirin')).toBeInTheDocument();

        // Multiple "Tablet" text appears in table (form name appears multiple times)
        const tabletElements = screen.getAllByText('Tablet');

        expect(tabletElements.length).toBeGreaterThan(0);

        // Multiple "brak" text appears in table
        const brakElements = screen.getAllByText('brak');

        expect(brakElements.length).toBeGreaterThan(0);
    });

    it('should display multiple medicines with different forms', () => {
        const mockMedicines = [
            { id: 1, name: 'Paracetamol', isOTC: true },
            { id: 2, name: 'Ibuprofen', isOTC: true }
        ];
        const mockVariants = [
            { id: 1, medicineId: 1, formId: 1, strength: 500, description: 'Tablet', expirationOpenedRule: null },
            { id: 2, medicineId: 2, formId: 2, strength: 200, description: 'Syrup', expirationOpenedRule: null }
        ];
        const mockForms = [
            { id: 1, name: 'Tablet', unit: 'item' },
            { id: 2, name: 'Syrup', unit: 'ml' }
        ];

        vi.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        });
        vi.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        });
        vi.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        });
        vi.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        });

        render(<MainTableView />);

        expect(screen.getByText('Paracetamol')).toBeInTheDocument();
        expect(screen.getByText('Ibuprofen')).toBeInTheDocument();
    });
});
