import dayjs from 'dayjs';
import { useMemo } from 'react';

import { EXPIRATION_SOON_THRESHOLD_DAYS } from '../../constants';
import type { MedicineStock } from '../../store/medicine-stock.api';
import { useGetMedicineStocksQuery } from '../../store/medicine-stock.api';
import { useGetMedicineVariantsQuery } from '../../store/medicine-variant.api';
import { useGetMedicinesQuery } from '../../store/medicine.api';
import { getEffectiveExpirationDate } from '../main/effective-expiration';


function ExpirationSummary() {
    const { data: medicines } = useGetMedicinesQuery();
    const { data: medicineVariants } = useGetMedicineVariantsQuery();
    const { data: medicineStock } = useGetMedicineStocksQuery();

    const { expired, expiringSoon } = useMemo(
        () => {
            const result = (medicineStock ?? []).reduce<{ expired: MedicineStock[]; expiringSoon: MedicineStock[] }>(
                (acc, stock) => {
                    const { effectiveExpiration: expirationDate } = getEffectiveExpirationDate(
                        dayjs(stock.expirationDefault),
                        dayjs(stock.expirationOpened)
                    );

                    if (dayjs().isAfter(expirationDate)) {
                        acc.expired.push(stock);
                    } else if (expirationDate.diff(dayjs(), 'day') <= EXPIRATION_SOON_THRESHOLD_DAYS) {
                        acc.expiringSoon.push(stock);
                    }

                    return acc;
                },
                { expired: [], expiringSoon: [] }
            );

            result.expired.sort((a, b) => {
                const aExpiration = getEffectiveExpirationDate(dayjs(a.expirationDefault), dayjs(a.expirationOpened)).effectiveExpiration;
                const bExpiration = getEffectiveExpirationDate(dayjs(b.expirationDefault), dayjs(b.expirationOpened)).effectiveExpiration;
                return aExpiration.diff(bExpiration, 'day');
            });
            result.expiringSoon.sort((a, b) => {
                const aExpiration = getEffectiveExpirationDate(dayjs(a.expirationDefault), dayjs(a.expirationOpened)).effectiveExpiration;
                const bExpiration = getEffectiveExpirationDate(dayjs(b.expirationDefault), dayjs(b.expirationOpened)).effectiveExpiration;
                return aExpiration.diff(bExpiration, 'day');
            });

            return result;
        },
        [medicineStock]
    );

    const renderStockItem = (stock: MedicineStock) => {
        const variant = medicineVariants?.find(v => v.id === stock.medicineVariantId);
        const medicine = medicines?.find(m => m.id === variant?.medicineId);
        const { effectiveExpiration } = getEffectiveExpirationDate(
            dayjs(stock.expirationDefault),
            dayjs(stock.expirationOpened)
        );
        return (
            <li key={stock.id}>
                {medicine?.name} - {effectiveExpiration.format('YYYY-MM-DD')}
            </li>
        );
    };

    return (
        <div style={{ padding: '16px' }}>
            {expired.length
                ? (
                    <>
                        <h3>Przeterminowane</h3>
                        <ul>
                            {expired.map(renderStockItem)}
                        </ul>
                    </>
                )
                : null}
            {expiringSoon.length
                ? (
                    <>
                        <h3>Wkrótce przeterminowane</h3>
                        <ul>
                            {expiringSoon.map(renderStockItem)}
                        </ul>
                    </>
                )
                : null}
            {!(expired.length || expiringSoon.length)
                && <p>Brak przeterminowanych lub wkrótce przeterminowanych leków.</p>}
        </div>
    );
}
ExpirationSummary.displayName = 'ExpirationSummary';

export default ExpirationSummary;
