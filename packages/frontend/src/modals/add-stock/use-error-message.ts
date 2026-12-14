import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { useMemo } from 'react';


export const useErrorMessage = (error: FetchBaseQueryError | SerializedError | undefined) => useMemo(() => {
    if (!error) {
        return null;
    }
    if ('status' in error) {
        if (typeof error.status === 'number') {
            return `${error.status}: ${JSON.stringify(error.data)}`;
        }
        if (typeof error.status === 'string') {
            return `${error.status}: ${JSON.stringify(error)}`;
        }
    } else {
        return [error.name, error.message].filter(Boolean).join(': ');
    }
    return null;
}, [error]);
