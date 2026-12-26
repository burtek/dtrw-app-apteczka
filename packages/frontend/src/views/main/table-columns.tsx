import { CheckSquareOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useMemo } from 'react';

import { EXPIRATION_SOON_THRESHOLD_DAYS } from '../../constants';

import RowActions from './actions';
import { getEffectiveExpirationDate } from './effective-expiration';
import styles from './main.module.scss';
import type { MedicineRow } from './types';


const FRESHLY_UPDATED_COLOR_RGB = [87, 187, 138];
const OUTDATED_COLOR_RGB = [255, 242, 204];
const OUTDATED_DAYS = 28;

const getColor = (daysSinceLastCheck?: number): string | undefined => {
    if (daysSinceLastCheck === undefined) {
        return undefined;
    }
    if (daysSinceLastCheck >= OUTDATED_DAYS) {
        return `rgb(${OUTDATED_COLOR_RGB.join(',')})`;
    }
    const colorRgb = Array.from(
        { length: 3 },
        (_, i) => {
            const base = FRESHLY_UPDATED_COLOR_RGB[i];
            const diff = OUTDATED_COLOR_RGB[i] - base;
            const ratio = daysSinceLastCheck / OUTDATED_DAYS;

            return Math.floor(base + (diff * ratio));
        }
    );
    return `rgb(${colorRgb.join(',')})`;
};

export function useColumns({ confirmStock }: { confirmStock: (stockId: number) => void }): ColumnsType<MedicineRow> {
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
            render: (_value, row) => {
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
                const color = getColor(daysSinceLastCheck);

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
    ], [confirmStock]);
}
