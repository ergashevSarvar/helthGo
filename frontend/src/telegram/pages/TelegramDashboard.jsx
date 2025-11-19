// src/telegram/pages/TelegramDashboard.jsx
import React, { useEffect, useMemo, useState } from 'react';
import {
    Avatar,
    Box,
    Button,
    CircularProgress,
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
import api from '../../api/axios';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import TelegramCloseButton from '../components/TelegramCloseButton';
import useSwipeNavigation from '../hooks/useSwipeNavigation';
import { normalizeDoctor } from '../utils/doctorHelpers';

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

const SearchResults = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(1.5),
    borderRadius: 18,
    boxShadow: '0px 16px 36px rgba(0,0,0,0.12)',
    marginBottom: theme.spacing(3.5),
}));

const SearchResultItem = styled(Box)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing(1),
    borderRadius: 14,
    transition: 'background-color 0.2s ease, transform 0.2s ease',
    cursor: 'pointer',
    '&:hover': {
        backgroundColor: '#f4f6ff',
        transform: 'translateY(-1px)',
    },
}));

const languageConfig = {
    uz: {
        title: 'Med ped klinikasi',
        search: "Shifokor F.I.Sh orqali qidiruv",
        announcements: "E'lonlar",
        bookings: 'Bronlarim',
        bookingLabel: 'Bron raqami:',
        primaryCta: 'Bron qilish',
        toggleLabel: "Tilni o'zgartirish",
        searchHint: "Kamida 2 ta belgi kiriting va qidiruvni boshlang",
        searchNoResults: 'Natija topilmadi',
        searchError: 'Qidiruvda xatolik yuz berdi',
        searchLoading: 'Qidirilmoqda...',
    },
    ru: {
        title: 'Мед пед клиникасы',
        search: 'Поиск врача по Ф.И.О.',
        announcements: 'Объявления',
        bookings: 'Мои записи',
        bookingLabel: 'Номер брони:',
        primaryCta: 'Забронировать',
        toggleLabel: 'Сменить язык',
        searchHint: 'Введите минимум 2 символа, чтобы начать поиск',
        searchNoResults: 'Ничего не найдено',
        searchError: 'Произошла ошибка при поиске',
        searchLoading: 'Поиск...',
    },
    en: {
        title: 'Med Ped Clinic',
        search: 'Search doctor by full name',
        announcements: 'Announcements',
        bookings: 'My bookings',
        bookingLabel: 'Booking ID:',
        primaryCta: 'Book now',
        toggleLabel: 'Change language',
        searchHint: 'Type at least 2 characters to start searching',
        searchNoResults: 'No doctors found',
        searchError: 'Unable to search right now',
        searchLoading: 'Searching...',
    },
};

const doctorData = [
    {
        id: 'demo-1',
        name: 'Dr. Hamza Tariq',
        specialization: 'Senior Surgeon',
        time: '10:30 AM-3:30 PM',
        bookingCode: 'AD5456',
        rating: '4.9',
        avatar:
            'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=200&q=80',
    },
    {
        id: 'demo-2',
        name: 'Dr. Alina Fatima',
        specialization: 'Senior Surgeon',
        time: '10:30 AM-3:30 PM',
        bookingCode: 'AD9685',
        rating: '5.0',
        avatar:
            'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
    },
];

