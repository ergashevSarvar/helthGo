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
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import useSwipeNavigation from '../hooks/useSwipeNavigation';
import useTelegramBackButton from '../hooks/useTelegramBackButton';
import useTelegramViewport from '../hooks/useTelegramViewport';
import { getTelegramLang } from '../utils/language';

const Page = styled(Box)({
    minHeight: '100dvh',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    backgroundColor: '#ffffff',
    padding: '18px 18px 100px',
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

const languageCopy = {
    uz: {
        title: 'Тўлов',
        languageToggle: 'Тилни ўзгартириш',
        successTitle: 'Табриклаймиз',
        successSubtitle: 'Тўлов муваффақиятли амалга оширилди',
        booked: 'Сиз учрашувни муваффақиятли банд қилдингиз',
        info: 'Муассасага ташриф буюриб QR-кодни ресепшнга тақдим этинг ва брон чекини олинг.',
        back: 'Бош менюга қайтиш',
        doctorName: 'Др. Оливия Тёрнер, M.D.',
        monthFallback: 'Ой',
        timeFallback: '10:00',
    },
    ru: {
        title: 'Оплата',
        languageToggle: 'Сменить язык',
        successTitle: 'Поздравляем',
        successSubtitle: 'Оплата прошла успешно',
        booked: 'Вы успешно забронировали приём',
        info: 'Приходите в клинику, покажите QR-код на ресепшене и получите чек брони.',
        back: 'Вернуться в меню',
        doctorName: 'Др. Оливия Тёрнер, M.D.',
        monthFallback: 'Месяц',
        timeFallback: '10:00',
    },
};

export default function TelegramBookingSuccess() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const { state } = useLocation();
    const booking = state || {};
    useSwipeNavigation();
    useTelegramBackButton(() => navigate(-1), [navigate]);
    useTelegramViewport();
    const lang = getTelegramLang(i18n.language);
    const copy = languageCopy[lang];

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
                        {copy.title}
                    </Typography>
                </Stack>
                <TelegramLanguageToggle ariaLabel={copy.languageToggle} />
            </Stack>

            <Stack alignItems="center" spacing={2} textAlign="center" mt={2}>
                <CheckCircleOutlineRoundedIcon sx={{ fontSize: 120, color: '#1d4ed8' }} />
                <Typography variant="h4" fontWeight={800} color="#1d4ed8">
                    {copy.successTitle}
                </Typography>
                <Typography variant="h6" color="#1d4ed8">
                    {copy.successSubtitle}
                </Typography>

                <Card sx={{ width: '100%', maxWidth: 500 }}>
                    <Typography color="#475569" fontWeight={600} mb={0.5}>
                        {copy.booked}
                    </Typography>
                    <Typography fontWeight={800} fontSize="1.1rem" color="#111827">
                        {booking.doctor?.name || copy.doctorName}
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
                                    {booking.date?.month || copy.monthFallback} {booking.date?.label || '24'}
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
                                    {booking.time || copy.timeFallback}
                                </Typography>
                            </Stack>
                        </Card>
                    </Stack>
                </Card>

                <Typography color="#1f2937" fontSize="0.95rem" px={2}>
                    {copy.info}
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
                    {copy.back}
                </Button>
            </Stack>
        </Page>
    );
}
