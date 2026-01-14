import { BrowserRouter as Router } from 'react-router-dom';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import AppRoutes from './routes/AppRoutes';
import BarcodeScanner from './components/BarcodeScanner';
import { ThemeProvider, useTheme } from './context/ThemeContext';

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

// Inner component to access theme context
function AppContent() {
    const { muiTheme } = useTheme();
    
    return (
        <MuiThemeProvider theme={muiTheme}>
            <Router>
                <ScrollHandler />
                <BarcodeScanner />
                <AppRoutes />
            </Router>
        </MuiThemeProvider>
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