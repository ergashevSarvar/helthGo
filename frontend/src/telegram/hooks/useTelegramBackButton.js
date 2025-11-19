// src/telegram/hooks/useTelegramBackButton.js
import { useEffect } from 'react';
import { getTelegramWebApp } from '../../utils/telegram';

export default function useTelegramBackButton(onBack, deps = []) {
    useEffect(() => {
        const webApp = getTelegramWebApp?.() || window.Telegram?.WebApp;
        if (!webApp || !webApp.BackButton) {
            return undefined;
        }

        const handler = () => {
            if (typeof onBack === 'function') {
                onBack();
            }
        };

        try {
            webApp.BackButton.show();
            webApp.BackButton.onClick(handler);
        } catch (error) {
            console.warn('Telegram BackButton not available', error);
        }

        return () => {
            try {
                webApp.BackButton.offClick(handler);
                webApp.BackButton.hide();
            } catch (error) {
                console.warn('Failed to reset Telegram BackButton', error);
            }
        };
    }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

