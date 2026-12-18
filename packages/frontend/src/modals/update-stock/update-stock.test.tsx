/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'react-toastify';

import * as medicineFormApi from '../../store/medicine-form.api';
import * as medicineStockApi from '../../store/medicine-stock.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';

import UpdateStockModal from './index';


vitest.mock('../../components/stock-amount', () => ({
    default: ({ currentAmount, onCurrentAmountChange, fullAmount, suffix, showPercentage }: {
        currentAmount: number | null;
        onCurrentAmountChange: (value: number | null) => void;
        fullAmount: number;
        suffix?: string;
        showPercentage?: boolean;
    }) => (
        <div>
            {suffix && <span>{suffix}</span>}
            {showPercentage && <span>percentage enabled</span>}
            <input
                aria-label="stock amount"
                value={currentAmount ?? ''}
                onChange={event => {
                    onCurrentAmountChange(event.target.value === '' ? null : Number(event.target.value));
                }}
                data-full-amount={fullAmount}
            />
        </div>
    )
}));
vitest.mock('../../components/tags-select', () => ({
    default: ({ tags, onChange }: { tags: string[]; onChange: (value: string[]) => void }) => (
        <button
            type="button"
            onClick={() => {
                onChange(['selected']);
            }}
        >
            {tags.join(',') || 'tags'}
        </button>
    )
}));
/* eslint-disable @typescript-eslint/naming-convention */
vitest.mock('antd', () => ({
    Modal: ({ title, open, onOk, onCancel, okButtonProps, children }: {
        title: string;
        open: boolean;
        onOk: () => void;
        onCancel: () => void;
        okButtonProps: { disabled?: boolean; loading?: boolean };
        children: React.ReactNode;
    }) => (open
        ? (
            <section>
                <h1>{title}</h1>
                {children}
                <button
                    type="button"
                    disabled={okButtonProps.disabled}
                    onClick={onOk}
                >
                    {okButtonProps.loading ? 'Saving' : 'Save'}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                >
                    Cancel
                </button>
            </section>
        )
        : null),
    Form: Object.assign(
        ({ children }: { children: React.ReactNode }) => <form>{children}</form>,
        {
            Item: ({ label, children }: { label: string; children: React.ReactNode }) =>
                <label>{label}{children}</label>

        }
    ),
    Flex: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Input: ({ value, onChange, placeholder }: {
        value: string;
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
        placeholder: string;
    }) => (
        <input
            aria-label={placeholder}
            value={value}
            onChange={onChange}
        />
    )
}));
/* eslint-enable @typescript-eslint/naming-convention */
vitest.mock('../../store/medicine-form.api');
vitest.mock('../../store/medicine-stock.api');
vitest.mock('../../store/medicine-variant.api');
vitest.mock('react-toastify', () => ({
    toast: {
        error: vitest.fn()
    }
}));

describe('UpdateStockModal', () => {
    const update = vitest.fn();

    beforeEach(() => {
        vitest.clearAllMocks();
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [{
                id: 10,
                medicineVariantId: 20,
                fullAmount: 20,
                currentAmount: 12,
                expirationDefault: '2027-01-01',
                expirationOpened: null,
                tags: ['existing'],
                notes: 'old note',
                lastCheck: '2026-01-01T00:00:00Z'
            }]
        } as never);
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [{ id: 20, medicineId: 1, formId: 30, strength: null, description: 'Variant', expirationOpenedRule: null }]
        } as never);
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [{ id: 30, name: 'Tablet', unit: 'item' }]
        } as never);
        vitest.mocked(medicineStockApi.useUpdateMedicineStockMutation).mockReturnValue([
            update,
            { isLoading: false }
        ] as never);
    });

    it('loads existing values and submits an update', async () => {
        const user = userEvent.setup();
        const onClose = vitest.fn();
        update.mockResolvedValue({ data: undefined });

        render(
            <UpdateStockModal
                stockId={10}
                onClose={onClose}
            />
        );

        expect(screen.getByDisplayValue('12')).toBeInTheDocument();
        expect(screen.getByDisplayValue('old note')).toBeInTheDocument();

        await user.clear(screen.getByLabelText('stock amount'));
        await user.type(screen.getByLabelText('stock amount'), '8');
        await user.clear(screen.getByLabelText('Uwagi'));
        await user.type(screen.getByLabelText('Uwagi'), 'new note');
        await user.click(screen.getByRole('button', { name: 'Tagi' }));
        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(update).toHaveBeenCalledWith({
                id: 10,
                currentAmount: 8,
                tags: ['selected'],
                notes: 'new note'
            });
        });

        expect(onClose).toHaveBeenCalled();
    });

    it('does not save when stock has no current amount', async () => {
        const user = userEvent.setup();
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: [{
                id: 10,
                medicineVariantId: 20,
                fullAmount: 20,
                currentAmount: 0,
                expirationDefault: '2027-01-01',
                expirationOpened: null,
                tags: [],
                notes: null,
                lastCheck: '2026-01-01T00:00:00Z'
            }]
        } as never);

        render(
            <UpdateStockModal
                stockId={10}
                onClose={vitest.fn()}
            />
        );

        expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(update).not.toHaveBeenCalled();
    });

    it('shows an error toast when the stock cannot be found', async () => {
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({ data: [] } as never);

        render(
            <UpdateStockModal
                stockId={999}
                onClose={vitest.fn()}
            />
        );

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith('Błąd: Nie znaleziono zapasu do edycji');
        });
    });

    it('keeps ml and percentage variants visible and does not close after update errors', async () => {
        const user = userEvent.setup();
        update.mockResolvedValue({ error: { status: 500, data: 'failed' } });
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [{ id: 20, medicineId: 1, formId: 31, strength: null, description: 'Syrup', expirationOpenedRule: null }]
        } as never);
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [{ id: 31, name: 'Syrup', unit: 'ml' }]
        } as never);
        const onClose = vitest.fn();

        render(
            <UpdateStockModal
                stockId={10}
                onClose={onClose}
            />
        );

        expect(screen.getByText('ml')).toBeInTheDocument();
        expect(screen.getByText('percentage enabled')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(update).toHaveBeenCalled();
        });

        expect(toast.error).toHaveBeenCalledWith('Błąd: 500: "failed"');
        expect(onClose).not.toHaveBeenCalled();
    });
});
