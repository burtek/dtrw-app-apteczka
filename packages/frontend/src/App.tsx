import { Checkbox, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import type { Duration } from 'dayjs/plugin/duration';
import { useMemo } from 'react';

import { useGetMedicinesQuery } from './store/medicine.api';


const columns: ColumnsType<MedicineRow> = [
    {
        title: 'Nazwa',
        dataIndex: 'name'
    },
    {
        title: 'Opis',
        dataIndex: ['stock', 'description']
    },
    {
        title: 'Zużycie',
        dataIndex: ['stock', 'currentAmount'],
        render: (currentAmount: number, row) => {
            if (row.stock) {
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
        render: (value, row) => (row.stock
            ? dayjs(row.stock.expirationOpened ?? row.stock.expirationDefault).startOf('day').subtract(1, 'day')
                .format('DD/MM/YYYY')
            : 'brak')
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
        render: (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : 'brak')
    }
];

function App() {
    const { data: medicines, isFetching: isFetchingMedicines } = useGetMedicinesQuery();

    const sourceData = useMemo<MedicineRow[]>(() => {
        if (!medicines) {
            return [];
        }

        return medicines.flatMap((med): MedicineRow[] => {
            if (!med.variants.some(v => v.stock.length > 0)) {
                return [{
                    rowId: `${med.id}`,
                    medicineId: med.id,

                    name: med.name,
                    isOTC: med.isOTC,

                    stock: null
                }];
            }

            return med.variants.flatMap((variant): MedicineRow[] => {
                if (!variant.stock.length) {
                    return [];
                }

                return variant.stock.map(stock => ({
                    rowId: `${med.id}-${variant.id}-${stock.id}`,
                    medicineId: med.id,

                    name: med.name,
                    isOTC: med.isOTC,

                    stock: {
                        variantId: variant.id,
                        stockId: stock.id,
                        description: variant.description,
                        formType: variant.form?.unit ?? null,
                        formName: variant.form?.name ?? String(variant.formId),
                        fullAmount: stock.fullAmount,
                        currentAmount: stock.currentAmount,
                        expirationDefault: dayjs(stock.expirationDefault),
                        expirationOpenedRule: variant.expirationOpenedRule
                            ? dayjs.duration(variant.expirationOpenedRule.amount, variant.expirationOpenedRule.unit)
                            : null,
                        expirationOpened: stock.expirationOpened ? dayjs(stock.expirationOpened) : null,
                        tags: stock.tags,
                        notes: stock.notes,
                        lastCheck: dayjs(stock.lastCheck)
                    }
                }));
            });
        });
    }, [medicines]);

    return (
        <Table
            dataSource={sourceData}
            columns={columns}
            loading={isFetchingMedicines}
            rowKey="rowId"
        />
    );
}
App.displayName = 'App';

export default App;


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

interface MedicineRow {
    rowId: string;
    medicineId: number;
    name: string;
    isOTC: boolean;
    stock: MedicineStockData | null;
}
