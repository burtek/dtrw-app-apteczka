import { useCallback, useRef } from 'react';
import { toast } from 'react-toastify';

import { getErrorMessage } from '../../utils/use-error-message';


export const useUpdateHandler = <Item, Result, Error>(
    draft: Item,
    update: (data: Item) => Promise<{ data: Result; error?: undefined } | { data?: undefined; error: Error }>,
    successMessage: string
) => {
    const inFlightLockRef = useRef(false);

    return useCallback(async () => {
        if (inFlightLockRef.current) {
            return;
        }

        inFlightLockRef.current = true;

        const result = await update(draft); // never throws unless .unwrap()'ed
        if (result.error) {
            toast.error(`Błąd: ${getErrorMessage(result.error)}`);
        } else {
            toast.success(successMessage);
        }

        // eslint-disable-next-line require-atomic-updates -- inFlightLockRef reference is stable
        inFlightLockRef.current = false;
    }, [draft, successMessage, update]);
};
