import type { TreeDataNode, TreeProps } from 'antd';
import { Col, Row, Tree } from 'antd';
import dayjs from 'dayjs';
import { useCallback, useMemo, useState } from 'react';
import { createStructuredSelector } from 'reselect';

import { selectFormsById, useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import { selectGroupMedicineStockByVariant, selectMedicineStockById, useGetMedicineStocksQuery } from '../../store/medicine-stock.api';
import { selectGroupMedicineVariantByMedicine, selectMedicineVariantById, useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';
import { selectMedicineById, selectMedicines, useGetMedicinesQuery } from '../../store/medicine.api';
import { getEffectiveExpirationDate } from '../main/effective-expiration';

import ManagementEditMedicine from './edit.medicine';
import ManagementEditMedicineStock from './edit.medicine-stock';
import ManagementEditMedicineVariant from './edit.medicine-variant';
import styles from './management.module.scss';


type Selected =
    | null
    | { type: 'medicine'; id: number }
    | { type: 'variant'; id: number }
    | { type: 'stock'; id: number };
interface TreeDataNodeWithData extends TreeDataNode {
    data: NonNullable<Selected>;
}

const selectMedicinesFromResult = createStructuredSelector({
    medicines: selectMedicines,
    medicinesById: selectMedicineById
});
const selectVariantsFromResult = createStructuredSelector({
    variants: selectMedicineVariantById,
    variantsByMedicine: selectGroupMedicineVariantByMedicine
});
const selectStockFromResult = createStructuredSelector({
    stock: selectMedicineStockById,
    stockByVariant: selectGroupMedicineStockByVariant
});
const selectMesicineFromResult = createStructuredSelector({ forms: selectFormsById });

function Management() {
    const [iKnowWhatImDoing, setIKnowWhatImDoing] = useState(false);

    const { medicines, medicinesById } = useGetMedicinesQuery(undefined, { selectFromResult: selectMedicinesFromResult });
    const { variants, variantsByMedicine } = useGetMedicineVariantsQuery(undefined, { selectFromResult: selectVariantsFromResult });
    const { stock, stockByVariant } = useGetMedicineStocksQuery(undefined, { selectFromResult: selectStockFromResult });
    const { forms } = useGetMedicineFormsQuery(undefined, { selectFromResult: selectMesicineFromResult });

    const [selected, setSelected] = useState<Selected>(null);

    const treeData = useMemo(
        () => medicines.map<TreeDataNodeWithData>(medicine => ({
            key: `med-${medicine.id}`,
            title: medicine.name,
            data: { type: 'medicine', id: medicine.id },
            children: variantsByMedicine[medicine.id]?.map<TreeDataNodeWithData>(variant => ({
                key: `var-${variant.id}`,
                title: forms[variant.formId].name + (variant.strength ? ` (${variant.strength})` : ''),
                data: { type: 'variant', id: variant.id },
                children: stockByVariant[variant.id]?.map<TreeDataNodeWithData>(stockItem => {
                    const effectiveExpiration = getEffectiveExpirationDate(
                        dayjs(stockItem.expirationDefault),
                        stockItem.expirationOpened ? dayjs(stockItem.expirationOpened) : null
                    );
                    return {
                        key: `stock-${stockItem.id}`,
                        title: `Op. ważne do ${effectiveExpiration.effectiveExpiration.format('DD/MM/YYYY')}${effectiveExpiration.isUsingShorterDate ? '*' : ''}`,
                        data: { type: 'stock', id: stockItem.id }
                    };
                })
            }))
        })),
        [forms, medicines, stockByVariant, variantsByMedicine]
    );

    const handleTreeSelect = useCallback<NonNullable<TreeProps<TreeDataNodeWithData>['onSelect']>>(
        (_keys, info) => {
            setSelected(info.selected ? info.node.data : null);
        },
        []
    );

    if (!iKnowWhatImDoing) {
        return (
            <div className={styles.iKnowWhatImDoing}>
                <b>To jest ekran pozwalający edytować surowe dane!</b>
                <button
                    type="button"
                    onClick={() => {
                        setIKnowWhatImDoing(true);
                    }}
                >
                    Wiem co robię!
                </button>
            </div>
        );
    }

    return (
        <Row
            justify="space-around"
            className={styles.root}
        >
            <Col
                span={6}
                className={styles.column}
            >
                <div className={styles.scrollArea}>
                    <Tree
                        treeData={treeData}
                        defaultExpandAll
                        onSelect={handleTreeSelect}
                    />
                </div>
            </Col>
            <Col
                span={16}
                className={styles.column}
            >
                <div className={`${styles.scrollArea} ${styles.managementForm}`}>
                    {selected?.type === 'medicine' && <ManagementEditMedicine medicine={medicinesById[selected.id]} />}
                    {selected?.type === 'variant' && <ManagementEditMedicineVariant variant={variants[selected.id]} />}
                    {selected?.type === 'stock' && <ManagementEditMedicineStock stock={stock[selected.id]} />}
                </div>
            </Col>
        </Row>
    );
}
Management.displayName = 'Management';

export default Management;
