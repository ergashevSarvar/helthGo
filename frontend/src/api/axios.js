import axios from 'axios';
import i18n from '../i18n';

// Determine base URL based on environment
const getBaseURL = () => {
    // Check if running on localhost (local development) - PRIORITIZE THIS
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;

        // If on localhost, 127.0.0.1, or local IP, ALWAYS use local backend
        if (hostname === 'localhost' ||
            hostname === '127.0.0.1' ||
            hostname.startsWith('192.168.') ||
            hostname.startsWith('10.') ||
            hostname.startsWith('172.')) {
            console.log(`🔧 LOCAL DEVELOPMENT: Using ${hostname} backend`);
            return `http://${hostname}:8080`; // Use the current hostname for development
        }

        // Check if running in Telegram WebApp context (hostname might be telegram's domain)
        // In this case, use the production API
        if (hostname.includes('telegram') ||
            hostname.includes('t.me') ||
            hostname.includes('web.telegram.org') ||
            hostname.includes('tdesktop')) {
            console.log('Detected Telegram WebApp context, using production API');
            return 'https://mctac.uz';
        }
    }

    // Explicit API URL via env takes precedence
    if (process.env.REACT_APP_API_URL) {
        return process.env.REACT_APP_API_URL;
    }

    // In development mode, use local backend
    if (process.env.NODE_ENV === 'development') {
        // Local development: use localhost:8080
        return process.env.REACT_APP_DEV_API_URL || 'http://localhost:8080';
    }

    // Production: Use same origin (Nginx will proxy /api/ to backend)
    if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;

        // If accessing via external IP address, use same origin (Nginx will handle /api/ proxy)
        if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname) &&
            !hostname.startsWith('192.168.') &&
            !hostname.startsWith('10.') &&
            !hostname.startsWith('172.')) {
            // External IP address - use Nginx proxy at same origin
            return window.location.origin;
        }

        // If on mctac.uz domain, use same origin (Nginx will handle /api/ proxy)
        if (hostname === 'mctac.uz' || hostname === 'www.mctac.uz') {
            return window.location.origin;
        }

        // If on mermaid.uz domain, use same origin (Nginx will handle /api/ proxy)
        if (hostname === 'mermaid.uz' || hostname === 'www.mermaid.uz') {
            return window.location.origin;
        }

        // Fallback to same origin for any other domain/hostname
        return window.location.origin;
    }

    // Default fallback (non-browser contexts)
    return 'https://mctac.uz';
};

// Utility function to check if JWT token is expired
const isTokenExpired = (token) => {
    if (!token) return true;

    try {
        // Use a more robust decoding method to handle UTF-8 characters in the payload
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        const currentTime = Date.now() / 1000;
        // Add 60-second buffer to handle minor clock skew
        return payload.exp < (currentTime + 60);
    } catch (error) {
        console.error('Error decoding token:', error);
        return true; // If we can't parse it, consider it expired
    }
};

const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userData');
};

// REMOVED: clearExpiredToken() at top level to avoid logout on refresh if clock is slightly off
// clearExpiredToken();

// Debug: Log the API URL being used
const baseURL = getBaseURL();
console.log('=== API Configuration ===');
console.log('API Base URL:', baseURL);
console.log('Current hostname:', typeof window !== 'undefined' ? window.location.hostname : 'N/A');
console.log('Environment:', process.env.NODE_ENV);
console.log('REACT_APP_DEV_API_URL:', process.env.REACT_APP_DEV_API_URL);
console.log('REACT_APP_API_URL:', process.env.REACT_APP_API_URL);
console.log('========================');

const api = axios.create({
    baseURL: baseURL,
    // Do not set a global Content-Type; let axios choose per request
    withCredentials: false, // Set to false to match backend CORS config
    timeout: 60000, // 60 seconds timeout for all requests
});

// Add JWT token to every request
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');

    // If token exists but is expired (with buffer), clear it before making the request
    // This avoids making a request that we know will fail with 401
    if (token && isTokenExpired(token)) {
        console.warn('Token expired in request interceptor, clearing session');
        clearSession();
        // We return config; if the endpoint is public, it might still work.
        // If not, the server will return 401 and the response interceptor will handle redirect.
        return config;
    }

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    // Pass current UI language to backend
    config.headers['Accept-Language'] = i18n?.language || 'uz';
    // If sending FormData, ensure Content-Type is not forced to JSON
    if (config.data instanceof FormData) {
        if (config.headers && config.headers['Content-Type']) {
            delete config.headers['Content-Type'];
        }
    }
    return config;
});

// Detect HTML responses (e.g. SPA index.html or error page) to avoid "Unexpected token '<'"
const isHtmlResponse = (data) => {
    if (data == null) return false;
    const s = typeof data === 'string' ? data : (data && data.toString && data.toString());
    return typeof s === 'string' && s.trim().startsWith('<');
};

// Handle response: reject if server returned HTML instead of JSON
api.interceptors.response.use(
    (response) => {
        if (isHtmlResponse(response.data)) {
            const url = response.config?.baseURL && response.config?.url
                ? response.config.baseURL + response.config.url
                : response.config?.url || 'API';
            console.error(
                `Server returned HTML instead of JSON for ${url}. ` +
                'Check that the backend is running (e.g. port 8080) and that /api is proxied to the backend.'
            );
            return Promise.reject(
                new Error(
                    'Server returned HTML instead of JSON. Ensure the backend is running and the API URL is correct.'
                )
            );
        }
        return response;
    },
    (error) => {
        // If response body is HTML, clarify the error (avoids "Unexpected token '<'" in console)
        if (error.response && isHtmlResponse(error.response.data)) {
            error.message =
                'Server returned HTML instead of JSON. Ensure the backend is running and the API URL is correct.';
        } else if (error.message && error.message.includes("Unexpected token '<'")) {
            error.message =
                'Server returned HTML instead of JSON. Ensure the backend is running (e.g. port 8080) and the API URL is correct.';
        }
        // If we get 401 (Unauthorized), clear the expired/invalid token
        if (error.response && error.response.status === 401) {
            console.log('Token expired or invalid, clearing localStorage');

            // Check if we're in Telegram context
            const isTelegramUser = localStorage.getItem('telegramUser');
            const isTelegramPath = window.location.pathname.startsWith('/telegram');

            // Don't clear token for Telegram users on profile update - let the component handle it
            if (isTelegramUser || isTelegramPath) {
                console.log('Telegram user 401 error - letting component handle');
                return Promise.reject(error);
            }

            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('userData');

            // Only redirect to login if we're not already on the login page
            if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
