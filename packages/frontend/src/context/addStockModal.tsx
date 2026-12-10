import { createContext, useContext, useCallback, useMemo, useState } from 'react';

import type { MedicineVariant } from '../store/medicine-variant.api';


interface AddStockModalContextType {
    isOpen: boolean;
    preSelectedVariant: MedicineVariant | null;
    openWithVariant: (variant: MedicineVariant) => void;
    openDefault: () => void;
    close: () => void;
}

const AddStockModalContext = createContext<AddStockModalContextType | undefined>(undefined);
AddStockModalContext.displayName = 'AddStockModalContext';

export function AddStockModalProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [preSelectedVariant, setPreSelectedVariant] = useState<MedicineVariant | null>(null);

    const openWithVariant = useCallback((variant: MedicineVariant) => {
        setPreSelectedVariant(variant);
        setIsOpen(true);
    }, []);

    const openDefault = useCallback(() => {
        setPreSelectedVariant(null);
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
        setPreSelectedVariant(null);
    }, []);

    const value = useMemo(
        () => ({ isOpen, preSelectedVariant, openWithVariant, openDefault, close }),
        [isOpen, preSelectedVariant, openWithVariant, openDefault, close]
    );

    return (
        <AddStockModalContext.Provider value={value}>
            {children}
        </AddStockModalContext.Provider>
    );
}
AddStockModalProvider.displayName = 'AddStockModalProvider';

export function useAddStockModal() {
    const context = useContext(AddStockModalContext);
    if (context === undefined) {
        throw new Error('useAddStockModal must be used within AddStockModalProvider');
    }
    return context;
}
