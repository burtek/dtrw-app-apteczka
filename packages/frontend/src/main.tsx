import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';

import App from './App.tsx';
import { AddStockModalProvider } from './context/addStockModal';
import { store } from './store/store.ts';
import './global.scss';


dayjs.extend(duration);

const root = document.getElementById('root');

if (root) {
    createRoot(root).render(
        <StrictMode>
            <Provider store={store}>
                <AddStockModalProvider>
                    <App />
                    <ToastContainer />
                </AddStockModalProvider>
            </Provider>
        </StrictMode>
    );
}
