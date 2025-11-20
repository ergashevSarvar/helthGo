// src/telegram/routes/TelegramRoutes.jsx
import React, { lazy, Suspense, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { isTelegramProfileComplete } from '../../utils/telegram';

const TelegramLogin = lazy(() => import('../pages/TelegramLogin'));
const TelegramDashboard = lazy(() => import('../pages/TelegramDashboard'));
const TelegramProfile = lazy(() => import('../pages/TelegramProfile'));
const TelegramBooking = lazy(() => import('../pages/TelegramBooking'));
const TelegramBookingAccept = lazy(() => import('../pages/TelegramBookingAccept'));
const TelegramBookingSuccess = lazy(() => import('../pages/TelegramBookingSuccess'));

// Protected Route for Telegram users
const TelegramProtectedRoute = ({ children, requireProfileComplete = false }) => {
    const isTelegramUser = localStorage.getItem('telegramUser');
    const token = localStorage.getItem('token');
    let userData = null;
    
    try {
        const stored = localStorage.getItem('userData');
        if (stored) {
            userData = JSON.parse(stored);
        }
    } catch (e) {
        console.warn('Failed to parse userData from localStorage', e);
    }
    
    if (!isTelegramUser || !token) {
        return <Navigate to="/telegram/login" replace />;
    }

    const profileComplete = isTelegramProfileComplete(userData);
    
    if (requireProfileComplete && !profileComplete) {
        return <Navigate to="/telegram/profile" replace />;
    }
    
    return children;
};

const TelegramRouteFallback = () => {
    const styles = useMemo(
        () => ({
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
            color: '#0f172a',
            background: 'linear-gradient(180deg, #f7f8ff 0%, #f3f6ff 30%, #ffffff 100%)',
        }),
        []
    );
    return (
        <div style={styles}>
            <span>Тизим юкланмоқда...</span>
        </div>
    );
};

export default function TelegramRoutes() {
    return (
        <Suspense fallback={<TelegramRouteFallback />}>
            <Routes>
            <Route path="/login" element={<TelegramLogin />} />
            <Route 
                path="/profile" 
                element={
                    <TelegramProtectedRoute>
                        <TelegramProfile />
                    </TelegramProtectedRoute>
                } 
            />
            <Route 
                path="/dashboard" 
                element={
                    <TelegramProtectedRoute requireProfileComplete>
                        <TelegramDashboard />
                    </TelegramProtectedRoute>
                } 
            />
            <Route
                path="/booking"
                element={
                    <TelegramProtectedRoute requireProfileComplete>
                        <TelegramBooking />
                    </TelegramProtectedRoute>
                }
            />
            <Route
                path="/booking/accept"
                element={
                    <TelegramProtectedRoute requireProfileComplete>
                        <TelegramBookingAccept />
                    </TelegramProtectedRoute>
                }
            />
            <Route
                path="/booking/success"
                element={
                    <TelegramProtectedRoute requireProfileComplete>
                        <TelegramBookingSuccess />
                    </TelegramProtectedRoute>
                }
            />
            <Route path="/" element={<Navigate to="/telegram/login" replace />} />
        </Routes>
        </Suspense>
    );
}
