import { Alert, Button, Checkbox, Divider, Form, Input, InputNumber, Select, Space } from 'antd';
import { useCallback, useMemo, useState } from 'react';

import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';
import { useAddVariantMutation } from '../../store/medicine-variant.api';


const pl = new Intl.PluralRules('pl-PL');
const formatPlural = (one: string, few: string, many: string, count: number) =>
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    ({ one, few, many })[pl.select(count) as 'one' | 'few' | 'many'];

function CreateVariantStep({ medicineId, onVariantSelect }: Props) {
    const { data: forms = [] } = useGetMedicineFormsQuery();
    const [createVariant, { error, isLoading }] = useAddVariantMutation();

    const formOptions = useMemo(
        () => forms.map(form => ({
            value: form.id,
            label: form.name
        })),
        [forms]
    );

    const [formId, setFormId] = useState<null | number>(null);
    const [description, setDescription] = useState('');
    const [strength, setStrength] = useState<null | string>(null);
    const [expRule, setExpRule] = useState<null | { amount: null | number; unit: null | 'day' | 'week' | 'month' }>(null);

    const toggleExpRule = useCallback(() => {
        setExpRule(prev => (prev === null ? { amount: null, unit: null } : null));
    }, []);

    const handleCreate = useCallback(
        async () => {
            if (!formId || !description || (expRule && (!expRule.amount || !expRule.unit))) {
                return;
            }
            const result = await createVariant({
                medicineId,
                formId,
                strength,
                description,
                // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
                expirationOpenedRule: expRule as MedicineVariant['expirationOpenedRule']
            });
            if (result.data) {
                onVariantSelect(result.data);
            }
        },
        [createVariant, description, expRule, formId, medicineId, onVariantSelect, strength]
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

    return (
        <Form
            component={false}
            layout="horizontal"
            labelCol={{ flex: '120px' }}
            wrapperCol={{ flex: 1 }}
        >
            <Form.Item
                label="Opis"
                required
            >
                <Input
                    placeholder="Opis"
                    value={description}
                    onChange={event => {
                        setDescription(event.target.value);
                    }}
                />
            </Form.Item>
            <Form.Item
                label="Forma leku"
                required
            >
                <Select
                    options={formOptions}
                    placeholder="Wybierz formę leku"
                    showSearch={{ optionFilterProp: 'label' }}
                    onSelect={(_, { value }) => {
                        setFormId(value);
                    }}
                />
            </Form.Item>
            <Form.Item label="Moc leku">
                <Input
                    placeholder="Moc/wartość leku"
                    value={strength ?? ''}
                    onChange={event => {
                        const value = event.target.value.trim();
                        setStrength(value.length === 0 ? null : value);
                    }}
                />
            </Form.Item>
            <Divider
                titlePlacement="start"
                plain
                styles={{ root: { marginBottom: 0, marginTop: 0 } }}
            >
                Ograniczona ważność po otwarciu
            </Divider>
            <Form.Item label="Ustaw">
                <Checkbox
                    checked={expRule !== null}
                    onClick={toggleExpRule}
                />
            </Form.Item>
            <Form.Item
                label="Reguła"
                required
                hidden={!expRule}
            >
                {expRule && (
                    <Space.Compact style={{ width: '100%' }}>
                        <InputNumber
                            min={1}
                            style={{ minWidth: 130 }}
                            placeholder="Liczba jednostek"
                            value={expRule.amount}
                            onChange={(amount: null | number) => {
                                setExpRule({ ...expRule, amount });
                            }}
                        />
                        <Select
                            style={{ minWidth: 130 }}
                            placeholder="Jednostka czasu"
                            options={[
                                {
                                    value: 'day' as const,
                                    label: formatPlural('dzień', 'dni', 'dni', expRule.amount ?? 0)
                                },
                                {
                                    value: 'week' as const,
                                    label: formatPlural('tydzień', 'tygodnie', 'tygodni', expRule.amount ?? 0)
                                },
                                {
                                    value: 'month' as const,
                                    label: formatPlural('miesiąc', 'miesiące', 'miesięcy', expRule.amount ?? 0)
                                }
                            ]}
                            onSelect={(_, { value }) => {
                                setExpRule({ ...expRule, unit: value });
                            }}
                        />
                    </Space.Compact>
                )}
            </Form.Item>
            {errorMessage && (
                <Alert
                    title={errorMessage}
                    type="error"
                />
            )}
            <Button
                onClick={handleCreate}
                disabled={!formId || !description || (!!expRule && (!expRule.amount || !expRule.unit)) || isLoading}
            >
                Stwórz lek
            </Button>
        </Form>
    );
}
CreateVariantStep.displayName = 'CreateVariantStep';

interface Props {
    medicineId: number;
    onVariantSelect: (variant: MedicineVariant) => void;
}

export default CreateVariantStep;
