import { Button, Input, Checkbox, Form } from 'antd';
import { useCallback, useState } from 'react';
import { toast } from 'react-toastify';

import type { Medicine } from '../../store/medicine.api';
import { useAddMedicineMutation } from '../../store/medicine.api';
import { getErrorMessage } from '../../utils/use-error-message';


function CreateMedicineStep({ onMedicineSelect }: Props) {
    const [createMedicine, { isLoading }] = useAddMedicineMutation();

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
            } else {
                toast.error(`Błąd: ${getErrorMessage(result.error)}`);
            }
        },
        [createMedicine, isRp, name, onMedicineSelect]
    );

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
