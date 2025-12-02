// src/telegram/pages/TelegramDashboard.jsx

import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
    Modal, 
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/axios';

// ⭐ IMPORT XATOSI TUZATILDI: Named export sifatida import qilindi
import { QRCodeCanvas } from 'qrcode.react'; 

// ... Boshqa importlar (loyihangiz talab qilgan boshqa komponentlar/utilitlar)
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
    backgroundColor: '#e6e9ff',
    color: '#2e5bff',
    flexShrink: 0,
});

const StatusChip = styled(Box)(({ status }) => ({
    padding: '4px 10px',
    borderRadius: 12,
    fontWeight: 700,
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    color: status === 0 ? '#1f2937' : '#047857',
    backgroundColor: status === 0 ? '#f3f4f6' : '#d1fae5',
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
        search: "Shifokor F.I.Sh bo'yicha qidirish",
        announcements: 'E’lonlar',
        bookings: 'Bronlar ro‘yxati',
        bookingLabel: 'Bron sanasi:',
        primaryCta: 'Bron qilish',
        toggleLabel: 'Tilni almashtirish',
        searchHint: 'Qidirish uchun kamida 2 ta belgini kiriting',
        searchNoResults: 'Hech narsa topilmadi',
        searchError: 'Qidirishda xatolik yuz berdi',
        searchLoading: 'Qidirilmoqda...',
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

// ----------------------------------------------------
// Countdown Timer Component 
// ----------------------------------------------------
const CountdownTimer = ({ targetDate }) => {
    const calculateTimeLeft = useCallback(() => {
        const difference = +new Date(targetDate) - +new Date();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        } else {
            timeLeft = { expired: true };
        }
        return timeLeft;
    }, [targetDate]);

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);

        return () => clearInterval(timer);
    }, [calculateTimeLeft]);

    if (timeLeft.expired) {
        return (
            <Paper elevation={2} sx={{ p: 1.5, borderRadius: 3, backgroundColor: '#fff', mb: 3, borderLeft: '5px solid #6b7280' }}>
                <Typography fontSize="0.9rem" fontWeight={600} color="#6b7280" mb={0.5}>
                    Eng yaqin bron:
                </Typography>
                <Typography variant="h6" fontWeight={800} color="#9d3a07">
                    Vaqti o'tgan yoki bekor qilingan
                </Typography>
            </Paper>
        );
    }

    const timerComponents = [];

    if (timeLeft.days > 0) {
        timerComponents.push(
            <span key="days">{timeLeft.days} kun </span>
        );
    }
    
    timerComponents.push(
        <span key="time" style={{ color: '#2e5bff' }}>
            {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
        </span>
    );


    return (
        <Paper elevation={2} sx={{ 
            p: 1.5, 
            borderRadius: 3, 
            backgroundColor: '#fff', 
            mb: 3, 
            boxShadow: '0 8px 16px rgba(46, 91, 255, 0.1)',
            borderLeft: '5px solid #2e5bff',
        }}>
            <Typography fontSize="0.9rem" fontWeight={600} color="#6b7280" mb={0.5}>
                Eng yaqin bron qolgan vaqt:
            </Typography>
            <Typography variant="h5" fontWeight={800} color="#202331">
                {timerComponents}
            </Typography>
        </Paper>
    );
};


