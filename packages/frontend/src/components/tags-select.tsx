import { Select } from 'antd';
import { useMemo } from 'react';

import { useGetMedicineStocksQuery } from '../store/medicine-stock.api';


const PREDEFINED_TAGS = ['w użyciu', 'w stole', 'luzem', 'w jednym opakowaniu'];

function TagsSelect({ tags, onChange }: Props) {
    const { tags: existingTags } = useGetMedicineStocksQuery(undefined, {
        selectFromResult: state => ({
            tags: [...new Set(state.data?.flatMap(stock => stock.tags))].toSorted().filter(tag => !PREDEFINED_TAGS.includes(tag))
        })
    });

    const allTags = [...PREDEFINED_TAGS, ...existingTags];
    const tagOptions = useMemo(
        () => allTags.map(value => ({ value, label: value })),
        // eslint-disable-next-line @eslint-react/exhaustive-deps
        [...allTags]
    );

    return (
        <Select
            mode="tags"
            placeholder="tagi"
            value={tags}
            options={tagOptions}
            onChange={onChange}
        />
    );
}
TagsSelect.displayName = 'TagsSelect';

interface Props {
    tags: string[];
    onChange: (value: string[]) => void;
}

export default TagsSelect;
