import { Select, Button, Form } from 'antd';
import { useMemo } from 'react';

import type { Medicine } from '../../store/medicine.api';
import { useGetMedicinesQuery } from '../../store/medicine.api';


function SelectMedicineStep({ onNewMedicine, onMedicineSelect }: Props) {
    const { data: medicines = [] } = useGetMedicinesQuery();

    const medicineOptions = useMemo(
        () => medicines.map(medicine => ({
            value: medicine.id,
            label: medicine.name
        })),
        [medicines]
    );

    return (
        <Form
            component={false}
            layout="horizontal"
            labelCol={{ flex: '120px' }}
            wrapperCol={{ flex: 1 }}
        >
            <Form.Item
                label="Lek"
                required
            >
                <Select
                    options={medicineOptions}
                    placeholder="Wybierz nazwę leku"
                    showSearch={{ optionFilterProp: 'label' }}
                    onSelect={(_, { value }) => {
                    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                        const medicine = medicines.find(v => v.id === value)!;
                        onMedicineSelect(medicine);
                    }}
                />
            </Form.Item>
            <Button onClick={onNewMedicine}>Stwórz nowy lek</Button>
        </Form>
    );
}
SelectMedicineStep.displayName = 'SelectMedicineStep';

interface Props {
    onMedicineSelect: (medicine: Medicine) => void;
    onNewMedicine: () => void;
}

export default SelectMedicineStep;
