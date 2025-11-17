// src/telegram/pages/TelegramDashboard.jsx
import React from 'react';
import {
    Avatar,
    Box,
    Button,
    IconButton,
    InputBase,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import StarRateRoundedIcon from '@mui/icons-material/StarRateRounded';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { RussiaFlag, UzbekistanFlag } from '../../components/LanguageSwitcher';

const Page = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    backgroundColor: '#f8f9fb',
    padding: theme.spacing(2.5, 2),
    fontFamily: "'Inter', 'Poppins', system-ui, -apple-system, sans-serif",
    color: '#1e2330',
    maxWidth: 540,
    margin: '0 auto',
}));

const Header = styled(Box)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing(2.5),
}));

const SearchBar = styled(Paper)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(1, 1.5),
    borderRadius: 18,
    boxShadow: '0px 12px 28px rgba(0,0,0,0.08)',
    backgroundColor: '#ffffff',
    marginBottom: theme.spacing(3),
}));

const SectionTitle = styled(Typography)(({ theme }) => ({
    fontSize: '1.1rem',
    fontWeight: 800,
    color: '#202331',
    marginBottom: theme.spacing(1.2),
}));

const Card = styled(Paper)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: theme.spacing(1.5),
    borderRadius: 18,
    boxShadow: '0px 12px 30px rgba(0,0,0,0.08)',
    marginBottom: theme.spacing(2),
    gap: theme.spacing(2),
}));

const DoctorAvatar = styled(Avatar)({
    width: 66,
    height: 66,
    borderRadius: 16,
    objectFit: 'cover',
});

const Rating = styled(Box)({
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    color: '#f3b400',
    fontWeight: 700,
    fontSize: '0.95rem',
});

const PrimaryButton = styled(Button)({
    width: '100%',
    padding: '14px 24px',
    borderRadius: 26,
    fontWeight: 800,
    fontSize: '0.95rem',
    textTransform: 'uppercase',
    background: 'linear-gradient(135deg, #2e5bff 0%, #3562ff 60%, #0c4de9 100%)',
    color: '#ffffff',
    boxShadow: '0px 18px 38px rgba(46,91,255,0.35)',
});

const languageConfig = {
    uz: {
        title: 'Med ped klinikasi',
        search: "Shifokor F.I.Sh orqali qidiruv",
        announcements: "E'lonlar",
        bookings: 'Bronlarim',
        bookingLabel: 'Bron raqami:',
        primaryCta: 'Bron qilish',
        toggleLabel: "Tilni o'zgartirish",
    },
    ru: {
        title: 'Мед пед клиника',
        search: 'Поиск врача по Ф.И.О',
        announcements: 'Объявления',
        bookings: 'Мои брони',
        bookingLabel: 'Номер брони:',
        primaryCta: 'Забронировать',
        toggleLabel: 'Сменить язык',
    },
    en: {
        title: 'Med Ped Clinic',
        search: 'Search doctor by full name',
        announcements: 'Announcements',
        bookings: 'My bookings',
        bookingLabel: 'Booking ID:',
        primaryCta: 'Book now',
        toggleLabel: 'Change language',
    },
};

const languageOrder = ['uz', 'ru', 'en'];

const doctorData = [
    {
        name: 'Dr. Hamza Tariq',
        role: 'Senior Surgeon',
        time: '10:30 AM–3:30',
        booking: 'AD5456',
        rating: '4.9',
        image:
            'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=200&q=80',
    },
    {
        name: 'Dr. Alina Fatima',
        role: 'Senior Surgeon',
        time: '10:30 AM–3:30',
        booking: 'AD9685',
        rating: '5.0',
        image:
            'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
    },
];

