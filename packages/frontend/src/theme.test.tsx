import { render } from '@testing-library/react';
import { ConfigProvider } from 'antd';

import { AppTokenBridge, getAppTheme } from './theme';


describe('theme', () => {
    it.each([false, true])('should have a valid theme', isDarkMode => {
        const theme = getAppTheme(isDarkMode);

        expect(theme).toHaveProperty('algorithm');
        expect(theme).toHaveProperty('token');
        expect(theme.token).toHaveProperty('medicineExpired');
        expect(theme.token).toHaveProperty('medicineExpiring');
        expect(theme.token).toHaveProperty('medicineInventoryFresh');
        expect(theme.token).toHaveProperty('medicineInventoryStale');
    });

    it('AppTokenBridge should set root properties', () => {
        render(<AppTokenBridge />, { wrapper: ({ children }) => <ConfigProvider theme={getAppTheme(false)}>{children}</ConfigProvider> });

        ['--app-color-medicine-expired', '--app-color-medicine-expiring'].forEach(prop => {
            expect(document.documentElement.style.getPropertyValue(prop)).toBeTruthy();
        });
    });
});
