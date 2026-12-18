import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from 'antd';
import dayjs from 'dayjs';

import { AddStockModalProvider, useAddStockModal } from '../../context/addStockModal';
import * as medicineStockApi from '../../store/medicine-stock.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';
import * as medicineApi from '../../store/medicine.api';

import RowActions from './actions';
import type { MedicineRow } from './types';


vitest.mock('../../modals/update-stock', () => ({
    default: ({ stockId, onClose }: { stockId: number; onClose: () => void }) => (
        <section aria-label="Update stock modal">
            <span>{stockId}</span>
            <button
                type="button"
                onClick={onClose}
            >
                Close update
            </button>
        </section>
    )
}));
vitest.mock('../../modals/open-stock', () => ({
    default: ({
        stockId,
        initialRule,
        onClose
    }: {
        stockId: number;
        initialRule: { amount: number; unit: 'day' | 'week' | 'month' } | null;
        onClose: () => void;
    }) => (
        <section aria-label="Open stock modal">
            <span>{stockId}</span>
            <span>{initialRule ? `${initialRule.amount}-${initialRule.unit}` : 'no-rule'}</span>
            <button
                type="button"
                onClick={onClose}
            >
                Close open
            </button>
        </section>
    )
}));
vitest.mock('../../store/medicine-stock.api');
vitest.mock('../../store/medicine-variant.api');
vitest.mock('../../store/medicine.api');

function stockedRow(): MedicineRow {
    return {
        rowId: '1-10-20',
        medicineId: 1,
        name: 'Aspirin',
        isOTC: true,
        stock: {
            variantId: 10,
            stockId: 20,
            description: 'Tablet',
            formType: 'item',
            formName: 'Tablet',
            fullAmount: 20,
            currentAmount: 12,
            expirationDefault: dayjs('2027-01-01'),
            expirationOpenedRule: null,
            expirationOpened: dayjs('2027-01-10'),
            tags: [],
            notes: null,
            lastCheck: dayjs('2026-12-01')
        }
    };
}