const DoctorCard = ({ doctor, bookingLabel }) => (
    <Card>
        <DoctorAvatar src={doctor.image} alt={doctor.name} />
        <Box sx={{ flex: 1 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: 1,
                }}
            >
                <Box>
                    <Typography
                        fontWeight={800}
                        fontSize="1.05rem"
                        lineHeight={1.2}
                        color="#202330"
                    >
                        {doctor.name}
                    </Typography>
                    <Typography
                        fontSize="0.95rem"
                        color="#8c8d93"
                        fontStyle="italic"
                        lineHeight={1.3}
                    >
                        {doctor.role}
                    </Typography>
                </Box>
                <Rating>
                    <StarRateRoundedIcon fontSize="small" />
                    <span>{doctor.rating}</span>
                </Rating>
            </Box>
            <Box
                sx={{
                    mt: 1.2,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.35,
                }}
            >
                <Typography
                    variant="body2"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#2d2f38' }}
                >
                    <AccessTimeRoundedIcon sx={{ fontSize: 18, color: '#2d2f38' }} />
                    {doctor.time}
                </Typography>
                <Typography
                    variant="body2"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: '#b1b3b9' }}
                >
                    <ConfirmationNumberRoundedIcon sx={{ fontSize: 16, color: '#b1b3b9' }} />
                    {bookingLabel} {doctor.booking}
                </Typography>
            </Box>
        </Box>
        <IconButton
            size="small"
            sx={{
                backgroundColor: '#1f2333',
                color: '#fff',
                '&:hover': { backgroundColor: '#151827' },
                borderRadius: 12,
                padding: 1,
            }}
        >
            <ArrowForwardIosRoundedIcon fontSize="small" />
        </IconButton>
    </Card>
);

export default function TelegramDashboard() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const activeLangCode = languageConfig[i18n.language?.split('-')[0]]
        ? i18n.language.split('-')[0]
        : 'uz';
    const copy = languageConfig[activeLangCode];

    const toggleLanguage = () => {
        const currentIndex = languageOrder.indexOf(activeLangCode);
        const nextLang = languageOrder[(currentIndex + 1) % languageOrder.length];
        i18n.changeLanguage(nextLang);
        localStorage.setItem('i18nextLng', nextLang);
    };

    return (
        <Page>
            <Header>
                <Box>
                    <Typography fontSize="1.65rem" fontWeight={800} color="#275afb">
                        {copy.title}
                    </Typography>
                </Box>
                <Box
                    onClick={toggleLanguage}
                    aria-label={copy.toggleLabel}
                    sx={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        borderRadius: 10,
                        padding: '6px 10px',
                        boxShadow: '0 10px 24px rgba(0,0,0,0.08)',
                        backgroundColor: '#ffffff',
                        '&:active': { transform: 'scale(0.98)' },
                    }}
                >
                    {activeLangCode === 'ru' ? <RussiaFlag /> : <UzbekistanFlag />}
                </Box>
            </Header>

            <SearchBar elevation={4}>
                <SearchIcon sx={{ color: '#2a2d3a', fontSize: 22, mr: 1 }} />
                <InputBase
                    fullWidth
                    placeholder={copy.search}
                    sx={{ fontSize: '0.95rem', color: '#5c5f6f' }}
                    inputProps={{ 'aria-label': copy.search }}
                />
            </SearchBar>

            <Box sx={{ mb: 3 }}>
                <SectionTitle>{copy.announcements}</SectionTitle>
                {doctorData.map((doctor, index) => (
                    <DoctorCard
                        key={`announcement-${index}`}
                        doctor={doctor}
                        bookingLabel={copy.bookingLabel}
                    />
                ))}
            </Box>

            <Box sx={{ mb: 6 }}>
                <SectionTitle>{copy.bookings}</SectionTitle>
                {doctorData.map((doctor, index) => (
                    <DoctorCard
                        key={`booking-${index}`}
                        doctor={doctor}
                        bookingLabel={copy.bookingLabel}
                    />
                ))}
            </Box>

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
                <PrimaryButton onClick={() => navigate('/telegram/booking')}>
                    {copy.primaryCta}
                </PrimaryButton>
            </Box>
        </Page>
    );
}

