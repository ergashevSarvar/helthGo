import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Profile from '../pages/Profile';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import Courses from '../pages/Courses';
import TelegramRoutes from '../telegram/routes/TelegramRoutes';
import TelegramLogin from '../pages/TelegramLogin';

export default function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={
                <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />
            <Route path="/profile" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
            } />
            <Route path="/courses" element={
                <RoleProtectedRoute roles={["admin", "manager"]}>
                    <Courses />
                </RoleProtectedRoute>
            } />
            {/* Telegram Bot Routes */}
            <Route path="/telegram/*" element={<TelegramRoutes />} />
            <Route path="/telegram-login" element={<TelegramLogin />} />
            <Route path="/" element={<Login />} />
        </Routes>
    );
}
