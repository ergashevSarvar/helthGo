// src/telegram/pages/TelegramDashboard.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    Divider,
    IconButton,
    InputBase,
    Paper,
    Snackbar,
    Stack,
    Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import ArrowForwardIosRoundedIcon from '@mui/icons-material/ArrowForwardIosRounded';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import StarRateRoundedIcon from '@mui/icons-material/StarRateRounded';
import PaidRoundedIcon from '@mui/icons-material/PaidRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import QrCode2RoundedIcon from '@mui/icons-material/QrCode2Rounded';
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded';
import CreditCardRoundedIcon from '@mui/icons-material/CreditCardRounded';
import ConfirmationNumberRoundedIcon from '@mui/icons-material/ConfirmationNumberRounded';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const Page = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    background: 'linear-gradient(180deg, #f7f8ff 0%, #f3f6ff 30%, #ffffff 100%)',
    padding: theme.spacing(2, 1.5, 6),
    fontFamily: "'Inter', 'Poppins', system-ui, -apple-system, sans-serif",
    color: '#0f172a',
    maxWidth: 540,
    margin: '0 auto',
}));

const GlassyCard = styled(Paper)(({ theme }) => ({
    background: '#ffffff',
    borderRadius: 18,
    padding: theme.spacing(2),
    boxShadow:
        '0 20px 60px rgba(12, 62, 224, 0.08), 0 4px 20px rgba(50, 53, 79, 0.08)',
    border: '1px solid rgba(44, 70, 255, 0.04)',
}));

const InlineBadge = styled(Chip)({
    borderRadius: 10,
    backgroundColor: '#e8f0ff',
    color: '#1d4ed8',
    fontWeight: 700,
    letterSpacing: 0.2,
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
    '&:hover': {
        backgroundColor: active ? '#0b5ed7' : '#eef1f8',
    },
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
})(({ active, disabled }) => ({
    minWidth: 96,
    borderRadius: 14,
    padding: '10px 12px',
    textTransform: 'none',
    fontWeight: 700,
    color: disabled ? '#94a3b8' : active ? '#ffffff' : '#1f2937',
    backgroundColor: disabled ? '#e2e8f0' : active ? '#0d6efd' : '#eef2ff',
    boxShadow: active ? '0 12px 26px rgba(13, 110, 253, 0.28)' : 'none',
    border: '1px solid transparent',
    justifyContent: 'center',
    '&:hover': {
        backgroundColor: disabled ? '#e2e8f0' : active ? '#0b5ed7' : '#e5e7ff',
    },
}));

const PaymentMethod = styled(Button, {
    shouldForwardProp: (prop) => prop !== 'active',
})(({ active }) => ({
    borderRadius: 14,
    padding: '10px 14px',
    border: active ? '2px solid #0d6efd' : '1px solid #e5e7eb',
    backgroundColor: active ? 'rgba(13,110,253,0.08)' : '#fff',
    fontWeight: 800,
    textTransform: 'none',
    color: '#0f172a',
    boxShadow: active ? '0 12px 30px rgba(13,110,253,0.18)' : 'none',
}));

const baseDoctorTypes = [
    { id: 'consult', name: 'Doktor qabuliga yozilish', icon: 'MD' },
    { id: 'stom', name: 'Stamatolog', icon: 'ST' },
    { id: 'uzi', name: 'UZI apparati', icon: 'UZI' },
    { id: 'lab', name: 'Laboratoriya', icon: 'LAB' },
];

