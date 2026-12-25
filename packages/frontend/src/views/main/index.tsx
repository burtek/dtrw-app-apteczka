import { Table } from 'antd';
import dayjs from 'dayjs';
import { useMemo, useCallback } from 'react';
import { toast } from 'react-toastify';

import AddStockModal from '../../modals/add-stock';
import type { MedicineForm } from '../../store/medicine-form.api';
import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import { useGetMedicineStocksQuery, useUpdateMedicineStockMutation } from '../../store/medicine-stock.api';
import { useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';
import { useGetMedicinesQuery } from '../../store/medicine.api';
import { getErrorMessage } from '../../utils/use-error-message';

import { getEffectiveExpirationDate } from './effective-expiration';
import styles from './main.module.scss';
import { useColumns } from './table-columns';
import type { MedicineRow } from './types';


export function MainTableView() {
    const { data: medicines, isFetching: isFetchingMedicines } = useGetMedicinesQuery();
    const { data: medicineForms, isFetching: isFetchingMedicineForms } = useGetMedicineFormsQuery();
    const { data: medicineVariants, isFetching: isFetchingMedicineVariants } = useGetMedicineVariantsQuery();
    const { data: medicineStock, isFetching: isFetchingMedicineStock } = useGetMedicineStocksQuery();
    const [updateStock, { isLoading: isUpdatingStock }] = useUpdateMedicineStockMutation();
    const isFetchingAny = isUpdatingStock || isFetchingMedicineForms || isFetchingMedicineStock || isFetchingMedicineVariants || isFetchingMedicines;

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
        }).sort(compareMedicineRows);
    }, [medicineForms, medicineStock, medicineVariants, medicines]);

    const confirmStock = useCallback(
        async (stockId: number) => {
            const result = await updateStock({ id: stockId }); // backend auto-bumps the date
            if (result.error) {
                toast.error(`Błąd: ${getErrorMessage(result.error)}`);
            } else {
                toast.success('Zmieniono');
            }
        },
        [updateStock]
    );

    return (
        <div className={styles.root}>
            <Table
                dataSource={sourceData}
                columns={useColumns({ confirmStock })}
                loading={isFetchingAny}
                rowKey="rowId"
                size="medium"
                onRow={row => ({ className: row.stock?.stockId ? undefined : styles.noStock })}
                pagination={false}
            />
            <AddStockModal />
        </div>
    );
}
MainTableView.displayName = 'MainTableView';

export function compareMedicineRows(a: MedicineRow, b: MedicineRow): number {
    let value: number;
    // eslint-disable-next-line no-cond-assign -- intentional
    if (value = a.name.localeCompare(b.name)) {
        return value;
    }
    if (!a.stock || !b.stock) {
        if (a.stock) {
            return -1;
        }
        if (b.stock) {
            return 1;
        }
        return a.medicineId - b.medicineId;
    }
    // eslint-disable-next-line no-cond-assign -- intentional
    if (value = a.stock.formName.localeCompare(b.stock.formName)) {
        return value;
    }
    if (!a.stock.stockId || !b.stock.stockId) {
        if (a.stock.stockId) {
            return -1;
        }
        if (b.stock.stockId) {
            return 1;
        }
        return a.stock.variantId - b.stock.variantId;
    }
    return getEffectiveExpirationDate(a.stock.expirationDefault, a.stock.expirationOpened)
        .effectiveExpiration
        .diff(
            getEffectiveExpirationDate(b.stock.expirationDefault, b.stock.expirationOpened).effectiveExpiration
        );
}
