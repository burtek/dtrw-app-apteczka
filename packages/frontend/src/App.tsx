import { Checkbox, Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import type { Duration } from 'dayjs/plugin/duration';
import { useMemo } from 'react';

import type { MedicineForm } from './store/medicine-form.api';
import { useGetMedicineFormsQuery } from './store/medicine-form.api';
import { useGetMedicineStocksQuery } from './store/medicine-stock.api';
import { useGetMedicinesQuery } from './store/medicine.api';


const columns: ColumnsType<MedicineRow> = [
    {
        title: 'Nazwa',
        dataIndex: 'name'
    },
    {
        title: 'Opis',
        dataIndex: 'description'
    },
    {
        title: 'Zużycie',
        dataIndex: ['stock', 'currentAmount'],
        render: (currentAmount: number, row) => {
            if (!row.stock) {
                return 'brak';
            }
            const { fullAmount } = row.stock;
            switch (row.stock.formType) {
                case 'item':
                    return `${currentAmount}/${fullAmount}`;
                case '%':
                    return `${currentAmount}%`;
                case 'ml':
                    return `${currentAmount}ml/${fullAmount}ml (${Math.floor(100 * currentAmount / fullAmount)}%)`;
            }
            return '?';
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
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { data: medicines, isFetching: isFetchingMedicines, isError: isErrorMedicines } = useGetMedicinesQuery();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { data: medicineStocks, isFetching: isFetchingMedicineStocks, isError: isErrorMedicineStocks } = useGetMedicineStocksQuery();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { data: medicineForms, isFetching: isFetchingMedicineForms, isError: isErrorMedicineForms } = useGetMedicineFormsQuery();

    const sourceData = useMemo<MedicineRow[]>(() => {
        if (!medicines || !medicineStocks) {
            return [];
        }

        const forms: Record<number, MedicineForm> = medicineForms?.reduce<Record<number, MedicineForm>>(
            (acc, curr) => {
                acc[curr.id] = curr;
                return acc;
            },
            {}
        ) ?? {};

        return medicines.flatMap((med): MedicineRow[] => {
            const stock = medicineStocks.filter(s => s.medicineId === med.id);

            if (!stock.length) {
                return [{
                    rowId: `${med.id}`,
                    medicineId: med.id,
                    stockId: -1,

                    name: med.name,
                    description: med.description,
                    isOTC: med.isOTC,

                    stock: null
                }];
            }
            return stock.map(s => ({
                rowId: `${med.id}-${s.id}`,
                medicineId: med.id,
                stockId: s.id,

                name: med.name,
                description: med.description,
                isOTC: med.isOTC,

                stock: {
                    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                    formType: forms[s.medicineFormId]?.unit,
                    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                    formName: forms[s.medicineFormId]?.name ?? String(s.medicineFormId),
                    fullAmount: s.fullAmount,
                    currentAmount: s.currentAmount,
                    expirationDefault: dayjs(s.expirationDefault),
                    expirationOpenedRule: s.expirationOpenedRule
                        ? dayjs.duration(s.expirationOpenedRule.amount, s.expirationOpenedRule.unit)
                        : null,
                    expirationOpened: s.expirationOpened ? dayjs(s.expirationOpened) : null,
                    tags: s.tags,
                    notes: s.notes ?? '',
                    lastCheck: dayjs(s.lastCheck)
                }
            }));
        });
    }, [medicines, medicineStocks, medicineForms]);

    return (
        <Table
            dataSource={sourceData}
            columns={columns}
            loading={isFetchingMedicineForms || isFetchingMedicineStocks || isFetchingMedicines}
            rowKey="rowId"
        />
    );
}
App.displayName = 'App';

export default App;


interface MedicineStockData {
    formType: 'item' | 'ml' | '%';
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
    stockId: number;
    name: string;
    description: string;
    isOTC: boolean;
    stock: MedicineStockData | null;
}
