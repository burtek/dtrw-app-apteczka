import { act, renderHook } from '@testing-library/react';

import type { MedicineVariant } from '../../store/medicine-variant.api';
import type { Medicine } from '../../store/medicine.api';

import { useWizardState } from './wizard-state';


const medicine: Medicine = { id: 1, name: 'Test', isOTC: true };
const variant: MedicineVariant = {
    id: 2,
    medicineId: 1,
    formId: 3,
    strength: null,
    description: 'Test variant',
    expirationOpenedRule: null
};

describe('useWizardState', () => {
    it('starts with variant selection and follows the new variant flow', () => {
        const { result } = renderHook(() => useWizardState(true));

        expect(result.current[0].step).toBe('select-variant');
        expect(result.current[2]).toStrictEqual(['select-variant', 'stock-details']);

        act(() => {
            result.current[1].createVariant();
        });

        expect(result.current[0].step).toBe('select-medicine');
        expect(result.current[2]).toStrictEqual(['select-variant', 'select-medicine', 'create-variant', 'stock-details']);

        act(() => {
            result.current[1].variantDetails(medicine);
        });

        expect(result.current[0]).toStrictEqual({ step: 'create-variant', medicine });

        act(() => {
            result.current[1].stockDetails(variant);
        });

        expect(result.current[0]).toStrictEqual({ step: 'stock-details', variant });
    });

    it('includes create-medicine in the wizard steps', () => {
        const { result } = renderHook(() => useWizardState(true));

        act(() => {
            result.current[1].createVariant();
        });
        act(() => {
            result.current[1].createMedicine();
        });

        expect(result.current[0].step).toBe('create-medicine');
        expect(result.current[2]).toStrictEqual([
            'select-variant',
            'select-medicine',
            'create-medicine',
            'create-variant',
            'stock-details'
        ]);
    });

    it('supports back and back-to navigation', () => {
        const { result } = renderHook(() => useWizardState(true));

        act(() => {
            result.current[1].createVariant();
        });
        act(() => {
            result.current[1].variantDetails(medicine);
        });
        act(() => {
            result.current[1].back();
        });

        expect(result.current[0].step).toBe('select-medicine');

        act(() => {
            result.current[1].variantDetails(medicine);
        });
        act(() => {
            result.current[1].backTo('select-variant');
        });

        expect(result.current[0].step).toBe('select-variant');
    });

    it('starts on stock details when a variant is preselected', () => {
        const { result } = renderHook(() => useWizardState(true, variant));

        expect(result.current[0]).toStrictEqual({ step: 'stock-details', variant });
    });

    it('resets when the modal is reopened', () => {
        const { result, rerender } = renderHook(
            ({ open }) => useWizardState(open),
            { initialProps: { open: false } }
        );

        rerender({ open: true });
        act(() => {
            result.current[1].createVariant();
        });

        expect(result.current[0].step).toBe('select-medicine');

        rerender({ open: false });
        rerender({ open: true });

        expect(result.current[0].step).toBe('select-variant');
    });
});
