// med/frontend/src/telegram/routes/TelegramRoutes.jsx
import React, { lazy, Suspense, useEffect, useMemo } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { isTelegramProfileComplete } from "../../utils/telegram";
import TelegramLayout from "../components/TelegramLayout";

// Lazy loaded pages
const TelegramLogin = lazy(() => import("../pages/TelegramLogin"));
const TelegramDashboard = lazy(() => import("../pages/TelegramDashboard"));
const TelegramProfile = lazy(() => import("../pages/TelegramProfile"));
const TelegramBooking = lazy(() => import("../pages/TelegramBooking"));
const TelegramBookingAccept = lazy(() => import("../pages/TelegramBookingAccept"));
const TelegramBookingSuccess = lazy(() => import("../pages/TelegramBookingSuccess"));


// ---------------------------------------------------------
// 🔐 PROTECTED ROUTE
// ---------------------------------------------------------
const TelegramProtectedRoute = ({ children, requireProfileComplete = false }) => {
    const isTelegramUser = localStorage.getItem("telegramUser");
    const token = localStorage.getItem("token");

    let userData = null;
    try {
        const stored = localStorage.getItem("userData");
        if (stored) userData = JSON.parse(stored);
    } catch (e) {
        console.warn("userData parse error:", e);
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


// ---------------------------------------------------------
// ⏳ CUSTOM LOADING FALLBACK (YOUR LOADER HERE)
// ---------------------------------------------------------
const TelegramRouteFallback = () => {
    const style = useMemo(
        () => ({
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0f172a",
        }),
        []
    );

    return (
        <div style={style}>
            {/* → LOADER (YOU CAN CHANGE THIS GIF/PNG/SVG) */}
            <img src="/loader.png" width="80" height="80" alt="loading..." />
        </div>
    );
};


// ---------------------------------------------------------
// 🔥 MAIN ROUTER + TELEGRAM INIT + SAFE AREA
// ---------------------------------------------------------
export default function TelegramRoutes() {
    useEffect(() => {
        const tg = window.Telegram?.WebApp;

        if (!tg) {
            console.warn("⚠ Telegram WebApp object not found (local mode)");
            return;
        }

        try {
            tg.ready();            // removes Telegram default loader
            tg.expand();           // fullscreen
            tg.enableClosingConfirmation();

            // Theme vars
            document.documentElement.style.setProperty(
                "--tg-bg",
                tg.themeParams.bg_color || "#ffffff"
            );
            document.documentElement.style.setProperty(
                "--tg-text",
                tg.themeParams.text_color || "#000000"
            );

            document.body.style.background = "var(--tg-bg)";
            document.body.style.color = "var(--tg-text)";

            // Safe area
            const topInset = tg.safeAreaInsets?.top || 0;
            const bottomInset = tg.safeAreaInsets?.bottom || 0;

            document.body.style.paddingTop = `calc(env(safe-area-inset-top) + ${topInset}px)`;
            document.body.style.paddingBottom = `calc(env(safe-area-inset-bottom) + ${bottomInset}px)`;

            // Back button
            tg.BackButton.show();
            tg.onEvent("backButtonClicked", () => {
                if (window.confirm("Dasturdan chiqishni tasdiqlaysizmi?")) {
                    tg.close();
                }
            });

        } catch (err) {
            console.error("Telegram init error:", err);
        }
    }, []);

    return (
        <Suspense fallback={<TelegramRouteFallback />}>
            <Routes>

                <Route
                    path="/login"
                    element={
                        <TelegramLayout>
                            <TelegramLogin />
                        </TelegramLayout>
                    }
                />

                <Route
                    path="/profile"
                    element={
                        <TelegramProtectedRoute>
                            <TelegramLayout>
                                <TelegramProfile />
                            </TelegramLayout>
                        </TelegramProtectedRoute>
                    }
                />

                <Route
                    path="/dashboard"
                    element={
                        <TelegramProtectedRoute requireProfileComplete>
                            <TelegramLayout>
                                <TelegramDashboard />
                            </TelegramLayout>
                        </TelegramProtectedRoute>
                    }
                />

                <Route
                    path="/booking"
                    element={
                        <TelegramProtectedRoute requireProfileComplete>
                            <TelegramLayout>
                                <TelegramBooking />
                            </TelegramLayout>
                        </TelegramProtectedRoute>
                    }
                />

                <Route
                    path="/booking/accept"
                    element={
                        <TelegramProtectedRoute requireProfileComplete>
                            <TelegramLayout>
                                <TelegramBookingAccept />
                            </TelegramLayout>
                        </TelegramProtectedRoute>
                    }
                />

                <Route
                    path="/booking/success"
                    element={
                        <TelegramProtectedRoute requireProfileComplete>
                            <TelegramLayout>
                                <TelegramBookingSuccess />
                            </TelegramLayout>
                        </TelegramProtectedRoute>
                    }
                />

                <Route path="/" element={<Navigate to="/telegram/login" replace />} />

            </Routes>
        </Suspense>
    );
}
