/* eslint-disable @typescript-eslint/no-unsafe-type-assertion, @typescript-eslint/no-non-null-assertion */
import { render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfigProvider } from 'antd';
import dayjs from 'dayjs';

import { getAppTheme } from '../../theme';

import { useColumns } from './table-columns';
import type { MedicineRow } from './types';


vitest.mock('./actions', () => ({
    default: () => <span>actions</span>
}));

function usageRow(formType: MedicineRow['stock'] extends infer T
    ? T extends { formType: infer F } ? F : never
    : never): MedicineRow {
    return {
        rowId: 'row',
        medicineId: 1,
        name: 'Aspirin',
        isOTC: false,
        stock: {
            variantId: 1,
            stockId: 2,
            description: 'Tablet',
            formType,
            formName: 'Tablet',
            fullAmount: 20,
            currentAmount: 10,
            expirationDefault: dayjs('2028-01-01'),
            expirationOpenedRule: null,
            expirationOpened: null,
            tags: ['w użyciu', 'luzem'],
            notes: 'Note',
            lastCheck: dayjs('2026-12-01T10:30:00Z')
        }
    };
}

function noStockRow(): MedicineRow {
    return {
        rowId: 'empty',
        medicineId: 2,
        name: 'Empty',
        isOTC: true,
        stock: null
    };
}

function emptyVariantRow(): MedicineRow {
    return {
        rowId: 'variant',
        medicineId: 3,
        name: 'Variant',
        isOTC: true,
        stock: {
            variantId: 3,
            stockId: null,
            description: 'Syrup',
            formType: null,
            formName: 'Syrup',
            fullAmount: 0,
            currentAmount: 0,
            expirationDefault: null,
            expirationOpenedRule: null,
            expirationOpened: null,
            tags: undefined,
            notes: null,
            lastCheck: null
        }
    };
}

