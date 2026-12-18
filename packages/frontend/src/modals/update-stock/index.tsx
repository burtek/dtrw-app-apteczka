import { Flex, Form, Input, Modal } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import StockAmountInput from '../../components/stock-amount';
import TagsSelect from '../../components/tags-select';
import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import { useGetMedicineStocksQuery, useUpdateMedicineStockMutation } from '../../store/medicine-stock.api';
import { useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';
import { getErrorMessage } from '../../utils/use-error-message';


function UpdateStockModal({ stockId, onClose }: Props) {
    const { data: medicineStock } = useGetMedicineStocksQuery();
    const { data: medicineVariants } = useGetMedicineVariantsQuery();
    const { data: medicineForms } = useGetMedicineFormsQuery();

    const [update, { isLoading: isUpdating }] = useUpdateMedicineStockMutation();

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
    const [tags, setTags] = useState<string[]>(stock?.tags ?? []);
    const [notes, setNotes] = useState(stock?.notes ?? '');

    useEffect(() => {
        // eslint-disable-next-line @eslint-react/set-state-in-effect
        setCurrentAmount(stock?.currentAmount ?? null);
        // eslint-disable-next-line @eslint-react/set-state-in-effect
        setTags(stock?.tags ?? []);
        // eslint-disable-next-line @eslint-react/set-state-in-effect
        setNotes(stock?.notes ?? '');
    }, [stock]);

    useEffect(() => {
        if (medicineStock && !stock) {
            toast.error('Błąd: Nie znaleziono zapasu do edycji');
        }
    }, [medicineStock, stock]);

    const handleSave = useCallback(async () => {
        if (!currentAmount) {
            return;
        }
        const result = await update({ id: stockId, currentAmount, tags, notes });

        if (result.error) {
            toast.error(`Błąd: ${getErrorMessage(result.error)}`);
            return;
        }
        onClose();
    }, [currentAmount, notes, onClose, stockId, tags, update]);

    return (
        <Modal
            title="Zaktualizuj zapas"
            open
            onOk={handleSave}
            onCancel={onClose}
            okButtonProps={{ disabled: !currentAmount, loading: isUpdating }}
        >
            <Form
                component={false}
                layout="horizontal"
                labelCol={{ flex: '120px' }}
                wrapperCol={{ flex: 1 }}
            >
                <Form.Item
                    label="Ilość leku"
                    required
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
                        : null}
                </Form.Item>

                <Form.Item label="Tagi">
                    <TagsSelect
                        tags={tags}
                        onChange={setTags}
                    />
                </Form.Item>

                <Form.Item label="Uwagi/notatki">
                    <Input
                        value={notes}
                        onChange={event => {
                            setNotes(event.target.value);
                        }}
                        placeholder="Uwagi"
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}
UpdateStockModal.displayName = 'UpdateStockModal';

interface Props {
    stockId: number;
    onClose: () => void;
}

export default UpdateStockModal;
