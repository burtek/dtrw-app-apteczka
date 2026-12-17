import type { CheckboxChangeEvent } from 'antd';
import type { Draft } from 'immer';
import { produce } from 'immer';
import type { ChangeEvent } from 'react';
import { useCallback, useEffect, useState } from 'react';


type Recipe<Item extends object> = ((draft: Draft<Item>) => Draft<Item>) | ((draft: Draft<Item>) => void);

export const useAutoresetDraft = <Item extends { id: string | number }>(item: Item) => {
    const [draft, setDraft] = useState(item);

    useEffect(
        () => {
            // eslint-disable-next-line @eslint-react/set-state-in-effect
            setDraft(item);
        },
        [item]
    );

    const updateDraft = useCallback(
        (recipe: Recipe<Item>) => {
            setDraft(old => produce(old, recipe));
        },
        []
    );

    return { draft, updateDraft };
};

type ValueExtractor<Input, Output> = (event: Input) => Output;
const extractors = {
    toString(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        return event.target.value;
    },
    toTrimmedString(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        return event.target.value.trim();
    },
    toTrimmedStringOrNull(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        return event.target.value.trim() || null;
    },
    toNumber(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        return 'valueAsNumber' in event.target ? event.target.valueAsNumber : Number(event.target.value);
    },
    toChecked(event: ChangeEvent<HTMLInputElement> | CheckboxChangeEvent) {
        return event.target.checked;
    },
    toUnChecked(event: ChangeEvent<HTMLInputElement> | CheckboxChangeEvent) {
        return !event.target.checked;
    },
    identityNumber(input: number) {
        return input;
    }
} satisfies Record<string, ValueExtractor<never, unknown>>;

export const useUpdateCallback = <Item extends object, Key extends keyof Draft<Item>, InputArg>(
    updateDraft: (recipe: Recipe<Item>) => void,
    property: Key,
    extractorBuilder: (builder: typeof extractors) => ValueExtractor<InputArg, Draft<Item>[Key]>
) => {
    const extractor = extractorBuilder(extractors);
    return useCallback(
        (input: InputArg) => {
            const value = extractor(input);
            updateDraft(
                old => {
                    old[property] = value;
                }
            );
        },
        [extractor, property, updateDraft]
    );
};
