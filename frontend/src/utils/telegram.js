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

export const expandTelegramWebApp = () => {
    const webApp = getTelegramWebApp();
    if (webApp) {
        webApp.expand();
        webApp.ready(); // Tell Telegram the WebApp is ready
    }
};

// Initialize Telegram WebApp
export const initTelegramWebApp = () => {
    const webApp = getTelegramWebApp();
    if (webApp) {
        webApp.ready();
        webApp.expand();
        
        // Set theme colors
        try {
            webApp.setHeaderColor('#667eea');
            webApp.setBackgroundColor('#ffffff');
        } catch (e) {
            console.log('Theme colors not supported in this Telegram version');
        }
        
        // Custom Uzbek closing confirmation
        try {
            // Add custom beforeunload event for Uzbek warning
            window.addEventListener('beforeunload', (event) => {
                // This message will be shown in the user's browser language, not our custom text
                // But we can at least try to set a custom message
                const message = "O'zgarishlar saqlanmagan bo'lishi mumkin. Chiqishni xohlaysizmi?";
                event.preventDefault();
                event.returnValue = message; // For older browsers
                return message; // For modern browsers
            });
            
            // Also enable Telegram's built-in confirmation as backup
            webApp.enableClosingConfirmation();
        } catch (e) {
            console.log('Closing confirmation not supported in this Telegram version');
        }
        
        // Set theme
        if (webApp.colorScheme === 'dark') {
            document.body.classList.add('dark-theme');
        }
        
        console.log('Telegram WebApp initialized:', {
            user: webApp.initDataUnsafe?.user,
            platform: webApp.platform,
            version: webApp.version,
            initData: webApp.initData
        });
        
        return true;
    }
    return false;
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
    
    const requiredFields = ['firstname', 'lastname', 'phone', 'email', 'address', 'gender'];
    return requiredFields.every((field) => {
        const current = user[field];
        // Gender can be stored as non-string (e.g., numbers), so normalize to string
        return isFilled(typeof current === 'number' ? String(current) : current);
    });
};
