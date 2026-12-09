import { Button, Input, Checkbox, Alert } from 'antd';
import { useCallback, useMemo, useState } from 'react';

import type { Medicine } from '../../../store/medicine.api';
import { useAddMedicineMutation } from '../../../store/medicine.api';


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
        <>
            <Input
                placeholder="Nazwa"
                value={name}
                onChange={event => {
                    setName(event.target.value);
                }}
            />
            <Checkbox
                checked={isRp}
                onClick={() => {
                    setIsRp(prev => !prev);
                }}
            >
                Na receptę
            </Checkbox>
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
        </>
    );
}
CreateMedicineStep.displayName = 'CreateMedicineStep';

interface Props {
    onMedicineSelect: (medicine: Medicine) => void;
}

export default CreateMedicineStep;
