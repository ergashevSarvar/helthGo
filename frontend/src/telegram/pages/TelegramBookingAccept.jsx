// src/telegram/pages/TelegramBookingAccept.jsx
import React, { useState } from 'react';
import {
    Avatar,
    Box,
    Button,
    Chip,
    IconButton,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PaymentRoundedIcon from '@mui/icons-material/PaymentRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import useSwipeNavigation from '../hooks/useSwipeNavigation';
import useTelegramBackButton from '../hooks/useTelegramBackButton';
import useTelegramViewport from '../hooks/useTelegramViewport';
import { getTelegramLang } from '../utils/language';

const Page = styled(Box)({
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #f7f8ff 0%, #f3f6ff 30%, #ffffff 100%)',
    padding: '18px 14px 80px',
    fontFamily: "'Inter', 'Poppins', system-ui, -apple-system, sans-serif",
    color: '#0f172a',
    maxWidth: 540,
    margin: '0 auto',
});

const Card = styled(Paper)({
    background: '#fff',
    borderRadius: 18,
    padding: 16,
    boxShadow: '0 16px 36px rgba(18,38,75,0.08)',
    border: '1px solid rgba(44,70,255,0.04)',
});

const PaymentOption = styled(Button, {
    shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
    borderRadius: 14,
    padding: '12px 14px',
    border: active ? '2px solid #0d6efd' : '1px solid #e5e7eb',
    backgroundColor: active ? 'rgba(13,110,253,0.08)' : '#fff',
    fontWeight: 800,
    textTransform: 'none',
    color: '#0f172a',
    boxShadow: active ? '0 12px 30px rgba(13,110,253,0.18)' : 'none',
}));

const languageCopy = {
    uz: {
        title: 'Тўлов',
        languageToggle: 'Тилни ўзгартириш',
        paymentMethod: 'Тўлов усули',
        paymentNotice: 'Тўловни тасдиқланг',
        paymentDescription:
            'Қуйидаги «Тўлов қилиш» тугмасини босинг, танланган тўлов провайдерига йўналтирамиз.',
        payButton: 'Тўлов қилиш',
        doctorName: 'Др. Оливия Тёрнер',
        doctorSpecialization: 'Олий тоифали жарроҳ',
        monthFallback: 'Ой',
        timeFallback: '10:00',
        cardOption: 'Карта',
    },
    ru: {
        title: 'Оплата',
        languageToggle: 'Сменить язык',
        paymentMethod: 'Способ оплаты',
        paymentNotice: 'Подтвердите оплату',
        paymentDescription:
            'Нажмите кнопку «Оплатить», и мы перенаправим вас к выбранному провайдеру.',
        payButton: 'Оплатить',
        doctorName: 'Др. Оливия Тёрнер',
        doctorSpecialization: 'Старший хирург',
        monthFallback: 'Месяц',
        timeFallback: '10:00',
        cardOption: 'Карта',
    },
};

