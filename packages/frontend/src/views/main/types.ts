import type { Dayjs } from 'dayjs';
import type { Duration } from 'dayjs/plugin/duration';


export interface MedicineStockData {
    variantId: number;
    stockId: number;
    description: string;
    formType: 'item' | 'ml' | '%' | null;
    formName: string;
    fullAmount: number;
    currentAmount: number;
    expirationDefault: Dayjs;
    expirationOpenedRule: Duration | null;
    expirationOpened: Dayjs | null;
    tags: string[];
    notes: string | null;
    lastCheck: Dayjs;
}

export interface MedicineEmptyStockData {
    variantId: number;
    stockId: null;
    description: string;
    formType: 'item' | 'ml' | '%' | null;
    formName: string;
    fullAmount: 0;
    currentAmount: 0;
    expirationDefault: null;
    expirationOpenedRule: null;
    expirationOpened: null;
    tags: string[];
    notes: string | null;
    lastCheck: null;
}

export interface MedicineRow {
    rowId: string;
    medicineId: number;
    name: string;
    isOTC: boolean;
    stock: MedicineStockData | MedicineEmptyStockData | null;
}
