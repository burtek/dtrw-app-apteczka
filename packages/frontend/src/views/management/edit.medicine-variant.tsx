import type { MedicineVariant } from '../../store/medicine-variant.api';


function ManagementEditMedicineVariant(props: Props) {
    return <div>TODO: Edit Medicine Variant view (currently selected: {props.variant.id})</div>;
}
ManagementEditMedicineVariant.displayName = 'ManagementEditMedicineVariant';

interface Props {
    variant: MedicineVariant;
}

export default ManagementEditMedicineVariant;
