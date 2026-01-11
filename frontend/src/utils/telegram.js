// Utility functions for Telegram Web App integration

export const isTelegramWebApp = () => {
    // Check if we're actually running inside Telegram WebApp
    return !!(
        window.Telegram && 
        window.Telegram.WebApp && 
        window.Telegram.WebApp.initData &&
        window.Telegram.WebApp.platform
    );
};

export const getTelegramWebApp = () => window.Telegram?.WebApp;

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
    let query = window.location.search;
    
    if (!query && window.location.hash) {
        const hash = window.location.hash;
        const questionIndex = hash.indexOf('?');
        if (questionIndex !== -1) {
            query = hash.substring(questionIndex);
        }
    }
    
    const urlParams = new URLSearchParams(query);
    return {
        phone: urlParams.get('phone'),
        telegram_id: urlParams.get('telegram_id')
    };
};

// Check if user came from Telegram bot (not WebApp)
export const isTelegramBotUser = () => {
    const urlParams = getUrlParams();
    const searchQuery = window.location.search || '';
    
    // Has Telegram parameters and came from Telegram context
    return !!(
        urlParams.phone && 
        urlParams.telegram_id && 
        (
            document.referrer.includes('telegram') || 
            searchQuery.includes('tgWebAppStartParam') ||
            searchQuery.includes('telegram_id') ||
            navigator.userAgent.includes('Telegram')
        )
    );
};

export const closeTelegramWebApp = () => {
    const webApp = getTelegramWebApp();
    if (webApp) {
        webApp.close();
        return true;
    }
    if (window.history.length > 1) {
        window.history.back();
        return false;
    }
    if (typeof window.close === 'function') {
        window.close();
    }
    return false;
};

let fullscreenCleanup = null;

const setFullscreenStyles = () => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.height = '100%';
    document.documentElement.style.backgroundColor = '#ffffff';
    document.documentElement.style.overscrollBehaviorY = 'contain';
    document.body.style.height = '100%';
    document.body.style.margin = '0';
    document.body.style.backgroundColor = '#ffffff';
    document.body.style.overscrollBehaviorY = 'contain';
    document.body.style.overscrollBehaviorX = 'none';
    document.body.style.touchAction = 'manipulation';
    const root = document.getElementById('root');
    if (root) {
        root.style.minHeight = '100%';
        root.style.height = '100%';
    }
};

const enforceFullscreen = (webApp) => {
    if (!webApp) return () => {};

    const ensureExpanded = (force = false) => {
        if (typeof webApp.expand === 'function' && (force || !webApp.isExpanded)) {
            webApp.expand();
        }
        if (typeof webApp.disableVerticalSwipes === 'function') {
            webApp.disableVerticalSwipes();
        }
        if ((force || !webApp.isExpanded) && typeof webApp.requestFullscreen === 'function') {
            try {
                webApp.requestFullscreen();
            } catch (e) {
                // requestFullscreen might not be supported everywhere
            }
        }
    };

    ensureExpanded();

    if (typeof webApp.onEvent === 'function' && typeof webApp.offEvent === 'function') {
        const handler = (event) => {
            if (!event?.isExpanded || event?.isStateStable === false) {
                ensureExpanded(true);
            }
        };
        webApp.onEvent('viewportChanged', handler);
        const offViewport = () => webApp.offEvent('viewportChanged', handler);

        const closingHandler = () => ensureExpanded(true);
        webApp.onEvent('themeChanged', closingHandler);
        return () => {
            offViewport();
            webApp.offEvent('themeChanged', closingHandler);
        };
    }

    if (typeof window !== 'undefined') {
        const resizeHandler = () => ensureExpanded(true);
        window.addEventListener('resize', resizeHandler);
        window.addEventListener('focus', resizeHandler);
        return () => {
            window.removeEventListener('resize', resizeHandler);
            window.removeEventListener('focus', resizeHandler);
        };
    }

    return () => {};
};

export const expandTelegramWebApp = () => {
    const webApp = getTelegramWebApp();
    if (!webApp) return;
    webApp.expand();
    webApp.ready();
    fullscreenCleanup?.();
    setFullscreenStyles();
    fullscreenCleanup = enforceFullscreen(webApp);
};

// Initialize Telegram WebApp
export const initTelegramWebApp = () => {
    const webApp = getTelegramWebApp();
    if (!webApp) {
        return false;
    }

    webApp.ready();
    webApp.expand();
    setFullscreenStyles();
    fullscreenCleanup?.();
    fullscreenCleanup = enforceFullscreen(webApp);

    // Keep Telegram confirmation dialog for close icon
    try {
        webApp.enableClosingConfirmation();
    } catch (e) {
        console.log('Closing confirmation not supported in this Telegram version');
    }

    // Set theme colors if supported
    try {
        webApp.setHeaderColor('#667eea');
        webApp.setBackgroundColor('#ffffff');
    } catch (e) {
        console.log('Theme colors not supported in this Telegram version');
    }

    if (typeof webApp.disableVerticalSwipes === 'function') {
        webApp.disableVerticalSwipes();
    }

    if (webApp.colorScheme === 'dark' && typeof document !== 'undefined') {
        document.body.classList.add('dark-theme');
    }

    console.log('Telegram WebApp initialized:', {
        user: webApp.initDataUnsafe?.user,
        platform: webApp.platform,
        version: webApp.version,
        initData: webApp.initData,
    });

    return true;
};

export const showTelegramAlert = (message) => {
    const webApp = getTelegramWebApp();
    if (webApp && webApp.showAlert) {
        webApp.showAlert(message);
    } else {
        window.alert(message);
    }
};

export const showTelegramConfirm = (message, callback) => {
    const webApp = getTelegramWebApp();
    if (webApp && webApp.showConfirm) {
        webApp.showConfirm(message, callback);
    } else {
        const result = window.confirm(message);
        callback(result);
    }
};

const isFilled = (value) => typeof value === 'string' && value.trim().length > 0;

export const isTelegramProfileComplete = (user) => {
    if (!user) {
        return false;
    }
    
    // Only check required fields: firstname, lastname, middlename, phone, gender
    // email and address are optional for Telegram users
    const requiredFields = ['firstname', 'lastname', 'middlename', 'phone', 'gender'];
    return requiredFields.every((field) => {
        const current = user[field];
        // Gender can be stored as non-string (e.g., numbers), so normalize to string
        return isFilled(typeof current === 'number' ? String(current) : current);
    });
};
