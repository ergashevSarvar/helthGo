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
    Modal, // Modal komponenti import qilindi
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
import useSwipeNavigation from '../hooks/useSwipeNavigation';
import useTelegramViewport from '../hooks/useTelegramViewport';
import { normalizeDoctor } from '../utils/doctorHelpers';
import { getTelegramLang } from '../utils/language';


// ========== STYLES ==========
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

// --- Booking Card & QR Modal Styles ---

const BookingDetail = styled(Box)({
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
});

const BookingIcon = styled(Box)({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#e6e9ff', // Light blue background for icons
    color: '#2e5bff', // Primary blue color for icons
    flexShrink: 0,
});

const StatusChip = styled(Box)(({ status }) => ({
    padding: '4px 10px',
    borderRadius: 12,
    fontWeight: 700,
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    color: status === 0 ? '#1f2937' : '#047857', // Created: Dark, Confirmed: Green
    backgroundColor: status === 0 ? '#f3f4f6' : '#d1fae5', // Created: Light Gray, Confirmed: Light Green
    alignSelf: 'flex-start',
    letterSpacing: 0.5,
}));

const QRModalBox = styled(Box)(({ theme }) => ({
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 300,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    boxShadow: '0px 24px 60px rgba(0,0,0,0.2)',
    padding: theme.spacing(3),
    textAlign: 'center',
    outline: 'none',
}));

// =============== LANGUAGE =================
const languageConfig = {
    uz: {
        title: 'Hadicha medical',
        search: "Шифокор Ф.И.Ш бўйича қидириш",
        announcements: 'Эълонлар',
        bookings: 'Бронлар рўйхати',
        bookingLabel: 'Брон санаси:',
        primaryCta: 'Брон қилиш',
        toggleLabel: 'Тилни алмаштириш',
        searchHint: 'Қидириш учун камида 2 та белгини киритинг',
        searchNoResults: 'Ҳеч нарса топилмади',
        searchError: 'Қидиришда хатолик юз берди',
        searchLoading: 'Қидирилмоқда...',
    },
    ru: {
        title: 'Хадича медикал',
        search: 'Поиск врача по Ф.И.О.',
        announcements: 'Объявления',
        bookings: 'Список записей',
        bookingLabel: 'Дата записи:',
        primaryCta: 'Записаться',
        toggleLabel: 'Сменить язык',
        searchHint: 'Введите минимум 2 символа',
        searchNoResults: 'Ничего не найдено',
        searchError: 'Ошибка при поиске',
        searchLoading: 'Поиск...',
    },
};


