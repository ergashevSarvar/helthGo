// src/telegram/routes/TelegramRoutes.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import TelegramLogin from '../pages/TelegramLogin';
import TelegramDashboard from '../pages/TelegramDashboard';
import TelegramProfile from '../pages/TelegramProfile';

// Protected Route for Telegram users
const TelegramProtectedRoute = ({ children }) => {
    const isTelegramUser = localStorage.getItem('telegramUser');
    const token = localStorage.getItem('token');
    
    if (!isTelegramUser || !token) {
        return <Navigate to="/telegram/login" replace />;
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
                    <TelegramProtectedRoute>
                        <TelegramDashboard />
                    </TelegramProtectedRoute>
                } 
            />
            <Route path="/" element={<Navigate to="/telegram/login" replace />} />
        </Routes>
    );
}
