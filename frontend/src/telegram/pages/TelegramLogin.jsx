// src/telegram/pages/TelegramLogin.jsx
import React, { useState, useEffect } from 'react';
import {
    Box, Typography, CircularProgress, Paper
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { styled } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import api from '../../api/axios';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import useTelegramViewport from '../hooks/useTelegramViewport';
import { getTelegramLang } from '../utils/language';
import { getTelegramInitData, getUrlParams, isTelegramProfileComplete } from '../../utils/telegram';

const TelegramContainer = styled(Box)(({ theme }) => ({
    minHeight: '100dvh',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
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

let telegramPrefetchStarted = false;
const prefetchTelegramScreens = () => {
    if (telegramPrefetchStarted || typeof window === 'undefined') {
        return;
    }
    telegramPrefetchStarted = true;
    const loadScreens = () =>
        Promise.all([
            import('./TelegramDashboard'),
            import('./TelegramProfile'),
            import('./TelegramBooking'),
            import('./TelegramBookingAccept'),
            import('./TelegramBookingSuccess'),
        ]).catch(() => undefined);

    if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => loadScreens());
    } else {
        setTimeout(() => loadScreens(), 800);
    }
};

const StatusKeys = {
    CONNECTING: 'tg_status_connecting',
    MISSING_PARAMS: 'tg_status_missing_params',
    CHECKING: 'tg_status_checking_user',
    PROFILE_NEW: 'tg_status_profile_new',
    PROFILE_INCOMPLETE: 'tg_status_profile_incomplete',
    SUCCESS: 'tg_status_success',
    ERROR: 'tg_status_error',
};

export default function TelegramLogin() {
    const { i18n, t } = useTranslation();
    const [loading, setLoading] = useState(true);
    const [statusKey, setStatusKey] = useState(StatusKeys.CONNECTING);
    const navigate = useNavigate();
    const statusText = t(statusKey);
    useTelegramViewport();

    useEffect(() => {
        prefetchTelegramScreens();
        const handleTelegramAuth = async () => {
            try {
                setStatusKey(StatusKeys.CONNECTING);

                const urlParams = getUrlParams();

                if (!urlParams.phone || !urlParams.telegram_id) {
                    setStatusKey(StatusKeys.MISSING_PARAMS);
                    toast.error(t('tg_toast_missing_params'));
                    return;
                }

                setStatusKey(StatusKeys.CHECKING);

                const telegramData = getTelegramInitData();
                const telegramUser = telegramData?.user;

                const res = await api.post('/api/auth/telegram-login', {
                    phone: urlParams.phone,
                    telegramId: urlParams.telegram_id,
                    firstName: telegramUser?.first_name || '',
                    lastName: telegramUser?.last_name || ''
                });

                console.log('=== Telegram Auth Response ===');
                console.log('Full response:', res.data);
                console.log('Token:', res.data.token?.substring(0, 50) + '...');
                console.log('User from backend:', res.data.user);

                // User was deleted (isDeleted=1) — redirect to profile to complete/reactivate, no token
                if (res.data.profileRequired === true) {
                    setStatusKey(StatusKeys.PROFILE_INCOMPLETE);
                    // Clear any stale local storage so TelegramProfile treats it as a new profile completion
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    localStorage.removeItem('userData');
                    localStorage.removeItem('telegramUser');

                    toast.info(t('tg_fill_profile'));
                    setTimeout(() => {
                        navigate('/telegram/profile', {
                            state: {
                                phone: urlParams.phone,
                                telegramId: urlParams.telegram_id,
                                profileRequired: true,
                                firstName: telegramUser?.first_name || '',
                                lastName: telegramUser?.last_name || ''
                            }
                        });
                    }, 800);
                    return;
                }

                localStorage.setItem('token', res.data.token);
                localStorage.setItem('user', res.data.fullName || res.data.firstName || 'User');
                localStorage.setItem('telegramUser', 'true');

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
                // Custom event yuborish - ThemeContext'ga signal
                window.dispatchEvent(new Event('userDataUpdated'));

                console.log('=== Normalized User ===');
                console.log('userWasMissing:', userWasMissing);
                console.log('normalizedUser:', normalizedUser);
                console.log('Has login:', normalizedUser.login);
                console.log('Has firstname:', normalizedUser.firstname);
                console.log('Has lastname:', normalizedUser.lastname);
                console.log('Has middlename:', normalizedUser.middlename);
                console.log('Has gender:', normalizedUser.gender);

                // Agar bazada user mavjud bo'lsa va login va fullname (firstname, lastname, middlename) to'liq bo'lsa, darhol dashboard'ga o'tamiz
                const hasLogin = normalizedUser.login && normalizedUser.login.trim();
                const hasFullName = normalizedUser.firstname && normalizedUser.firstname.trim() &&
                    normalizedUser.lastname && normalizedUser.lastname.trim() &&
                    normalizedUser.middlename && normalizedUser.middlename.trim();

                if (hasLogin && hasFullName && !userWasMissing) {
                    // Bazada user mavjud, login va fullname to'liq - darhol dashboard'ga o'tamiz
                    setStatusKey(StatusKeys.SUCCESS);
                    toast.success(t('tg_toast_success'));
                    setTimeout(() => {
                        navigate('/telegram/dashboard');
                    }, 500);
                } else {
                    // Profil to'liq emas yoki yangi user - profil sahifasiga yuboramiz
                    const needsProfile = !isTelegramProfileComplete(normalizedUser);

                    if (needsProfile) {
                        if (userWasMissing) {
                            setStatusKey(StatusKeys.PROFILE_NEW);
                            toast.success(t('tg_toast_profile_new'));
                        } else {
                            setStatusKey(StatusKeys.PROFILE_INCOMPLETE);
                            toast.success(t('tg_toast_profile_incomplete'));
                        }
                        setTimeout(() => {
                            navigate('/telegram/profile');
                        }, 1000);
                    } else {
                        setStatusKey(StatusKeys.SUCCESS);
                        toast.success(t('tg_toast_success'));
                        setTimeout(() => {
                            navigate('/telegram/dashboard');
                        }, 1000);
                    }
                }

            } catch (err) {
                console.error('Telegram auth error:', err);
                setStatusKey(StatusKeys.ERROR);
                toast.error(err.response?.data?.message || t('tg_toast_error'));
            } finally {
                setLoading(false);
            }
        };

        handleTelegramAuth();
    }, [navigate]);

    return (
        <TelegramContainer>
            <LoadingCard elevation={3}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                    <TelegramLanguageToggle ariaLabel={t('tg_toggle_label')} />
                </Box>
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
                        {t('tg_brand_title')}
                    </Typography>
                    <Typography variant="h6" color="text.secondary">
                        {t('tg_subtitle')}
                    </Typography>
                </Box>

                {loading && (
                    <Box sx={{ mb: 3 }}>
                        <CircularProgress size={60} sx={{ mb: 2 }} />
                    </Box>
                )}

                <Typography variant="body1" sx={{ mb: 2 }}>
                    {statusText}
                </Typography>

                {!loading && (
                    <Typography variant="body2" color="text.secondary">
                        {t('tg_instruction')}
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