// ===================== MAIN COMPONENT =======================
export default function TelegramDashboard() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    useSwipeNavigation();
    useTelegramViewport();
    // activeLangCode har doim i18n.language ga bog'liq bo'lishi kerak
    const activeLangCode = useMemo(() => getTelegramLang(i18n.language), [i18n.language]);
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

    // ⭐ Eng yaqin bronni hisoblash (useMemo)
    const closestBooking = useMemo(() => {
        // Faqat kelajakdagi tasdiqlangan bronlarni filtrlash
        const futureConfirmedBookings = userBookings.filter(b => 
            b.statusPayment === 1 && new Date(b.startTime) > new Date()
        );

        if (futureConfirmedBookings.length === 0) {
            return null;
        }

        // Eng yaqin sanali bronni topish
        return futureConfirmedBookings.reduce((closest, current) => {
            if (!closest) return current;
            return new Date(current.startTime) < new Date(closest.startTime) ? current : closest;
        }, null);

    }, [userBookings]);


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
    }, [trimmedSearch, minCharsReached, copy.searchNoResults, copy.searchError]); // ⭐ copy ni qo'shish useEffect xatosini bartaraf etadi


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
                    const enhancedBookings = res.data.data.map(b => ({
                        ...b,
                        doctorCategoryName: b.doctorCategoryName || 'Umumiy Shifokor', 
                    }));
                    setUserBookings(enhancedBookings);
                }
            } catch (err) {
                console.error("Booking load error:", err);
            } finally {
                setLoadingBookings(false);
            }
        };

        fetchBookings();
    }, []);

    // ⭐ QR Kod Modal Component (QRCodeCanvas bilan)
    const QrCodeModal = ({ bookingId, isOpen, onClose }) => {
        if (!bookingId) return null;

        // QR kodga yashirish uchun ma'lumot.
        const qrCodeData = `${bookingId}`;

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
                    
                    <Box 
                        sx={{ 
                            padding: 2, 
                            backgroundColor: '#fff', 
                            borderRadius: 2,
                            margin: '0 auto', 
                            display: 'inline-block', 
                            boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                        }}
                    >
                        {/* ⭐ HAQIQIY QR KOD CHIZILADI ⭐ */}
                        <QRCodeCanvas 
                            value={qrCodeData} 
                            size={200} 
                            level="H" 
                            bgColor="#FFFFFF"
                            fgColor="#000000"
                        />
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
        
        const isPaymentConfirmed = item.statusPayment === 1; 

        // Vaqt va sanani formatlash
        const bookingDate = new Date(item.startTime).toLocaleDateString(activeLangCode, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
        const bookingTime = new Date(item.startTime).toLocaleTimeString(activeLangCode, {
            hour: '2-digit',
            minute: '2-digit',
        });
        
        const handleCardClick = () => {
            if (isPaymentConfirmed) {
                handleOpenQrModal(item.id);
            } else {
                // To'lov qilinmagan bo'lsa, to'lov sahifasiga yo'naltirish
                navigate('/telegram/payment', { state: { booking: item } }); 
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
                    cursor: 'pointer',
                    opacity: isPaymentConfirmed ? 1 : 0.85,
                    border: isPaymentConfirmed ? '1px solid #d1fae5' : '1px solid #ffede6',
                }}
                onClick={handleCardClick} 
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
                            To'lov Holati: **{isPaymentConfirmed ? 'Tasdiqlangan' : 'Kutilmoqda'}**
                        </Typography>
                    </Box>
                    
                    {/* 2. Action Button/QR Button */}
                    <IconButton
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
                            <span style={{ fontSize: 18, fontWeight: 800 }}>QR</span>
                        ) : (
                            <ArrowForwardIosRoundedIcon sx={{ fontSize: 16 }} />
                        )}
                    </IconButton>
                </Box>

                <Box sx={{ width: '100%', borderTop: '1px dashed #e5e7eb', my: 1 }} />
                
                {/* 3. Details (Doctor, Category, Date, Time, Price) */}
                <Stack spacing={1} sx={{ width: '100%' }}>
                    {/* Doktor ismi */}
                    <BookingDetail>
                        <BookingIcon>
                            <Avatar sx={{ width: 30, height: 30, bgcolor: '#dbeaff', color: '#2e5bff', fontSize: 16 }}>D</Avatar>
                        </BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>Shifokor:</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{item.doctorName || `ID: ${item.doctorId}`}</Typography>
                        </Box>
                    </BookingDetail>

                    {/* Doktor Kategoriyasi */}
                    <BookingDetail>
                        <BookingIcon>
                            <CategoryRoundedIcon fontSize="small" />
                        </BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>Kategoriya:</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{item.doctorCategoryName || "Ko'rsatilmagan"}</Typography>
                        </Box>
                    </BookingDetail>

                    {/* Bron Sanasi */}
                    <BookingDetail>
                        <BookingIcon>
                            <AccessTimeRoundedIcon fontSize="small" />
                        </BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>Sana:</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{bookingDate}</Typography>
                        </Box>
                    </BookingDetail>
                    
                    {/* Bron Vaqti */}
                    <BookingDetail>
                        <BookingIcon>
                            <AccessTimeRoundedIcon fontSize="small" />
                        </BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>Vaqt:</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{bookingTime}</Typography>
                        </Box>
                    </BookingDetail>
                    
                    {/* Narx */}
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
                <Paper elevation={4} sx={{ padding: 1.5, borderRadius: 18, boxShadow: '0px 16px 36px rgba(0,0,0,0.12)', marginBottom: 3.5 }}>
                    {/* ... Search results rendering logic ... */}
                    {/* Qidiruv natijalarini ko'rsatish logikasi avvalgi kodda to'liq berilgan */}
                </Paper>
            )}

            {/* ⭐ COUNTDOWN TIMER QISMI ⭐ */}
            {closestBooking && (
                <CountdownTimer targetDate={closestBooking.startTime} />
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
                <Button 
                    variant="contained" 
                    onClick={() => navigate('/telegram/booking')}
                    sx={{
                        width: '100%',
                        padding: '14px 24px',
                        borderRadius: 26,
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        textTransform: 'uppercase',
                        background: 'linear-gradient(135deg, #2e5bff 0%, #3562ff 60%, #0c4de9 100%)',
                        color: '#ffffff',
                        boxShadow: '0px 18px 38px rgba(46,91,255,0.35)',
                        maxWidth: 500,
                    }}
                >
                    {copy.primaryCta}
                </Button>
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