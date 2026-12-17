import { Button, DatePicker, Form, Input, InputNumber } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { useCallback } from 'react';

import TagsSelect from '../../components/tags-select';
import type { MedicineStock } from '../../store/medicine-stock.api';
import { useUpdateMedicineStockMutation } from '../../store/medicine-stock.api';

import { useAutoresetDraft, useUpdateCallback } from './use-autoreset-draft';
import { useUpdateHandler } from './use-update-handler';


function ManagementEditMedicineStock(props: Props) {
    const { draft, updateDraft } = useAutoresetDraft(props.stock);
    const [update, { isLoading: isUpdating }] = useUpdateMedicineStockMutation();

    const isValid = draft.fullAmount > 0 && draft.currentAmount > 0 && draft.currentAmount <= draft.fullAmount
        && !!draft.expirationDefault;
    const handleUpdate = useUpdateHandler(draft, update, `Zapas ${draft.id} został zaktualizowany!`);

    const updateFullAmount = useUpdateCallback(updateDraft, 'fullAmount', b => b.identityNumber);
    const updateCurrentAmount = useUpdateCallback(updateDraft, 'currentAmount', b => b.identityNumber);
    const updateNotes = useUpdateCallback(updateDraft, 'notes', b => b.toTrimmedStringOrNull);

    const updateExpirationDefault = useCallback((date: Dayjs | null) => {
        if (date) {
            updateDraft(old => {
                old.expirationDefault = date.format('YYYY-MM-DD');
            });
        }
    }, [updateDraft]);
    const updateExpirationOpened = useCallback((date: Dayjs | null) => {
        updateDraft(old => {
            old.expirationOpened = date?.format('YYYY-MM-DD') ?? null;
        });
    }, [updateDraft]);
    const updateTags = useCallback((tags: string[]) => {
        updateDraft(old => {
            old.tags = tags;
        });
    }, [updateDraft]);

    return (
        <Form
            component={false}
            layout="horizontal"
            labelCol={{ flex: '120px' }}
            wrapperCol={{ flex: '400px' }}
            disabled={isUpdating}
        >
            <Form.Item
                label="Pełna ilość"
                required
            >
                <InputNumber
                    min={1}
                    value={draft.fullAmount}
                    onChange={value => {
                        if (value !== null) {
                            updateFullAmount(value);
                        }
                    }}
                    style={{ width: '100%' }}
                />
            </Form.Item>
            <Form.Item
                label="Aktualna ilość"
                required
            >
                <InputNumber
                    min={1}
                    max={draft.fullAmount}
                    value={draft.currentAmount}
                    onChange={value => {
                        if (value !== null) {
                            updateCurrentAmount(value);
                        }
                    }}
                    style={{ width: '100%' }}
                />
            </Form.Item>
            <Form.Item
                label="Data ważności"
                required
            >
                <DatePicker
                    value={dayjs(draft.expirationDefault)}
                    onChange={updateExpirationDefault}
                    style={{ width: '100%' }}
                />
            </Form.Item>
            <Form.Item label="Ważność po otwarciu">
                <DatePicker
                    allowClear
                    value={draft.expirationOpened ? dayjs(draft.expirationOpened) : null}
                    onChange={updateExpirationOpened}
                    style={{ width: '100%' }}
                />
            </Form.Item>
            <Form.Item label="Tagi">
                <TagsSelect
                    tags={draft.tags}
                    onChange={updateTags}
                />
            </Form.Item>
            <Form.Item label="Uwagi/notatki">
                <Input
                    placeholder="Uwagi"
                    value={draft.notes ?? ''}
                    onChange={updateNotes}
                />
            </Form.Item>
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
ManagementEditMedicineStock.displayName = 'ManagementEditMedicineStock';

interface Props {
    stock: MedicineStock;
}

export default ManagementEditMedicineStock;
