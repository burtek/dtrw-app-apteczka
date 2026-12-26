import { ConfigProvider } from 'antd';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';

import App from './App.tsx';
import { AddStockModalProvider } from './context/addStockModal';
import { store } from './store/store.ts';
import { AppTokenBridge, getAppTheme } from './theme';

import './global.scss';


dayjs.extend(duration);

const root = document.getElementById('root');

// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
const isDarkMode = window.matchMedia?.('(prefers-color-scheme: dark)').matches;

if (root) {
    createRoot(root).render(
        <StrictMode>
            <Provider store={store}>
                <ConfigProvider theme={getAppTheme(isDarkMode)}>
                    <AddStockModalProvider>
                        <App />
                        <ToastContainer />
                    </AddStockModalProvider>
                    <AppTokenBridge />
                </ConfigProvider>
            </Provider>
        </StrictMode>
    );
}
