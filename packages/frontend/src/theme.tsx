import type { ThemeConfig } from 'antd';
import { theme } from 'antd';
import 'antd/es/theme/interface';
import { useEffect } from 'react';


declare module 'antd/es/theme/interface' {
    export interface AliasToken {
        medicineExpired: string;
        medicineExpiring: string;

        medicineInventoryFresh: string;
        medicineInventoryStale: string;
    }
}

export const getAppTheme = (isDark: boolean): ThemeConfig => ({
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
        medicineExpired: isDark ? '#c71717' : '#ff6666',
        medicineExpiring: isDark ? '#9b683f' : '#ffac69',
        medicineInventoryFresh: isDark ? '#117042' : '#57bb8a',
        medicineInventoryStale: isDark ? '#bd9008' : '#fff2cc'
    }
});

const useSetRootProperty = (name: string, value: string) => {
    useEffect(() => {
        const root = document.documentElement.style;
        root.setProperty(name, value);
    }, [name, value]);
};
export const AppTokenBridge = () => {
    const { token } = theme.useToken();

    useSetRootProperty('--app-color-medicine-expired', token.medicineExpired);
    useSetRootProperty('--app-color-medicine-expiring', token.medicineExpiring);

    return null;
};
AppTokenBridge.displayName = 'AppTokenBridge';
