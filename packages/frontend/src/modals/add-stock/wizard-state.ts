import { useEffect, useMemo, useReducer } from 'react';

import type { MedicineVariant } from '../../store/medicine-variant.api';
import type { Medicine } from '../../store/medicine.api';


/*
 * Main flow: select-variant -> stock-details
 * New variant flow: select-variant -> select-medicine -> create-variant -> stock-details
 * New medicine flow: select-variant -> select-medicine -> create-medicine -> create-variant -> stock-details
 */
export type WizardStepState =
    | { step: 'select-variant' }
    | { step: 'select-medicine' }
    | { step: 'create-medicine' }
    | { step: 'create-variant'; medicine: Medicine }
    | { step: 'stock-details'; variant: MedicineVariant };
export type WizardState = WizardStepState[];
type Action =
    | { type: 'push'; state: WizardStepState }
    | { type: 'pop'; step?: WizardStepState['step'] }
    | { type: 'reset' };

export function useWizardState(showModal: boolean, initialVariant?: MedicineVariant) {
    const initialStep: WizardStepState = initialVariant
        ? { step: 'stock-details', variant: initialVariant }
        : { step: 'select-variant' };
    const [state, dispatch] = useReducer((prevState: WizardState, action: Action): WizardState => {
        if (action.type === 'reset') {
            return [initialStep];
        }
        if (action.type === 'pop') {
            if (action.step) {
                const indexOfStep = prevState.findIndex(s => s.step === action.step);
                if (indexOfStep >= 0) {
                    return prevState.slice(0, indexOfStep + 1);
                }
            } else if (prevState.length > 1) {
                return prevState.toSpliced(-1, 1);
            }
            return prevState;
        }
        // if (action.type === 'push')
        return [...prevState, action.state];
    }, [initialStep]);

    useEffect(() => {
        if (showModal) {
            dispatch({ type: 'reset' });
        }
    }, [showModal]);

    const navigate = useMemo(() => ({
        back() {
            dispatch({ type: 'pop' });
        },
        backTo(step: WizardStepState['step']) {
            dispatch({ type: 'pop', step });
        },
        stockDetails(variant: MedicineVariant) {
            dispatch({ type: 'push', state: { step: 'stock-details', variant } });
        },
        createVariant() {
            dispatch({ type: 'push', state: { step: 'select-medicine' } });
        },
        createMedicine() {
            dispatch({ type: 'push', state: { step: 'create-medicine' } });
        },
        variantDetails(medicine: Medicine) {
            dispatch({ type: 'push', state: { step: 'create-variant', medicine } });
        }
    }), []);

    const steps = useMemo(() => {
        const wizardSteps: Array<WizardStepState['step']> = ['select-variant', 'stock-details'];
        if (state.some(s => s.step === 'create-medicine')) {
            wizardSteps.splice(1, 0, 'select-medicine', 'create-medicine', 'create-variant');
        } else if (state.some(s => s.step === 'select-medicine')) {
            wizardSteps.splice(1, 0, 'select-medicine', 'create-variant');
        }
        return wizardSteps;
    }, [state]);

    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    return [state.at(-1)!, navigate, steps] as const;
}
