// src/telegram/routes/TelegramRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TelegramLogin from '../pages/TelegramLogin';
import TelegramDashboard from '../pages/TelegramDashboard';
import TelegramProfile from '../pages/TelegramProfile';

const isProfileComplete = (user) => {
    if (!user) return false;
    const first = user.firstname?.trim();
    const last = user.lastname?.trim();
    return Boolean(first && last);
};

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

    if (requireProfileComplete && !isProfileComplete(userData)) {
        return <Navigate to="/telegram/profile" replace />;
    }
    
    return children;
};

export default function TelegramRoutes() {
    return (
        // TEST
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
            <Route path="/" element={<Navigate to="/telegram/login" replace />} />
        </Routes>
    );
}
