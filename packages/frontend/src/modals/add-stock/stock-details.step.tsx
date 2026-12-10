import { Button, Alert, DatePicker, Input, Form } from 'antd';
import type { Dayjs } from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';

import StockAmountInput from '../../components/stock-amount';
import TagsSelect from '../../components/tags-select';
import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import { useAddMedicineStockMutation } from '../../store/medicine-stock.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';


function StockDetailsStep({ variant, onSaved }: Props) {
    const { data: forms = [] } = useGetMedicineFormsQuery();
    const [addStock, { error, isLoading: isSaving }] = useAddMedicineStockMutation();

    const [currentAmount, setCurrentAmount] = useState<null | number>(null);
    const [fullAmount, setFullAmount] = useState<null | number>(null);
    const [expirationDefault, setExpirationDefault] = useState<null | Dayjs>(null);
    const [tags, setTags] = useState<string[]>([]);
    const [notes, setNotes] = useState('');

    const handleCreate = useCallback(
        async () => {
            if (!currentAmount || !fullAmount || currentAmount > fullAmount || !expirationDefault) {
                return;
            }
            const result = await addStock({
                medicineVariantId: variant.id,
                fullAmount,
                currentAmount,
                expirationDefault: expirationDefault.format('YYYY-MM-DD'),
                expirationOpened: null,
                tags,
                notes
            });
            if (!result.error) {
                onSaved();
            }
        },
        [addStock, currentAmount, expirationDefault, fullAmount, notes, onSaved, tags, variant.id]
    );

    const errorMessage = useMemo(() => {
        if (!error) {
            return null;
        }
        if ('status' in error) {
            if (typeof error.status === 'number') {
                return `${error.status}: ${JSON.stringify(error.data)}`;
            }
            if (typeof error.status === 'string') {
                return `${error.status}: ${JSON.stringify(error)}`;
            }
        } else {
            return [error.name, error.message].filter(Boolean).join(': ');
        }
        return null;
    }, [error]);

    const formHandler = useMemo(() => {
        const formType = forms.find(f => f.id === variant.formId)?.unit;

        let suffix = '';
        let calcPercent = false;
        let setFull: { force: false } | { force: true; value: number } = { force: false };

        switch (formType) {
            case 'ml':
                suffix = 'ml';
                calcPercent = true;
                break;
            case '%':
                suffix = '%';
                setFull = { force: true, value: 100 };
                break;
            case 'item':
            case undefined:
        }

        return { suffix, calcPercent, setFull };
    }, [forms, variant.formId]);

    const setFull = formHandler.setFull.force && formHandler.setFull.value;
    useEffect(() => {
        if (setFull !== false) {
            // eslint-disable-next-line @eslint-react/set-state-in-effect
            setFullAmount(setFull);
        }
    }, [setFull]);

    return (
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
                <StockAmountInput
                    currentAmount={currentAmount}
                    onCurrentAmountChange={setCurrentAmount}
                    fullAmount={fullAmount}
                    onFullAmountChange={setFullAmount}
                    disableFullAmount={setFull !== false}
                    suffix={formHandler.suffix}
                    showPercentage={formHandler.calcPercent}
                />
            </Form.Item>

            <Form.Item
                label="Data ważności"
                required
            >
                <DatePicker
                    placeholder="Data ważności"
                    value={expirationDefault}
                    onChange={setExpirationDefault}
                    style={{ width: '100%' }}
                />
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

            {errorMessage && (
                <Alert
                    title={errorMessage}
                    type="error"
                />
            )}
            <Button
                onClick={handleCreate}
                disabled={!currentAmount || !fullAmount || currentAmount > fullAmount}
                loading={isSaving}
            >
                Stwórz lek
            </Button>
        </Form>
    );
}
StockDetailsStep.displayName = 'StockDetailsStep';

interface Props {
    variant: MedicineVariant;
    onSaved: () => void;
}

export default StockDetailsStep;
