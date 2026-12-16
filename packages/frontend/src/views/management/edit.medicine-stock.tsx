import type { MedicineStock } from '../../store/medicine-stock.api';


function ManagementEditMedicineStock(props: Props) {
    return <div>TODO: Edit Medicine Stock view (currently selected: {props.stock.id})</div>;
}
ManagementEditMedicineStock.displayName = 'ManagementEditMedicineStock';

interface Props {
    stock: MedicineStock;
}

export default ManagementEditMedicineStock;
