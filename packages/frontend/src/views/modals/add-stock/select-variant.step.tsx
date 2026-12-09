import { Select, Button } from 'antd';
import { useMemo } from 'react';

import { useGetMedicineFormsQuery } from '../../../store/medicine-form.api';
import type { MedicineVariant } from '../../../store/medicine-variant.api';
import { useGetMedicineVariantsQuery } from '../../../store/medicine-variant.api';
import { useGetMedicinesQuery } from '../../../store/medicine.api';


function SelectVariantStep({ onNewVariant, onVariantSelect }: Props) {
    const { data: forms = [] } = useGetMedicineFormsQuery();
    const { data: medicines = [] } = useGetMedicinesQuery();
    const { data: variants = [] } = useGetMedicineVariantsQuery();

    const variantOptions = useMemo(
        () => variants.map(v => {
            const medicine = medicines.find(med => med.id === v.medicineId);
            const form = forms.find(f => f.id === v.formId);
            const strengthLabel = v.strength === null ? '' : ` (${v.strength})`;
            return {
                value: v.id,
                label: `${medicine?.name}: ${form?.name}${strengthLabel}`
            };
        }),
        [forms, medicines, variants]
    );

    return (
        <>
            <Select
                options={variantOptions}
                placeholder="Wybierz lek"
                showSearch={{ optionFilterProp: 'label' }}
                onSelect={(_, { value }) => {
                    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
                    const variant = variants.find(v => v.id === value)!;
                    onVariantSelect(variant);
                }}
            />
            <Button onClick={onNewVariant}>Stwórz nowy lek</Button>
        </>
    );
}
SelectVariantStep.displayName = 'SelectVariantStep';

interface Props {
    onVariantSelect: (variant: MedicineVariant) => void;
    onNewVariant: () => void;
}

export default SelectVariantStep;
