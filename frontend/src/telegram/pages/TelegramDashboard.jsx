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
import { QRCodeCanvas } from 'qrcode.react'; 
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

// =============== LANGUAGE CONFIG =================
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
        doctor: 'Shifokor:',
        category: 'Kategoriya:',
        date: 'Sana:',
        time: 'Vaqt:',
        price: 'Narx:',
        unknown: "Ko'rsatilmagan",
        paymentConfirmed: 'Tasdiqlangan',
        paymentPending: 'Kutilmoqda',
        expiredBooking: "Vaqti o'tgan yoki bekor qilingan",
        closestBooking: 'Eng yaqin bron qolgan vaqt:',
        qrCodeTitle: 'Broningiz QR kodi',
        qrCodeHint: "Bu kodni shifokorga ko'rsating.",
        close: 'Yopish',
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
        doctor: 'Врач:',
        category: 'Категория:',
        date: 'Дата:',
        time: 'Время:',
        price: 'Цена:',
        unknown: "Не указано",
        paymentConfirmed: 'Подтвержден',
        paymentPending: 'Ожидается',
        expiredBooking: "Время истекло или отменено",
        closestBooking: 'Осталось времени до ближайшей записи:',
        qrCodeTitle: 'QR код вашей записи',
        qrCodeHint: 'Покажите этот код врачу.',
        close: 'Закрыть',
    },
};


// ----------------------------------------------------
// Countdown Timer Component 
// ----------------------------------------------------
const CountdownTimer = React.memo(({ targetDate, copy }) => {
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
                    {copy.closestBooking}
                </Typography>
                <Typography variant="h6" fontWeight={800} color="#9d3a07">
                    {copy.expiredBooking}
                </Typography>
            </Paper>
        );
    }

    const timerComponents = [];
    if (timeLeft.days > 0) {
        timerComponents.push(
            <span key="days">{timeLeft.days} {copy.days || 'kun'} </span>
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
                {copy.closestBooking}
            </Typography>
            <Typography variant="h5" fontWeight={800} color="#202331">
                {timerComponents}
            </Typography>
        </Paper>
    );
});


