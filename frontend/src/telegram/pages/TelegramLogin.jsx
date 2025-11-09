// src/telegram/pages/TelegramLogin.jsx
import React, { useState, useEffect } from 'react';
import {
    Box, Typography, CircularProgress, Paper, Container
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { styled } from '@mui/material/styles';
import api from '../../api/axios';
import { isTelegramWebApp, getTelegramInitData, getUrlParams, initTelegramWebApp, isTelegramProfileComplete } from '../../utils/telegram';

const TelegramContainer = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing(2),
}));

const LoadingCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(4),
    borderRadius: '16px',
    textAlign: 'center',
    maxWidth: '400px',
    width: '100%',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
}));

export default function TelegramLogin() {
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState('Telegram orqali kirish...');
    const navigate = useNavigate();

    useEffect(() => {
        const handleTelegramAuth = async () => {
            try {
                // Initialize Telegram WebApp if available
                if (isTelegramWebApp()) {
                    initTelegramWebApp();
                }

                // Check if we have URL parameters from Telegram bot
                const urlParams = getUrlParams();
                
                if (!urlParams.phone || !urlParams.telegram_id) {
                    setStatus('Telegram ma\'lumotlari topilmadi');
                    toast.error('Telegram bot orqali kiring');
                    return;
                }

                setStatus('Foydalanuvchi ma\'lumotlari tekshirilmoqda...');

                // Get Telegram user data if available
                const telegramData = getTelegramInitData();
                const telegramUser = telegramData?.user;
                
                // Authenticate with backend
                const res = await api.post('/api/auth/telegram-login', {
                    phone: urlParams.phone,
                    telegramId: urlParams.telegram_id,
                    firstName: telegramUser?.first_name || '',
                    lastName: telegramUser?.last_name || ''
                });
                
                // Store token and user data
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', res.data.fullName || res.data.firstName || 'User');
                localStorage.setItem('telegramUser', 'true'); // Mark as Telegram user
                
                const userWasMissing = !res.data.user;
                const normalizedUser = res.data.user ? { ...res.data.user } : {
                    firstname: telegramUser?.first_name || '',
                    lastname: telegramUser?.last_name || '',
                    middlename: '',
                    phone: urlParams.phone || '',
                    email: '',
                    address: '',
                    gender: ''
                };
                
                localStorage.setItem('userData', JSON.stringify(normalizedUser));
                
                console.log('Telegram auth successful:', res.data);
                
                // Check if user needs to complete profile
                const needsProfile = !isTelegramProfileComplete(normalizedUser);
                
                if (needsProfile) {
                    setStatus(userWasMissing 
                        ? 'Yangi profil yaratildi. Ma\'lumotlarni to\'ldiring...' 
                        : 'Profil ma\'lumotlarini to\'ldiring...');
                    toast.success(userWasMissing 
                        ? 'Telegram orqali yangi foydalanuvchi yaratildi. Profil ma\'lumotlarini to\'ldiring.' 
                        : 'Telegram orqali muvaffaqiyatli kirish! Profil ma\'lumotlarini to\'ldiring.');
                    setTimeout(() => {
                        navigate('/telegram/profile');
                    }, 1000);
                } else {
                    setStatus('Muvaffaqiyatli! Dashboard ochilmoqda...');
                    toast.success('Telegram orqali muvaffaqiyatli kirish!');
                    setTimeout(() => {
                        navigate('/telegram/dashboard');
                    }, 1000);
                }
                
            } catch (err) {
                console.error('Telegram auth error:', err);
                setStatus('Xatolik yuz berdi');
                toast.error(err.response?.data?.message || 'Telegram orqali kirish xato');
            } finally {
                setLoading(false);
            }
        };
        
        handleTelegramAuth();
    }, [navigate]);

    return (
        <TelegramContainer>
            <LoadingCard elevation={3}>
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
                        🏥 Mermaid Clinics
                    </Typography>
                    <Typography variant="h6" color="text.secondary">
                        Telegram Web App
                    </Typography>
                </Box>

                {loading && (
                    <Box sx={{ mb: 3 }}>
                        <CircularProgress size={60} sx={{ mb: 2 }} />
                    </Box>
                )}

                <Typography variant="body1" sx={{ mb: 2 }}>
                    {status}
                </Typography>

                {!loading && (
                    <Typography variant="body2" color="text.secondary">
                        Agar muammo bo'lsa, botni qayta ishga tushiring
                    </Typography>
                )}
            </LoadingCard>

            <ToastContainer 
                position="top-center" 
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </TelegramContainer>
    );
}
