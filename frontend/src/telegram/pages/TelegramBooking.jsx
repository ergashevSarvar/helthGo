// src/telegram/pages/TelegramBooking.jsx
import React, { useMemo, useRef, useState } from 'react';
import {
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import SearchIcon from '@mui/icons-material/Search';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import StarRateRoundedIcon from '@mui/icons-material/StarRateRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Page = styled(Box)({
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #f7f8ff 0%, #f3f6ff 30%, #ffffff 100%)',
    padding: '16px 14px 80px',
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

const FilterChip = styled(Chip, {
    shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
    borderRadius: 14,
    padding: '4px 6px',
    fontWeight: 700,
    backgroundColor: active ? '#0d6efd' : '#f4f6fb',
    color: active ? '#ffffff' : '#1f2937',
    boxShadow: active ? '0 12px 28px rgba(13, 110, 253, 0.35)' : 'none',
}));

const DatePill = styled(Box, {
    shouldForwardProp: (prop) => prop !== 'selected',
})(({ selected }) => ({
    minWidth: 68,
    borderRadius: 18,
    padding: '10px 8px',
    textAlign: 'center',
    background: selected ? '#0d6efd' : '#f7f8fb',
    color: selected ? '#ffffff' : '#1f2937',
    border: selected ? 'none' : '1px solid #e5e7eb',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: selected ? '0 16px 32px rgba(13, 110, 253, 0.25)' : 'none',
}));

const TimeChip = styled(Button, {
    shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
    borderRadius: 14,
    padding: '10px 12px',
    textTransform: 'none',
    fontWeight: 700,
    color: active ? '#ffffff' : '#1f2937',
    backgroundColor: active ? '#0d6efd' : '#eef2ff',
    boxShadow: active ? '0 12px 26px rgba(13,110,253,0.28)' : 'none',
}));

const baseDoctorTypes = [
    { id: 'consult', name: 'Doktor qabuliga yozilish', icon: '🩺' },
    { id: 'stom', name: 'Stomatolog', icon: '🦷' },
    { id: 'uzi', name: 'UZI apparati', icon: '🛡️' },
];

const dailySlots = [
    '09:00 AM',
    '09:30 AM',
    '10:00 AM',
    '10:30 AM',
    '11:00 AM',
    '11:30 AM',
    '12:00 PM',
    '12:30 PM',
    '01:00 PM',
    '01:30 PM',
    '02:00 PM',
    '02:30 PM',
    '03:00 PM',
    '03:30 PM',
    '04:00 PM',
];

const doctors = [
    {
        id: 'd1',
        name: 'Dr. Hamza Tariq',
        specialization: 'Senior Surgeon',
        rating: 4.9,
        price: 120000,
        bookingCode: 'AD5456',
        avatar:
            'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=200&q=80',
    },
    {
        id: 'd2',
        name: 'Dr. Alina Fatima',
        specialization: 'Senior Surgeon',
        rating: 5.0,
        price: 125000,
        bookingCode: 'AD9685',
        avatar:
            'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80',
    },
];

const monthNames = [
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'Iyun',
    'Iyul',
    'Avgust',
    'Sentabr',
    'Oktabr',
    'Noyabr',
    'Dekabr',
];

const weekday = ['Ya', 'Du', 'Se', 'Cho', 'Pay', 'Ju', 'Sha'];

const generateDays = (count = 5) => {
    const today = new Date();
    return Array.from({ length: count }).map((_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        return {
            label: d.getDate(),
            weekday: weekday[d.getDay()],
            month: monthNames[d.getMonth()],
            value: d.toISOString().split('T')[0],
        };
    });
};

