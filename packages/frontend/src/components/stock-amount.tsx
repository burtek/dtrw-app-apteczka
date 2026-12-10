import { Space, InputNumber } from 'antd';


function StockAmountInput({
    currentAmount,
    onCurrentAmountChange,
    fullAmount,
    onFullAmountChange,
    disableFullAmount,
    suffix,
    showPercentage
}: Props) {
    return (
        <>
            <Space.Compact style={{ width: '100%' }}>
                <InputNumber
                    styles={{ root: { flex: 1 } }}
                    placeholder="Aktualna ilość leku"
                    min={0}
                    max={fullAmount ?? undefined}
                    value={currentAmount}
                    onChange={onCurrentAmountChange}
                />
                {suffix && <Space.Addon>{suffix}</Space.Addon>}
                <Space.Addon>/</Space.Addon>
                <InputNumber
                    styles={{ root: { flex: 1 } }}
                    placeholder="Ilość leku w opakowaniu"
                    min={0}
                    value={fullAmount}
                    onChange={onFullAmountChange}
                    disabled={disableFullAmount}
                />
                {suffix && <Space.Addon>{suffix}</Space.Addon>}
            </Space.Compact>
            {showPercentage && !!currentAmount && !!fullAmount && `(${Math.round(100 * currentAmount / fullAmount)}%)`}
        </>
    );
}
StockAmountInput.displayName = 'StockAmountInput';

interface Props {
    currentAmount: number | null;
    onCurrentAmountChange: (amount: number | null) => void;

    fullAmount: number | null;
    onFullAmountChange?: (amount: number | null) => void;
    disableFullAmount?: boolean;

    suffix?: string;
    showPercentage?: boolean;
}

export default StockAmountInput;
