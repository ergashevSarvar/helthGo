// src/telegram/pages/TelegramBookingAccept.jsx
import React from 'react';
import {
    Avatar,
    Box,
    Button,
    IconButton,
    Paper,
    Stack,
    Typography,
    Divider,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PaymentRoundedIcon from '@mui/icons-material/PaymentRounded';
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
    minHeight: '100dvh',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    background: 'linear-gradient(180deg, #f8faff 0%, #f0f4ff 40%, #ffffff 100%)',
    padding: '16px 14px 110px',
    fontFamily: "'Inter', 'Poppins', system-ui, sans-serif",
    color: '#0f172a',
    maxWidth: 540,
    margin: '0 auto',
});

const DoctorCard = styled(Paper)({
    background: 'linear-gradient(135deg, #1976d2 0%, #3391f0ff 100%)',
    color: 'white',
    borderRadius: 16,
    padding: 14,
    boxShadow: '0 8px 24px rgba(25, 118, 210, 0.3)',
    position: 'relative',
    overflow: 'hidden',
});

const AppointmentCard = styled(Paper)({
    borderRadius: 16,
    padding: 16,
    background: '#ffffff',
    boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    border: '1px solid rgba(0,0,0,0.06)',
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
        service: lang === 'uz' ? "Xizmat turi" : "Тип услуги",
        date: lang === 'uz' ? "Sana" : "Дата",
        time: lang === 'uz' ? "Vaqt" : "Время",
        price: lang === 'uz' ? "Narx" : "Стоимость",
        payButton: lang === 'uz' ? "To'lov qilish" : "Оплатить",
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
            if (url) {
                if (window.Telegram?.WebApp?.openLink) {
                    window.Telegram.WebApp.openLink(url, { try_instant_view: false });
                } else {
                    window.open(url, '_blank');
                }
            }
        } catch {
            alert("Internet aloqasi yo'q");
        }
    };

    return (
        <Page>
            {/* Header */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton size="small" onClick={() => navigate(-1)} sx={{ bgcolor: 'rgba(99,102,241,0.12)', borderRadius: 2 }}>
                        <ArrowBackIosNewRoundedIcon sx={{ color: '#4c1d95', fontSize: 20 }} />
                    </IconButton>
                    <Typography fontWeight={800} fontSize="1.15rem" color="#4c1d95">
                        {t.title}
                    </Typography>
                </Stack>
                <TelegramLanguageToggle />
            </Stack>

            {/* 1. Shifokor — ixcham */}
            <DoctorCard sx={{ mb: 2 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                    <Avatar
                        src={doctor.photo}
                        alt={doctorName}
                        sx={{ width: 52, height: 52, border: '3px solid rgba(255,255,255,0.4)' }}
                    >
                        {doctorName[0]}
                    </Avatar>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography fontWeight={800} fontSize="1.05rem" noWrap>{doctorName}</Typography>
                        {speciality && (
                            <Typography fontSize="0.9rem" sx={{ mt: 0.25, opacity: 0.95 }} noWrap>{speciality}</Typography>
                        )}
                    </Box>
                    <VerifiedRoundedIcon sx={{ fontSize: 22, color: 'rgba(255,255,255,0.9)' }} />
                </Stack>
            </DoctorCard>

            {/* 2. Xizmat turi (faqat LowCategory) + Sana/Vaqt/Narx */}
            <AppointmentCard sx={{ mb: 3 }}>
                {/* Faqat Xizmat turi (lowCat) */}
                {lowCat && (
                    <>
                        <Stack direction="row" alignItems="center" spacing={1.2} mb={2}>
                            <MedicalServicesRoundedIcon sx={{ color: '#6366f1', fontSize: 22 }} />
                            <Typography fontWeight={700} fontSize="0.95rem" color="#374151">
                                {t.service}
                            </Typography>
                        </Stack>
                        <Typography fontWeight={700} fontSize="1rem" color="#1f2937" sx={{ mb: 2 }}>
                            {lowCat}
                        </Typography>
                        <Divider sx={{ my: 1.5 }} />
                    </>
                )}

                {/* Sana, vaqt, narx — ixcham qatorlar */}
                <Stack spacing={1.5}>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                        <CalendarMonthRoundedIcon sx={{ color: '#6366f1', fontSize: 22 }} />
                        <Box>
                            <Typography color="#6b7280" fontSize="0.8rem">{t.date}</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">
                                {formatDate(booking?.startTime)}
                            </Typography>
                        </Box>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                        <AccessTimeRoundedIcon sx={{ color: '#6366f1', fontSize: 22 }} />
                        <Box>
                            <Typography color="#6b7280" fontSize="0.8rem">{t.time}</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">
                                {formatTime(booking?.startTime)}
                            </Typography>
                        </Box>
                    </Stack>
                    <Divider sx={{ my: 0.5 }} />
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                        <PaymentRoundedIcon sx={{ color: '#10b981', fontSize: 22 }} />
                        <Box>
                            <Typography color="#6b7280" fontSize="0.8rem">{t.price}</Typography>
                            <Typography fontWeight={800} fontSize="1.2rem" color="#4c1d95">
                                {Number(booking?.price || 0).toLocaleString()} so'm
                            </Typography>
                        </Box>
                    </Stack>
                </Stack>
            </AppointmentCard>

            {/* Fixed To'lov tugmasi — ixcham */}
            <Box sx={{ position: 'fixed', bottom: 12, left: 0, right: 0, px: 2, zIndex: 10 }}>
                <Button
                    fullWidth
                    variant="contained"
                    size="medium"
                    startIcon={<PaymentRoundedIcon sx={{ fontSize: 20 }} />}
                    onClick={handlePay}
                    sx={{
                        maxWidth: 540,
                        margin: '0 auto',
                        borderRadius: 3,
                        py: 1.5,
                        fontWeight: 700,
                        fontSize: '1rem',
                        textTransform: 'none',
                        boxShadow: '0 4px 14px rgba(25, 118, 210, 0.4)',
                    }}
                >
                    {t.payButton} — {Number(booking?.price || 0).toLocaleString()} so'm
                </Button>
            </Box>
        </Page>
    );
}