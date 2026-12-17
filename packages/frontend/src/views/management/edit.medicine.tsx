import { Button, Checkbox, Form, Input } from 'antd';

import type { Medicine } from '../../store/medicine.api';
import { useUpdateMedicineMutation } from '../../store/medicine.api';

import { useAutoresetDraft, useUpdateCallback } from './use-autoreset-draft';
import { useUpdateHandler } from './use-update-handler';


function ManagementEditMedicine(props: Props) {
    const { draft, updateDraft } = useAutoresetDraft(props.medicine);
    const [update, { isLoading: isUpdating }] = useUpdateMedicineMutation();

    const isValid = !!draft.name;

    const handleUpdate = useUpdateHandler(draft, update, `Lek ${draft.name} został zaktualizowany!`);

    const updateName = useUpdateCallback(updateDraft, 'name', b => b.toString);
    const updateIsOTC = useUpdateCallback(updateDraft, 'isOTC', b => b.toUnChecked);

    return (
        <Form
            component={false}
            layout="horizontal"
            labelCol={{ flex: '120px' }}
            wrapperCol={{ flex: '400px' }}
            disabled={isUpdating}
        >
            <Form.Item
                label="Nazwa"
                required
            >
                <Input
                    placeholder="Nazwa"
                    value={draft.name}
                    onChange={updateName}
                />
            </Form.Item>
            <Form.Item label="Na receptę">
                <Checkbox
                    checked={!draft.isOTC}
                    onChange={updateIsOTC}
                >
                    Na receptę
                </Checkbox>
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
ManagementEditMedicine.displayName = 'ManagementEditMedicine';

interface Props {
    medicine: Medicine;
}

export default ManagementEditMedicine;