export default function TelegramBookingAccept() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const { state } = useLocation();
    const { booking, doctor, date, time, price } = state || {};

    const [method, setMethod] = useState('payme');
    useSwipeNavigation();
    useTelegramBackButton(() => navigate(-1), [navigate]);
    useTelegramViewport();
    const lang = getTelegramLang(i18n.language);
    const copy = languageCopy[lang];

    const formatDateTime = (str) => {
        if (!str) return "-";
        const d = new Date(str);
        return d.toLocaleString("uz-UZ", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
        };


    const handleContinue = async () => {
        if (!booking?.id) {
            alert("Booking ID topilmadi");
            return;
        }

        try {
            // Token localStorage'dan olinadi (siz loginda saqlagansiz)
            const token = localStorage.getItem("token");

            const res = await fetch("https://api.mctac.uz/api/payme/generatePaymentUrl", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({
                    bookingId: booking.id,
                }),
            });
            

            const data = await res.json();

            if (data?.resultCode !== 0) {
                alert("To'lov URL yaratilmadi: " + data?.resultNote);
                return;
            }

            const url = data?.data?.paymentUrl;

            if (!url) {
                alert("To'lov URL topilmadi");
                return;
            }
            
            if (window.Telegram?.WebApp?.openLink) {
                window.Telegram.WebApp.openLink(url);
            } else {
                window.location.href = url; // fallback
            }

        } catch (err) {
            console.error(err);
            alert("Server xatosi!");
        }
    };


    const goBack = () => navigate(-1);

    const filterChips = [];
    const pushChip = (value) => {
        if (typeof value === 'string' && value.trim()) {
            filterChips.push(value.trim());
        }
    };
    pushChip(booking.filters?.specialityName);
    pushChip(booking.filters?.topCategory);
    pushChip(booking.filters?.category);
    pushChip(booking.filters?.lowCategory);
    pushChip(booking.filters?.searchQuery);

    return (
        <Page>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton size="small" onClick={goBack} sx={{ color: '#1d4ed8' }}>
                        <ArrowBackIosNewRoundedIcon />
                    </IconButton>
                    <Typography fontWeight={800} fontSize="1.2rem" color="#1d4ed8">
                        {copy.title}
                    </Typography>
                </Stack>
                <TelegramLanguageToggle ariaLabel={copy.languageToggle} />
            </Stack>

            {filterChips.length > 0 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
                    {filterChips.map((label, index) => (
                        <Chip
                            key={`${label}-${index}`}
                            label={label}
                            sx={{ borderRadius: 12, backgroundColor: '#f2f4ff', fontWeight: 600 }}
                        />
                    ))}
                </Stack>
            )}

            <Card sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                        src={booking.doctor?.avatar}
                        alt={booking.doctor?.name}
                        imgProps={{ loading: 'lazy' }}
                        sx={{ width: 70, height: 70, borderRadius: 16 }}
                    />
                    <Box sx={{ flex: 1 }}>
                        <Typography fontWeight={800}>{booking.doctor?.name || copy.doctorName}</Typography>
                        <Typography color="#6b7280">
                            {booking.doctor?.specialization || copy.doctorSpecialization}
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
                            <CalendarMonthRoundedIcon sx={{ fontSize: 18, color: '#1d4ed8' }} />
                            <Typography fontWeight={700}>
                                {booking.date?.month || copy.monthFallback} {booking.date?.label || '24'}
                            </Typography>
                            <AccessTimeRoundedIcon sx={{ fontSize: 18, color: '#1d4ed8' }} />
                            <Typography fontWeight={700}>{formatDateTime(booking.data?.startTime)}</Typography>
                        </Stack>
                    </Box>
                </Stack>
            </Card>

            <Card sx={{ mb: 2 }}>
                <Typography fontWeight={800} fontSize="1.05rem" mb={1}>
                    🚑 Booking ma'lumotlari
                </Typography>

                <Stack spacing={1.2}>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Booking ID</Typography>
                        <Typography fontWeight={700}>{booking?.id}</Typography>
                    </Box>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Doctor ID</Typography>
                        <Typography fontWeight={700}>{booking?.doctorId}</Typography>
                    </Box>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Kategoriya</Typography>
                        <Typography fontWeight={700}>
                            Top: {booking?.topCategoryId} | Cat: {booking?.categoryId} | Low: {booking?.lowCategoryId}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Start time</Typography>
                        <Typography fontWeight={700}>{formatDateTime(booking?.startTime)}</Typography>
                    </Box>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Finished time</Typography>
                        <Typography fontWeight={700}>{formatDateTime(booking?.finishedTime)}</Typography>
                    </Box>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Status</Typography>
                        <Typography fontWeight={700}>
                            {booking?.status === 0 ? "Yaratilgan" : booking?.status}
                        </Typography>
                    </Box>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Payment Type</Typography>
                        <Typography fontWeight={700}>{booking?.paymentType}</Typography>
                    </Box>

                    <Box>
                        <Typography color="#6b7280" fontSize="0.85rem">Narx</Typography>
                        <Typography fontWeight={700}>{booking?.price} so'm</Typography>
                    </Box>

                </Stack>
            </Card>



            <Card>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <CheckCircleOutlineRoundedIcon sx={{ color: '#1d4ed8' }} />
                    <Typography fontWeight={800}>{copy.paymentNotice}</Typography>
                </Stack>
                <Typography color="#6b7280" mt={1}>
                    {copy.paymentDescription}
                </Typography>
            </Card>

            <Box
                sx={{
                    position: 'fixed',
                    left: 0,
                    right: 0,
                    bottom: 12,
                    display: 'flex',
                    justifyContent: 'center',
                    px: 2,
                }}
            >
                <Button
                    fullWidth
                    variant="contained"
                    startIcon={<PaymentRoundedIcon />}
                    onClick={handleContinue}
                    sx={{
                        maxWidth: 540,
                        borderRadius: 50,
                        paddingY: 1.5,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        background: 'linear-gradient(120deg, #2e5bff 0%, #0d6efd 100%)',
                        boxShadow: '0 18px 36px rgba(13,110,253,0.32)',
                    }}
                >
                    {copy.payButton}
                </Button>
            </Box>
        </Page>
    );
}
