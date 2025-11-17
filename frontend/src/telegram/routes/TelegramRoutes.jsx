// src/telegram/routes/TelegramRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TelegramLogin from '../pages/TelegramLogin';
import TelegramDashboard from '../pages/TelegramDashboard';
import TelegramProfile from '../pages/TelegramProfile';
import TelegramBooking from '../pages/TelegramBooking';
import TelegramBookingAccept from '../pages/TelegramBookingAccept';
import TelegramBookingSuccess from '../pages/TelegramBookingSuccess';
import { isTelegramProfileComplete } from '../../utils/telegram';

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
    );
}