const baseDoctors = [
    {
        id: 'd1',
        name: 'Dr. Hamza Tariq',
        specialization: 'Senior Surgeon',
        rating: 4.9,
        price: 120000,
        bookingCode: 'AD5456',
        typeId: 'consult',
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
        typeId: 'consult',
        avatar:
            'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=200&q=80',
    },
    {
        id: 'd3',
        name: 'Dr. Olivia Turner',
        specialization: 'Stamatolog',
        rating: 4.8,
        price: 110000,
        bookingCode: 'ST8842',
        typeId: 'stom',
        avatar:
            'https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=200&q=80',
    },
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

const uiCopy = {
    uz: {
        back: 'Joy band qilish',
        search: "Shifokor F.I.Sh orqali qidiruv",
        serviceTitle: 'Xizmat turini tanlang',
        bookingTitle: 'Bron vaqtini tanlash',
        dayTitle: 'Noyabr oyning kuni',
        availableTimes: "Band qilish mumkin bo'lgan vaqtlar",
        payment: "To'lov usuli",
        pay: "To'lov qilish",
        results: 'Natijalar',
        noResults: 'Hech narsa topilmadi. Boshqa filterni sinab ko`ring.',
        book: 'Bron qilish',
        doctorBooked: 'Doktor va vaqtni tanlang.',
        timeTaken: "Tanlagan vaqtingiz boshqa foydalanuvchi tomonidan band qilindi.",
        noDoctor: 'Doktor tanlanmagan. Qidiruvdan birini belgilang.',
        noSlots: "Bu sana uchun bo'sh vaqt qolmadi.",
    },
    ru: {
        back: 'Бронирование',
        search: 'Поиск врача по Ф.И.О',
        serviceTitle: 'Выберите услугу',
        bookingTitle: 'Выбор времени',
        dayTitle: 'День месяца',
        availableTimes: 'Доступные времена',
        payment: 'Способ оплаты',
        pay: 'Оплатить',
        results: 'Результаты',
        noResults: 'Ничего не найдено. Попробуйте другой фильтр.',
        book: 'Забронировать',
        doctorBooked: 'Выберите врача и время.',
        timeTaken: 'Это время только что заняли.',
        noDoctor: 'Доктор не выбран. Выберите из поиска.',
        noSlots: 'На эту дату свободных слотов нет.',
    },
    en: {
        back: 'Book a slot',
        search: 'Search doctor by full name',
        serviceTitle: 'Select service',
        bookingTitle: 'Pick booking time',
        dayTitle: 'Month day',
        availableTimes: 'Available times',
        payment: 'Payment method',
        pay: 'Pay now',
        results: 'Results',
        noResults: 'Nothing found. Try another filter.',
        book: 'Book',
        doctorBooked: 'Select doctor and time.',
        timeTaken: 'This time was just taken.',
        noDoctor: 'No doctor selected. Choose from search.',
        noSlots: 'No free slots for this date.',
    },
};

const formatPrice = (value) =>
    new Intl.NumberFormat('uz-UZ').format(Math.round(value || 0));

const getDateKey = (date) => date.toISOString().split('T')[0];

const generateDays = (count = 5) => {
    const today = new Date();
    return Array.from({ length: count }).map((_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        return {
            label: d.getDate(),
            weekday: weekday[d.getDay()],
            month: monthNames[d.getMonth()],
            value: getDateKey(d),
        };
    });
};

const mapDoctorTypes = (apiTypes) =>
    (apiTypes || []).map((item, idx) => ({
        id: item.id || item.guid || item.typeId || item.code || `remote-${idx}`,
        name: item.name || item.title || item.label || item.typeName || 'Noma\'lum',
        icon: baseDoctorTypes[idx % baseDoctorTypes.length]?.icon || 'MD',
    }));

const normalizeDoctor = (item, idx) => {
    const fullName =
        item.fullName ||
        item.name ||
        [item.firstname, item.lastname, item.middlename]
            .filter(Boolean)
            .join(' ')
            .trim() ||
        `Doktor ${idx + 1}`;

    return {
        id: item.id || item.doctorId || item.guid || `doctor-${idx}`,
        name: fullName,
        specialization:
            item.specialization ||
            item.position ||
            item.doctorType?.name ||
            item.type?.name ||
            'Shifokor',
        rating: Number(item.rate || item.rating || 4.7),
        price: item.price || item.servicePrice || 120000,
        bookingCode: item.bookingCode || item.code || 'AD5456',
        typeId:
            item.doctorType?.id ||
            item.doctorTypeId ||
            item.typeId ||
            item.categoryId ||
            'consult',
        avatar:
            item.imageUrl ||
            item.photo ||
            'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=200&q=80',
    };
};

const buildInitialAvailability = (docs, days) => {
    const availability = {};
    docs.forEach((doc, idx) => {
        days.forEach((day) => {
            const base =
                doc.times?.[day.value] ||
                doc.schedule?.[day.value] ||
                doc.timeSlots ||
                dailySlots.slice(0, 12 - (idx % 3) * 2);
            const key = `${doc.id}-${day.value}`;
            availability[key] = Array.from(new Set(base));
        });
    });
    return availability;
};

const PaymentReceipt = ({ open, onClose, booking }) => {
    if (!booking) return null;

    return (
        <Box
            sx={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15,18,35,0.4)',
                display: open ? 'flex' : 'none',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1400,
                padding: 2,
            }}
        >
            <GlassyCard
                sx={{
                    maxWidth: 420,
                    width: '100%',
                    textAlign: 'center',
                    padding: 3,
                }}
                elevation={4}
            >
                <Stack alignItems="center" spacing={2}>
                    <CheckCircleOutlineRoundedIcon
                        sx={{ fontSize: 86, color: '#1d4ed8' }}
                    />
                    <Typography variant="h5" fontWeight={800} color="#1d4ed8">
                        Tabriklaymiz
                    </Typography>
                    <Typography color="#1d4ed8" fontWeight={700}>
                        To'lov muvaffaqiyatli o'tkazildi
                    </Typography>
                    <Box
                        sx={{
                            border: '1px solid #dbeafe',
                            borderRadius: 14,
                            padding: 2,
                            width: '100%',
                        }}
                    >
                        <Typography color="#475569" fontWeight={600} mb={0.5}>
                            Siz uchrashuvni muvaffaqiyatli band qildingiz
                        </Typography>
                        <Typography
                            fontWeight={800}
                            fontSize="1.05rem"
                            color="#111827"
                        >
                            {booking.doctor}
                        </Typography>
                        <Stack
                            direction="row"
                            spacing={1}
                            justifyContent="center"
                            mt={1}
                        >
                            <InlineBadge
                                icon={<CalendarMonthRoundedIcon sx={{ fontSize: 16 }} />}
                                label={booking.dateLabel}
                            />
                            <InlineBadge
                                icon={<AccessTimeRoundedIcon sx={{ fontSize: 16 }} />}
                                label={booking.time}
                            />
                        </Stack>
                    </Box>
                    <Typography color="#1f2937" fontSize="0.95rem">
                        Muassasaga tashrif buyurib QR kodni receptionga taqdim eting
                        va bron chekinini chiqarib oling
                    </Typography>
                    <QrCode2RoundedIcon sx={{ fontSize: 140, color: '#0f172a' }} />
                    <Button
                        fullWidth
                        variant="contained"
                        sx={{
                            mt: 1,
                            borderRadius: 14,
                            paddingY: 1.4,
                            fontWeight: 800,
                            backgroundColor: '#2e5bff',
                        }}
                        onClick={onClose}
                    >
                        Bosh menyuga qaytish
                    </Button>
                </Stack>
            </GlassyCard>
        </Box>
    );
};

