import { Alert, Button, Checkbox, Divider, Form, Input, Select } from 'antd';
import { useCallback, useMemo, useState } from 'react';

import ExpirationRuleInput from '../../components/expiration-rule-input';
import { useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';
import { useAddVariantMutation } from '../../store/medicine-variant.api';
import { useErrorMessage } from '../../utils/use-error-message';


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

    const errorMessage = useErrorMessage(error);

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
            <ExpirationRuleInput
                required
                hidden={!expRule}
                amount={expRule?.amount ?? null}
                unit={expRule?.unit ?? null}
                onAmountChange={amount => {
                    if (expRule) {
                        setExpRule({ ...expRule, amount });
                    }
                }}
                onUnitChange={unit => {
                    if (expRule) {
                        setExpRule({ ...expRule, unit });
                    }
                }}
            />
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
