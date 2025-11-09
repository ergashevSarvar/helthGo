// Utility functions for Telegram Web App integration

export const isTelegramWebApp = () => {
    return window.Telegram && window.Telegram.WebApp;
};

export const getTelegramWebApp = () => {
    return window.Telegram?.WebApp;
};

export const getTelegramInitData = () => {
    const webApp = getTelegramWebApp();
    if (!webApp) return null;
    
    return {
        initData: webApp.initData,
        initDataUnsafe: webApp.initDataUnsafe,
        user: webApp.initDataUnsafe?.user,
        startParam: webApp.initDataUnsafe?.start_parameter
    };
};

export const getUrlParams = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return {
        phone: urlParams.get('phone'),
        telegram_id: urlParams.get('telegram_id')
    };
};

export const closeTelegramWebApp = () => {
    const webApp = getTelegramWebApp();
    if (webApp) {
        webApp.close();
    }
};

export const expandTelegramWebApp = () => {
    const webApp = getTelegramWebApp();
    if (webApp) {
        webApp.expand();
    }
};