export default function TelegramDashboard() {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const activeLng = uiCopy[i18n.language?.split('-')[0]] ? i18n.language.split('-')[0] : 'uz';
    const text = uiCopy[activeLng];
    const cycleLanguage = () => {
        const order = ['uz', 'ru', 'en'];
        const currentIndex = order.indexOf(activeLng);
        const next = order[(currentIndex + 1) % order.length];
        i18n.changeLanguage(next);
        localStorage.setItem('i18nextLng', next);
    };

    const initialDays = useMemo(() => generateDays(5), []);
    const bookingRef = useRef(null);
    const [doctorTypes, setDoctorTypes] = useState(baseDoctorTypes);
    const [doctors, setDoctors] = useState(baseDoctors);
    const [availability, setAvailability] = useState({});
    const [days] = useState(initialDays);
    const [selectedDate, setSelectedDate] = useState(
        initialDays[2]?.value || initialDays[0]?.value
    );
    const [selectedType, setSelectedType] = useState(baseDoctorTypes[0].id);
    const [search, setSearch] = useState('');
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [selectedTime, setSelectedTime] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('payme');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [processing, setProcessing] = useState(false);
    const [receipt, setReceipt] = useState(null);

    const slotKey = selectedDoctor ? `${selectedDoctor.id}-${selectedDate}` : null;

    const filteredDoctors = useMemo(() => {
        const query = search.trim().toLowerCase();
        return doctors.filter((doc) => {
            const matchesType = selectedType ? doc.typeId === selectedType : true;
            const matchesQuery = query
                ? doc.name.toLowerCase().includes(query) ||
                  doc.specialization.toLowerCase().includes(query)
                : true;
            return matchesType && matchesQuery;
        });
    }, [doctors, search, selectedType]);

    useEffect(() => {
        const fetchSafeJson = async (url) => {
            try {
                const res = await fetch(url, {
                    headers: { Accept: 'application/json' },
                    mode: 'cors',
                });

                if (!res.ok) {
                    throw new Error(`status ${res.status}`);
                }
                return await res.json();
            } catch (error) {
                console.warn(`Public API fetch failed for ${url}:`, error.message);
                return null;
            }
        };

        const load = async () => {
            const [remoteTypes, remoteDoctors] = await Promise.all([
                fetchSafeJson('https://api.mctac.uz/api/doctortype/all'),
                fetchSafeJson('https://api.mctac.uz/api/doctor/all'),
            ]);

            const mappedTypes = mapDoctorTypes(remoteTypes ?? []);
            const usableTypes = mappedTypes.length ? mappedTypes : baseDoctorTypes;
            setDoctorTypes(usableTypes);
            setSelectedType((prev) => prev || usableTypes[0]?.id);

            const mappedDoctors = (remoteDoctors || []).map(normalizeDoctor);
            const usableDoctors = mappedDoctors.length ? mappedDoctors : baseDoctors;
            setDoctors(usableDoctors);
            setAvailability(buildInitialAvailability(usableDoctors, days));
            setSelectedDoctor((prev) => prev || usableDoctors[0]);
        };

        load();
        setAvailability(buildInitialAvailability(baseDoctors, days));
        setSelectedDoctor(baseDoctors[0]);
    }, [days]);

    useEffect(() => {
        if (selectedDoctor && filteredDoctors.find((d) => d.id === selectedDoctor.id)) {
            return;
        }
        if (filteredDoctors.length > 0) {
            setSelectedDoctor(filteredDoctors[0]);
            setSelectedTime('');
        }
    }, [filteredDoctors, selectedDoctor]);

    useEffect(() => {
        const interval = setInterval(() => {
            setAvailability((prev) => {
                const keys = Object.keys(prev).filter((k) => prev[k]?.length > 4);
                if (!keys.length) return prev;
                const randomKey = keys[Math.floor(Math.random() * keys.length)];
                const options = prev[randomKey];
                const toRemove = options[Math.floor(Math.random() * options.length)];
                const next = { ...prev, [randomKey]: options.filter((t) => t !== toRemove) };

                if (slotKey === randomKey && selectedTime === toRemove) {
                    setSelectedTime('');
                    setSnackbar({
                        open: true,
                        severity: 'warning',
                        message: text.timeTaken,
                    });
                }
                return next;
            });
        }, 12000);

        return () => clearInterval(interval);
    }, [slotKey, selectedTime, text.timeTaken]);

    const availableTimes = useMemo(() => {
        if (!slotKey) return dailySlots;
        return availability[slotKey] ?? dailySlots;
    }, [availability, slotKey]);

    const selectedDay = days.find((d) => d.value === selectedDate);

    const scrollToBooking = () => {
        if (bookingRef.current) {
            bookingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const handleDoctorPick = (doctor) => {
        setSelectedDoctor(doctor);
        setSelectedType(doctor.typeId || selectedType);
        setSelectedTime('');
        scrollToBooking();
    };

    const handleSearchChange = (value) => {
        setSearch(value);
    };

    useEffect(() => {
        if (search.trim().length > 0 && filteredDoctors.length > 0) {
            const first = filteredDoctors[0];
            setSelectedDoctor(first);
            setSelectedType(first.typeId || selectedType);
            setSelectedTime('');
            scrollToBooking();
        }
    }, [search, filteredDoctors, selectedType]);

    const handleSearchKey = (e) => {
        if (e.key === 'Enter') {
            scrollToBooking();
        }
    };

    const handleBook = () => {
        if (!selectedDoctor || !selectedTime) {
            setSnackbar({
                open: true,
                severity: 'info',
                message: text.doctorBooked,
            });
            return;
        }

        setProcessing(true);
        setTimeout(() => {
            const success = Math.random() > 0.23;
            setProcessing(false);

            if (success) {
                setReceipt({
                    doctor: selectedDoctor.name,
                    time: selectedTime,
                    dateLabel: `${selectedDay?.month || ''} ${selectedDay?.label}`,
                });

                setAvailability((prev) => {
                    if (!slotKey) return prev;
                    const current = prev[slotKey] || [];
                    return { ...prev, [slotKey]: current.filter((t) => t !== selectedTime) };
                });

                setSelectedTime('');
            } else {
                setSnackbar({
                    open: true,
                    severity: 'error',
                    message: 'To\'lov rad etildi: karta mablag\'lari yetarli emas.',
                });
            }
        }, 1300);
    };

    return (
        <Page>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton size="small" sx={{ color: '#1d4ed8' }}>
                        <ArrowBackIosNewRoundedIcon />
                    </IconButton>
                    <Typography fontWeight={800} fontSize="1.2rem" color="#1d4ed8">
                        {text.back}
                    </Typography>
                </Stack>
                <IconButton
                    size="small"
                    sx={{ border: '1px solid #e5e7eb' }}
                    onClick={cycleLanguage}
                >
                    <LanguageRoundedIcon />
                </IconButton>
            </Stack>

            <Stack spacing={1.2} mb={1}>
                <Typography fontWeight={800} color="#0f172a">
                    {text.serviceTitle}
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap">
                    {doctorTypes.map((type) => (
                        <FilterChip
                            key={type.id}
                            label={
                                <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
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
            </Stack>

            <GlassyCard sx={{ mb: 2 }} ref={bookingRef}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        padding: 1,
                        borderRadius: 12,
                        backgroundColor: '#f7f8fd',
                        mb: 2,
                    }}
                >
                    <SearchIcon sx={{ color: '#64748b' }} />
                    <InputBase
                        fullWidth
                        placeholder={text.search}
                        value={search}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        onKeyDown={handleSearchKey}
                    />
                </Box>

                <Typography fontWeight={800} fontSize="1.05rem" mb={1.2}>
                    {text.bookingTitle}
                </Typography>

                {selectedDoctor ? (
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
                                <PaidRoundedIcon sx={{ color: '#0d9488', fontSize: 18 }} />
                                <Typography color="#0f172a" fontWeight={700}>
                                    {formatPrice(selectedDoctor.price)} so'm
                                </Typography>
                            </Stack>
                        </Box>
                        <InlineBadge
                            icon={<ConfirmationNumberRoundedIcon />}
                            label={`Bron: ${selectedDoctor.bookingCode}`}
                        />
                    </Stack>
                ) : (
                    <Typography color="#6b7280" mb={2}>
                        {text.noDoctor}
                    </Typography>
                )}

                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                    <Typography fontWeight={800}>{text.dayTitle}</Typography>
                    <InlineBadge icon={<CalendarMonthRoundedIcon />} label={selectedDay?.month} />
                </Stack>
                <Stack direction="row" spacing={1} overflow="auto" pb={1}>
                    {days.map((day) => (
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
                    {text.availableTimes}
                </Typography>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                        gap: 8,
                    }}
                >
                    {availableTimes.map((time) => (
                        <TimeChip
                            key={time}
                            fullWidth
                            active={selectedTime === time}
                            disabled={processing}
                            onClick={() => setSelectedTime(time)}
                        >
                            {time}
                        </TimeChip>
                    ))}
                </Box>
                {!availableTimes.length && (
                    <Typography color="#ef4444" fontWeight={700} mt={1}>
                        {text.noSlots}
                    </Typography>
                )}

                <Divider sx={{ my: 2 }} />

                <Typography fontWeight={800} mb={1}>
                    {text.payment}
                </Typography>
                <Stack direction="row" spacing={1} mb={2}>
                    {[
                        { id: 'payme', label: 'Payme' },
                        { id: 'click', label: 'Click' },
                        { id: 'card', label: 'Karta' },
                    ].map((method) => (
                        <PaymentMethod
                            key={method.id}
                            active={paymentMethod === method.id}
                            startIcon={<CreditCardRoundedIcon />}
                            onClick={() => setPaymentMethod(method.id)}
                        >
                            {method.label}
                        </PaymentMethod>
                    ))}
                </Stack>

                <Button
                    fullWidth
                    variant="contained"
                    disabled={!selectedDoctor || !selectedTime || processing}
                    onClick={handleBook}
                    sx={{
                        borderRadius: 16,
                        paddingY: 1.5,
                        fontWeight: 800,
                        textTransform: 'none',
                        background: 'linear-gradient(120deg, #2e5bff 0%, #0d6efd 100%)',
                        boxShadow: '0 18px 36px rgba(13,110,253,0.28)',
                    }}
                >
                    {processing
                        ? "To'lov amalga oshirilmoqda..."
                        : `${text.pay} (${paymentMethod})`}
                </Button>
            </GlassyCard>

            <Typography fontWeight={800} fontSize="1.05rem" mb={1}>
                {text.results}
            </Typography>

            <Stack spacing={1.6} pb={4}>
                {filteredDoctors.map((doctor) => (
                    <GlassyCard
                        key={doctor.id}
                        sx={{
                            display: 'flex',
                            gap: 1.4,
                            alignItems: 'center',
                            cursor: 'pointer',
                        }}
                        onClick={() => handleDoctorPick(doctor)}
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
                                backgroundColor:
                                    selectedDoctor?.id === doctor.id ? '#1d4ed8' : '#111827',
                                color: '#fff',
                                borderRadius: 14,
                            }}
                        >
                            <ArrowForwardIosRoundedIcon fontSize="small" />
                        </IconButton>
                    </GlassyCard>
                ))}
                {!filteredDoctors.length && (
                    <GlassyCard>
                        <Typography color="#ef4444" fontWeight={700}>
                            {text.noResults}
                        </Typography>
                    </GlassyCard>
                )}
            </Stack>

            <Box
                sx={{
                    position: 'sticky',
                    bottom: 12,
                    left: 0,
                    right: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                }}
            >
                <Button
                    variant="contained"
                    onClick={() => navigate('/telegram/booking')}
                    sx={{
                        pointerEvents: 'auto',
                        borderRadius: 50,
                        paddingX: 4,
                        paddingY: 1.4,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        background: 'linear-gradient(120deg, #2e5bff 0%, #0d6efd 100%)',
                        boxShadow: '0 18px 36px rgba(13,110,253,0.32)',
                    }}
                >
                    {text.book}
                </Button>
            </Box>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={3500}
                onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    severity={snackbar.severity}
                    elevation={3}
                    variant="filled"
                    onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>

            <PaymentReceipt
                open={Boolean(receipt)}
                booking={receipt}
                onClose={() => setReceipt(null)}
            />
        </Page>
    );
}
