import { Button, Input, Checkbox, Alert, Form } from 'antd';
import { useCallback, useState } from 'react';

import type { Medicine } from '../../store/medicine.api';
import { useAddMedicineMutation } from '../../store/medicine.api';
import { useErrorMessage } from '../../utils/use-error-message';


function CreateMedicineStep({ onMedicineSelect }: Props) {
    const [createMedicine, { error, isLoading }] = useAddMedicineMutation();

    const [name, setName] = useState('');
    const [isRp, setIsRp] = useState(false);

    const handleCreate = useCallback(
        async () => {
            if (!name) {
                return;
            }
            const result = await createMedicine({ name, isOTC: !isRp });
            if (result.data) {
                onMedicineSelect(result.data);
            }
        },
        [createMedicine, isRp, name, onMedicineSelect]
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
                label="Nazwa"
                required
            >
                <Input
                    placeholder="Nazwa"
                    value={name}
                    onChange={event => {
                        setName(event.target.value);
                    }}
                />
            </Form.Item>
            <Form.Item label="Na receptę">
                <Checkbox
                    checked={isRp}
                    onClick={() => {
                        setIsRp(prev => !prev);
                    }}
                >
                    Na receptę
                </Checkbox>
            </Form.Item>
            {errorMessage && (
                <Alert
                    title={errorMessage}
                    type="error"
                />
            )}
            <Button
                onClick={handleCreate}
                disabled={!name || isLoading}
            >
                Stwórz lek
            </Button>
        </Form>
    );
}
CreateMedicineStep.displayName = 'CreateMedicineStep';

interface Props {
    onMedicineSelect: (medicine: Medicine) => void;
}

export default CreateMedicineStep;
