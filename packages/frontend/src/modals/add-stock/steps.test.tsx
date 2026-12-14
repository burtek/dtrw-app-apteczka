/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as medicineFormApi from '../../store/medicine-form.api';
import * as medicineStockApi from '../../store/medicine-stock.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';
import * as medicineApi from '../../store/medicine.api';

import CreateMedicineStep from './create-medicine.step';
import CreateVariantStep from './create-variant.step';
import StockDetailsStep from './stock-details.step';


vitest.mock('../../components/stock-amount', () => ({
    default: ({ currentAmount, fullAmount, onCurrentAmountChange, onFullAmountChange, disableFullAmount, suffix, showPercentage }: {
        currentAmount: number | null;
        fullAmount: number | null;
        onCurrentAmountChange: (value: number | null) => void;
        onFullAmountChange?: (value: number | null) => void;
        disableFullAmount?: boolean;
        suffix?: string;
        showPercentage?: boolean;
    }) => (
        <div>
            <span>{suffix}</span>
            {disableFullAmount && <span>full disabled</span>}
            {showPercentage && !!currentAmount && !!fullAmount && <span>percentage:{Math.round(100 * currentAmount / fullAmount)}</span>}
            <button
                type="button"
                onClick={() => {
                    onCurrentAmountChange(5);
                }}
            >
                set current
            </button>
            <button
                type="button"
                onClick={() => {
                    onCurrentAmountChange(11);
                }}
            >
                set over current
            </button>
            {!disableFullAmount && (
                <button
                    type="button"
                    onClick={() => onFullAmountChange?.(10)}
                >
                    set full
                </button>
            )}
        </div>
    )
}));
vitest.mock('../../components/tags-select', () => ({
    default: ({ onChange }: { onChange: (value: string[]) => void }) => (
        <button
            type="button"
            onClick={() => {
                onChange(['tag']);
            }}
        >
            set tags
        </button>
    )
}));
vitest.mock('../../store/medicine.api');
vitest.mock('../../store/medicine-form.api');
vitest.mock('../../store/medicine-variant.api');
vitest.mock('../../store/medicine-stock.api');