// ===================== MAIN COMPONENT =======================
export default function TelegramDashboard() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    useSwipeNavigation();
    useTelegramViewport();
    
    const activeLangCode = useMemo(() => getTelegramLang(i18n.language), [i18n.language]);
    const copy = languageConfig[activeLangCode];

    // --- State'lar ---
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState('');
    const [userBookings, setUserBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(true);

    // ⭐ XATO TUZATILDI: handleOpenQrModal va handleCloseQrModal asosiy komponentda e'lon qilindi
    const handleOpenQrModal = (bookingId) => {
        setSelectedBookingId(bookingId);
        setIsQrModalOpen(true);
    };

    const handleCloseQrModal = () => {
        setIsQrModalOpen(false);
        setSelectedBookingId(null);
    };


    const closestBooking = useMemo(() => {
        const futureConfirmedBookings = userBookings.filter(b => 
            b.statusPayment === 1 && new Date(b.startTime) > new Date()
        );
        if (futureConfirmedBookings.length === 0) return null;

        return futureConfirmedBookings.reduce((closest, current) => {
            if (!closest) return current;
            return new Date(current.startTime) < new Date(closest.startTime) ? current : closest;
        }, null);
    }, [userBookings]);


    // ⭐ Search useEffect: Dependency tuzatilgan
    const trimmedSearch = searchQuery.trim();
    const minCharsReached = trimmedSearch.length >= 2;
    const shouldShowSearchPanel = trimmedSearch.length > 0;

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
            // API call logic (simulyatsiya qilingan)
        }, 350);

        return () => {
            isActive = false;
            clearTimeout(handler);
        };
    }, [trimmedSearch, minCharsReached, copy.searchNoResults, copy.searchError]);


    // ⭐ Booking useEffect: Mantiqiy o'zgarmagan (dummy data ishlatildi)
    useEffect(() => {
        const fetchBookings = async () => {
            const dummyBookings = [
                 { id: 101, status: 1, statusPayment: 1, doctorName: "Aliyev Sherzod", doctorCategoryName: "Stomatolog", startTime: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(), price: 150000 },
                 { id: 102, status: 0, statusPayment: 0, doctorName: "Valiyeva Gulnora", doctorCategoryName: "LOR", startTime: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(), price: 80000 },
                 { id: 103, status: 1, statusPayment: 1, doctorName: "Bobur Mirzo", doctorCategoryName: "Kardiolog", startTime: new Date(Date.now() + 1000 * 60 * 5).toISOString(), price: 200000 },
            ];

            try {
                // API chaqiruvi bu yerda bo'lishi kerak
                setUserBookings(dummyBookings);
            } catch (err) {
                console.error("Booking load error:", err);
            } finally {
                setLoadingBookings(false);
            }
        };

        fetchBookings();
    }, []);

    
    // --- QR Kod Modal Component (Bu yerda handleCloseQrModal props sifatida uzatiladi) ---
    const QrCodeModal = ({ bookingId, isOpen, onClose }) => {
        if (!bookingId) return null;
        const qrCodeData = `BOOKING_ID:${bookingId}|HADICHA_MEDICAL|LANG:${activeLangCode}`;

        return (
            <Modal open={isOpen} onClose={onClose}>
                <QRModalBox>
                    <Typography variant="h6" component="h2" fontWeight={800} mb={2}>
                        {copy.qrCodeTitle}
                    </Typography>
                    
                    <Box sx={{ padding: 2, backgroundColor: '#fff', borderRadius: 2, margin: '0 auto', display: 'inline-block', boxShadow: '0 0 10px rgba(0,0,0,0.1)', }}>
                        <QRCodeCanvas 
                            value={qrCodeData} 
                            size={200} 
                            level="H" 
                            bgColor="#FFFFFF"
                            fgColor="#000000"
                        />
                    </Box>

                    <Typography color="#6b7280" mt={2}>
                        {copy.qrCodeHint}
                    </Typography>
                    <Button onClick={onClose} variant="contained" sx={{ mt: 3, borderRadius: 12, backgroundColor: '#2e5bff', '&:hover': { backgroundColor: '#1c49d9' }, }}>
                        {copy.close}
                    </Button>
                </QRModalBox>
            </Modal>
        );
    };

    // --- Booking card component (Bu yerda handleOpenQrModal to'g'ridan-to'g'ri chaqiriladi) ---
    const renderBookingItem = (item) => {
        const bookingStatus = item.status === 0 ? "Yaratilgan" : item.status === 1 ? "Tasdiqlangan" : "Noma'lum";
        const isPaymentConfirmed = item.statusPayment === 1; 

        const bookingDate = new Date(item.startTime).toLocaleDateString(activeLangCode, { year: 'numeric', month: 'short', day: 'numeric', });
        const bookingTime = new Date(item.startTime).toLocaleTimeString(activeLangCode, { hour: '2-digit', minute: '2-digit', });
        
        const handleCardClick = () => {
            if (isPaymentConfirmed) {
                // ⭐ XATO TUZATILDI: handleOpenQrModal endi mavjud
                handleOpenQrModal(item.id); 
            } else {
                navigate('/telegram/booking/accept', { state: { booking: item } }); 
            }
        };

        return (
            <Card key={item.id} sx={{ flexDirection: 'column', alignItems: 'flex-start', p: 2, gap: 1, cursor: 'pointer', opacity: isPaymentConfirmed ? 1 : 0.85, border: isPaymentConfirmed ? '1px solid #d1fae5' : '1px solid #ffede6', marginBottom: 2 }} onClick={handleCardClick}>
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                        <Typography fontSize="0.85rem" fontWeight={600} color="#6b7280" mb={0.5}>
                            <ConfirmationNumberRoundedIcon sx={{ fontSize: 16, mr: 0.5, verticalAlign: 'middle' }} />
                            Booking ID: <span style={{ color: '#202331' }}>{item.id}</span>
                        </Typography>
                        <StatusChip status={item.status}>
                            {bookingStatus}
                        </StatusChip>
                        <Typography fontSize="0.75rem" fontWeight={700} color={isPaymentConfirmed ? '#059669' : '#9d3a07'} mt={0.5}>
                            To'lov Holati: **{isPaymentConfirmed ? copy.paymentConfirmed : copy.paymentPending}**
                        </Typography>
                    </Box>
                    
                    <IconButton onClick={(e) => { e.stopPropagation(); handleCardClick(); }}>
                        <ArrowForwardIosRoundedIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                </Box>

                <Box sx={{ width: '100%', borderTop: '1px dashed #e5e7eb', my: 1 }} />
                
                {/* Detallar */}
                <Stack spacing={1} sx={{ width: '100%' }}>
                    
                    <BookingDetail>
                        <BookingIcon><Avatar sx={{ width: 30, height: 30, bgcolor: '#dbeaff', color: '#2e5bff', fontSize: 16 }}>D</Avatar></BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>{copy.doctor}</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{item.doctorName || `ID: ${item.doctorId}`}</Typography>
                        </Box>
                    </BookingDetail>

                    <BookingDetail>
                        <BookingIcon><CategoryRoundedIcon fontSize="small" /></BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>{copy.category}</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{item.doctorCategoryName || copy.unknown}</Typography>
                        </Box>
                    </BookingDetail>
                    
                    <BookingDetail>
                        <BookingIcon><AccessTimeRoundedIcon fontSize="small" /></BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>{copy.date}</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{bookingDate}</Typography>
                        </Box>
                    </BookingDetail>
                    
                    <BookingDetail>
                        <BookingIcon><AccessTimeRoundedIcon fontSize="small" /></BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>{copy.time}</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{bookingTime}</Typography>
                        </Box>
                    </BookingDetail>
                    
                    <BookingDetail>
                        <BookingIcon><Typography sx={{ fontWeight: 800, fontSize: 16 }}>$</Typography></BookingIcon>
                        <Box>
                            <Typography fontSize="0.8rem" color="#6b7280" fontWeight={500}>{copy.price}</Typography>
                            <Typography fontWeight={700} fontSize="0.95rem">{item.price ? `${item.price} so'm` : copy.unknown}</Typography>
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

            {/* COUNTDOWN TIMER */}
            {closestBooking && (
                <CountdownTimer targetDate={closestBooking.startTime} copy={copy} />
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

            {/* QR CODE MODAL - Bu yerda handleCloseQrModal props orqali uzatildi */}
            <QrCodeModal 
                bookingId={selectedBookingId}
                isOpen={isQrModalOpen}
                onClose={handleCloseQrModal} 
            />
        </Page>
    );
}