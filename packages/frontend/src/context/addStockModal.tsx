import { createContext, useContext, useCallback, useMemo, useState } from 'react';

import type { MedicineVariant } from '../store/medicine-variant.api';


interface AddStockModalContextType {
    isOpen: boolean;
    openCycle: number;
    preSelectedVariant: MedicineVariant | null;
    openWithVariant: (variant: MedicineVariant) => void;
    openDefault: () => void;
    close: () => void;
}

const AddStockModalContext = createContext<AddStockModalContextType | undefined>(undefined);
AddStockModalContext.displayName = 'AddStockModalContext';

export function AddStockModalProvider({ children }: { children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    const [openCycle, setOpenCycle] = useState(0);
    const [preSelectedVariant, setPreSelectedVariant] = useState<MedicineVariant | null>(null);

    const openWithVariant = useCallback((variant: MedicineVariant) => {
        setPreSelectedVariant(variant);
        setOpenCycle(prev => prev + 1);
        setIsOpen(true);
    }, []);

    const openDefault = useCallback(() => {
        setPreSelectedVariant(null);
        setOpenCycle(prev => prev + 1);
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
        setPreSelectedVariant(null);
    }, []);

    const value = useMemo(
        () => ({ isOpen, openCycle, preSelectedVariant, openWithVariant, openDefault, close }),
        [isOpen, openCycle, preSelectedVariant, openWithVariant, openDefault, close]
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
