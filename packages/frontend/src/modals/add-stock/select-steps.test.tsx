import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as medicineFormApi from '../../store/medicine-form.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';
import * as medicineApi from '../../store/medicine.api';

import SelectMedicineStep from './select-medicine.step';
import SelectVariantStep from './select-variant.step';


vitest.mock('../../store/medicine-form.api');
vitest.mock('../../store/medicine-variant.api');
vitest.mock('../../store/medicine.api');

describe('add-stock selection steps', () => {
    beforeEach(() => {
        vitest.clearAllMocks();

        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [
                { id: 1, name: 'Aspirin', isOTC: true },
                { id: 2, name: 'Ibuprofen', isOTC: false }
            ]
        } as never);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: [
                { id: 10, name: 'Tablet', unit: 'item' },
                { id: 11, name: 'Syrop', unit: 'ml' }
            ]
        } as never);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: [
                {
                    id: 100,
                    medicineId: 1,
                    formId: 10,
                    strength: '500',
                    description: 'Tablet 500',
                    expirationOpenedRule: null
                },
                {
                    id: 101,
                    medicineId: 2,
                    formId: 11,
                    strength: null,
                    description: 'Syrop',
                    expirationOpenedRule: null
                }
            ]
        } as never);
    });

    it('selects a medicine and forwards it', async () => {
        const user = userEvent.setup();
        const onMedicineSelect = vitest.fn();

        render(
            <SelectMedicineStep
                onMedicineSelect={onMedicineSelect}
                onNewMedicine={vitest.fn()}
            />
        );

        await user.click(screen.getByRole('combobox'));
        await user.click(await screen.findByText('Ibuprofen'));

        expect(onMedicineSelect).toHaveBeenCalledWith({
            id: 2,
            name: 'Ibuprofen',
            isOTC: false
        });
    });

    it('opens the create-medicine flow', async () => {
        const user = userEvent.setup();
        const onNewMedicine = vitest.fn();

        render(
            <SelectMedicineStep
                onMedicineSelect={vitest.fn()}
                onNewMedicine={onNewMedicine}
            />
        );

        await user.click(screen.getByRole('button', { name: 'Stwórz nowy lek' }));

        expect(onNewMedicine).toHaveBeenCalledOnce();
    });

    it('selects a variant and includes medicine, form and strength in its label', async () => {
        const user = userEvent.setup();
        const onVariantSelect = vitest.fn();

        render(
            <SelectVariantStep
                onVariantSelect={onVariantSelect}
                onNewVariant={vitest.fn()}
            />
        );

        await user.click(screen.getByRole('combobox'));
        await user.click(await screen.findByText('Aspirin: Tablet (500)'));

        expect(onVariantSelect).toHaveBeenCalledWith({
            id: 100,
            medicineId: 1,
            formId: 10,
            strength: '500',
            description: 'Tablet 500',
            expirationOpenedRule: null
        });
    });

    it('opens the create-variant flow', async () => {
        const user = userEvent.setup();
        const onNewVariant = vitest.fn();

        render(
            <SelectVariantStep
                onVariantSelect={vitest.fn()}
                onNewVariant={onNewVariant}
            />
        );

        await user.click(screen.getByRole('button', { name: 'Stwórz nowy lek' }));

        expect(onNewVariant).toHaveBeenCalledOnce();
    });
});
