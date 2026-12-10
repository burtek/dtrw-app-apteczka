import { Flex, Modal } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';

import StockAmountInput from '../../components/stock-amount';
import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import { useGetMedicineStocksQuery, useUpdateMedicineStockAmountMutation } from '../../store/medicine-stock.api';
import { useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';


function UpdateStockModal({ stockId, onClose }: Props) {
    const { data: medicineStock } = useGetMedicineStocksQuery();
    const { data: medicineVariants } = useGetMedicineVariantsQuery();
    const { data: medicineForms } = useGetMedicineFormsQuery();

    const [update, { isLoading: isUpdating }] = useUpdateMedicineStockAmountMutation();

    const { stock, form } = useMemo(
        () => {
            const thisStock = medicineStock?.find(s => s.id === stockId);
            const thisVariant = thisStock && medicineVariants?.find(v => v.id === thisStock.medicineVariantId);
            const thisForm = thisVariant && medicineForms?.find(f => f.id === thisVariant.formId);

            return { stock: thisStock, variant: thisVariant, form: thisForm };
        },
        [medicineStock, medicineVariants, medicineForms, stockId]
    );

    const [currentAmount, setCurrentAmount] = useState(stock?.currentAmount ?? null);

    useEffect(() => {
        // eslint-disable-next-line @eslint-react/set-state-in-effect
        setCurrentAmount(stock?.currentAmount ?? null);
    }, [stock]);

    const handleSave = useCallback(async () => {
        if (!currentAmount) {
            return;
        }
        const result = await update({ id: stockId, currentAmount });

        if (!result.error) {
            onClose();
        }
    }, [currentAmount, onClose, stockId, update]);

    return (
        <Modal
            title="Zaktualizuj zapas"
            open
            onOk={handleSave}
            onCancel={onClose}
            okButtonProps={{ disabled: !currentAmount, loading: isUpdating }}
        >
            {stock
                ? (
                    <Flex
                        gap="small"
                        align="center"
                    >
                        <StockAmountInput
                            currentAmount={currentAmount}
                            onCurrentAmountChange={setCurrentAmount}
                            fullAmount={stock.fullAmount}
                            disableFullAmount
                            suffix={form && ['ml', '%'].includes(form.unit) ? form.unit : ''}
                            showPercentage={form?.unit === 'ml'}
                        />
                    </Flex>
                )
                : 'Wystąpił błąd'}
        </Modal>
    );
}
UpdateStockModal.displayName = 'UpdateStockModal';

interface Props {
    stockId: number;
    onClose: () => void;
}

export default UpdateStockModal;
