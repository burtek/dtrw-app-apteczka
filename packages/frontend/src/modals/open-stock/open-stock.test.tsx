/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { toast } from 'react-toastify';

import * as medicineStockApi from '../../store/medicine-stock.api';

import OpenStockModal from './index';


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
            Item: ({ label, children }: { label: string; children: React.ReactNode }) => (
                <label>
                    {label}
                    {children}
                </label>
            )
        }
    ),
    DatePicker: ({ value, onChange, disabled }: {
        value: dayjs.Dayjs | null;
        onChange: (value: dayjs.Dayjs | null) => void;
        disabled?: boolean;
    }) => (
        <input
            type="date"
            disabled={disabled}
            value={value?.format('YYYY-MM-DD') ?? ''}
            onChange={event => {
                onChange(event.target.value ? dayjs(event.target.value) : null);
            }}
        />
    ),
    InputNumber: ({ value, onChange, disabled }: {
        value: number | null;
        onChange: (value: number | null) => void;
        disabled?: boolean;
    }) => (
        <input
            type="number"
            disabled={disabled}
            value={value ?? ''}
            onChange={event => {
                onChange(event.target.value ? Number(event.target.value) : null);
            }}
        />
    ),
    Select: ({ value, onChange, disabled, options }: {
        value: 'day' | 'week' | 'month' | null;
        onChange: (value: 'day' | 'week' | 'month') => void;
        disabled?: boolean;
        options: Array<{ value: 'day' | 'week' | 'month'; label: string }>;
    }) => (
        <select
            disabled={disabled}
            value={value ?? ''}
            onChange={event => {
                onChange(event.target.value as 'day' | 'week' | 'month');
            }}
        >
            <option value="" />
            {options.map(option => (
                <option
                    key={option.value}
                    value={option.value}
                >
                    {option.label}
                </option>
            ))}
        </select>
    ),
    Space: { Compact: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }
}));
/* eslint-enable @typescript-eslint/naming-convention */

vitest.mock('../../store/medicine-stock.api');
vitest.mock('react-toastify', () => ({
    toast: {
        error: vitest.fn()
    }
}));

describe('OpenStockModal', () => {
    const update = vitest.fn();

    beforeEach(() => {
        vitest.clearAllMocks();
        vitest.mocked(medicineStockApi.useUpdateMedicineStockMutation).mockReturnValue([
            update,
            { isLoading: false }
        ] as never);
    });

    it('prefills from variant rule and submits computed expiration date', async () => {
        const user = userEvent.setup();
        const onClose = vitest.fn();
        update.mockResolvedValue({ data: undefined });

        render(
            <OpenStockModal
                stockId={20}
                initialRule={{ amount: 2, unit: 'week' }}
                onClose={onClose}
            />
        );

        const openingDate = screen.getByLabelText('Data otwarcia');
        const expirationDate = screen.getByLabelText('Data ważności');

        fireEvent.change(openingDate, { target: { value: '2026-01-01' } });

        await waitFor(() => {
            expect(expirationDate).toHaveValue('2026-01-15');
        });

        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(update).toHaveBeenCalledWith({
                id: 20,
                expirationOpened: '2026-01-15'
            });
        });

        expect(onClose).toHaveBeenCalled();
    });

    it('locks opening inputs after manual expiration edit', async () => {
        const user = userEvent.setup();
        const onClose = vitest.fn();
        update.mockResolvedValue({ data: undefined });

        render(
            <OpenStockModal
                stockId={21}
                initialRule={{ amount: 1, unit: 'month' }}
                onClose={onClose}
            />
        );

        const openingDate = screen.getByLabelText('Data otwarcia');
        const ruleAmount = screen.getByLabelText('Reguła ważności');
        const ruleUnit = screen.getByDisplayValue('Miesiące');
        const expirationDate = screen.getByLabelText('Data ważności');

        fireEvent.change(expirationDate, { target: { value: '2026-05-10' } });
        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(openingDate).toBeDisabled();
        expect(ruleAmount).toBeDisabled();
        expect(ruleUnit).toBeDisabled();

        await waitFor(() => {
            expect(update).toHaveBeenCalledWith({
                id: 21,
                expirationOpened: '2026-05-10'
            });
        });
    });

    it('requires rule to be set when variant has no default rule', async () => {
        const user = userEvent.setup();

        render(
            <OpenStockModal
                stockId={22}
                initialRule={null}
                onClose={vitest.fn()}
            />
        );

        expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

        await user.type(screen.getByLabelText('Reguła ważności'), '6');
        await user.selectOptions(screen.getByRole('combobox'), 'month');

        await waitFor(() => {
            expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
        });
    });

    it('shows an error toast when saving fails', async () => {
        const user = userEvent.setup();
        const onClose = vitest.fn();
        update.mockResolvedValue({ error: { status: 500, data: { message: 'failed' } } });

        render(
            <OpenStockModal
                stockId={23}
                initialRule={{ amount: 1, unit: 'week' }}
                onClose={onClose}
            />
        );

        await user.click(screen.getByRole('button', { name: 'Save' }));

        await waitFor(() => {
            expect(update).toHaveBeenCalled();
        });

        expect(toast.error).toHaveBeenCalledWith('Błąd: 500: failed');
        expect(onClose).not.toHaveBeenCalled();
    });
});
