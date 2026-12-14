import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import StockAmountInput from './stock-amount';


/* eslint-disable @typescript-eslint/naming-convention */
vitest.mock('antd', async importOriginal => ({
    ...await importOriginal(),
    InputNumber: ({ placeholder, value, onChange, disabled, min, max }: {
        placeholder?: string;
        value?: number | null;
        onChange?: (value: number | null) => void;
        disabled?: boolean;
        min?: number;
        max?: number;
    }) => (
        <input
            aria-label={placeholder}
            value={value ?? ''}
            disabled={disabled}
            min={min}
            max={max}
            onChange={event => {
                onChange?.(event.target.value === '' ? null : Number(event.target.value));
            }}
        />
    )
}));
/* eslint-enable @typescript-eslint/naming-convention */

describe('StockAmountInput', () => {
    it('renders current and full amounts and forwards changes', async () => {
        const user = userEvent.setup();
        const onCurrentAmountChange = vitest.fn();
        const onFullAmountChange = vitest.fn();

        render(
            <StockAmountInput
                currentAmount={null}
                onCurrentAmountChange={onCurrentAmountChange}
                fullAmount={null}
                onFullAmountChange={onFullAmountChange}
                suffix="ml"
            />
        );

        const current = screen.getByLabelText('Aktualna ilość leku');
        const full = screen.getByLabelText('Ilość leku w opakowaniu');

        expect(current).toHaveValue('');
        expect(full).toHaveValue('');

        await user.clear(current);
        await user.type(current, '6');
        await user.clear(full);
        await user.type(full, '2');

        expect(onCurrentAmountChange).toHaveBeenCalledWith(6);
        expect(onFullAmountChange).toHaveBeenCalledWith(2);
    });

    it('can disable the full amount and show a rounded percentage', () => {
        render(
            <StockAmountInput
                currentAmount={3}
                onCurrentAmountChange={vitest.fn()}
                fullAmount={8}
                disableFullAmount
                showPercentage
                suffix="%"
            />
        );

        expect(screen.getByLabelText('Ilość leku w opakowaniu')).toBeDisabled();
        expect(screen.getByText('(38%)')).toBeInTheDocument();
    });

    it('does not show percentage without both amounts', () => {
        render(
            <StockAmountInput
                currentAmount={null}
                onCurrentAmountChange={vitest.fn()}
                fullAmount={null}
                showPercentage
            />
        );

        expect(screen.queryByText(/\(\d+%\)/)).not.toBeInTheDocument();
    });
});
