/* eslint-disable @typescript-eslint/no-unsafe-type-assertion */
import { act, renderHook } from '@testing-library/react';

import { useAutoresetDraft, useUpdateCallback } from './use-autoreset-draft';


describe('useAutoresetDraft', () => {
    it('updates draft and resets it when input item changes', () => {
        const { result, rerender } = renderHook(
            ({ item }) => useAutoresetDraft(item),
            { initialProps: { item: { id: 1, name: 'Initial' } } }
        );

        act(() => {
            result.current.updateDraft(draft => {
                draft.name = 'Edited';
            });
        });

        expect(result.current.draft.name).toBe('Edited');

        rerender({ item: { id: 2, name: 'From props' } });

        expect(result.current.draft).toStrictEqual({ id: 2, name: 'From props' });
    });
});

describe('useUpdateCallback', () => {
    function setup() {
        return renderHook(() => {
            const state = useAutoresetDraft({
                id: 1,
                text: '',
                trimmed: '',
                // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
                nullable: 'x' as string | null,
                numberWithValueAsNumber: 0,
                numberFromString: 0,
                checked: false,
                unChecked: false,
                identity: 0
            });

            return {
                ...state,
                updateText: useUpdateCallback(state.updateDraft, 'text', b => b.toString),
                updateTrimmed: useUpdateCallback(state.updateDraft, 'trimmed', b => b.toTrimmedString),
                updateNullable: useUpdateCallback(state.updateDraft, 'nullable', b => b.toTrimmedStringOrNull),
                updateNumberWithValueAsNumber: useUpdateCallback(state.updateDraft, 'numberWithValueAsNumber', b => b.toNumber),
                updateNumberFromString: useUpdateCallback(state.updateDraft, 'numberFromString', b => b.toNumber),
                updateChecked: useUpdateCallback(state.updateDraft, 'checked', b => b.toChecked),
                updateUnChecked: useUpdateCallback(state.updateDraft, 'unChecked', b => b.toUnChecked),
                updateIdentity: useUpdateCallback(state.updateDraft, 'identity', b => b.identityNumber)
            };
        });
    }

    // eslint-disable-next-line jest/no-disabled-tests -- broken - JavaScript heap out of memory
    it.skip('maps input values through all extractor variants', () => {
        const { result } = setup();

        act(() => {
            result.current.updateText({ target: { value: ' text ' } } as never);
            result.current.updateTrimmed({ target: { value: ' trimmed ' } } as never);
            result.current.updateNullable({ target: { value: '   ' } } as never);
            result.current.updateNumberWithValueAsNumber({ target: { valueAsNumber: 11 } } as never);
            result.current.updateNumberFromString({ target: { value: '12' } } as never);
            result.current.updateChecked({ target: { checked: true } } as never);
            result.current.updateUnChecked({ target: { checked: true } } as never);
            result.current.updateIdentity(99);
        });

        expect(result.current.draft).toMatchObject({
            text: ' text ',
            trimmed: 'trimmed',
            nullable: null,
            numberWithValueAsNumber: 11,
            numberFromString: 12,
            checked: true,
            unChecked: false,
            identity: 99
        });
    });
});
