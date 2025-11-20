import { useEffect } from 'react';
import { expandTelegramWebApp, initTelegramWebApp, isTelegramWebApp } from '../../utils/telegram';

let telegramViewportInitialized = false;

const ensureTelegramViewport = () => {
    if (!isTelegramWebApp()) return;
    if (!telegramViewportInitialized) {
        telegramViewportInitialized = initTelegramWebApp() || telegramViewportInitialized;
    } else {
        expandTelegramWebApp();
    }
};

export default function useTelegramViewport() {
    useEffect(() => {
        if (!isTelegramWebApp() || typeof document === 'undefined') return;

        let raf = null;
        const trigger = () => {
            raf = requestAnimationFrame(() => ensureTelegramViewport());
        };

        trigger();
        const interval = setInterval(ensureTelegramViewport, 2000);

        const visibilityHandler = () => {
            if (document.visibilityState === 'visible') {
                ensureTelegramViewport();
            }
        };

        document.addEventListener('visibilitychange', visibilityHandler);

        return () => {
            if (raf) cancelAnimationFrame(raf);
            clearInterval(interval);
            document.removeEventListener('visibilitychange', visibilityHandler);
        };
    }, []);
}
