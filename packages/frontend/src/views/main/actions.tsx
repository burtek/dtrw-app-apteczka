import { EllipsisOutlined } from '@ant-design/icons';
import type { DropdownProps } from 'antd';
import { Dropdown, Modal } from 'antd';
import type { ItemType as _ItemType, MenuItemType } from 'antd/es/menu/interface';
import { useCallback, useMemo, useState } from 'react';

import { useAddStockModal } from '../../context/addStockModal';
import OpenStockModal from '../../modals/open-stock';
import UpdateStockModal from '../../modals/update-stock';
import { useDeleteMedicineStockEntryMutation } from '../../store/medicine-stock.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';
import { useDeleteMedicineVariantMutation, useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';
import { useDeleteMedicineMutation } from '../../store/medicine.api';

import { getEffectiveExpirationDate } from './effective-expiration';
import type { MedicineRow } from './types';


/* eslint-disable @typescript-eslint/naming-convention */
const ActionType = {
    OPEN_STOCK: 'open-stock',
    UPDATE_STOCK: 'update-stock',
    REMOVE_STOCK: 'remove-stock',
    ADD_STOCK: 'add-stock',
    REMOVE_VARIANT: 'remove-variant',
    REMOVE_MEDICINE: 'remove-medicine'
} as const;
// eslint-disable-next-line @typescript-eslint/no-redeclare
type ActionType = typeof ActionType[keyof typeof ActionType];
/* eslint-enable @typescript-eslint/naming-convention */
interface ActionItemType extends MenuItemType {
    key: ActionType;
}
type ItemType = _ItemType<ActionItemType>;

function RowActions({ row }: Props) {
    const { openWithVariant } = useAddStockModal();
    const { data: medicineVariants = [] } = useGetMedicineVariantsQuery();

    const menuItems = useMemo<ItemType[]>(() => {
        const options: Array<ItemType | undefined | null | 0> = [
            {
                key: ActionType.OPEN_STOCK,
                label: 'Otwórz opakowanie',
                disabled: !row.stock?.stockId
            },
            {
                key: ActionType.UPDATE_STOCK,
                label: 'Aktualizuj stan',
                disabled: !row.stock?.stockId
            },
            {
                key: ActionType.REMOVE_STOCK,
                label: 'Usuń opakowanie',
                disabled: !row.stock?.stockId
            },
            {
                key: ActionType.ADD_STOCK,
                label: 'Dodaj opakowanie',
                disabled: !row.stock
            },
            {
                key: ActionType.REMOVE_VARIANT,
                label: 'Usuń wariant leku',
                disabled: !(row.stock && !row.stock.stockId)
            },
            {
                key: ActionType.REMOVE_MEDICINE,
                label: 'Usuń lek',
                disabled: !!row.stock
            }
        ];
        return options.filter(x => !!x);
    }, [row.stock]);

    const [updateModalState, setUpdateModalState] = useState<{ show: false } | { show: true; stockId: number }>({ show: false });
    const [openModalState, setOpenModalState] = useState<
        | { show: false }
        | { show: true; stockId: number; initialRule: MedicineVariant['expirationOpenedRule'] }
    >({ show: false });

    const [deleteStock, { isLoading: isDeletingStock }] = useDeleteMedicineStockEntryMutation();
    const [deleteVariant, { isLoading: isDeletingVariant }] = useDeleteMedicineVariantMutation();
    const [deleteMedicine, { isLoading: isDeletingMedicine }] = useDeleteMedicineMutation();

    const handleRowAction = useCallback<NonNullable<NonNullable<DropdownProps['menu']>['onClick']>>(({ key }) => {
        const { stock } = row;
        switch (key) {
            case ActionType.OPEN_STOCK: {
                if (!stock?.stockId) {
                    return;
                }

                const variant = medicineVariants.find(v => v.id === stock.variantId);

                setOpenModalState({
                    show: true,
                    stockId: stock.stockId,
                    initialRule: variant?.expirationOpenedRule ?? null
                });
                break;
            }
            case ActionType.UPDATE_STOCK: {
                /* v8 ignore if -- @preserve */
                if (!stock?.stockId) {
                    return;
                }
                setUpdateModalState({ show: true, stockId: stock.stockId });
                break;
            }
            case ActionType.REMOVE_STOCK: {
                /* v8 ignore if -- @preserve */
                if (!stock?.stockId) {
                    return;
                }
                const { effectiveExpiration } = getEffectiveExpirationDate(stock.expirationDefault, stock.expirationOpened);
                Modal.confirm({
                    title: 'Usunąć opakowanie?',
                    content: `${row.name}, ${stock.formName}, ważne do ${effectiveExpiration.format('DD/MM/YYYY')}`,
                    onOk() {
                        void deleteStock({ id: stock.stockId });
                    }
                });
                break;
            }
            case ActionType.REMOVE_VARIANT: {
                /* v8 ignore if -- @preserve */
                if (!stock || stock.stockId) {
                    return;
                }
                Modal.confirm({
                    title: 'Usunąć wersję leku?',
                    content: `${row.name} - ${stock.formName}`,
                    onOk() {
                        void deleteVariant({ id: stock.variantId });
                    }
                });
                break;
            }
            case ActionType.REMOVE_MEDICINE: {
                /* v8 ignore if -- @preserve */
                if (stock) {
                    return;
                }
                Modal.confirm({
                    title: 'Usunąć lek?',
                    content: row.name,
                    onOk() {
                        void deleteMedicine({ id: row.medicineId });
                    }
                });
                break;
            }
            case ActionType.ADD_STOCK: {
                /* v8 ignore if -- @preserve */
                if (!stock) {
                    return;
                }
                const variant = medicineVariants.find(v => v.id === stock.variantId);
                if (variant) {
                    openWithVariant(variant);
                }
                break;
            }
            default:
                // no-op
        }
    }, [deleteMedicine, deleteStock, deleteVariant, medicineVariants, openWithVariant, row]);

    return (
        <>
            <Dropdown
                menu={{ items: menuItems, onClick: handleRowAction, disabled: isDeletingStock || isDeletingVariant || isDeletingMedicine }}
                trigger={['click']}
            >
                <EllipsisOutlined />
            </Dropdown>
            {updateModalState.show && (
                <UpdateStockModal
                    stockId={updateModalState.stockId}
                    onClose={() => {
                        setUpdateModalState({ show: false });
                    }}
                />
            )}
            {openModalState.show && (
                <OpenStockModal
                    stockId={openModalState.stockId}
                    initialRule={openModalState.initialRule}
                    onClose={() => {
                        setOpenModalState({ show: false });
                    }}
                />
            )}
        </>
    );
}
RowActions.displayName = 'RowActions';

interface Props {
    row: MedicineRow;
}

export default RowActions;