describe('table columns', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) =>
        <ConfigProvider theme={getAppTheme(true)}>{children}</ConfigProvider>;

    it('renders item, percentage, ml and unknown usage values', () => {
        const { result } = renderHook(
            () => useColumns({ confirmStock: vitest.fn() }),
            { wrapper }
        );
        const columns = result.current;

        const usageColumn = columns.find(column => column.title === 'Zużycie');

        expect(usageColumn?.render).toBeDefined();

        const item = usageColumn?.render?.(10, usageRow('item'), 0) as React.ReactNode;
        const percentage = usageColumn?.render?.(50, usageRow('%'), 0) as React.ReactNode;
        const ml = usageColumn?.render?.(10, usageRow('ml'), 0) as React.ReactNode;
        const unknown = usageColumn?.render?.(10, usageRow(null), 0) as React.ReactNode;
        const missing = usageColumn?.render?.(0, noStockRow(), 0) as React.ReactNode;

        const { container } = render(
            <div>
                {item}
                {percentage}
                {ml}
                {unknown}
                {missing}
            </div>
        );

        expect(container).toHaveTextContent('10/20');
        expect(container).toHaveTextContent('50%');
        expect(container).toHaveTextContent('10ml/20ml (50%)');
        expect(container).toHaveTextContent('?');
        expect(container).toHaveTextContent('brak');
    });

    it('renders expiration values and expiration classes', () => {
        const { result } = renderHook(
            () => useColumns({ confirmStock: vitest.fn() }),
            { wrapper }
        );
        const columns = result.current;

        const expirationColumn = columns.find(column => column.title === 'Data ważności');

        expect(expirationColumn?.render).toBeDefined();
        expect(expirationColumn?.onCell).toBeDefined();

        const expiredRow = usageRow('item');
        expiredRow.stock = {
            ...expiredRow.stock!,
            expirationDefault: dayjs().subtract(2, 'days')
        };
        const almostExpiredRow = usageRow('item');
        almostExpiredRow.stock = {
            ...almostExpiredRow.stock!,
            expirationDefault: dayjs().add(2, 'weeks')
        };
        const openedRow = usageRow('item');
        openedRow.stock = {
            ...openedRow.stock!,
            expirationDefault: dayjs('2028-01-01'),
            expirationOpened: null
        };
        const openedAfterDefaultRow = usageRow('item');
        openedAfterDefaultRow.stock = {
            ...openedAfterDefaultRow.stock!,
            expirationDefault: dayjs('2028-01-01'),
            expirationOpened: dayjs('2028-02-01')
        };
        const openedBeforeDefaultRow = usageRow('item');
        openedBeforeDefaultRow.stock = {
            ...openedBeforeDefaultRow.stock!,
            expirationDefault: dayjs('2028-01-01'),
            expirationOpened: dayjs('2027-12-01')
        };

        expect(expirationColumn?.render?.(undefined, expiredRow, 0)).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
        expect(expirationColumn?.render?.(undefined, openedAfterDefaultRow, 0)).toBe('01/01/2028');
        expect(expirationColumn?.render?.(undefined, openedBeforeDefaultRow, 0)).toBe('01/12/2027*');

        const expiredCell = expirationColumn?.onCell?.(expiredRow, 0);
        const almostExpiredCell = expirationColumn?.onCell?.(almostExpiredRow, 0);
        const normalCell = expirationColumn?.onCell?.(openedRow, 0);
        const missingCell = expirationColumn?.onCell?.(noStockRow(), 0);

        expect(expiredCell?.className).toBeDefined();
        expect(almostExpiredCell?.className).toBeDefined();
        expect(normalCell?.className).toBeUndefined();
        expect(missingCell?.className).toBeUndefined();
    });

    it('renders OTC, tags, notes and inventory values', () => {
        const { result } = renderHook(
            () => useColumns({ confirmStock: vitest.fn() }),
            { wrapper }
        );
        const columns = result.current;

        const otcColumn = columns.find(column => column.title === 'Na receptę');
        const tagsColumn = columns.find(column => column.title === 'Tagi');
        const inventoryColumn = columns.find(column => column.title === 'Inwentaryzacja');
        const stocked = usageRow('item');
        const missing = noStockRow();

        const otc = otcColumn?.render?.(true, stocked, 0) as React.ReactNode;
        const tags = tagsColumn?.render?.(['w użyciu', 'luzem'], stocked, 0) as React.ReactNode;
        const emptyTags = tagsColumn?.render?.(undefined, emptyVariantRow(), 0) as React.ReactNode;
        const inventory = inventoryColumn?.render?.(dayjs().toISOString(), stocked, 0) as React.ReactNode;
        const missingInventory = inventoryColumn?.render?.(null, missing, 0) as React.ReactNode;

        const { container } = render(
            <div>
                {otc}
                {tags}
                {emptyTags}
                {inventory}
                {missingInventory}
            </div>
        );

        expect(screen.getByRole('checkbox')).toBeDisabled();
        expect(screen.getByText('w użyciu')).toBeInTheDocument();
        expect(screen.getByText('luzem')).toBeInTheDocument();
        expect(container).toHaveTextContent(/\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}/);
        expect(container).toHaveTextContent('brak');
    });

    it('applies inventory-outdated styling and handles empty variants', () => {
        const { result } = renderHook(
            () => useColumns({ confirmStock: vitest.fn() }),
            { wrapper }
        );
        const columns = result.current;

        const inventoryColumn = columns.find(column => column.title === 'Inwentaryzacja');
        const expirationColumn = columns.find(column => column.title === 'Data ważności');
        const usageColumn = columns.find(column => column.title === 'Zużycie');

        const outdated = usageRow('item');
        outdated.stock = {
            ...outdated.stock!,
            expirationDefault: dayjs().subtract(8, 'weeks'),
            lastCheck: dayjs().subtract(8, 'weeks')
        };

        expect(inventoryColumn?.onCell?.(outdated, 0).style?.backgroundColor).toBeDefined();
        expect(inventoryColumn?.onCell?.(noStockRow(), 0).style?.backgroundColor).toBeUndefined();
        expect(expirationColumn?.render?.(undefined, emptyVariantRow(), 0)).toBe('brak');
        expect(usageColumn?.render?.(0, emptyVariantRow(), 0)).toBe('brak');
    });

    it('triggers confirmStock callback', async () => {
        const user = userEvent.setup();

        const confirmStockMock = vitest.fn();
        const { result } = renderHook(() => useColumns({ confirmStock: confirmStockMock }), { wrapper });
        const columns = result.current;

        const inventoryColumn = columns.find(column => column.title === 'Inwentaryzacja');
        const stocked = usageRow('item');

        render(
            <div>
                {inventoryColumn?.render?.(dayjs().toISOString(), stocked, 0) as React.ReactNode}
            </div>
        );

        await user.click(screen.getByRole('button'));

        expect(confirmStockMock).toHaveBeenCalled();
    });
});
