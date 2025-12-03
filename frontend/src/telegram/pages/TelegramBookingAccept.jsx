// src/telegram/pages/TelegramBookingAccept.jsx
import React from 'react';
import {
    Avatar,
    Box,
    Button,
    Chip,
    IconButton,
    Paper,
    Stack,
    Typography,
    Divider,
    Badge,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PaymentRoundedIcon from '@mui/icons-material/PaymentRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import MedicalServicesRoundedIcon from '@mui/icons-material/MedicalServicesRounded';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import useSwipeNavigation from '../hooks/useSwipeNavigation';
import useTelegramBackButton from '../hooks/useTelegramBackButton';
import useTelegramViewport from '../hooks/useTelegramViewport';
import { getTelegramLang } from '../utils/language';

const Page = styled(Box)({
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #f8faff 0%, #f0f4ff 40%, #ffffff 100%)',
    padding: '16px 14px 110px',
    fontFamily: "'Inter', 'Poppins', system-ui, sans-serif",
    color: '#0f172a',
    maxWidth: 540,
    margin: '0 auto',
});

const DoctorCard = styled(Paper)({
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: 'white',
    borderRadius: 24,
    padding: 22,
    boxShadow: '0 20px 50px rgba(99, 102, 241, 0.35)',
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: 6,
        background: 'linear-gradient(90deg, #ec4899, #8b5cf6, #3b82f6)',
    },
});

const AppointmentCard = styled(Paper)({
    borderRadius: 24,
    padding: 20,
    background: '#ffffff',
    boxShadow: '0 16px 40px rgba(0,0,0,0.08)',
    border: '1px solid rgba(139,92,246,0.1)',
});

const CategoryChip = styled(Chip)({
    height: 36,
    fontWeight: 800,
    borderRadius: 20,
    background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(99,102,241,0.1))',
    color: '#4c1d95',
    border: '1px solid rgba(139,92,246,0.2)',
    fontSize: '0.95rem',
});

