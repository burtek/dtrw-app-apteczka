import { Button, Alert, Flex, DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import { useCallback, useEffect, useMemo, useState } from 'react';

import StockAmountInput from '../../components/stock-amount';
import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import { useAddMedicineStockMutation } from '../../store/medicine-stock.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';


function StockDetailsStep({ variant, onSaved }: Props) {
    const { data: forms = [] } = useGetMedicineFormsQuery();
    const [addStock, { error, isLoading: isSaving }] = useAddMedicineStockMutation();

    const [currentAmount, setCurrentAmount] = useState<null | number>(null);
    const [fullAmount, setFullAmount] = useState<null | number>(null);
    const [expirationDefault, setExpirationDefault] = useState<null | Dayjs>(null);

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
                tags: [],
                notes: null
            });
            if (!result.error) {
                onSaved();
            }
        },
        [addStock, currentAmount, expirationDefault, fullAmount, onSaved, variant.id]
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
        <>
            <Flex
                gap="small"
                align="center"
            >
                Ilość leku:
                <StockAmountInput
                    currentAmount={currentAmount}
                    onCurrentAmountChange={setCurrentAmount}
                    fullAmount={fullAmount}
                    onFullAmountChange={setFullAmount}
                    disableFullAmount={setFull !== false}
                    suffix={formHandler.suffix}
                    showPercentage={formHandler.calcPercent}
                />
            </Flex>

            <DatePicker
                placeholder="Data ważności"
                value={expirationDefault}
                onChange={setExpirationDefault}
            />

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
        </>
    );
}
StockDetailsStep.displayName = 'StockDetailsStep';

interface Props {
    variant: MedicineVariant;
    onSaved: () => void;
}

export default StockDetailsStep;