export default function TelegramBooking() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const dayOptions = useMemo(() => generateDays(5), []);
    const [selectedType, setSelectedType] = useState(baseDoctorTypes[0].id);
    const [selectedDate, setSelectedDate] = useState(dayOptions[0].value);
    const [selectedTime, setSelectedTime] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(doctors[0]);
    const bookingRef = useRef(null);

    const selectedDay = dayOptions.find((d) => d.value === selectedDate);

    const goBack = () => navigate(-1);

    const goAccept = () => {
        if (!selectedTime || !selectedDoctor) return;
        navigate('/telegram/booking/accept', {
            state: {
                doctor: selectedDoctor,
                date: selectedDay,
                time: selectedTime,
            },
        });
    };

    return (
        <Page>
            <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                <IconButton size="small" onClick={goBack} sx={{ color: '#1d4ed8' }}>
                    <ArrowBackIosNewRoundedIcon />
                </IconButton>
                <Typography fontWeight={800} fontSize="1.2rem" color="#1d4ed8">
                    {t('booking.title', 'Joy band qilish')}
                </Typography>
            </Stack>

            <Stack spacing={1} mb={1.5}>
                {baseDoctorTypes.map((type) => (
                    <FilterChip
                        key={type.id}
                        label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                                <span style={{ fontSize: 16 }}>{type.icon}</span>
                                {type.name}
                            </Box>
                        }
                        clickable
                        active={selectedType === type.id}
                        onClick={() => setSelectedType(type.id)}
                    />
                ))}
            </Stack>

            <Card ref={bookingRef} sx={{ mb: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        borderRadius: 12,
                        backgroundColor: '#f7f8fd',
                        px: 1.4,
                        py: 1,
                        mb: 2,
                    }}
                >
                    <SearchIcon sx={{ color: '#64748b' }} />
                    <Typography color="#94a3b8" fontWeight={600}>
                        {t('booking.search', "Shifokor F.I.Sh orqali qidiruv")}
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                    <Avatar
                        src={selectedDoctor.avatar}
                        alt={selectedDoctor.name}
                        sx={{ width: 64, height: 64, borderRadius: 14 }}
                    />
                    <Box sx={{ flex: 1 }}>
                        <Typography fontWeight={800}>{selectedDoctor.name}</Typography>
                        <Typography color="#6b7280" fontSize="0.95rem">
                            {selectedDoctor.specialization}
                        </Typography>
                        <Stack direction="row" alignItems="center" spacing={1} mt={0.5}>
                            <StarRateRoundedIcon sx={{ color: '#fbbf24', fontSize: 20 }} />
                            <Typography fontWeight={700}>{selectedDoctor.rating}</Typography>
                            <Divider orientation="vertical" flexItem />
                            <Typography color="#0f172a" fontWeight={700}>
                                120 000 so'm
                            </Typography>
                        </Stack>
                    </Box>
                    <Chip
                        variant="outlined"
                        label={`Bron: ${selectedDoctor.bookingCode}`}
                        icon={<ConfirmationNumberRoundedIcon />}
                        sx={{ borderRadius: 12 }}
                    />
                </Stack>

                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                    <Typography fontWeight={800}>{t('booking.chooseDay', 'Noyabr oyning kuni')}</Typography>
                    <Chip
                        label={selectedDay?.month}
                        size="small"
                        icon={<CalendarMonthRoundedIcon sx={{ fontSize: 18 }} />}
                        sx={{ backgroundColor: '#e8f0ff', fontWeight: 700 }}
                    />
                </Stack>
                <Stack direction="row" spacing={1} overflow="auto" pb={1}>
                    {dayOptions.map((day) => (
                        <DatePill
                            key={day.value}
                            selected={selectedDate === day.value}
                            onClick={() => {
                                setSelectedDate(day.value);
                                setSelectedTime('');
                            }}
                        >
                            <Typography fontSize="0.8rem" fontWeight={700}>
                                {day.weekday}
                            </Typography>
                            <Typography fontSize="1.1rem" fontWeight={800}>
                                {day.label}
                            </Typography>
                        </DatePill>
                    ))}
                </Stack>

                <Typography fontWeight={800} mt={2} mb={1}>
                    {t('booking.available', "Band qilish mumkin bo'lgan vaqtlar")}
                </Typography>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(5, minmax(0,1fr))',
                        gap: 8,
                    }}
                >
                    {dailySlots.map((time) => (
                        <TimeChip
                            key={time}
                            active={selectedTime === time}
                            onClick={() => setSelectedTime(time)}
                        >
                            {time}
                        </TimeChip>
                    ))}
                </Box>
            </Card>

            <Typography fontWeight={800} fontSize="1.05rem" mb={1}>
                {t('booking.results', 'Natijalar')}
            </Typography>
            <Stack spacing={1.4} pb={6}>
                {doctors.map((doctor) => (
                    <Card
                        key={doctor.id}
                        sx={{
                            display: 'flex',
                            gap: 1.4,
                            alignItems: 'center',
                            cursor: 'pointer',
                        }}
                        onClick={() => {
                            setSelectedDoctor(doctor);
                            if (bookingRef.current) {
                                bookingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                        }}
                    >
                        <Avatar
                            src={doctor.avatar}
                            alt={doctor.name}
                            sx={{ width: 70, height: 70, borderRadius: 16 }}
                        />
                        <Box sx={{ flex: 1 }}>
                            <Typography fontWeight={800}>{doctor.name}</Typography>
                            <Typography color="#6b7280">{doctor.specialization}</Typography>
                            <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
                                <AccessTimeRoundedIcon sx={{ fontSize: 18, color: '#334155' }} />
                                <Typography color="#334155" fontSize="0.95rem">
                                    09:00-16:00
                                </Typography>
                                <StarRateRoundedIcon sx={{ fontSize: 18, color: '#fbbf24' }} />
                                <Typography fontWeight={700}>{doctor.rating.toFixed(1)}</Typography>
                            </Stack>
                            <Typography color="#6b7280" fontSize="0.9rem">
                                Bron raqami: {doctor.bookingCode}
                            </Typography>
                        </Box>
                        <IconButton
                            sx={{
                                backgroundColor: selectedDoctor?.id === doctor.id ? '#1d4ed8' : '#111827',
                                color: '#fff',
                                borderRadius: 14,
                            }}
                        >
                            <ArrowForwardIosRoundedIcon fontSize="small" />
                        </IconButton>
                    </Card>
                ))}
            </Stack>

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
                    disabled={!selectedTime}
                    onClick={goAccept}
                    startIcon={<CreditCardRoundedIcon />}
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
                    {t('booking.book', 'Bron qilish')}
                </Button>
            </Box>
        </Page>
    );
}