export default function TelegramBookingAccept() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const { state } = useLocation();
    const { booking } = state || {};

    useSwipeNavigation();
    useTelegramBackButton(() => navigate(-1), [navigate]);
    useTelegramViewport();

    const lang = getTelegramLang(i18n.language);

    // Tilga qarab matnlar
    const t = {
        title: lang === 'uz' ? "To'lov" : "Оплата",
        doctor: lang === 'uz' ? "Shifokor" : "Врач",
        verified: lang === 'uz' ? "Tasdiqlangan shifokor" : "Проверенный врач",
        service: lang === 'uz' ? "Xizmat yo'nalishi" : "Направление услуги",
        date: lang === 'uz' ? "Sana" : "Дата",
        time: lang === 'uz' ? "Vaqt" : "Время",
        price: lang === 'uz' ? "Narx" : "Стоимость",
        securePayment: lang === 'uz' ? "Xavfsiz to'lov" : "Безопасная оплата",
        payButton: lang === 'uz' ? "To'lov qilish" : "Оплатить",
        protected: lang === 'uz' ? "Ma'lumotlaringiz himoyalangan" : "Ваши данные защищены",
    };

    // Dinamik ma'lumotlar
    const doctor = booking?.doctor || {};
    const categories = booking?.categories || {};

    const doctorName = `${doctor.firstname || ''} ${doctor.middlename || ''} ${doctor.lastname || ''}`.trim() || "Shifokor";
    const speciality = lang === 'uz' ? doctor.specialityNameUz : doctor.specialityNameRu;

    const topCat = lang === 'uz' ? categories.topCategory?.nameUz : categories.topCategory?.nameRu;
    const cat = lang === 'uz' ? categories.category?.nameUz : categories.category?.nameRu;
    const lowCat = lang === 'uz' ? categories.lowCategory?.nameUz : categories.lowCategory?.nameRu;

    const formatDate = (d) => new Date(d).toLocaleDateString("uz-UZ", {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
    const formatTime = (d) => new Date(d).toLocaleTimeString("uz-UZ", { hour: '2-digit', minute: '2-digit' });

    const handlePay = async () => {
        if (!booking?.id) return alert("Booking ID topilmadi");

        try {
            const token = localStorage.getItem("token");
            const res = await fetch("https://api.mctac.uz/api/payme/generatePaymentUrl", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ bookingId: booking.id }),
            });
            const data = await res.json();
            if (data?.resultCode !== 0) return alert(data?.resultNote || "Xatolik");

            const url = data?.data?.paymentUrl;
            if (url) window.Telegram?.WebApp?.openLink?.(url) || (window.location.href = url);
        } catch {
            alert("Internet aloqasi yo'q");
        }
    };

    return (
        <Page>
            {/* Header */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton onClick={() => navigate(-1)} sx={{ bgcolor: 'rgba(99,102,241,0.15)', borderRadius: 3 }}>
                        <ArrowBackIosNewRoundedIcon sx={{ color: '#4c1d95' }} />
                    </IconButton>
                    <Typography fontWeight={900} fontSize="1.4rem" color="#4c1d95">
                        {t.title}
                    </Typography>
                </Stack>
                <TelegramLanguageToggle />
            </Stack>

            {/* 1. Shifokor kartasi */}
            <DoctorCard sx={{ mb: 3 }}>
                <Stack direction="row" spacing={3} alignItems="center">
                    <Badge
                        overlap="circular"
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                        badgeContent={<VerifiedRoundedIcon sx={{ fontSize: 30, color: '#10b981', bgcolor: 'white', borderRadius: '50%', p: 0.5 }} />}
                    >
                        <Avatar
                            src={doctor.photo}
                            alt={doctorName}
                            sx={{ width: 96, height: 96, border: '5px solid rgba(255,255,255,0.3)' }}
                        >
                            {doctorName[0]}
                        </Avatar>
                    </Badge>
                    <Box>
                        <Typography fontWeight={900} fontSize="1.45rem">{doctorName}</Typography>
                        {speciality && <Typography fontSize="1.1rem" sx={{ mt: 0.5, opacity: 0.95 }}>{speciality}</Typography>}
                        <Typography fontSize="1rem" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                            {/* <VerifiedRoundedIcon fontSize="small" /> {t.verified} */}
                        </Typography>
                    </Box>
                </Stack>
            </DoctorCard>

            {/* 2. BITTA KATTA KARTA: Yo'nalish + Sana/Vaqt + Narx */}
            <AppointmentCard sx={{ mb: 4 }}>
                {/* Yo'nalishlar */}
                {(topCat || cat || lowCat) && (
                    <>
                        <Stack direction="row" alignItems="center" spacing={1.5} mb={2.5}>
                            <MedicalServicesRoundedIcon sx={{ color: '#8b5cf6', fontSize: 30 }} />
                            <Typography fontWeight={800} fontSize="1.15rem" color="#4c1d95">
                                {t.service}
                            </Typography>
                        </Stack>
                        <Stack direction="row" flexWrap="wrap" gap={0.8} mb={3}>
                            {topCat && <CategoryChip label={topCat} />}
                            {cat && <CategoryChip label={cat} />}
                            {lowCat && <CategoryChip label={lowCat} />}
                        </Stack>
                        <Divider sx={{ my: 2 }} />
                    </>
                )}

                {/* Sana va vaqt */}
                <Stack spacing={3}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={2} alignItems="center">
                            <CalendarMonthRoundedIcon sx={{ color: '#6366f1', fontSize: 32 }} />
                            <Box>
                                <Typography color="#6b7280" fontSize="0.95rem">{t.date}</Typography>
                                <Typography fontWeight={800} fontSize="1.15rem">
                                    {formatDate(booking?.startTime)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Box>

                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={2} alignItems="center">
                            <AccessTimeRoundedIcon sx={{ color: '#6366f1', fontSize: 32 }} />
                            <Box>
                                <Typography color="#6b7280" fontSize="0.95rem">{t.time}</Typography>
                                <Typography fontWeight={800} fontSize="1.15rem">
                                    {formatTime(booking?.startTime)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Box>

                    <Divider />

                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={2} alignItems="center">
                            <PaymentRoundedIcon sx={{ color: '#10b981', fontSize: 34 }} />
                            <Box>
                                <Typography color="#6b7280" fontSize="0.95rem">{t.price}</Typography>
                                <Typography fontWeight={900} fontSize="1.7rem" color="#4c1d95">
                                    {Number(booking?.price || 0).toLocaleString()} so'm
                                </Typography>
                            </Box>
                        </Stack>
                    </Box>
                </Stack>
            </AppointmentCard>

            {/* Xavfsiz to'lov */}
            <Paper elevation={3} sx={{ borderRadius: 20, p: 3, mb: 10, bgcolor: '#f8fafc' }}>
                <Stack direction="row" spacing={2} alignItems="center">
                    <CheckCircleOutlineRoundedIcon sx={{ color: '#10b981', fontSize: 40 }} />
                    <Box>
                        <Typography fontWeight={800} fontSize="1.15rem">{t.securePayment}</Typography>
                        <Typography color="#64748b" fontSize="0.95rem">{t.protected}</Typography>
                    </Box>
                </Stack>
            </Paper>

            {/* Fixed To'lov tugmasi */}
            <Box sx={{ position: 'fixed', bottom: 16, left: 0, right: 0, px: 2, zIndex: 10 }}>
                <Button
                    fullWidth
                    size="large"
                    variant="contained"
                    startIcon={<PaymentRoundedIcon />}
                    onClick={handlePay}
                    sx={{
                        maxWidth: 540,
                        margin: '0 auto',
                        borderRadius: 50,
                        py: 2.5,
                        fontWeight: 900,
                        fontSize: '1.25rem',
                        textTransform: 'none',
                        background: 'linear-gradient(120deg, #8b5cf6 0%, #ec4899 100%)',
                        boxShadow: '0 25px 60px rgba(139,92,246,0.45)',
                        '&:hover': { boxShadow: '0 30px 70px rgba(139,92,246,0.55)' },
                    }}
                >
                    {t.payButton} — {Number(booking?.price || 0).toLocaleString()} so'm
                </Button>
            </Box>
        </Page>
    );
}