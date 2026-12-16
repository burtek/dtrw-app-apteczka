export const getOr = <T, F extends T>(fallback: F) => (data: T | undefined): T => (data === undefined ? fallback : data);