describe('add stock wizard steps', () => {
    beforeEach(() => {
        vitest.clearAllMocks();
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [
                { id: 1, name: 'Tablet', unit: 'item' },
                { id: 2, name: 'Syrup', unit: 'ml' },
                { id: 3, name: 'Cream', unit: '%' }
            ]
        } as never);
    });

    it('creates a medicine and advances with the returned medicine', async () => {
        const user = userEvent.setup();
        const createMedicine = vitest.fn().mockResolvedValue({
            data: { id: 5, name: 'Aspirin', isOTC: true }
        });
        vitest.mocked(medicineApi.useAddMedicineMutation).mockReturnValue([
            createMedicine,
            { error: undefined, isLoading: false }
        ] as never);
        const onMedicineSelect = vitest.fn();

        render(<CreateMedicineStep onMedicineSelect={onMedicineSelect} />);

        await user.type(screen.getByPlaceholderText('Nazwa'), 'Aspirin');
        await user.click(screen.getByRole('button', { name: 'Stwórz lek' }));

        await waitFor(() => {
            expect(createMedicine).toHaveBeenCalledWith({ name: 'Aspirin', isOTC: true });
        });

        expect(onMedicineSelect).toHaveBeenCalledWith({ id: 5, name: 'Aspirin', isOTC: true });
    });

    it('creates a variant with description, form and strength', async () => {
        const createVariant = vitest.fn().mockResolvedValue({
            data: {
                id: 7,
                medicineId: 3,
                formId: 1,
                strength: '500',
                description: 'Tablet 500',
                expirationOpenedRule: null
            }
        });
        vitest.mocked(medicineVariantApi.useAddVariantMutation).mockReturnValue([
            createVariant,
            { error: undefined, isLoading: false }
        ] as never);
        const onVariantSelect = vitest.fn();

        render(
            <CreateVariantStep
                medicineId={3}
                onVariantSelect={onVariantSelect}
            />
        );

        const user = userEvent.setup();
        await user.type(screen.getByPlaceholderText('Opis'), 'Tablet 500');
        await user.click(screen.getByRole('combobox'));
        await user.click(await screen.findByText('Tablet'));
        await user.type(screen.getByPlaceholderText('Moc/wartość leku'), '500');
        await user.click(screen.getByRole('button', { name: 'Stwórz lek' }));

        await waitFor(() => {
            expect(createVariant).toHaveBeenCalledWith({
                medicineId: 3,
                formId: 1,
                strength: '500',
                description: 'Tablet 500',
                expirationOpenedRule: null
            });
        });

        expect(onVariantSelect).toHaveBeenCalled();
    });

    it('does not add stock without a required expiration date', async () => {
        const user = userEvent.setup();
        const addStock = vitest.fn().mockResolvedValue({ data: undefined });
        vitest.mocked(medicineStockApi.useAddMedicineStockMutation).mockReturnValue([
            addStock,
            { error: undefined, isLoading: false }
        ] as never);
        const onSaved = vitest.fn();

        render(
            <StockDetailsStep
                variant={{
                    id: 7,
                    medicineId: 3,
                    formId: 1,
                    strength: null,
                    description: 'Tablet',
                    expirationOpenedRule: null
                }}
                onSaved={onSaved}
            />
        );

        await user.click(screen.getByRole('button', { name: 'set full' }));
        await user.click(screen.getByRole('button', { name: 'set current' }));
        await user.click(screen.getByRole('button', { name: 'set tags' }));
        await user.type(screen.getByPlaceholderText('Uwagi'), 'note');
        await user.click(screen.getByRole('button', { name: 'Stwórz lek' }));

        await waitFor(() => {
            expect(addStock).not.toHaveBeenCalled();
        });

        expect(onSaved).not.toHaveBeenCalled();
    });

    it('disables medicine creation for an empty name and toggles prescription status', async () => {
        const user = userEvent.setup();
        const createMedicine = vitest.fn().mockResolvedValue({
            data: { id: 6, name: 'Prescription medicine', isOTC: false }
        });
        vitest.mocked(medicineApi.useAddMedicineMutation).mockReturnValue([
            createMedicine,
            { error: undefined, isLoading: false }
        ] as never);

        render(<CreateMedicineStep onMedicineSelect={vitest.fn()} />);

        const createButton = screen.getByRole('button', { name: 'Stwórz lek' });

        expect(createButton).toBeDisabled();

        await user.type(screen.getByPlaceholderText('Nazwa'), 'Prescription medicine');
        await user.click(screen.getByRole('checkbox', { name: 'Na receptę' }));
        await user.click(createButton);

        await waitFor(() => {
            expect(createMedicine).toHaveBeenCalledWith({ name: 'Prescription medicine', isOTC: false });
        });
    });

    it('renders numeric mutation errors for medicine creation', () => {
        vitest.mocked(medicineApi.useAddMedicineMutation).mockReturnValue([
            vitest.fn(),
            { error: { status: 409, data: { message: 'exists' } }, isLoading: false }
        ] as never);

        render(<CreateMedicineStep onMedicineSelect={vitest.fn()} />);

        expect(screen.getByRole('alert')).toHaveTextContent('409');
        expect(screen.getByRole('alert')).toHaveTextContent('exists');
    });

    it('does not create a variant with an incomplete expiration rule', async () => {
        const user = userEvent.setup();
        const createVariant = vitest.fn();
        vitest.mocked(medicineVariantApi.useAddVariantMutation).mockReturnValue([
            createVariant,
            { error: undefined, isLoading: false }
        ] as never);

        render(
            <CreateVariantStep
                medicineId={3}
                onVariantSelect={vitest.fn()}
            />
        );

        await user.type(screen.getByPlaceholderText('Opis'), 'Tablet');
        await user.click(screen.getByRole('combobox'));
        await user.click(await screen.findByText('Tablet'));
        await user.click(screen.getByRole('checkbox'));

        const createButton = screen.getByRole('button', { name: 'Stwórz lek' });

        expect(createButton).toBeDisabled();

        await user.click(createButton);

        expect(createVariant).not.toHaveBeenCalled();
    });

    it('creates a variant with an opened expiration rule', async () => {
        const user = userEvent.setup();
        const createVariant = vitest.fn().mockResolvedValue({
            data: {
                id: 8,
                medicineId: 3,
                formId: 1,
                strength: null,
                description: 'Tablet',
                expirationOpenedRule: { amount: 2, unit: 'week' }
            }
        });
        vitest.mocked(medicineVariantApi.useAddVariantMutation).mockReturnValue([
            createVariant,
            { error: undefined, isLoading: false }
        ] as never);
        const onVariantSelect = vitest.fn();

        render(
            <CreateVariantStep
                medicineId={3}
                onVariantSelect={onVariantSelect}
            />
        );

        await user.type(screen.getByPlaceholderText('Opis'), 'Tablet');
        await user.click(screen.getByRole('combobox'));
        await user.click(await screen.findByText('Tablet'));
        await user.click(screen.getByRole('checkbox'));
        await user.type(screen.getByPlaceholderText('Liczba jednostek'), '2');

        const unitSelect = screen.getAllByRole('combobox').at(-1);

        expect(unitSelect).toBeDefined();

        await user.click(unitSelect as HTMLElement);
        await user.click(await screen.findByText('tygodnie'));

        await user.click(screen.getByRole('button', { name: 'Stwórz lek' }));

        await waitFor(() => {
            expect(createVariant).toHaveBeenCalledWith({
                medicineId: 3,
                formId: 1,
                strength: null,
                description: 'Tablet',
                expirationOpenedRule: { amount: 2, unit: 'week' }
            });
        });

        expect(onVariantSelect).toHaveBeenCalled();
    });

    it('renders string mutation errors for variant creation', () => {
        vitest.mocked(medicineVariantApi.useAddVariantMutation).mockReturnValue([
            vitest.fn(),
            { error: { status: 'PARSING_ERROR', data: null }, isLoading: false }
        ] as never);

        render(
            <CreateVariantStep
                medicineId={3}
                onVariantSelect={vitest.fn()}
            />
        );

        expect(screen.getByRole('alert')).toHaveTextContent('PARSING_ERROR');
    });

    it('renders native mutation errors for medicine and variant creation', () => {
        vitest.mocked(medicineApi.useAddMedicineMutation).mockReturnValue([
            vitest.fn(),
            { error: new Error('Network offline'), isLoading: false }
        ] as never);

        const { rerender } = render(<CreateMedicineStep onMedicineSelect={vitest.fn()} />);

        expect(screen.getByRole('alert')).toHaveTextContent('Network offline');

        vitest.mocked(medicineVariantApi.useAddVariantMutation).mockReturnValue([
            vitest.fn(),
            { error: new Error('Variant unavailable'), isLoading: false }
        ] as never);

        rerender(
            <CreateVariantStep
                medicineId={3}
                onVariantSelect={vitest.fn()}
            />
        );

        expect(screen.getByRole('alert')).toHaveTextContent('Variant unavailable');
    });

    it('does not add stock when current amount exceeds full amount', async () => {
        const user = userEvent.setup();
        const addStock = vitest.fn();
        vitest.mocked(medicineStockApi.useAddMedicineStockMutation).mockReturnValue([
            addStock,
            { error: undefined, isLoading: false }
        ] as never);

        render(
            <StockDetailsStep
                variant={{
                    id: 7,
                    medicineId: 3,
                    formId: 1,
                    strength: null,
                    description: 'Tablet',
                    expirationOpenedRule: null
                }}
                onSaved={vitest.fn()}
            />
        );

        await user.click(screen.getByRole('button', { name: 'set full' }));
        await user.click(screen.getByRole('button', { name: 'set over current' }));
        await user.type(screen.getByPlaceholderText('Data ważności'), '2027-01-01');

        const createButton = screen.getByRole('button', { name: 'Stwórz lek' });

        expect(createButton).toBeDisabled();

        await user.click(createButton);

        expect(addStock).not.toHaveBeenCalled();
    });

    it('uses a forced full amount for percentage variants', () => {
        vitest.mocked(medicineStockApi.useAddMedicineStockMutation).mockReturnValue([
            vitest.fn(),
            { error: undefined, isLoading: false }
        ] as never);

        render(
            <StockDetailsStep
                variant={{
                    id: 10,
                    medicineId: 3,
                    formId: 3,
                    strength: null,
                    description: 'Cream',
                    expirationOpenedRule: null
                }}
                onSaved={vitest.fn()}
            />
        );

        expect(screen.getByText('%')).toBeInTheDocument();
        expect(screen.getByText('full disabled')).toBeInTheDocument();
    });

    it('adds stock for an ml variant and reports a save error', async () => {
        const user = userEvent.setup();
        const addStock = vitest.fn().mockResolvedValue({ error: { status: 500, data: { message: 'failed' } } });
        vitest.mocked(medicineStockApi.useAddMedicineStockMutation).mockReturnValue([
            addStock,
            { error: { status: 500, data: { message: 'failed' } }, isLoading: false }
        ] as never);
        const onSaved = vitest.fn();

        render(
            <StockDetailsStep
                variant={{
                    id: 9,
                    medicineId: 3,
                    formId: 2,
                    strength: null,
                    description: 'Syrup',
                    expirationOpenedRule: null
                }}
                onSaved={onSaved}
            />
        );

        await user.click(screen.getByRole('button', { name: 'set full' }));
        await user.click(screen.getByRole('button', { name: 'set current' }));
        await user.type(screen.getByPlaceholderText('Data ważności'), '2027-01-01');
        await user.type(screen.getByPlaceholderText('Uwagi'), 'Bottle');
        await user.click(screen.getByRole('button', { name: 'Stwórz lek' }));

        await waitFor(() => {
            expect(addStock).toHaveBeenCalled();
        });

        expect(screen.getByRole('alert')).toHaveTextContent('500');
        expect(onSaved).not.toHaveBeenCalled();
    });
});
