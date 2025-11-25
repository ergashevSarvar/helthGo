// src/telegram/routes/TelegramRoutes.jsx
import React, { lazy, Suspense, useEffect, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { isTelegramProfileComplete } from '../../utils/telegram';
import '../styles/telegram.css';

// Lazy loaded pages
const TelegramLogin = lazy(() => import('../pages/TelegramLogin'));
const TelegramDashboard = lazy(() => import('../pages/TelegramDashboard'));
const TelegramProfile = lazy(() => import('../pages/TelegramProfile'));
const TelegramBooking = lazy(() => import('../pages/TelegramBooking'));
const TelegramBookingAccept = lazy(() => import('../pages/TelegramBookingAccept'));
const TelegramBookingSuccess = lazy(() => import('../pages/TelegramBookingSuccess'));

// ---------------------------------------------------------
// 🔐 TELEGRAM PROTECTED ROUTE
// ---------------------------------------------------------
const TelegramProtectedRoute = ({ children, requireProfileComplete = false }) => {
    const isTelegramUser = localStorage.getItem('telegramUser');
    const token = localStorage.getItem('token');

    let userData = null;
    try {
        const stored = localStorage.getItem('userData');
        if (stored) {
            userData = JSON.parse(stored);
        }
    } catch (err) {
        console.warn('❗ userData parse error:', err);
    }

    // Not logged in → redirect
    if (!isTelegramUser || !token) {
        return <Navigate to="/telegram/login" replace />;
    }

    const profileComplete = isTelegramProfileComplete(userData);

    // Profile not filled → redirect to profile form
    if (requireProfileComplete && !profileComplete) {
        return <Navigate to="/telegram/profile" replace />;
    }

    return children;
};

// ---------------------------------------------------------
// ⏳ LOADING SCREEN (Suspense)
// ---------------------------------------------------------
const TelegramRouteFallback = () => {
    const style = useMemo(
        () => ({
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#f6f8ff',
            fontFamily: "'Inter', system-ui",
            fontSize: '18px',
            color: '#0f172a',
        }),
        []
    );
    return <div style={style}>Юкланмоқда...</div>;
};

// ---------------------------------------------------------
// 🔥 MAIN TELEGRAM ROUTER + WebApp INIT
// ---------------------------------------------------------
export default function TelegramRoutes() {
    useEffect(() => {
        const tg = window.Telegram?.WebApp;

        if (!tg) {
            console.warn("⚠ Telegram WebApp object not found (LOCAL mode)");
            return;
        }

        try {
            tg.ready();
            // tg.expand(); ❌ O'CHIRILADI — chizilgan Telegram header yo'qoladi
            tg.enableClosingConfirmation();

            // Telegram theme
            document.body.style.background = tg.themeParams.bg_color || "#ffffff";
            document.body.style.color = tg.themeParams.text_color || "#000000";

            // 🔥 SAFE AREA hisoblash (asosiy yechim)
            const safeTopRaw =
                (Number.isFinite(tg.safeAreaInsets?.top) && tg.safeAreaInsets.top) ||
                (Number.isFinite(tg.viewportStableHeight) &&
                    Number.isFinite(tg.viewportHeight) &&
                    tg.viewportStableHeight - tg.viewportHeight) ||
                0;
            const safeTop = Math.max(0, Math.min(80, safeTopRaw));

            document.documentElement.style.setProperty(
                "--tg-safe-top",
                `${safeTop}px`
            );

            // Back button
            tg.BackButton.show();
            tg.onEvent("backButtonClicked", () => {
                if (window.confirm("Dasturdan chiqishni tasdiqlaysizmi?")) {
                    tg.close();
                }
            });

        } catch (error) {
            console.error("Telegram init error:", error);
        }
    }, []);


    return (
        <div className="telegram-wrapper">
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
        </div>
    );
}
