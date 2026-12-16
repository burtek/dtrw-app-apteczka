import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { useMemo } from 'react';


const hasProperty = <T extends string>(obj: unknown, property: T): obj is Record<T, unknown> => typeof obj === 'object' && !!obj && Object.hasOwn(obj, property);

export const getErrorMessage = (error: FetchBaseQueryError | SerializedError | undefined) => {
    if (!error) {
        return null;
    }
    if ('status' in error) {
        if (typeof error.status === 'number') {
            const message = hasProperty(error.data, 'message') && typeof error.data.message === 'string' ? error.data.message : undefined;
            return `${error.status}: ${message ?? JSON.stringify(error.data)}`;
        }
        if (typeof error.status === 'string') {
            return `${error.status}: ${JSON.stringify(error)}`;
        }
    } else {
        return [error.name, error.message].filter(Boolean).join(': ');
    }
    return error;
};

export const useErrorMessage = (error: FetchBaseQueryError | SerializedError | undefined) => useMemo(
    () => getErrorMessage(error),
    [error]
);
