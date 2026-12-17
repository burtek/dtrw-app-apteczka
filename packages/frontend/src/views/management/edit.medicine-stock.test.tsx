/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';

import * as medicineStockApi from '../../store/medicine-stock.api';

import ManagementEditMedicineStock from './edit.medicine-stock';


vitest.mock('../../components/tags-select', () => ({
    default: ({ tags, onChange }: { tags: string[]; onChange: (value: string[]) => void }) => (
        <button
            type="button"
            onClick={() => {
                onChange(['selected']);
            }}
        >
            {tags.join(',') || 'Tagi'}
        </button>
    )
}));
/* eslint-disable @typescript-eslint/naming-convention */
vitest.mock('antd', () => ({
    Form: Object.assign(
        ({ children }: { children: React.ReactNode }) => <form>{children}</form>,
        {
            Item: ({ label, children }: { label?: React.ReactNode; children: React.ReactNode }) => (
                <label>
                    {label}
                    {children}
                </label>
            )
        }
    ),
    InputNumber: ({ value, onChange, min, max }: {
        value: number;
        onChange: (value: number | null) => void;
        min?: number;
        max?: number;
    }) => (
        <input
            aria-label={`number-${min ?? 0}-${max ?? 'none'}`}
            type="number"
            value={value}
            onChange={event => {
                onChange(event.target.value === '' ? null : Number(event.target.value));
            }}
        />
    ),
    DatePicker: ({ value, onChange, allowClear }: {
        value: dayjs.Dayjs | null;
        onChange: (value: dayjs.Dayjs | null) => void;
        allowClear?: boolean;
    }) => (
        <input
            aria-label={allowClear ? 'Ważność po otwarciu' : 'Data ważności'}
            value={value?.format('YYYY-MM-DD') ?? ''}
            onChange={event => {
                onChange(event.target.value ? dayjs(event.target.value) : null);
            }}
        />
    ),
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
    ),
    Button: ({ children, disabled, onClick }: {
        children: React.ReactNode;
        disabled?: boolean;
        onClick?: () => void;
    }) => (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
        >
            {children}
        </button>
    )
}));
/* eslint-enable @typescript-eslint/naming-convention */
vitest.mock('../../store/medicine-stock.api');

describe('ManagementEditMedicineStock', () => {
    const update = vitest.fn();

    beforeEach(() => {
        vitest.clearAllMocks();
        update.mockResolvedValue({ data: undefined });
        vitest.mocked(medicineStockApi.useUpdateMedicineStockMutation).mockReturnValue([
            update,
            { isLoading: false }
        ] as never);
    });

    it('disables save when stock amounts are invalid', () => {
        render(
            <ManagementEditMedicineStock stock={{
                id: 1,
                medicineVariantId: 10,
                fullAmount: 10,
                currentAmount: 11,
                expirationDefault: '2027-01-01',
                expirationOpened: null,
                tags: [],
                notes: null,
                lastCheck: '2026-01-01T00:00:00Z'
            }}
            />
        );

        expect(screen.getByText('Zapisz')).toBeDisabled();
    });

    it('updates numbers, dates, tags and notes before submitting', async () => {
        const user = userEvent.setup();
        render(
            <ManagementEditMedicineStock stock={{
                id: 1,
                medicineVariantId: 10,
                fullAmount: 20,
                currentAmount: 10,
                expirationDefault: '2027-01-01',
                expirationOpened: '2027-01-02',
                tags: ['old'],
                notes: 'old note',
                lastCheck: '2026-01-01T00:00:00Z'
            }}
            />
        );

        const numberInputs = screen.getAllByRole('spinbutton');

        fireEvent.change(numberInputs[0], { target: { value: '25' } });
        fireEvent.change(numberInputs[1], { target: { value: '15' } });

        fireEvent.change(screen.getByLabelText('Data ważności'), { target: { value: '2027-01-10' } });
        await user.clear(screen.getByLabelText('Ważność po otwarciu'));

        await user.click(screen.getByText('old'));
        await user.clear(screen.getByLabelText('Uwagi'));
        await user.type(screen.getByLabelText('Uwagi'), '   ');
        await user.click(screen.getByText('Zapisz'));

        await waitFor(() => {
            expect(update).toHaveBeenCalledWith(expect.objectContaining({
                id: 1,
                fullAmount: 25,
                currentAmount: 15,
                expirationDefault: '2027-01-10',
                expirationOpened: null,
                tags: ['selected'],
                notes: null
            }));
        });
    });
});
