import { LeftOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Flex, FloatButton, Modal, Steps } from 'antd';
import { useCallback, useState } from 'react';

import CreateMedicineStep from './create-medicine.step';
import CreateVariantStep from './create-variant.step';
import SelectMedicineStep from './select-medicine.step';
import SelectVariantStep from './select-variant.step';
import StockDetailsStep from './stock-details.step';
import type { WizardStepState } from './wizard-state';
import { useWizardState } from './wizard-state';


const STEP_TITLES: Record<WizardStepState['step'], string> = {
    'select-variant': 'Wersja leku',
    'select-medicine': 'Wybór leku',
    'create-medicine': 'Nowy lek',
    'create-variant': 'Nowa wersja',
    'stock-details': 'Zapasy'
};

function AddStockModal() {
    const [showModal, setShowModal] = useState(false);
    const [currentStep, navigateStep, steps] = useWizardState(showModal);

    const handleCancel = useCallback(
        () => {
            setShowModal(false);
        },
        []
    );

    return (
        <>
            <Modal
                title="Dodaj zapas"
                open={showModal}
                onCancel={handleCancel}
                width={800}
                // @ts-expect-error temp
                // eslint-disable-next-line
                footer={(_, { OkBtn, CancelBtn }) => []}
            >
                <Flex
                    vertical
                    gap="medium"
                >
                    <Flex gap="small">
                        <Button
                            icon={<LeftOutlined />}
                            onClick={navigateStep.back}
                            disabled={currentStep.step === 'select-variant'}
                            variant="text"
                        />
                        <Steps
                            current={steps.indexOf(currentStep.step)}
                            items={steps.map((s, index) => ({ title: STEP_TITLES[s], disabled: steps.indexOf(currentStep.step) < index }))}
                            styles={{ root: { flex: 1 } }}
                            onChange={index => {
                                navigateStep.backTo(steps[index]);
                            }}
                        />
                    </Flex>
                    {currentStep.step === 'select-variant' && (
                        <SelectVariantStep
                            onVariantSelect={navigateStep.stockDetails}
                            onNewVariant={navigateStep.createVariant}
                        />
                    )}
                    {currentStep.step === 'select-medicine' && (
                        <SelectMedicineStep
                            onMedicineSelect={navigateStep.variantDetails}
                            onNewMedicine={navigateStep.createMedicine}
                        />
                    )}
                    {currentStep.step === 'create-medicine'
                        && <CreateMedicineStep onMedicineSelect={navigateStep.variantDetails} />}
                    {currentStep.step === 'create-variant' && (
                        <CreateVariantStep
                            onVariantSelect={navigateStep.stockDetails}
                            medicineId={currentStep.medicine.id}
                        />
                    )}
                    {currentStep.step === 'stock-details' && (
                        <StockDetailsStep
                            variant={currentStep.variant}
                            onSaved={handleCancel}
                        />
                    )}
                </Flex>
            </Modal>
            <FloatButton
                type="default"
                icon={<PlusOutlined />}
                onClick={() => {
                    setShowModal(true);
                }}
            />
        </>
    );
}
AddStockModal.displayName = 'AddStockModal';

export default AddStockModal;
