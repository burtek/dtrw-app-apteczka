import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { AddStockModalProvider } from '../../context/addStockModal';

import AddStockModal from './index';


// Mock child components
vi.mock('./select-variant.step', () => ({
    default: () => <div>Select Variant Step</div>
}));
vi.mock('./select-medicine.step', () => ({
    default: () => <div>Select Medicine Step</div>
}));
vi.mock('./create-medicine.step', () => ({
    default: () => <div>Create Medicine Step</div>
}));
vi.mock('./create-variant.step', () => ({
    default: () => <div>Create Variant Step</div>
}));
vi.mock('./stock-details.step', () => ({
    default: () => <div>Stock Details Step</div>
}));
vi.mock('./wizard-state', () => ({
    useWizardState: vi.fn(() => [
        { step: 'select-variant' },
        {
            back: vi.fn(),
            stockDetails: vi.fn(),
            createVariant: vi.fn(),
            variantDetails: vi.fn(),
            createMedicine: vi.fn(),
            backTo: vi.fn()
        },
        ['select-variant', 'select-medicine', 'create-medicine', 'create-variant', 'stock-details']
    ])
}));

describe('AddStockModal', () => {
    async function openModal() {
        const user = userEvent.setup();
        const buttons = screen.getAllByRole('button');
        const floatButton = buttons[buttons.length - 1];
        await user.click(floatButton);
    }

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render add stock button', () => {
        render(
            <AddStockModalProvider>
                <AddStockModal />
            </AddStockModalProvider>
        );

        const buttons = screen.getAllByRole('button');

        expect(buttons.length).toBeGreaterThan(0);
    });

    it('should open modal with title and initial step', async () => {
        render(
            <AddStockModalProvider>
                <AddStockModal />
            </AddStockModalProvider>
        );

        await openModal();

        expect(await screen.findByText('Dodaj zapas')).toBeInTheDocument();
        expect(await screen.findByText('Select Variant Step')).toBeInTheDocument();
    });

    it('should render wizard step labels', async () => {
        render(
            <AddStockModalProvider>
                <AddStockModal />
            </AddStockModalProvider>
        );

        await openModal();

        expect(await screen.findByText('Wersja leku')).toBeInTheDocument();
        expect(await screen.findByText('Wybór leku')).toBeInTheDocument();
        expect(await screen.findByText('Nowy lek')).toBeInTheDocument();
        expect(await screen.findByText('Nowa wersja')).toBeInTheDocument();
        expect(await screen.findByText('Zapasy')).toBeInTheDocument();
    });
});
