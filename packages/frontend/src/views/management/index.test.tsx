/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { TreeDataNode, TreeProps } from 'antd';

import * as medicineFormApi from '../../store/medicine-form.api';
import * as medicineStockApi from '../../store/medicine-stock.api';
import * as medicineVariantApi from '../../store/medicine-variant.api';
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

describe('Management', () => {
    beforeEach(() => {
        vitest.clearAllMocks();
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({ data: [] } as never);
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({ data: {} } as never);
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({ data: {} } as never);
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({ data: {} } as never);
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
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [{ id: 1, name: 'Paracetamol', isOTC: true }]
        } as never);
        vitest.mocked(medicineVariantApi.useGetMedicineVariantsQuery).mockReturnValue({
            data: {
                1: [
                    { id: 10, medicineId: 1, formId: 2, strength: '500 mg', description: 'tablet', expirationOpenedRule: null },
                    { id: 11, medicineId: 1, formId: 3, strength: null, description: 'syrup', expirationOpenedRule: null }
                ]
            }
        } as never);
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({
            data: {
                10: [{
                    id: 20,
                    medicineVariantId: 10,
                    fullAmount: 20,
                    currentAmount: 10,
                    expirationDefault: '2027-01-15',
                    expirationOpened: '2027-01-10',
                    tags: [],
                    notes: null,
                    lastCheck: '2026-12-01T00:00:00Z'
                }],
                11: [{
                    id: 21,
                    medicineVariantId: 11,
                    fullAmount: 100,
                    currentAmount: 50,
                    expirationDefault: '2027-02-20',
                    expirationOpened: null,
                    tags: [],
                    notes: null,
                    lastCheck: '2026-12-01T00:00:00Z'
                }]
            }
        } as never);
        vitest.mocked(medicineFormApi.useGetMedicineFormsQuery).mockReturnValue({
            data: {
                2: { id: 2, name: 'Tablet', unit: 'item' },
                3: { id: 3, name: 'Syrop', unit: 'ml' }
            }
        } as never);

        render(<Management />);
        await user.click(screen.getByRole('button', { name: 'Wiem co robię!' }));

        expect(screen.getByRole('button', { name: 'Tablet (500 mg)' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Syrop' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Op. ważne do 10/01/2027' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Op. ważne do 20/02/2027' })).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Paracetamol' }));

        expect(screen.getByText('medicine editor')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Tablet (500 mg)' }));

        expect(screen.getByText('variant editor')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Op. ważne do 10/01/2027' }));

        expect(screen.getByText('stock editor')).toBeInTheDocument();

        await user.click(screen.getAllByRole('button', { name: 'clear stock' })[0]);

        expect(screen.queryByText('stock editor')).not.toBeInTheDocument();
    });

    it('handles missing variants and stock for a medicine', async () => {
        const user = userEvent.setup();
        vitest.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
            data: [{ id: 1, name: 'No variants', isOTC: false }]
        } as never);

        render(<Management />);
        await user.click(screen.getByRole('button', { name: 'Wiem co robię!' }));

        expect(screen.getByRole('button', { name: 'No variants' })).toBeInTheDocument();
    });
});
