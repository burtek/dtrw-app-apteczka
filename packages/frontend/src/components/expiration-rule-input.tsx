import { Form, InputNumber, Select, Space } from 'antd';


export type ExpirationRuleUnit = 'day' | 'week' | 'month';

function ExpirationRuleInput({
    amount,
    unit,
    onAmountChange,
    onUnitChange,
    disabled,
    hidden,
    required
}: Props) {
    return (
        <Form.Item
            label="Reguła ważności"
            required={required}
            hidden={hidden}
        >
            <Space.Compact style={{ width: '100%' }}>
                <InputNumber
                    disabled={disabled}
                    min={1}
                    style={{ minWidth: 130 }}
                    placeholder="Liczba jednostek"
                    value={amount}
                    onChange={onAmountChange}
                />
                <Select
                    disabled={disabled}
                    style={{ minWidth: 130 }}
                    placeholder="Jednostka czasu"
                    options={[
                        { value: 'day', label: 'Dni' },
                        { value: 'week', label: 'Tygodnie' },
                        { value: 'month', label: 'Miesiące' }
                    ]}
                    value={unit}
                    onChange={onUnitChange}
                />
            </Space.Compact>
        </Form.Item>
    );
}
ExpirationRuleInput.displayName = 'ExpirationRuleInput';

interface Props {
    amount: number | null;
    unit: ExpirationRuleUnit | null;
    onAmountChange: (value: number | null) => void;
    onUnitChange: (value: ExpirationRuleUnit) => void;
    disabled?: boolean;
    hidden?: boolean;
    required?: boolean;
}

export default ExpirationRuleInput;