// ===================== MAIN COMPONENT =======================
export default function TelegramDashboard() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    useSwipeNavigation();
    useTelegramViewport();
    const activeLangCode = getTelegramLang(i18n.language);
    const copy = languageConfig[activeLangCode];

    // --- QR Modal State ---
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);

    const handleOpenQrModal = (bookingId) => {
        setSelectedBookingId(bookingId);
        setIsQrModalOpen(true);
    };

    const handleCloseQrModal = () => {
        setIsQrModalOpen(false);
        setSelectedBookingId(null);
    };

    // --- Search State ---
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');

    // --- Booking State ---
    const [userBookings, setUserBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(true);

    // ========== SEARCH HANDLING ==========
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
                    setSearchError(items.length ? '' : copy.searchNoResults);
                } else {
                    setSearchResults([]);
                    setSearchError(response.data?.resultNote || copy.searchError);
                }
            } catch (error) {
                if (!isActive) return;
                setSearchResults([]);
                setSearchError(copy.searchError);
            } finally {
                if (isActive) setSearchLoading(false);
            }
        }, 350);

        return () => {
            isActive = false;
            clearTimeout(handler);
        };
    }, [trimmedSearch, minCharsReached, activeLangCode]);


    // ⭐⭐⭐ BACKEND BOOKING LIST ⭐⭐⭐
    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const userData = JSON.parse(localStorage.getItem('userData'));
                const token = localStorage.getItem('token');

                if (!userData?.id) {
                    setLoadingBookings(false);
                    return;
                }

                const res = await api.post(
                    "/api/booking/getAllByPatientId",
                    { patientId: userData.id },
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                if (res.data?.resultCode === 0) {
                    setUserBookings(res.data.data);
                }
            } catch (err) {
                console.error("Booking load error:", err);
            } finally {
                setLoadingBookings(false);
            }
        };

        fetchBookings();
    }, []);

    // ⭐ QR Kod Modal Component
    const QrCodeModal = ({ bookingId, isOpen, onClose }) => {
        if (!bookingId) return null;

        const qrCodeData = `BOOKING_ID:${bookingId}|HADICHA_MEDICAL`;

        return (
            <Modal
                open={isOpen}
                onClose={onClose}
                aria-labelledby="qr-code-title"
            >
                <QRModalBox>
                    <Typography id="qr-code-title" variant="h6" component="h2" fontWeight={800} mb={2}>
                        Broningiz QR kodi
                    </Typography>
                    
                    {/* Eslatma: Haqiqiy QR kod uchun 'qrcode.react' kabi kutubxona kerak. */}
                    <Box 
                        sx={{ 
                            width: 200, 
                            height: 200, 
                            backgroundColor: '#e0e0e0', 
                            margin: '0 auto', 
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '4px solid #f8f9fb',
                        }}
                    >
                        <Typography fontWeight={700} color="#6b7280" textAlign="center">
                            QR Code Placeholder <br/> (ID: {bookingId})
                        </Typography>
                    </Box>

                    <Typography color="#6b7280" mt={2}>
                        Bu kodni shifokorga ko'rsating.
                    </Typography>
                    <Button 
                        onClick={onClose} 
                        variant="contained"
                        sx={{
                            mt: 3,
                            borderRadius: 12,
                            backgroundColor: '#2e5bff',
                            '&:hover': { backgroundColor: '#1c49d9' },
                        }}
                    >
                        Yopish
                    </Button>
                </QRModalBox>
            </Modal>
        );
    };

    // ⭐ Booking card component
    const renderBookingItem = (item) => {
        const bookingStatus = item.status === 0 ? "Yaratilgan" : item.status === 1 ? "Tasdiqlangan" : "Noma'lum";
        const statusColor = item.status === 0 ? '#1e2330' : '#059669'; // Dark or Green
        
        // Yangi qo'shilgan payment statusini tekshirish
        const isPaymentConfirmed = item.statusPayment === 1; 

        const formattedDate = new Date(item.startTime).toLocaleString(activeLangCode, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

        const handleCardClick = () => {
            if (isPaymentConfirmed) {
                handleOpenQrModal(item.id);
            } else {
                navigate('/telegram/booking/accept', { state: { booking: item } });
            }
        };

        return (
            <Card 
                key={item.id} 
                sx={{ 
                    flexDirection: 'column', 
                    alignItems: 'flex-start', 
                    p: 2, 
                    gap: 1,
                    cursor: isPaymentConfirmed ? 'pointer' : 'default', // cursor o'zgarishi
                    opacity: isPaymentConfirmed ? 1 : 0.9,
                }}
                onClick={handleCardClick} // Barcha kartaning click eventini boshqarish
            >
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    {/* 1. ID and Status */}
                    <Box>
                        <Typography fontSize="0.85rem" fontWeight={600} color="#6b7280" mb={0.5}>
                            <ConfirmationNumberRoundedIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                            Booking ID: <span style={{ color: '#202331' }}>{item.id}</span>
                        </Typography>
                        <StatusChip status={item.status}>
                            {bookingStatus}
                        </StatusChip>
                        <Typography fontSize="0.75rem" fontWeight={700} color={isPaymentConfirmed ? '#059669' : '#9d3a07'} mt={0.5}>
                            To'lov Holati: {isPaymentConfirmed ? 'Tasdiqlangan' : 'Kutilmoqda'}
                        </Typography>
                    </Box>
                    
                    {/* 2. Action Button/QR Button */}
                    <IconButton
                        // Tugmani alohida bosishni ham ta'minlash uchun e.stopPropagation() ishlatildi
                        onClick={(e) => {
                            e.stopPropagation(); 
                            handleCardClick();
                        }}
                        sx={{
                            backgroundColor: isPaymentConfirmed ? '#d1fae5' : '#e6e9ff',
                            color: isPaymentConfirmed ? '#059669' : '#2e5bff',
                            borderRadius: 10,
                            width: 40,
                            height: 40,
                            '&:hover': { backgroundColor: isPaymentConfirmed ? '#a7f3d0' : '#d0d6ff' },
                            flexShrink: 0,
                            mt: -0.5,
                        }}
                    >
                        {isPaymentConfirmed ? (
                            <span style={{ fontSize: 18, fontWeight: 800 }}>QR</span> // QR code simulyatsiyasi
                        ) : (
                            <ArrowForwardIosRoundedIcon sx={{ fontSize: 16 }} />
                        )}
                    </IconButton>
                </Box>

                <Box sx={{ width: '100%', borderTop: '1px dashed #e5e7eb', my: 1 }} />
                
                {/* 3. Details (Doctor, Date, Price) */}
                <Stack spacing={1} sx={{ width: '100%' }}>
                    <BookingDetail>
                        <BookingIcon>
                            <Avatar sx={{ width: 30, height: 30, bgcolor: '#dbeaff', color: '#2e5bff', fontSize: 16 }}>D</Avatar>
                        </BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>Shifokor:</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{item.doctorName || `ID: ${item.doctorId}`}</Typography>
                        </Box>
                    </BookingDetail>

                    <BookingDetail>
                        <BookingIcon>
                            <AccessTimeRoundedIcon fontSize="small" />
                        </BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>Bron Sanasi:</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem" color={statusColor}>{formattedDate}</Typography>
                        </Box>
                    </BookingDetail>
                    
                    <BookingDetail>
                        <BookingIcon>
                            <Typography sx={{ fontWeight: 800, fontSize: 16 }}>$</Typography>
                        </BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>Narx:</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{item.price ? `${item.price} so'm` : "Ko'rsatilmagan"}</Typography>
                        </Box>
                    </BookingDetail>
                </Stack>

            </Card>
        );
    };


    // ===================== RENDER =======================
    return (
        <Page>
            {/* HEADER */}
            <Header>
                <Typography fontSize="1.65rem" fontWeight={800} color="#275afb">
                    {copy.title}
                </Typography>
                <TelegramLanguageToggle ariaLabel={copy.toggleLabel} />
            </Header>

            {/* SEARCH BAR */}
            <SearchBar elevation={4}>
                <SearchIcon sx={{ color: '#2a2d3a', fontSize: 22, mr: 1 }} />
                <InputBase
                    fullWidth
                    placeholder={copy.search}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{ fontSize: '0.95rem', color: '#5c5f6f' }}
                />
            </SearchBar>

            {/* SEARCH RESULTS */}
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
                            <SearchResultItem key={ui.id} onClick={() => navigate('/telegram/booking', { state: { doctor: raw } })}>
                                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1 }}>
                                    <Avatar
                                        src={ui.avatar}
                                        alt={ui.name}
                                        sx={{ width: 50, height: 50, borderRadius: 14 }}
                                    />
                                    <Box>
                                        <Typography fontWeight={700}>{ui.name}</Typography>
                                        <Typography color="#6b7280" fontSize="0.9rem">
                                            {ui.specialization}
                                        </Typography>
                                    </Box>
                                </Stack>
                                <IconButton size="small" sx={{ color: '#1f2333', backgroundColor: '#f3f4f6' }}>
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

            {/* BOOKING LIST */}
            <Box sx={{ mb: 6 }}>
                <SectionTitle>{copy.bookings}</SectionTitle>

                {loadingBookings ? (
                    <Stack alignItems="center" py={2}>
                        <CircularProgress />
                    </Stack>
                ) : userBookings.length === 0 ? (
                    <Typography color="#6b7280">Sizda hali bookinglar yo‘q</Typography>
                ) : (
                    userBookings.map((b) => renderBookingItem(b))
                )}
            </Box>

            {/* BOTTOM BUTTON */}
            <Box sx={{
                position: 'fixed',
                left: 0,
                right: 0,
                bottom: 12,
                display: 'flex',
                justifyContent: 'center',
                px: 2,
            }}>
                <PrimaryButton onClick={() => navigate('/telegram/booking')}>
                    {copy.primaryCta}
                </PrimaryButton>
            </Box>

            {/* QR CODE MODAL */}
            <QrCodeModal 
                bookingId={selectedBookingId}
                isOpen={isQrModalOpen}
                onClose={handleCloseQrModal}
            />
        </Page>
    );
}