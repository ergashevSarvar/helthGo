// src/telegram/routes/TelegramRoutes.jsx
import React, { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { isTelegramProfileComplete } from '../../utils/telegram';
import '../styles/telegram.css';

// Lazy pages
const TelegramLogin = lazy(() => import('../pages/TelegramLogin'));
const TelegramDashboard = lazy(() => import('../pages/TelegramDashboard'));
const TelegramProfile = lazy(() => import('../pages/TelegramProfile'));
const TelegramBooking = lazy(() => import('../pages/TelegramBooking'));
const TelegramBookingAccept = lazy(() => import('../pages/TelegramBookingAccept'));
const TelegramBookingSuccess = lazy(() => import('../pages/TelegramBookingSuccess'));

// Profile can be opened without token when state has phone+telegramId (deleted user flow)
const TelegramProfileRoute = () => {
  const location = useLocation();
  const state = location.state || {};
  const hasPhoneAndTelegramId = state.phone && state.telegramId;
  const token = localStorage.getItem('token');
  if (token) {
    return (
      <TelegramProtectedRoute redirectIfComplete>
        <TelegramProfile />
      </TelegramProtectedRoute>
    );
  }
  if (hasPhoneAndTelegramId) {
    return <TelegramProfile />;
  }
  return <Navigate to="/telegram/login" replace />;
};

// Protected Route
const TelegramProtectedRoute = ({ children, requireProfileComplete = false, redirectIfComplete = false }) => {
  const isTelegramUser = localStorage.getItem('telegramUser');
  const token = localStorage.getItem('token');
  let userData = null;

  try {
    const stored = localStorage.getItem('userData');
    if (stored) userData = JSON.parse(stored);
  } catch (e) {
    console.warn('userData parse error');
  }

  if (!isTelegramUser || !token) {
    return <Navigate to="/telegram/login" replace />;
  }

  // Agar login va fullname (firstname, lastname, middlename) to'liq bo'lsa va redirectIfComplete true bo'lsa, dashboard'ga o'tamiz
  if (redirectIfComplete && userData) {
    const hasLogin = userData.login && userData.login.trim();
    const hasFullName = userData.firstname && userData.firstname.trim() &&
                        userData.lastname && userData.lastname.trim() &&
                        userData.middlename && userData.middlename.trim();
    
    if (hasLogin && hasFullName) {
      return <Navigate to="/telegram/dashboard" replace />;
    }
  }

  // Agar requireProfileComplete true bo'lsa, lekin login va fullname to'liq bo'lsa, ruxsat beramiz
  if (requireProfileComplete) {
    const hasLogin = userData?.login && userData.login.trim();
    const hasFullName = userData?.firstname && userData.firstname.trim() &&
                        userData?.lastname && userData.lastname.trim() &&
                        userData?.middlename && userData.middlename.trim();
    
    // Agar login va fullname to'liq bo'lsa, dashboard'ga kirishga ruxsat beramiz
    if (hasLogin && hasFullName) {
      return children;
    }
    
    // Aks holda, isTelegramProfileComplete ni tekshiramiz
    if (!isTelegramProfileComplete(userData)) {
    return <Navigate to="/telegram/profile" replace />;
    }
  }

  return children;
};

// Loading fallback
const Loading = () => (
  <div style={{
    height: '100dvh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f6f8ff',
    fontSize: '18px',
    fontWeight: '600',
    color: '#4f46e5'
  }}>
    Юкланмоқда...
  </div>
);

export default function TelegramRoutes() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) {
      console.warn("Telegram WebApp yo‘q — brauzerda ochilgandir");
      return;
    }

    tg.ready();
    tg.expand(); // To‘liq ekran ochilishi

    // Safe area top hisoblash
    let safeTop = tg.safeAreaInsets?.top || 0;
    if (!safeTop && tg.viewportStableHeight && tg.viewportHeight) {
      const diff = tg.viewportStableHeight - tg.viewportHeight;
      if (diff > 0 && diff < 150) safeTop = diff;
    }
    if (!safeTop) safeTop = 44; // fallback

    document.documentElement.style.setProperty('--tg-safe-top', `${safeTop}px`);

    // BackButton logikasi – faqat login sahifasidan tashqari
    const showBackButton = location.pathname !== '/telegram/login' && location.pathname !== '/telegram/';
    
    if (showBackButton) {
      tg.BackButton.show();
      tg.BackButton.onClick(() => {
        if (window.history.length > 1) {
          navigate(-1);
        } else {
          tg.close(); // Agar orqaga yo‘l bo‘lmasa – WebAppni yopish
        }
      });
    } else {
      tg.BackButton.hide();
    }

    // Sahifa o‘zgarganda BackButton yangilansin
    return () => {
      tg.BackButton.hide();
    };
  }, [location.pathname, navigate]);

  return (
    <div className="telegram-wrapper">
      {/* Safe area uchun joy ajratish */}
      <div style={{ height: 'var(--tg-top, 44px)', flexShrink: 0 }} />

      <div className="telegram-page">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/login" element={<TelegramLogin />} />

            <Route path="/profile" element={<TelegramProfileRoute />} />

            <Route
              path="/dashboard"
              element={
                <TelegramProtectedRoute>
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
            <Route path="*" element={<Navigate to="/telegram/dashboard" replace />} />
          </Routes>
        </Suspense>
      </div>
    </div>
  );
}