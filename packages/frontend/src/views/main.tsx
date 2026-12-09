import { Checkbox, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import type { Duration } from 'dayjs/plugin/duration';
import { useMemo } from 'react';

import type { MedicineForm } from '../store/medicine-form.api';
import { useGetMedicineFormsQuery } from '../store/medicine-form.api';
import { useGetMedicineStocksQuery } from '../store/medicine-stock.api';
import { useGetMedicineVariantsQuery } from '../store/medicine-variant.api';
import { useGetMedicinesQuery } from '../store/medicine.api';

import styles from './main.module.scss';


const columns: ColumnsType<MedicineRow> = [
    {
        title: 'Nazwa',
        dataIndex: 'name'
    },
    {
        title: 'Forma',
        dataIndex: ['stock', 'formName']
    },
    {
        title: 'Opis',
        dataIndex: ['stock', 'description']
    },
    {
        title: 'Zużycie',
        dataIndex: ['stock', 'currentAmount'],
        render: (currentAmount: number, row) => {
            if (row.stock?.stockId) {
                const { fullAmount } = row.stock;
                switch (row.stock.formType) {
                    case 'item':
                        return `${currentAmount}/${fullAmount}`;
                    case '%':
                        return `${currentAmount}%`;
                    case 'ml':
                        return `${currentAmount}ml/${fullAmount}ml (${Math.floor(100 * currentAmount / fullAmount)}%)`;
                    case null:
                        return '?';
                }
            }
            return 'brak';
        }
    },
    {
        title: 'Data ważności',
        dataIndex: ['stock', 'expirationDefault'],
        render: (value, row) => {
            if (row.stock?.stockId) {
                return dayjs(row.stock.expirationOpened ?? row.stock.expirationDefault).format('DD/MM/YYYY');
            }
            return 'brak';
        },
        onCell: row => {
            const isExpired = !!row.stock?.stockId && dayjs(row.stock.expirationOpened ?? row.stock.expirationDefault).isBefore(dayjs());
            const isAlmostExpired = !!row.stock?.stockId && dayjs(row.stock.expirationOpened ?? row.stock.expirationDefault).isBefore(dayjs().add(4, 'weeks'));

            return {
                className: isExpired
                    ? styles.expired
                    : (isAlmostExpired ? styles.almostExpired : undefined)
            };
        }
    },
    {
        title: 'Na receptę',
        dataIndex: 'isOTC',
        render: (value: boolean) => (
            <Checkbox
                disabled
                checked={!value}
            />
        )
    },
    {
        title: 'Inwentaryzacja',
        dataIndex: ['stock', 'lastCheck'],
        render: (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : 'brak'),
        onCell: row => {
            const isExpired = !!row.stock?.stockId && dayjs(row.stock.expirationOpened ?? row.stock.expirationDefault).isBefore(dayjs().subtract(4, 'weeks'));

            return {
                className: isExpired ? styles.inventoryOutdated : undefined
            };
        }
    }
];

export function MainTableView() {
    const { data: medicines, isFetching: isFetchingMedicines } = useGetMedicinesQuery();
    const { data: medicineForms, isFetching: isFetchingMedicineForms } = useGetMedicineFormsQuery();
    const { data: medicineVariants, isFetching: isFetchingMedicineVariants } = useGetMedicineVariantsQuery();
    const { data: medicineStock, isFetching: isFetchingMedicineStock } = useGetMedicineStocksQuery();
    const isFetchingAny = isFetchingMedicineForms || isFetchingMedicineStock || isFetchingMedicineVariants || isFetchingMedicines;

    const sourceData = useMemo<MedicineRow[]>(() => {
        if (!medicines || !medicineVariants || !medicineStock) {
            return [];
        }

        const formsById = Object.fromEntries(medicineForms?.map(f => [f.id, f] as const) ?? []) as Partial<Record<number, MedicineForm>>;
        const variantsByMedicine = Object.groupBy(medicineVariants, variant => variant.medicineId);
        const stockByVariant = Object.groupBy(medicineStock, stock => stock.medicineVariantId);

        return medicines.flatMap((med): MedicineRow[] => {
            const variants = variantsByMedicine[med.id];

            const result = variants?.flatMap((variant): MedicineRow[] => {
                const stock = stockByVariant[variant.id];
                const form = formsById[variant.formId];
                if (!stock) {
                    return [{
                        rowId: `${med.id}-${variant.id}`,
                        medicineId: med.id,

                        name: med.name,
                        isOTC: med.isOTC,

                        stock: {
                            variantId: variant.id,
                            stockId: null,
                            description: variant.description,
                            formType: form?.unit ?? null,
                            formName: form?.name ?? String(variant.formId),
                            fullAmount: 0,
                            currentAmount: 0,
                            expirationDefault: null,
                            expirationOpenedRule: null,
                            expirationOpened: null,
                            tags: [],
                            notes: null,
                            lastCheck: null
                        }
                    }];
                }

                return stock.map(stockItem => ({
                    rowId: `${med.id}-${variant.id}-${stockItem.id}`,
                    medicineId: med.id,

                    name: med.name,
                    isOTC: med.isOTC,

                    stock: {
                        variantId: variant.id,
                        stockId: stockItem.id,
                        description: variant.description,
                        formType: form?.unit ?? null,
                        formName: form?.name ?? String(variant.formId),
                        fullAmount: stockItem.fullAmount,
                        currentAmount: stockItem.currentAmount,
                        expirationDefault: dayjs(stockItem.expirationDefault),
                        expirationOpenedRule: variant.expirationOpenedRule
                            ? dayjs.duration(variant.expirationOpenedRule.amount, variant.expirationOpenedRule.unit)
                            : null,
                        expirationOpened: stockItem.expirationOpened ? dayjs(stockItem.expirationOpened) : null,
                        tags: stockItem.tags,
                        notes: stockItem.notes,
                        lastCheck: dayjs(stockItem.lastCheck)
                    }
                }));
            });

            if (result?.length) {
                return result;
            }

            return [{
                rowId: `${med.id}`,
                medicineId: med.id,

                name: med.name,
                isOTC: med.isOTC,

                stock: null
            }];
        });
    }, [medicineForms, medicineStock, medicineVariants, medicines]);

    return (
        <Table
            dataSource={sourceData}
            columns={columns}
            loading={isFetchingAny}
            rowKey="rowId"
            size="medium"
            onRow={row => ({ className: row.stock?.stockId ? undefined : styles.noStock })}
        />
    );
}
MainTableView.displayName = 'MainTableView';


interface MedicineStockData {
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

interface MedicineEmptyStockData {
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

interface MedicineRow {
    rowId: string;
    medicineId: number;
    name: string;
    isOTC: boolean;
    stock: MedicineStockData | MedicineEmptyStockData | null;
}