function emptyVariantRow(): MedicineRow {
    return {
        rowId: '1-10',
        medicineId: 1,
        name: 'Aspirin',
        isOTC: true,
        stock: {
            variantId: 10,
            stockId: null,
            description: 'Tablet',
            formType: 'item',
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
}

function medicineRow(): MedicineRow {
    return {
        rowId: '1',
        medicineId: 1,
        name: 'Aspirin',
        isOTC: true,
        stock: null
    };
}

describe('RowActions', () => {
    const deleteStock = vitest.fn();
    const deleteVariant = vitest.fn();
    const deleteMedicine = vitest.fn();

    beforeEach(() => {
        vitest.clearAllMocks();

        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineStockApi.useDeleteMedicineStockEntryMutation).mockReturnValue([
            deleteStock,
            { isLoading: false }
        ] as never);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [{
                id: 10,
                medicineId: 1,
                formId: 1,
                strength: null,
                description: 'Tablet',
                expirationOpenedRule: { amount: 2, unit: 'week' }
            }]
        } as never);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useDeleteMedicineVariantMutation).mockReturnValue([
            deleteVariant,
            { isLoading: false }
        ] as never);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useDeleteMedicineMutation).mockReturnValue([
            deleteMedicine,
            { isLoading: false }
        ] as never);
    });

    async function openMenu(container: HTMLElement) {
        const user = userEvent.setup();
        // eslint-disable-next-line testing-library/no-node-access
        const trigger = container.querySelector('.ant-dropdown-trigger');

        expect(trigger).not.toBeNull();

        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        await user.click(trigger as HTMLElement);

        return user;
    }

    describe('UPDATE_STOCK action', () => {
        it('opens the update-stock modal and closes it', async () => {
            const { container } = render(
                <AddStockModalProvider>
                    <RowActions row={stockedRow()} />
                </AddStockModalProvider>
            );
            const user = await openMenu(container);

            await user.click(await screen.findByText('Aktualizuj stan'));

            const modal = screen.getByLabelText('Update stock modal');

            expect(within(modal).getByText('20')).toBeInTheDocument();

            await user.click(within(modal).getByRole('button', { name: 'Close update' }));

            expect(screen.queryByLabelText('Update stock modal')).not.toBeInTheDocument();
        });

        describe('OPEN_STOCK action', () => {
            it('opens the open-stock modal and closes it', async () => {
                const { container } = render(
                    <AddStockModalProvider>
                        <RowActions row={stockedRow()} />
                    </AddStockModalProvider>
                );
                const user = await openMenu(container);

                await user.click(await screen.findByText('Otwórz opakowanie'));

                const modal = screen.getByLabelText('Open stock modal');

                expect(within(modal).getByText('20')).toBeInTheDocument();
                expect(within(modal).getByText('2-week')).toBeInTheDocument();

                await user.click(within(modal).getByRole('button', { name: 'Close open' }));

                expect(screen.queryByLabelText('Open stock modal')).not.toBeInTheDocument();
            });

            it('does nothing when force-triggered for unstocked row', async () => {
                const { container } = render(
                    <AddStockModalProvider>
                        <RowActions row={emptyVariantRow()} />
                    </AddStockModalProvider>
                );
                const user = await openMenu(container);

                await user.click(await screen.findByText('Otwórz opakowanie'));

                const modal = screen.queryByLabelText('Open stock modal');

                expect(modal).not.toBeInTheDocument();
            });
        });

        it('does nothing when force-triggered for unstocked row', async () => {
            const { container } = render(
                <AddStockModalProvider>
                    <RowActions row={emptyVariantRow()} />
                </AddStockModalProvider>
            );
            const user = await openMenu(container);

            await user.click(await screen.findByText('Aktualizuj stan'));

            const modal = screen.queryByLabelText('Update stock modal');

            expect(modal).not.toBeInTheDocument();
        });
    });

    describe('REMOVE_STOCK action', () => {
        it('confirms stock deletion', async () => {
            const confirm = vitest.spyOn(Modal, 'confirm').mockReturnValue({ destroy: vitest.fn(), update: vitest.fn() });
            const { container } = render(
                <AddStockModalProvider>
                    <RowActions row={stockedRow()} />
                </AddStockModalProvider>
            );
            const user = await openMenu(container);

            await user.click(await screen.findByText('Usuń opakowanie'));

            expect(confirm).toHaveBeenCalledWith(expect.objectContaining({
                title: 'Usunąć opakowanie?',
                content: 'Aspirin, Tablet, ważne do 01/01/2027'
            }));

            const [[options]] = confirm.mock.calls;

            options.onOk?.();

            expect(deleteStock).toHaveBeenCalledWith({ id: 20 });

            confirm.mockRestore();
        });
    });

    describe('REMOVE_VARIANT action', () => {
        it('confirms variant deletion for an empty variant', async () => {
            const confirm = vitest.spyOn(Modal, 'confirm').mockReturnValue({ destroy: vitest.fn(), update: vitest.fn() });
            const { container } = render(
                <AddStockModalProvider>
                    <RowActions row={emptyVariantRow()} />
                </AddStockModalProvider>
            );
            const user = await openMenu(container);

            await user.click(await screen.findByText('Usuń wariant leku'));

            expect(confirm).toHaveBeenCalledWith(expect.objectContaining({
                title: 'Usunąć wersję leku?',
                content: 'Aspirin - Tablet'
            }));

            const [[options]] = confirm.mock.calls;
            options.onOk?.();

            expect(deleteVariant).toHaveBeenCalledWith({ id: 10 });

            confirm.mockRestore();
        });
    });

    describe('REMOVE_MEDICINE action', () => {
        it('confirms medicine deletion for a medicine without a variant', async () => {
            const confirm = vitest.spyOn(Modal, 'confirm').mockReturnValue({ destroy: vitest.fn(), update: vitest.fn() });
            const { container } = render(
                <AddStockModalProvider>
                    <RowActions row={medicineRow()} />
                </AddStockModalProvider>
            );
            const user = await openMenu(container);

            await user.click(await screen.findByText('Usuń lek'));

            expect(confirm).toHaveBeenCalledWith(expect.objectContaining({
                title: 'Usunąć lek?',
                content: 'Aspirin'
            }));

            const [[options]] = confirm.mock.calls;
            options.onOk?.();

            expect(deleteMedicine).toHaveBeenCalledWith({ id: 1 });

            confirm.mockRestore();
        });
    });

    describe('ADD_STOCK action', () => {
        it('disables add-stock for a medicine without a variant', async () => {
            const { container } = render(
                <AddStockModalProvider>
                    <RowActions row={medicineRow()} />
                </AddStockModalProvider>
            );
            const user = await openMenu(container);

            await waitFor(() => {
                expect(screen.getByRole('menuitem', { name: 'Dodaj opakowanie' })).toHaveAttribute('aria-disabled', 'true');
            });

            await user.keyboard('{Escape}');
        });

        it('opens add-stock for a variant that already has no package', async () => {
            function AddStockProbe() {
                const { isOpen, preSelectedVariant } = useAddStockModal();
                // eslint-disable-next-line jest/no-conditional-in-test
                const state = isOpen ? `open:${preSelectedVariant?.id}` : 'closed';

                return (
                    <span>{state}</span>
                );
            }

            const { container } = render(
                <AddStockModalProvider>
                    <AddStockProbe />
                    <RowActions row={emptyVariantRow()} />
                </AddStockModalProvider>
            );
            const user = await openMenu(container);

            await user.click(await screen.findByText('Dodaj opakowanie'));

            expect(screen.getByText('open:10')).toBeInTheDocument();
        });
    });
});
