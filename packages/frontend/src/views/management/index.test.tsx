/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { TreeDataNode, TreeProps } from 'antd';
import { keyBy } from 'es-toolkit';

import type { MedicineForm } from '../../store/medicine-form.api';
import * as medicineFormApi from '../../store/medicine-form.api';
import type { MedicineStock } from '../../store/medicine-stock.api';
import * as medicineStockApi from '../../store/medicine-stock.api';
import type { MedicineVariant } from '../../store/medicine-variant.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';
import type { Medicine } from '../../store/medicine.api';
import * as medicineApi from '../../store/medicine.api';

import Management from '.';


interface TestTreeNode extends TreeDataNode {
    data: {
        type: 'medicine' | 'variant' | 'stock';
    };
    children?: TestTreeNode[];
}

/* eslint-disable @typescript-eslint/naming-convention, testing-library/no-node-access */
vitest.mock('antd', async importOriginal => {
    const original = await importOriginal<typeof import('antd')>();

    return {
        ...original,
        Col: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        Row: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
        Tree: ({ treeData, onSelect }: {
            treeData: TestTreeNode[];
            onSelect: NonNullable<TreeProps<TestTreeNode>['onSelect']>;
        }) => {
            const renderNodes = (nodes: TestTreeNode[]): React.ReactNode => nodes.map(node => (
                <div key={node.key.toString()}>
                    <button
                        type="button"
                        onClick={() => {
                            onSelect([node.key], { node, selected: true } as never);
                        }}
                    >
                        {node.title as React.ReactNode}
                    </button>
                    <button
                        type="button"
                        aria-label={`clear ${node.data.type}`}
                        onClick={() => {
                            onSelect([], { node, selected: false } as never);
                        }}
                    />
                    {node.children && renderNodes(node.children)}
                </div>
            ));

            return <div>{renderNodes(treeData)}</div>;
        }
    };
});
/* eslint-enable @typescript-eslint/naming-convention, testing-library/no-node-access */

vitest.mock('../../store/medicine-form.api');
vitest.mock('../../store/medicine-stock.api');
vitest.mock('../../store/medicine-variant.api');
vitest.mock('../../store/medicine.api');

function setupQueries(data: {
    medicines?: Medicine[];
    variants?: MedicineVariant[];
    stock?: MedicineStock[];
    forms?: MedicineForm[];
}) {
    const medicines = data.medicines ?? [];
    const variants = data.variants ?? [];
    const stock = data.stock ?? [];
    const forms = data.forms ?? [];

    vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
        data: medicines,
        medicines,
        medicinesById: keyBy(medicines, medicine => medicine.id)
    } as never);
    vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
        data: variants,
        variants: keyBy(variants, variant => variant.id),
        variantsByMedicine: Object.groupBy(variants, variant => variant.medicineId)
    } as never);
    vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
        data: stock,
        stock: keyBy(stock, stockItem => stockItem.id),
        stockByVariant: Object.groupBy(stock, stockItem => stockItem.medicineVariantId),
        tags: [...new Set(stock.flatMap(stockItem => stockItem.tags))].toSorted()
    } as never);
    vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
        data: forms,
        forms: keyBy(forms, form => form.id)
    } as never);
}

describe('Management', () => {
    beforeEach(() => {
        vitest.clearAllMocks();
        setupQueries({});
        vitest.mocked(medicineApi.useUpdateMedicineMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as never);
        vitest.mocked(medicineVariantApi.useUpdateMedicineVariantMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as never);
        vitest.mocked(medicineStockApi.useUpdateMedicineStockMutation).mockReturnValue([
            vitest.fn(),
            { isLoading: false }
        ] as never);
    });

    it('requires acknowledgement before rendering the raw data tree', async () => {
        const user = userEvent.setup();

        render(<Management />);

        expect(screen.getByText('To jest ekran pozwalający edytować surowe dane!')).toBeInTheDocument();
        expect(screen.queryByText('medicine editor')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Wiem co robię!' }));

        expect(screen.queryByText('To jest ekran pozwalający edytować surowe dane!')).not.toBeInTheDocument();
    });

    it('builds the hierarchy and shows the editor for each selected entity type', async () => {
        const user = userEvent.setup();
        setupQueries({
            medicines: [{ id: 1, name: 'Paracetamol', isOTC: true }],
            variants: [
                { id: 10, medicineId: 1, formId: 2, strength: '500 mg', description: 'tablet', expirationOpenedRule: null },
                { id: 11, medicineId: 1, formId: 3, strength: null, description: 'syrup', expirationOpenedRule: null }
            ],
            stock: [
                {
                    id: 20,
                    medicineVariantId: 10,
                    fullAmount: 20,
                    currentAmount: 10,
                    expirationDefault: '2027-01-15',
                    expirationOpened: '2027-01-10',
                    tags: [],
                    notes: null,
                    lastCheck: '2026-12-01T00:00:00Z'
                },
                {
                    id: 21,
                    medicineVariantId: 11,
                    fullAmount: 100,
                    currentAmount: 50,
                    expirationDefault: '2027-02-20',
                    expirationOpened: '2027-03-01',
                    tags: [],
                    notes: null,
                    lastCheck: '2026-12-01T00:00:00Z'
                }
            ],
            forms: [
                { id: 2, name: 'Tablet', unit: 'item' },
                { id: 3, name: 'Syrop', unit: 'ml' }
            ]
        });

        render(<Management />);
        await user.click(screen.getByRole('button', { name: 'Wiem co robię!' }));

        expect(screen.getByRole('button', { name: 'Tablet (500 mg)' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Syrop' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Op. ważne do 10/01/2027*' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Op. ważne do 20/02/2027' })).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Paracetamol' }));

        expect(screen.getByText('Nazwa')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Paracetamol')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Zapisz' })).toBeEnabled();

        await user.click(screen.getByRole('button', { name: 'Tablet (500 mg)' }));

        expect(screen.getByText('Opis')).toBeInTheDocument();
        expect(screen.getByDisplayValue('tablet')).toBeInTheDocument();
        expect(screen.getByText('Forma leku')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Zapisz' })).toBeEnabled();

        await user.click(screen.getByRole('button', { name: 'Op. ważne do 10/01/2027*' }));

        expect(screen.getByText('Pełna ilość')).toBeInTheDocument();
        expect(screen.getByText('Aktualna ilość')).toBeInTheDocument();
        expect(screen.getByText('Data ważności')).toBeInTheDocument();
        expect(screen.getByText('Tagi')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Zapisz' })).toBeEnabled();

        await user.click(screen.getAllByRole('button', { name: 'clear stock' })[0]);

        expect(screen.queryByText('Pełna ilość')).not.toBeInTheDocument();
    });

    it('handles missing variants and stock for a medicine', async () => {
        const user = userEvent.setup();
        setupQueries({
            medicines: [{ id: 1, name: 'No variants', isOTC: false }]
        });

        render(<Management />);
        await user.click(screen.getByRole('button', { name: 'Wiem co robię!' }));

        expect(screen.getByRole('button', { name: 'No variants' })).toBeInTheDocument();
    });
});
