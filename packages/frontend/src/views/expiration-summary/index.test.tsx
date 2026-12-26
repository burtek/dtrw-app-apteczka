import { render, screen } from '@testing-library/react';
import dayjs from 'dayjs';

import { useGetMedicineStocksQuery } from '../../store/medicine-stock.api';
import { useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';
import { useGetMedicinesQuery } from '../../store/medicine.api';

import ExpirationSummary from '.';


vitest.mock(import('../../store/medicine.api'), _importOriginal => ({ useGetMedicinesQuery: vitest.fn() }));
vitest.mock(import('../../store/medicine-variant.api'), _importOriginal => ({ useGetMedicineVariantsQuery: vitest.fn() }));
vitest.mock(import('../../store/medicine-stock.api'), _importOriginal => ({ useGetMedicineStocksQuery: vitest.fn() }));

describe('ExpirationSummary', () => {
    const mockResponse = <T extends (...args: any) => any>(item: T, data: unknown) => {
        vitest.mocked(item).mockReturnValue({ data, isLoading: false });
    };

    it('displays message when no expired or expiring soon items exist', () => {
        mockResponse(useGetMedicinesQuery, []);
        mockResponse(useGetMedicineVariantsQuery, []);
        mockResponse(useGetMedicineStocksQuery, []);

        render(<ExpirationSummary />);

        expect(screen.queryByText('Przeterminowane')).not.toBeInTheDocument();
        expect(screen.queryByText('Wkrótce przeterminowane')).not.toBeInTheDocument();
        expect(screen.getByText('Brak przeterminowanych lub wkrótce przeterminowanych leków.')).toBeInTheDocument();
    });

    it('displays expired and expiring soon items correctly', () => {
        const expiredStock1 = {
            id: '1',
            medicineVariantId: '1',
            expirationDefault: dayjs().subtract(3, 'day'),
            expirationOpened: null
        };
        const expiredStock2 = {
            id: '2',
            medicineVariantId: '1',
            expirationDefault: dayjs().subtract(4, 'day'),
            expirationOpened: null
        };
        const expiringSoonStock1 = {
            id: '3',
            medicineVariantId: '1',
            expirationDefault: dayjs().add(3, 'day'),
            expirationOpened: null
        };
        const expiringSoonStock2 = {
            id: '4',
            medicineVariantId: '1',
            expirationDefault: dayjs().add(4, 'day'),
            expirationOpened: null
        };
        const medicineVariant = { id: '1', medicineId: '1' };
        const medicine = { id: '1', name: 'Test Medicine' };

        mockResponse(useGetMedicinesQuery, [medicine]);
        mockResponse(useGetMedicineVariantsQuery, [medicineVariant]);
        mockResponse(useGetMedicineStocksQuery, [expiredStock1, expiredStock2, expiringSoonStock1, expiringSoonStock2]);

        render(<ExpirationSummary />);

        let region: HTMLElement;

        expect(region = screen.getByRole('region', { name: 'Przeterminowane' })).toBeInTheDocument();

        expect(region).toContainElement(screen.getByText(`Test Medicine - ${expiredStock1.expirationDefault.format('YYYY-MM-DD')}`));
        expect(region).toContainElement(screen.getByText(`Test Medicine - ${expiredStock2.expirationDefault.format('YYYY-MM-DD')}`));

        expect(region = screen.getByRole('region', { name: 'Wkrótce przeterminowane' })).toBeInTheDocument();
        expect(region).toContainElement(screen.getByText(`Test Medicine - ${expiringSoonStock1.expirationDefault.format('YYYY-MM-DD')}`));
        expect(region).toContainElement(screen.getByText(`Test Medicine - ${expiringSoonStock2.expirationDefault.format('YYYY-MM-DD')}`));

        expect(screen.queryByText('Brak przeterminowanych lub wkrótce przeterminowanych leków.')).not.toBeInTheDocument();
    });
});
