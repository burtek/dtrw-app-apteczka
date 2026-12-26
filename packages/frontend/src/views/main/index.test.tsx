/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { ConfigProvider } from 'antd';
import dayjs from 'dayjs';

import { AddStockModalProvider } from '../../context/addStockModal';
import * as medicineFormApi from '../../store/medicine-form.api';
import * as medicineStockApi from '../../store/medicine-stock.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';
import * as medicineApi from '../../store/medicine.api';
import { getAppTheme } from '../../theme';

import { compareMedicineRows, MainTableView } from '.';


vitest.mock('../../store/medicine.api');
vitest.mock('../../store/medicine-form.api');
vitest.mock('../../store/medicine-variant.api');
vitest.mock('../../store/medicine-stock.api');

describe('MainTableView', () => {
    beforeEach(() => {
        vitest.clearAllMocks();

        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        // Mock mutation hooks

        vitest.mocked(medicineStockApi.useDeleteMedicineStockEntryMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as any);

        vitest.mocked(medicineStockApi.useUpdateMedicineStockMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as any);

        vitest.mocked(medicineVariantApi.useDeleteMedicineVariantMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as any);

        vitest.mocked(medicineApi.useDeleteMedicineMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as any);
    });

    function renderWithProvider(component: React.ReactElement) {
        return render(
            <ConfigProvider theme={getAppTheme(false)}>
                <AddStockModalProvider>
                    {component}
                </AddStockModalProvider>
            </ConfigProvider>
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


        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        } as any);

        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        } as any);

        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        } as any);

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
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: undefined,
            isFetching: true
        } as any);

        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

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


        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        } as any);

        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        } as any);

        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        } as any);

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


        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: mockMedicines,
            isFetching: false
        } as any);

        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: mockForms,
            isFetching: false
        } as any);

        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: mockVariants,
            isFetching: false
        } as any);

        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [],
            isFetching: false
        } as any);

        renderWithProvider(<MainTableView />);

        expect(screen.getByText('Paracetamol')).toBeInTheDocument();
        expect(screen.getByText('Ibuprofen')).toBeInTheDocument();
    });

    it('should exercise sorting across missing and stocked variants', () => {
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [
                { id: 1, name: 'Aspirin', isOTC: true },
                { id: 2, name: 'Aspirin', isOTC: false },
                { id: 3, name: 'Zeta', isOTC: true }
            ],
            isFetching: false
        } as any);
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [
                { id: 1, name: 'Tablet', unit: 'item' },
                { id: 2, name: 'Syrup', unit: 'ml' }
            ],
            isFetching: false
        } as any);
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [
                { id: 10, medicineId: 1, formId: 1, strength: null, description: 'Tablet', expirationOpenedRule: null },
                { id: 11, medicineId: 1, formId: 2, strength: null, description: 'Syrup', expirationOpenedRule: null },
                { id: 12, medicineId: 2, formId: 1, strength: null, description: 'Tablet', expirationOpenedRule: null }
            ],
            isFetching: false
        } as any);
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [
                {
                    id: 20,
                    medicineVariantId: 10,
                    fullAmount: 20,
                    currentAmount: 10,
                    expirationDefault: '2027-01-01',
                    expirationOpened: null,
                    tags: [],
                    notes: null,
                    lastCheck: '2026-12-01T10:30:00Z'
                },
                {
                    id: 21,
                    medicineVariantId: 12,
                    fullAmount: 100,
                    currentAmount: 50,
                    expirationDefault: '2028-01-01',
                    expirationOpened: null,
                    tags: ['tag'],
                    notes: null,
                    lastCheck: '2026-12-01T10:30:00Z'
                }
            ],
            isFetching: false
        } as any);

        renderWithProvider(<MainTableView />);

        expect(screen.getAllByText('Aspirin').length).toBeGreaterThan(1);
        expect(screen.getByText('Zeta')).toBeInTheDocument();
    });

    it('should handle missing medicines, variants or stock query data', () => {
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: undefined,
            isFetching: false
        } as any);
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: undefined,
            isFetching: false
        } as any);
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: undefined,
            isFetching: false
        } as any);
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: undefined,
            isFetching: false
        } as any);

        renderWithProvider(<MainTableView />);

        expect(screen.getByRole('table')).toBeInTheDocument();
    });

    it('should cover all medicine row sorting branches', () => {
        const base = {
            rowId: 'row',
            medicineId: 1,
            name: 'Aspirin',
            isOTC: true
        };
        const noStock = {
            ...base,
            stock: null
        };
        const emptyVariant = {
            ...base,
            rowId: 'empty',
            stock: {
                variantId: 2,
                stockId: null,
                description: 'Tablet',
                formType: 'item' as const,
                formName: 'Tablet',
                fullAmount: 0,
                currentAmount: 0,
                expirationDefault: null,
                expirationOpenedRule: null,
                expirationOpened: null,
                tags: [],
                notes: null,
                lastCheck: null
            }
        };
        const stocked = {
            ...base,
            rowId: 'stocked',
            stock: {
                variantId: 1,
                stockId: 10,
                description: 'Tablet',
                formType: 'item' as const,
                formName: 'Tablet',
                fullAmount: 20,
                currentAmount: 10,
                expirationDefault: dayjs('2027-01-01'),
                expirationOpenedRule: null,
                expirationOpened: null,
                tags: [],
                notes: null,
                lastCheck: dayjs('2026-12-01')
            }
        };

        expect(compareMedicineRows({ ...base, name: 'A' } as never, noStock)).toBeLessThan(0);
        expect(compareMedicineRows(noStock, stocked)).toBeGreaterThan(0);
        expect(compareMedicineRows(stocked, noStock)).toBeLessThan(0);
        expect(compareMedicineRows(noStock, { ...noStock, medicineId: 2 })).toBeLessThan(0);
        expect(compareMedicineRows(
            { ...stocked, stock: { ...stocked.stock, formName: 'Syrup' } },
            stocked
        )).toBeLessThan(0);
        expect(compareMedicineRows(emptyVariant as never, stocked)).toBeGreaterThan(0);
        expect(compareMedicineRows(stocked, emptyVariant as never)).toBeLessThan(0);
        expect(compareMedicineRows(
            emptyVariant as never,
            { ...emptyVariant, stock: { ...emptyVariant.stock, variantId: 3 } } as never
        )).toBeLessThan(0);
        expect(compareMedicineRows(
            stocked,
            {
                ...stocked,
                stock: {
                    ...stocked.stock,
                    stockId: 11,
                    expirationDefault: dayjs('2028-01-01')
                }
            }
        )).toBeLessThan(0);
        expect(compareMedicineRows(
            stocked,
            {
                ...stocked,
                stock: {
                    ...stocked.stock,
                    stockId: 12,
                    expirationDefault: dayjs('2028-01-01'),
                    expirationOpened: dayjs('2026-01-01')
                }
            }
        )).toBeGreaterThan(0);
    });

    it('should quick-confirm stock', async () => {
        const user = userEvent.setup();

        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [{ id: 1, name: 'Aspirin', isOTC: true }],
            isFetching: false
        } as any);
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [{ id: 1, name: 'Tablet', unit: 'item' }],
            isFetching: false
        } as any);
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [{ id: 10, medicineId: 1, formId: 1, strength: null, description: 'Tablet', expirationOpenedRule: null }],
            isFetching: false
        } as any);
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [{
                id: 20,
                medicineVariantId: 10,
                fullAmount: 20,
                currentAmount: 10,
                expirationDefault: '2027-01-01',
                expirationOpened: null,
                tags: [],
                notes: null,
                lastCheck: '2026-12-01T10:30:00Z'
            }],
            isFetching: false
        } as any);
        const update = vitest.fn().mockResolvedValue({});
        vitest.mocked(medicineStockApi.useUpdateMedicineStockMutation).mockReturnValue([
            update,
            { isLoading: false }
        ] as any);

        renderWithProvider(<MainTableView />);

        const inventoryCell = screen.getAllByRole('cell').at(-2);

        expect.assert(inventoryCell !== undefined);

        await user.click(within(inventoryCell).getByRole('button'));

        expect(update).toHaveBeenCalledWith({ id: 20 });
    });
});
