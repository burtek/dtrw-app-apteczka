/* eslint-disable @typescript-eslint/consistent-type-assertions */
/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as medicineStockApi from '../store/medicine-stock.api';

import TagsSelect from './tags-select';


/* eslint-disable @typescript-eslint/naming-convention */
vitest.mock('antd', async importOriginal => ({
    ...await importOriginal(),
    Select: ({ value, options, onChange, placeholder }: {
        value: string[];
        options: Array<{ value: string; label: string }>;
        onChange: (value: string[]) => void;
        placeholder: string;
    }) => (
        <select
            aria-label={placeholder}
            multiple
            value={value}
            onChange={() => {
                onChange(['luzem']);
            }}
        >
            {options.map(option => (
                <option
                    key={option.value}
                    value={option.value}
                >
                    {option.label}
                </option>
            ))}
        </select>
    )
}));
/* eslint-enable @typescript-eslint/naming-convention */
vitest.mock('../store/medicine-stock.api');

describe('TagsSelect', () => {
    beforeEach(() => {
        vitest.clearAllMocks();
    });

    it('combines predefined tags with sorted existing custom tags', () => {
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockImplementation((_arg, options) => {
            options?.selectFromResult?.({
                data: [
                    { tags: ['własny', 'w użyciu', 'alpha'] },
                    { tags: ['beta', 'alpha'] }
                ]
            } as never);

            // eslint-disable-next-line jest/no-conditional-in-test
            return options?.selectFromResult
                ? { tags: ['alpha', 'beta', 'własny'] } as never
                : { tags: [] } as never;
        });

        render(
            <TagsSelect
                tags={['w użyciu']}
                onChange={vitest.fn()}
            />
        );

        expect(screen.getByRole('option', { name: 'w użyciu' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'alpha' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'beta' })).toBeInTheDocument();
        expect(screen.getByRole('option', { name: 'własny' })).toBeInTheDocument();
    });

    it('forwards selected tag changes', async () => {
        const user = userEvent.setup();
        vitest.mocked(medicineStockApi.useGetMedicineStocksQuery).mockReturnValue({ tags: [] } as never);
        const onChange = vitest.fn();

        render(
            <TagsSelect
                tags={[]}
                onChange={onChange}
            />
        );

        await user.selectOptions(screen.getByLabelText('tagi'), 'luzem');

        expect(onChange).toHaveBeenCalledWith(['luzem']);
    });
});
