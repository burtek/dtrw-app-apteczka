import { Form, Modal, DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'react-toastify';

import ExpirationRuleInput from '../../components/expiration-rule-input';
import { useUpdateMedicineStockMutation } from '../../store/medicine-stock.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';
import { getErrorMessage } from '../../utils/use-error-message';


type ExpirationOpenedRule = MedicineVariant['expirationOpenedRule'];
type RuleUnit = NonNullable<ExpirationOpenedRule>['unit'];

function OpenStockModal({ stockId, initialRule, onClose }: Props) {
    const [update, { isLoading: isUpdating }] = useUpdateMedicineStockMutation();
    const [openingDate, setOpeningDate] = useState<Dayjs>(() => dayjs().startOf('day'));
    const [ruleAmount, setRuleAmount] = useState<number | null>(initialRule?.amount ?? null);
    const [ruleUnit, setRuleUnit] = useState<RuleUnit | null>(initialRule?.unit ?? null);
    const [manualExpirationDate, setManualExpirationDate] = useState<Dayjs | null>(null);
    const [isManualExpiration, setIsManualExpiration] = useState(false);

    const isRuleComplete = !!ruleAmount && !!ruleUnit;

    const autoExpirationDate = useMemo(() => {
        if (!isRuleComplete) {
            return null;
        }

        return openingDate.add(ruleAmount, ruleUnit);
    }, [isRuleComplete, openingDate, ruleAmount, ruleUnit]);

    const expirationDate = isManualExpiration ? manualExpirationDate : autoExpirationDate;

    const handleSave = useCallback(async () => {
        if (!expirationDate || !isRuleComplete) {
            return;
        }

        const result = await update({
            id: stockId,
            expirationOpened: expirationDate.format('YYYY-MM-DD')
        });

        if (result.error) {
            toast.error(`Błąd: ${getErrorMessage(result.error)}`);
            return;
        }
        onClose();
    }, [expirationDate, isRuleComplete, onClose, stockId, update]);

    return (
        <Modal
            title="Otwórz opakowanie"
            open
            onOk={() => {
                void handleSave();
            }}
            onCancel={onClose}
            okButtonProps={{ disabled: !expirationDate || !isRuleComplete, loading: isUpdating }}
        >
            <Form
                component={false}
                layout="horizontal"
                labelCol={{ flex: '180px' }}
                wrapperCol={{ flex: 1 }}
            >
                <Form.Item
                    label="Data otwarcia"
                    required
                >
                    <DatePicker
                        disabled={isManualExpiration}
                        value={openingDate}
                        onChange={date => {
                            if (date) {
                                setOpeningDate(date.startOf('day'));
                            }
                        }}
                        style={{ width: '100%' }}
                    />
                </Form.Item>
                <ExpirationRuleInput
                    required
                    disabled={isManualExpiration}
                    amount={ruleAmount}
                    unit={ruleUnit}
                    onAmountChange={setRuleAmount}
                    onUnitChange={setRuleUnit}
                />
                <Form.Item
                    label="Data ważności"
                    required
                >
                    <DatePicker
                        value={expirationDate}
                        onChange={date => {
                            setManualExpirationDate(date?.startOf('day') ?? null);
                            setIsManualExpiration(true);
                        }}
                        style={{ width: '100%' }}
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}
OpenStockModal.displayName = 'OpenStockModal';

interface Props {
    stockId: number;
    initialRule: ExpirationOpenedRule;
    onClose: () => void;
}

export default OpenStockModal;
