import { BrowserRouter as Router } from 'react-router-dom';
import { useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppRoutes from './routes/AppRoutes';
import BarcodeScanner from './components/BarcodeScanner';
import { ThemeProvider, useTheme } from './context/ThemeContext';

// Component to handle automatic logout after 24 hours of inactivity
function InactivityHandler() {
    const location = useLocation();
    const timeoutRef = useRef(null);
    const INACTIVITY_TIMEOUT = 24 * 60 * 60 * 1000; // 24 soat (24 hours)

    const handleLogout = useCallback(() => {
        const token = localStorage.getItem('token');
        if (!token) return; // Already logged out

        console.log('Logging out due to inactivity');
        localStorage.clear();
        window.location.href = '/login';
    }, []);

    const resetTimer = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Only set timer if we're not on the login page and we have a token
        const isLoginPage = location.pathname === '/login' || location.pathname === '/';
        const hasToken = !!localStorage.getItem('token');

        if (!isLoginPage && hasToken) {
            timeoutRef.current = setTimeout(handleLogout, INACTIVITY_TIMEOUT);
        }
    }, [handleLogout, location.pathname, INACTIVITY_TIMEOUT]);

    useEffect(() => {
        const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];

        const handleUserActivity = () => {
            resetTimer();
        };

        events.forEach(event => {
            window.addEventListener(event, handleUserActivity);
        });

        // Initial timer setup
        resetTimer();

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            events.forEach(event => {
                window.removeEventListener(event, handleUserActivity);
            });
        };
    }, [resetTimer, location.pathname]);

    return null;
}

// Component to handle scroll restoration when leaving Login page
function ScrollHandler() {
    const location = useLocation();

    useEffect(() => {
        // When not on login page, ensure scroll is enabled
        if (location.pathname !== '/login') {
            const isMobile = window.innerWidth < 960;

            // Always allow scrolling on mobile
            if (isMobile) {
                document.body.style.overflow = 'auto';
                document.documentElement.style.overflow = 'auto';
            } else {
                // On desktop, allow scrolling (content will determine if needed)
                document.body.style.overflow = 'auto';
                document.documentElement.style.overflow = 'auto';
            }

            // Handle window resize
            const handleResize = () => {
                document.body.style.overflow = 'auto';
                document.documentElement.style.overflow = 'auto';
            };

            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
            };
        }
    }, [location.pathname]);

    return null;
}

// Initialize QueryClient
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false, // Don't refetch on window focus
            staleTime: 5 * 60 * 1000, // 5 minutes by default
        },
    },
});

// Inner component to access theme context
function AppContent() {
    const { muiTheme } = useTheme();

    return (
        <QueryClientProvider client={queryClient}>
            <MuiThemeProvider theme={muiTheme}>
                <Router>
                    <InactivityHandler />
                    <ScrollHandler />
                    <BarcodeScanner />
                    <AppRoutes />
                </Router>
            </MuiThemeProvider>
        </QueryClientProvider>
    );
}

function App() {
    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}

export default App;