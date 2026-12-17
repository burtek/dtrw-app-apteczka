import { act, renderHook, waitFor } from '@testing-library/react';
import { toast } from 'react-toastify';

import * as errorMessageModule from '../../utils/use-error-message';

import { useUpdateHandler } from './use-update-handler';


vitest.mock('react-toastify', () => ({
    toast: {
        success: vitest.fn(),
        error: vitest.fn()
    }
}));

describe('useUpdateHandler', () => {
    beforeEach(() => {
        vitest.clearAllMocks();
    });

    it('shows success toast when update returns data', async () => {
        const update = vitest.fn().mockResolvedValue({ data: { ok: true } });
        const { result } = renderHook(() => useUpdateHandler({ id: 1 }, update, 'saved'));

        await act(async () => {
            await result.current();
        });

        expect(update).toHaveBeenCalledWith({ id: 1 });
        expect(toast.success).toHaveBeenCalledWith('saved');
        expect(toast.error).not.toHaveBeenCalled();
    });

    it('shows error toast when update returns error', async () => {
        vitest.spyOn(errorMessageModule, 'getErrorMessage').mockReturnValue('problem');
        const update = vitest.fn().mockResolvedValue({ error: { status: 500 } });
        const { result } = renderHook(() => useUpdateHandler({ id: 1 }, update, 'saved'));

        await act(async () => {
            await result.current();
        });

        expect(errorMessageModule.getErrorMessage).toHaveBeenCalledWith({ status: 500 });
        expect(toast.error).toHaveBeenCalledWith('Błąd: problem');
        expect(toast.success).not.toHaveBeenCalled();
    });

    it('locks while request is in flight and unlocks after completion', async () => {
        let resolveUpdate: ((value: { data: { ok: true } }) => void) | null = null;
        const update = vitest.fn()
            .mockImplementationOnce(
                () => new Promise(resolve => {
                    resolveUpdate = resolve;
                })
            )
            .mockResolvedValue({ data: { ok: true } });
        const { result } = renderHook(() => useUpdateHandler({ id: 1 }, update, 'saved'));

        act(() => {
            void result.current();
            void result.current();
        });

        await waitFor(() => {
            expect(update).toHaveBeenCalledTimes(1);
        });

        (resolveUpdate as ((value: { data: { ok: true } }) => void) | null)?.({ data: { ok: true } });
        await waitFor(() => {
            expect(toast.success).toHaveBeenCalledWith('saved');
        });

        await act(async () => {
            await result.current();
        });

        expect(update).toHaveBeenCalledTimes(2);
    });
});
