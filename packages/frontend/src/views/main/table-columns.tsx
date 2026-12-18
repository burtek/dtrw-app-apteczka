import { Checkbox, Flex, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

import RowActions from './actions';
import { getEffectiveExpirationDate } from './effective-expiration';
import styles from './main.module.scss';
import type { MedicineRow } from './types';


export const columns: ColumnsType<MedicineRow> = [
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
                } else if (effectiveExpiration.isBefore(dayjs().add(4, 'weeks'))) {
                    // expiring in 4 weeks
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
        render: (value?: string | null) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : 'brak'),
        onCell: row => {
            const isExpired = !!row.stock?.stockId
                && getEffectiveExpirationDate(row.stock.expirationDefault, row.stock.expirationOpened)
                    .effectiveExpiration
                    .isBefore(dayjs().subtract(4, 'weeks'));

            return {
                className: isExpired ? styles.inventoryOutdated : undefined
            };
        }
    },
    {
        title: '',
        key: 'actions',
        width: 50,
        render: (_value, row) => <RowActions row={row} />
    }
];
