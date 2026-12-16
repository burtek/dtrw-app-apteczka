import type { CheckboxChangeEvent } from 'antd';
import { Button, Checkbox, Divider, Form, Input, InputNumber, Select, Space } from 'antd';
import { useCallback } from 'react';
import { createStructuredSelector } from 'reselect';

import { selectFormOptions, selectForms, useGetMedicineFormsQuery } from '../../store/medicine-form.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';
import { useUpdateMedicineVariantMutation } from '../../store/medicine-variant.api';

import { useAutoresetDraft, useUpdateCallback } from './use-autoreset-draft';
import { useUpdateHandler } from './use-update-handler';


const selectFormsFromResult = createStructuredSelector({ forms: selectForms, formOptions: selectFormOptions });

function ManagementEditMedicineVariant(props: Props) {
    const { draft, updateDraft } = useAutoresetDraft(props.variant);
    const { formOptions } = useGetMedicineFormsQuery(undefined, { selectFromResult: selectFormsFromResult });
    const [update, { isLoading: isUpdating }] = useUpdateMedicineVariantMutation();

    const isValid = !!draft.description && draft.formId > 0 && (
        draft.expirationOpenedRule === null || (draft.expirationOpenedRule.amount > 0 && !!draft.expirationOpenedRule.unit)
    );
    const handleUpdate = useUpdateHandler(draft, update, `Wariant ${draft.description} został zaktualizowany!`);

    const updateDescription = useUpdateCallback(updateDraft, 'description', b => b.toString);
    const updateFormId = useUpdateCallback(updateDraft, 'formId', b => b.identityNumber);
    const updateStrength = useUpdateCallback(updateDraft, 'strength', b => b.toTrimmedStringOrNull);

    const handleExpirationOpenedRuleChange = useCallback(
        (event: CheckboxChangeEvent) => {
            updateDraft(old => {
                old.expirationOpenedRule = event.target.checked ? { amount: 1, unit: 'day' as const } : null;
            });
        },
        [updateDraft]
    );
    const handleExpirationOpenedRuleAmountChange = useCallback(
        (amount: number | null) => {
            if (amount === null) {
                return;
            }
            updateDraft(old => {
                if (old.expirationOpenedRule) {
                    old.expirationOpenedRule.amount = amount;
                }
            });
        },
        [updateDraft]
    );
    const handleExpirationOpenedRuleUnitChange = useCallback(
        (unit: 'day' | 'week' | 'month') => {
            updateDraft(old => {
                if (old.expirationOpenedRule) {
                    old.expirationOpenedRule.unit = unit;
                }
            });
        },
        [updateDraft]
    );

    return (
        <Form
            component={false}
            layout="horizontal"
            labelCol={{ flex: '120px' }}
            wrapperCol={{ flex: '400px' }}
            disabled={isUpdating}
        >
            <Form.Item
                label="Opis"
                required
            >
                <Input
                    placeholder="Opis"
                    value={draft.description}
                    onChange={updateDescription}
                />
            </Form.Item>
            <Form.Item
                label="Forma leku"
                required
            >
                <Select
                    value={draft.formId}
                    options={formOptions}
                    placeholder="Wybierz formę leku"
                    showSearch={{ optionFilterProp: 'label' }}
                    onChange={updateFormId}
                />
            </Form.Item>
            <Form.Item label="Moc leku">
                <Input
                    placeholder="Moc/wartość leku"
                    value={draft.strength ?? ''}
                    onChange={updateStrength}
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
                    checked={draft.expirationOpenedRule !== null}
                    onChange={handleExpirationOpenedRuleChange}
                />
            </Form.Item>
            {draft.expirationOpenedRule && (
                <Form.Item
                    label="Reguła"
                    required
                >
                    <Space.Compact style={{ width: '100%' }}>
                        <InputNumber
                            min={1}
                            style={{ minWidth: 130 }}
                            placeholder="Liczba jednostek"
                            value={draft.expirationOpenedRule.amount}
                            onChange={handleExpirationOpenedRuleAmountChange}
                        />
                        <Select
                            style={{ minWidth: 130 }}
                            value={draft.expirationOpenedRule.unit}
                            options={[
                                { value: 'day', label: 'Dni' },
                                { value: 'week', label: 'Tygodnie' },
                                { value: 'month', label: 'Miesiące' }
                            ]}
                            onChange={handleExpirationOpenedRuleUnitChange}
                        />
                    </Space.Compact>
                </Form.Item>
            )}
            <Form.Item label={null}>
                <Button
                    type="primary"
                    htmlType="submit"
                    disabled={!isValid || isUpdating}
                    onClick={handleUpdate}
                >
                    Zapisz
                </Button>
            </Form.Item>
        </Form>
    );
}
ManagementEditMedicineVariant.displayName = 'ManagementEditMedicineVariant';

interface Props {
    variant: MedicineVariant;
}

export default ManagementEditMedicineVariant;