const DoctorCard = ({ doctor, bookingLabel, onSelect }) => (
    <Card
        onClick={onSelect}
        sx={
            onSelect
                ? {
                      cursor: 'pointer',
                      transition: 'transform 0.2s ease',
                      '&:hover': { transform: 'translateY(-2px)' },
                  }
                : undefined
        }
    >
        <DoctorAvatar src={doctor.avatar} alt={doctor.name} imgProps={{ loading: 'lazy' }} />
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
                        {doctor.specialization}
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
                    {bookingLabel} {doctor.bookingCode}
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
    useSwipeNavigation();
    const activeLangCode = languageConfig[i18n.language?.split('-')[0]]
        ? i18n.language.split('-')[0]
        : 'uz';
    const copy = languageConfig[activeLangCode];
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');
    const trimmedSearch = searchQuery.trim();
    const minCharsReached = trimmedSearch.length >= 2;
    const shouldShowSearchPanel = trimmedSearch.length > 0;

    const formattedSearchResults = useMemo(
        () =>
            searchResults
                .map((doctor, index) => ({
                    raw: doctor,
                    ui: normalizeDoctor(doctor, activeLangCode, index),
                }))
                .filter((entry) => Boolean(entry.ui)),
        [searchResults, activeLangCode]
    );

    useEffect(() => {
        if (!minCharsReached) {
            setSearchResults([]);
            setSearchLoading(false);
            setSearchError('');
            return;
        }

        const localizedCopy = languageConfig[activeLangCode];
        let isActive = true;
        setSearchLoading(true);
        const handler = setTimeout(async () => {
            try {
                const response = await api.post('/api/doctor/search', {
                    searchingText: trimmedSearch,
                });
                if (!isActive) return;

                if (response.data?.resultCode === 0) {
                    const items = response.data?.data || [];
                    setSearchResults(items);
                    setSearchError(items.length ? '' : localizedCopy.searchNoResults);
                } else {
                    setSearchResults([]);
                    setSearchError(response.data?.resultNote || localizedCopy.searchError);
                }
            } catch (error) {
                if (!isActive) return;
                setSearchResults([]);
                setSearchError(localizedCopy.searchError);
            } finally {
                if (isActive) {
                    setSearchLoading(false);
                }
            }
        }, 350);

        return () => {
            isActive = false;
            clearTimeout(handler);
        };
    }, [trimmedSearch, minCharsReached, activeLangCode]);

    const handleDoctorSelect = (doctor) => {
        if (!doctor) return;
        navigate('/telegram/booking', { state: { doctor } });
        setSearchQuery('');
        setSearchResults([]);
    };

    return (
        <Page>
            <Header>
                <Box>
                    <Typography fontSize="1.65rem" fontWeight={800} color="#275afb">
                        {copy.title}
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                    <TelegramLanguageToggle ariaLabel={copy.toggleLabel} />
                    <TelegramCloseButton />
                </Stack>
            </Header>

            <SearchBar elevation={4}>
                <SearchIcon sx={{ color: '#2a2d3a', fontSize: 22, mr: 1 }} />
                <InputBase
                    fullWidth
                    placeholder={copy.search}
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    sx={{ fontSize: '0.95rem', color: '#5c5f6f' }}
                    inputProps={{ 'aria-label': copy.search }}
                />
            </SearchBar>
            {shouldShowSearchPanel && (
                <SearchResults elevation={4}>
                    {!minCharsReached ? (
                        <Typography color="#6b7280" textAlign="center">
                            {copy.searchHint}
                        </Typography>
                    ) : searchLoading ? (
                        <Stack alignItems="center" spacing={1} py={1}>
                            <CircularProgress size={22} />
                            <Typography color="#6b7280">{copy.searchLoading}</Typography>
                        </Stack>
                    ) : formattedSearchResults.length ? (
                        formattedSearchResults.map(({ ui, raw }) => (
                            <SearchResultItem key={ui.id} onClick={() => handleDoctorSelect(raw)}>
                                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
                                    <Avatar
                                        src={ui.avatar}
                                        alt={ui.name}
                                        imgProps={{ loading: 'lazy' }}
                                        sx={{ width: 50, height: 50, borderRadius: 14 }}
                                    />
                                    <Box>
                                        <Typography fontWeight={700} color="#111827">
                                            {ui.name}
                                        </Typography>
                                        <Typography color="#6b7280" fontSize="0.9rem">
                                            {ui.specialization}
                                        </Typography>
                                    </Box>
                                </Stack>
                                <IconButton
                                    size="small"
                                    sx={{ color: '#1f2333', backgroundColor: '#f3f4f6' }}
                                >
                                    <ArrowForwardIosRoundedIcon fontSize="inherit" />
                                </IconButton>
                            </SearchResultItem>
                        ))
                    ) : (
                        <Typography color="#6b7280" textAlign="center">
                            {searchError || copy.searchNoResults}
                        </Typography>
                    )}
                </SearchResults>
            )}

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


