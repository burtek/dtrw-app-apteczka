/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as medicineFormApi from '../../store/medicine-form.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';

import ManagementEditMedicineVariant from './edit.medicine-variant';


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
    Select: ({ value, options, onChange, placeholder }: {
        value: string | number;
        options: Array<{ value: string | number; label: string }>;
        onChange: (value: string | number) => void;
        placeholder?: string;
    }) => (
        <select
            aria-label={placeholder ?? 'select'}
            value={String(value)}
            onChange={event => {
                const option = options.find(item => String(item.value) === event.target.value);

                onChange(option?.value ?? event.target.value);
            }}
        >
            {options.map(option => (
                <option
                    key={String(option.value)}
                    value={String(option.value)}
                >
                    {option.label}
                </option>
            ))}
        </select>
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
    ),
    Checkbox: ({ checked, onChange }: {
        checked: boolean;
        onChange: (event: { target: { checked: boolean } }) => void;
    }) => (
        <input
            type="checkbox"
            checked={checked}
            onChange={event => {
                onChange({ target: { checked: event.target.checked } });
            }}
        />
    ),
    InputNumber: ({ value, onChange, placeholder }: {
        value: number;
        onChange: (value: number | null) => void;
        placeholder: string;
    }) => (
        <input
            aria-label={placeholder}
            type="number"
            value={value}
            onChange={event => {
                onChange(event.target.value === '' ? null : Number(event.target.value));
            }}
        />
    ),
    Divider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    Space: {
        Compact: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
    }
}));
/* eslint-enable @typescript-eslint/naming-convention */
vitest.mock('../../store/medicine-form.api');
vitest.mock('../../store/medicine-variant.api');

describe('ManagementEditMedicineVariant', () => {
    const update = vitest.fn();

    beforeEach(() => {
        vitest.clearAllMocks();
        update.mockResolvedValue({ data: undefined });
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            formOptions: [
                { value: 1, label: 'Tablet' },
                { value: 2, label: 'Syrup' }
            ]
        } as never);
        vitest.mocked(medicineVariantApi.useUpdateMedicineVariantMutation).mockReturnValue([
            update,
            { isLoading: false }
        ] as never);
    });

    it('disables save when variant is invalid', () => {
        render(
            <ManagementEditMedicineVariant variant={{
                id: 1,
                medicineId: 10,
                description: '',
                formId: 0,
                strength: null,
                expirationOpenedRule: null
            }}
            />
        );

        expect(screen.getByText('Zapisz')).toBeDisabled();
    });

    it('edits fields, enables opening rule and submits updated payload', async () => {
        const user = userEvent.setup();
        render(
            <ManagementEditMedicineVariant variant={{
                id: 1,
                medicineId: 10,
                description: 'Old',
                formId: 1,
                strength: '500mg',
                expirationOpenedRule: null
            }}
            />
        );

        await user.clear(screen.getByLabelText('Opis'));
        await user.type(screen.getByLabelText('Opis'), 'Nowy opis');
        await user.selectOptions(screen.getByLabelText('Wybierz formę leku'), '2');
        await user.clear(screen.getByLabelText('Moc/wartość leku'));
        await user.type(screen.getByLabelText('Moc/wartość leku'), '   ');
        await user.click(screen.getByRole('checkbox'));

        fireEvent.change(screen.getByLabelText('Liczba jednostek'), { target: { value: '3' } });
        await user.selectOptions(screen.getByRole('combobox', { name: 'select' }), 'week');
        await user.click(screen.getByText('Zapisz'));

        await waitFor(() => {
            expect(update).toHaveBeenCalledWith(expect.objectContaining({
                id: 1,
                description: 'Nowy opis',
                formId: 2,
                strength: null,
                expirationOpenedRule: { amount: 3, unit: 'week' }
            }));
        });
    });

    it('can disable opening rule and submit null expirationOpenedRule', async () => {
        const user = userEvent.setup();
        render(
            <ManagementEditMedicineVariant variant={{
                id: 1,
                medicineId: 10,
                description: 'Opis',
                formId: 1,
                strength: null,
                expirationOpenedRule: { amount: 2, unit: 'day' }
            }}
            />
        );

        await user.click(screen.getByRole('checkbox'));
        await user.click(screen.getByText('Zapisz'));

        await waitFor(() => {
            expect(update).toHaveBeenCalledWith(expect.objectContaining({
                id: 1,
                expirationOpenedRule: null
            }));
        });
    });
});
