import { Button, Checkbox, Form, Input } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';

import type { Medicine } from '../../store/medicine.api';
import { useUpdateMedicineMutation } from '../../store/medicine.api';
import { getErrorMessage } from '../../utils/use-error-message';


function ManagementEditMedicine(props: Props) {
    const [draft, setDraft] = useState(props.medicine);

    const [update, { isLoading: isUpdating }] = useUpdateMedicineMutation();

    const isValid = !!draft.name;

    useEffect(
        () => {
            // eslint-disable-next-line @eslint-react/set-state-in-effect
            setDraft(props.medicine);
        },
        [props.medicine]
    );

    const handleUpdate = useCallback(async () => {
        const result = await update(draft);
        if (result.error) {
            toast.error(`Błąd: ${getErrorMessage(result.error)}`);
        } else {
            toast.success(`Lek ${draft.name} został zaktualizowany!`);
        }
    }, [draft, update]);

    return (
        <Form
            component={false}
            layout="horizontal"
            labelCol={{ flex: '120px' }}
            wrapperCol={{ flex: '400px' }}
        >
            <Form.Item
                label="Nazwa"
                required
            >
                <Input
                    placeholder="Nazwa"
                    value={draft.name}
                    onChange={event => {
                        const name = event.target.value;
                        setDraft(old => ({ ...old, name }));
                    }}
                />
            </Form.Item>
            <Form.Item label="Na receptę">
                <Checkbox
                    checked={!draft.isOTC}
                    onChange={event => {
                        const isOTC = !event.target.checked;
                        setDraft(old => ({ ...old, isOTC }));
                    }}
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
