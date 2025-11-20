import React, { lazy, Suspense, useEffect, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { isTelegramProfileComplete } from '../../utils/telegram';

// Lazy pages
const TelegramLogin = lazy(() => import('../pages/TelegramLogin'));
const TelegramDashboard = lazy(() => import('../pages/TelegramDashboard'));
const TelegramProfile = lazy(() => import('../pages/TelegramProfile'));
const TelegramBooking = lazy(() => import('../pages/TelegramBooking'));
const TelegramBookingAccept = lazy(() => import('../pages/TelegramBookingAccept'));
const TelegramBookingSuccess = lazy(() => import('../pages/TelegramBookingSuccess'));

// -------------------------
// ⚙️ TELEGRAM PROTECTED ROUTE
// -------------------------
const TelegramProtectedRoute = ({ children, requireProfileComplete = false }) => {
    const isTelegramUser = localStorage.getItem('telegramUser');
    const token = localStorage.getItem('token');

    let userData = null;
    const stored = localStorage.getItem('userData');

    if (stored) {
        try {
            userData = JSON.parse(stored);
        } catch (e) {
            console.warn("Failed to parse userData", e);
        }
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

// -------------------------
// ⏳ LOADING SCREEN
// -------------------------
const TelegramRouteFallback = () => {
    const styles = useMemo(
        () => ({
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'Inter', system-ui",
            color: '#0f172a',
            background: '#f6f8ff',
        }),
        []
    );

    return <div style={styles}>Юкланмоқда...</div>;
};

// -------------------------
// 🔥 **MAIN ROUTE COMPONENT WITH TELEGRAM INIT**
// -------------------------
export default function TelegramRoutes() {
    useEffect(() => {
        // --------------------------------------------------------------------
        // 🟢 Telegram WebApp INIT — this MUST be here (not App.js)
        // --------------------------------------------------------------------
        const tg = window.Telegram.WebApp;

        try {
            tg.ready();
            tg.expand();                  // Fullscreen
            tg.enableClosingConfirmation(); // "Yopsang ma'lumotlar o‘chadi"

            // Auto theme
            document.body.style.background = tg.themeParams.bg_color;
            document.body.style.color = tg.themeParams.text_color;

            // Back button
            tg.BackButton.show();
            tg.onEvent("backButtonClicked", () => {
                if (window.confirm("Rostdan yopmoқchimisiz?")) {
                    tg.close();
                }
            });

        } catch (e) {
            console.warn("Telegram WebApp unavailable (LOCAL MODE)", e);
        }
    }, []);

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
