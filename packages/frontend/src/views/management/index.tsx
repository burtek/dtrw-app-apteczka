import type { TreeDataNode, TreeProps } from 'antd';
import { Col, Row, Tree } from 'antd';
import dayjs from 'dayjs';
import { useCallback, useMemo, useState } from 'react';

import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import type { MedicineStock } from '../../store/medicine-stock.api';
import { useGetMedicineStocksQuery } from '../../store/medicine-stock.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';
import { useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';
import type { Medicine } from '../../store/medicine.api';
import { useGetMedicinesQuery } from '../../store/medicine.api';

import ManagementEditMedicine from './edit.medicine';
import ManagementEditMedicineStock from './edit.medicine-stock';
import ManagementEditMedicineVariant from './edit.medicine-variant';
import styles from './management.module.scss';


type Selected =
    | null
    | { type: 'medicine'; medicine: Medicine }
    | { type: 'variant'; variant: MedicineVariant }
    | { type: 'stock'; stock: MedicineStock };
interface TreeDataNodeWithData extends TreeDataNode {
    data: NonNullable<Selected>;
}

function Management() {
    const [iKnowWhatImDoing, setIKnowWhatImDoing] = useState(false);

    const { data: medicines } = useGetMedicinesQuery();
    const { data: variantsByMedicine } = useGetMedicineVariantsQuery(undefined, {
        selectFromResult: ({ data }) => ({ data: Object.groupBy(data ?? [], variant => variant.medicineId) })
    });
    const { data: stockByVariant } = useGetMedicineStocksQuery(undefined, {
        selectFromResult: ({ data }) => ({ data: Object.groupBy(data ?? [], stock => stock.medicineVariantId) })
    });
    const { data: forms } = useGetMedicineFormsQuery(undefined, {
        selectFromResult: ({ data }) => ({ data: Object.fromEntries(data?.map(d => [d.id, d] as const) ?? []) })
    });

    const [selected, setSelected] = useState<Selected>(null);

    const treeData = useMemo(
        () => medicines?.map<TreeDataNodeWithData>(medicine => ({
            key: `med-${medicine.id}`,
            title: medicine.name,
            data: { type: 'medicine', medicine },
            children: variantsByMedicine[medicine.id]?.map<TreeDataNodeWithData>(variant => ({
                key: `var-${variant.id}`,
                title: forms[variant.formId].name + (variant.strength ? ` (${variant.strength})` : ''),
                data: { type: 'variant', variant },
                children: stockByVariant[variant.id]?.map<TreeDataNodeWithData>(stock => ({
                    key: `stock-${stock.id}`,
                    title: `Op. ważne do ${dayjs(stock.expirationOpened ?? stock.expirationDefault).format('DD/MM/YYYY')}`,
                    data: { type: 'stock', stock }
                }))
            }))
        })) ?? [],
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
                    {selected?.type === 'medicine' && <ManagementEditMedicine medicine={selected.medicine} />}
                    {selected?.type === 'variant' && <ManagementEditMedicineVariant variant={selected.variant} />}
                    {selected?.type === 'stock' && <ManagementEditMedicineStock stock={selected.stock} />}
                </div>
            </Col>
        </Row>
    );
}
Management.displayName = 'Management';

export default Management;
