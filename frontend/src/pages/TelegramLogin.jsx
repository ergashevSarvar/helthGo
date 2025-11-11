import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';

export default function TelegramLogin() {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    useEffect(() => {
        // Get phone, telegram_id, and language from URL parameters
        const phone = searchParams.get('phone');
        const telegramId = searchParams.get('telegram_id');
        const language = searchParams.get('lang') || 'uz';

        if (phone && telegramId) {
            handleTelegramAutoLogin(phone, telegramId, language);
        } else {
            // No parameters, redirect to main page
            navigate('/', { replace: true });
        }
    }, [searchParams, navigate]);

    const handleTelegramAutoLogin = async (phone, telegramId, language) => {
        setLoading(true);
        try {
            // Use POST method for security (no sensitive data in URL)
            const res = await api.post('/api/auth/telegram-login', {
                phone: phone,
                telegramId: telegramId,
                firstName: '',
                lastName: ''
            });
            
            // Store token and user data
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', res.data.fullName || 'User');
            localStorage.setItem('telegramUser', 'true');
            localStorage.setItem('userLanguage', language); // Save user language
            
            if (res.data.user) {
                localStorage.setItem('userData', JSON.stringify(res.data.user));
            }
            
            console.log('Telegram auto-login successful:', res.data);
            
            // Show success message in user's language
            if (language === 'ru') {
                toast.success('Успешный вход!');
            } else {
                toast.success('Muvaffaqiyatli kirish!');
            }
            
            // Redirect to telegram dashboard
            navigate('/telegram/dashboard', { replace: true });
        } catch (err) {
            console.error('Telegram auto-login error:', err);
            
            // Show error message in user's language
            if (language === 'ru') {
                toast.error(err.response?.data?.message || 'Ошибка автоматического входа');
            } else {
                toast.error(err.response?.data?.message || 'Avtomatik kirish xato');
            }
            
            // If auto-login fails, redirect to main login page
            navigate('/login', { replace: true });
        } finally {
            setLoading(false);
        }
    };

    const language = searchParams.get('lang') || 'uz';

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">
                        {language === 'ru' ? 'Вход через Telegram...' : 'Telegram orqali kirilmoqda...'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="text-center">
                <p className="text-gray-600">
                    {language === 'ru' ? 'Проверка данных Telegram...' : 'Telegram ma\'lumotlari tekshirilmoqda...'}
                </p>
            </div>
        </div>
    );
}
