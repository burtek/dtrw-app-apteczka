import type { Dayjs } from 'dayjs';


export function getEffectiveExpirationDate(
    expirationDefault: Dayjs,
    expirationOpened: Dayjs | null
): { effectiveExpiration: Dayjs; isUsingShorterDate: boolean } {
    if (expirationOpened?.isBefore(expirationDefault)) {
        return { effectiveExpiration: expirationOpened, isUsingShorterDate: true };
    }

    return { effectiveExpiration: expirationDefault, isUsingShorterDate: false };
}
