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

const languageCopy = {
    uz: {
        brandTitle: 'Hadicha Medical',
        subtitle: 'Telegram веб-илова',
        instruction: 'Муаммо бўлса, ботни қайта ишга туширинг',
        toggleLabel: 'Тилни ўзгартириш',
        statuses: {
            connecting: 'Telegram орқали кирилмоқда...',
            missingParams: 'Telegram маълумотлари топилмади',
            checkingUser: 'Фойдаланувчи маълумотлари текширилмоқда...',
            profileNew: 'Янги профиль яратилди. Маълумотларни тўлдиринг...',
            profileIncomplete: 'Профиль маълумотларини тўлдиринг...',
            success: 'Муваффақиятли! Дашборд очилмоқда...',
            error: 'Хатолик юз берди',
        },
        toasts: {
            missingParams: 'Илтимос, Telegram бот орқали кириң',
            profileNew: 'Telegram орқали янги фойдаланувчи яратилди. Профиль маълумотларини тўлдиринг.',
            profileIncomplete: 'Telegram орқали муваффақиятли кириш! Профиль маълумотларини тўлдиринг.',
            success: 'Telegram орқали муваффақиятли кириш!',
            error: 'Telegram орқали киришда хатолик',
        },
    },
    ru: {
        brandTitle: 'Hadicha Medical',
        subtitle: 'Telegram веб-приложение',
        instruction: 'Если возникли проблемы, перезапустите бота',
        toggleLabel: 'Сменить язык',
        statuses: {
            connecting: 'Выполняется вход через Telegram...',
            missingParams: 'Данные от Telegram не найдены',
            checkingUser: 'Проверяем данные пользователя...',
            profileNew: 'Создан новый профиль. Заполните данные...',
            profileIncomplete: 'Заполните данные профиля...',
            success: 'Готово! Загружаем панель...',
            error: 'Произошла ошибка',
        },
        toasts: {
            missingParams: 'Пожалуйста, войдите через Telegram-бота',
            profileNew: 'Через Telegram создан новый пользователь. Заполните профиль.',
            profileIncomplete: 'Успешный вход через Telegram! Заполните профиль.',
            success: 'Успешный вход через Telegram!',
            error: 'Ошибка входа через Telegram',
        },
    },
};

const StatusKeys = {
    CONNECTING: 'connecting',
    MISSING_PARAMS: 'missingParams',
    CHECKING: 'checkingUser',
    PROFILE_NEW: 'profileNew',
    PROFILE_INCOMPLETE: 'profileIncomplete',
    SUCCESS: 'success',
    ERROR: 'error',
};

export default function TelegramLogin() {
    const { i18n } = useTranslation();
    const lang = getTelegramLang(i18n.language);
    const copy = languageCopy[lang];
    const [loading, setLoading] = useState(true);
    const [statusKey, setStatusKey] = useState(StatusKeys.CONNECTING);
    const navigate = useNavigate();
    const statusText = copy.statuses[statusKey] || copy.statuses.connecting;
    useTelegramViewport();

    useEffect(() => {
        prefetchTelegramScreens();
        const copyForEffect = languageCopy[getTelegramLang(i18n.language)];
        const handleTelegramAuth = async () => {
            try {
                setStatusKey(StatusKeys.CONNECTING);

                const urlParams = getUrlParams();

                if (!urlParams.phone || !urlParams.telegram_id) {
                    setStatusKey(StatusKeys.MISSING_PARAMS);
                    toast.error(copyForEffect.toasts.missingParams);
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
                    toast.info(lang === 'uz' ? 'Профиль маълумотларини тўлдиринг' : 'Заполните данные профиля');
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
                    toast.success(copyForEffect.toasts.success);
                    setTimeout(() => {
                        navigate('/telegram/dashboard');
                    }, 500);
                } else {
                    // Profil to'liq emas yoki yangi user - profil sahifasiga yuboramiz
                    const needsProfile = !isTelegramProfileComplete(normalizedUser);

                    if (needsProfile) {
                        if (userWasMissing) {
                            setStatusKey(StatusKeys.PROFILE_NEW);
                            toast.success(copyForEffect.toasts.profileNew);
                        } else {
                            setStatusKey(StatusKeys.PROFILE_INCOMPLETE);
                            toast.success(copyForEffect.toasts.profileIncomplete);
                        }
                        setTimeout(() => {
                            navigate('/telegram/profile');
                        }, 1000);
                    } else {
                        setStatusKey(StatusKeys.SUCCESS);
                        toast.success(copyForEffect.toasts.success);
                        setTimeout(() => {
                            navigate('/telegram/dashboard');
                        }, 1000);
                    }
                }

            } catch (err) {
                console.error('Telegram auth error:', err);
                setStatusKey(StatusKeys.ERROR);
                toast.error(err.response?.data?.message || copyForEffect.toasts.error);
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
                    <TelegramLanguageToggle ariaLabel={copy.toggleLabel} />
                </Box>
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
                        {copy.brandTitle}
                    </Typography>
                    <Typography variant="h6" color="text.secondary">
                        {copy.subtitle}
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
                        {copy.instruction}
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
