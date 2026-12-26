import { CheckSquareOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Tag, theme } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import interpolate from 'color-interpolate';
import dayjs from 'dayjs';
import { useMemo } from 'react';

import { EXPIRATION_SOON_THRESHOLD_DAYS } from '../../constants';

import RowActions from './actions';
import { getEffectiveExpirationDate } from './effective-expiration';
import styles from './main.module.scss';
import type { MedicineRow } from './types';


const OUTDATED_DAYS = 28;
const minmax = (min: number, max: number, value: number) => Math.max(Math.min(value, max), min);

export function useColumns({ confirmStock }: { confirmStock: (stockId: number) => void }): ColumnsType<MedicineRow> {
    const { token } = theme.useToken();

    const colormap = useMemo(
        () => interpolate([token.medicineInventoryFresh, token.medicineInventoryStale]),
        [token.medicineInventoryFresh, token.medicineInventoryStale]
    );

    return useMemo(() => [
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
            render: (_value, row) => {
                if (row.stock?.stockId) {
                    const effectiveExpiration = getEffectiveExpirationDate(row.stock.expirationDefault, row.stock.expirationOpened);
                    return effectiveExpiration.effectiveExpiration.format('DD/MM/YYYY') + (effectiveExpiration.isUsingShorterDate ? '*' : '');
                }
                return 'brak';
            },
            onCell: row => {
                let className: string | undefined;

                if (row.stock?.stockId) {
                    const { effectiveExpiration } = getEffectiveExpirationDate(row.stock.expirationDefault, row.stock.expirationOpened);
                    if (effectiveExpiration.isBefore(dayjs())) {
                        // expired
                        className = styles.expired;
                    } else if (effectiveExpiration.isBefore(dayjs().add(EXPIRATION_SOON_THRESHOLD_DAYS, 'days'))) {
                        // expiring soon
                        className = styles.almostExpired;
                    }
                }

                return { className };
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
            title: 'Tagi',
            dataIndex: ['stock', 'tags'],
            render: (tags?: string[]) => (
                <Flex gap="small">
                    {tags?.map(tag => (
                        <Tag
                            key={tag}
                            variant="outlined"
                        >
                            {tag}
                        </Tag>
                    ))}
                </Flex>
            )
        },
        {
            title: 'Uwagi',
            dataIndex: ['stock', 'notes']
        },
        {
            title: 'Inwentaryzacja',
            dataIndex: ['stock', 'lastCheck'],
            render: (_value, row: MedicineRow) => {
                if (!row.stock?.lastCheck) {
                    return 'brak';
                }

                const updateToday = dayjs().isSame(dayjs(row.stock.lastCheck), 'day');

                const date = dayjs(row.stock.lastCheck).format('DD/MM/YYYY HH:mm');
                const { stockId } = row.stock;

                return (
                    <Flex
                        gap="small"
                        align="center"
                    >
                        {date}
                        <Button
                            onClick={() => {
                                confirmStock(stockId);
                            }}
                            variant="text"
                            icon={<CheckSquareOutlined />}
                            disabled={updateToday}
                        />
                    </Flex>
                );
            },
            onCell: row => {
                const daysSinceLastCheck = row.stock?.lastCheck ? dayjs().diff(row.stock.lastCheck, 'days') : undefined;
                const color = daysSinceLastCheck === undefined ? undefined : colormap(minmax(0, 1, daysSinceLastCheck / OUTDATED_DAYS));

                return {
                    style: { backgroundColor: color }
                };
            }
        },
        {
            title: '',
            key: 'actions',
            width: 50,
            render: (_value, row) => <RowActions row={row} />
        }
    ], [colormap, confirmStock]);
}
