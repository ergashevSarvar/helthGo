import { Routes, Route } from 'react-router-dom';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Profile from '../pages/Profile';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleProtectedRoute from '../components/RoleProtectedRoute';
import Courses from '../pages/Courses';
import TopCategories from '../pages/TopCategories';
import Categories from '../pages/Categories';
import LowCategories from '../pages/LowCategories';
import TelegramRoutes from '../telegram/routes/TelegramRoutes';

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
            <Route path="/top-categories" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <TopCategories />
                </RoleProtectedRoute>
            } />
            <Route path="/categories" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <Categories />
                </RoleProtectedRoute>
            } />
            <Route path="/low-categories" element={
                <RoleProtectedRoute roles={["superadmin", "admin"]}>
                    <LowCategories />
                </RoleProtectedRoute>
            } />
            {/* Telegram Bot Routes */}
            <Route path="/telegram/*" element={<TelegramRoutes />} />
            <Route path="/" element={<Login />} />
        </Routes>
    );
}
