// src/telegram/pages/TelegramBookingSuccess.jsx
import React from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TelegramCloseButton from '../components/TelegramCloseButton';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import useSwipeNavigation from '../hooks/useSwipeNavigation';

const Page = styled(Box)({
    minHeight: '100vh',
    backgroundColor: '#ffffff',
    padding: '18px 18px 32px',
    fontFamily: "'Inter', 'Poppins', system-ui, -apple-system, sans-serif",
    color: '#0f172a',
    maxWidth: 540,
    margin: '0 auto',
});

const Card = styled(Paper)({
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#f8fbff',
    border: '1px solid #e0e7ff',
});

export default function TelegramBookingSuccess() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { state } = useLocation();
    const booking = state || {};
    useSwipeNavigation();

    const goHome = () => navigate('/telegram/dashboard');
    const goBack = () => navigate(-1);

    return (
        <Page>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <ArrowBackIosNewRoundedIcon
                        onClick={goBack}
                        style={{ cursor: 'pointer', color: '#1d4ed8' }}
                    />
                    <Typography fontWeight={800} fontSize="1.2rem" color="#1d4ed8">
                        {t('payment.title', "To'lov")}
                    </Typography>
                </Stack>
                <Stack direction="row" spacing={1}>
                    <TelegramLanguageToggle ariaLabel={t('booking.languageToggle', "Tilni o'zgartirish")} />
                    <TelegramCloseButton />
                </Stack>
            </Stack>

            <Stack alignItems="center" spacing={2} textAlign="center" mt={2}>
                <CheckCircleOutlineRoundedIcon sx={{ fontSize: 120, color: '#1d4ed8' }} />
                <Typography variant="h4" fontWeight={800} color="#1d4ed8">
                    {t('success.title', 'Tabriklaymiz')}
                </Typography>
                <Typography variant="h6" color="#1d4ed8">
                    {t('success.subtitle', "To'lov muvaffaqiyatli o'tkazildi")}
                </Typography>

                <Card sx={{ width: '100%', maxWidth: 500 }}>
                    <Typography color="#475569" fontWeight={600} mb={0.5}>
                        {t('success.booked', 'Siz uchrashuvni muvaffaqiyatli band qildingiz')}
                    </Typography>
                    <Typography fontWeight={800} fontSize="1.1rem" color="#111827">
                        {booking.doctor?.name || 'Dr. Olivia Turner, M.D.'}
                    </Typography>
                    <Stack direction="row" spacing={1} justifyContent="center" mt={1}>
                        <Card
                            component={Box}
                            sx={{
                                px: 1.6,
                                py: 0.8,
                                backgroundColor: '#ffffff',
                                border: '1px solid #e0e7ff',
                            }}
                        >
                            <Stack direction="row" spacing={0.6} alignItems="center">
                                <CalendarMonthRoundedIcon sx={{ fontSize: 16, color: '#1d4ed8' }} />
                                <Typography fontWeight={700} color="#1d4ed8">
                                    {booking.date?.month || 'Month'} {booking.date?.label || '24'}
                                </Typography>
                            </Stack>
                        </Card>
                        <Card
                            component={Box}
                            sx={{
                                px: 1.6,
                                py: 0.8,
                                backgroundColor: '#ffffff',
                                border: '1px solid #e0e7ff',
                            }}
                        >
                            <Stack direction="row" spacing={0.6} alignItems="center">
                                <AccessTimeRoundedIcon sx={{ fontSize: 16, color: '#1d4ed8' }} />
                                <Typography fontWeight={700} color="#1d4ed8">
                                    {booking.time || '10:00 AM'}
                                </Typography>
                            </Stack>
                        </Card>
                    </Stack>
                </Card>

                <Typography color="#1f2937" fontSize="0.95rem" px={2}>
                    {t(
                        'success.info',
                        'Muassasaga tashrif buyurib QR kodni receptionga taqdim eting va bron chekinini chiqarib oling'
                    )}
                </Typography>

                <QrCode2RoundedIcon sx={{ fontSize: 160, color: '#0f172a' }} />

                <Button
                    fullWidth
                    variant="contained"
                    onClick={goHome}
                    sx={{
                        maxWidth: 540,
                        borderRadius: 50,
                        paddingY: 1.5,
                        fontWeight: 800,
                        textTransform: 'none',
                        background: 'linear-gradient(120deg, #2e5bff 0%, #0d6efd 100%)',
                        boxShadow: '0 18px 36px rgba(13,110,253,0.32)',
                    }}
                >
                    {t('success.back', 'Bosh menyuga qaytish')}
                </Button>
            </Stack>
        </Page>
    );
}
