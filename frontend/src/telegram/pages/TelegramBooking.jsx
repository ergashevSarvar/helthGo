// src/telegram/pages/TelegramBooking.jsx
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import {
    Avatar,
    Box,
    Button,
    CircularProgress,
    Chip,
    Divider,
    IconButton,
    InputBase,
    Paper,
    Stack,
    TextField,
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
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/axios';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import TelegramCloseButton from '../components/TelegramCloseButton';
import { normalizeDoctor, normalizeDoctorList } from '../utils/doctorHelpers';
import { categoryAPI, lowCategoryAPI, topCategoryAPI } from '../../api/categories';
import useSwipeNavigation from '../hooks/useSwipeNavigation';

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

const fallbackTypeOptions = [
    { id: 'consult', nameUz: 'Doktor qabuliga yozilish', nameRu: 'Запись к врачу', icon: '🩺' },
    { id: 'stom', nameUz: 'Stomatolog', nameRu: 'Стоматолог', icon: '🦷' },
    { id: 'uzi', nameUz: 'UZI apparati', nameRu: 'УЗИ аппараты', icon: '🩻' },
];

const mapCategoryOptions = (items = []) =>
    (items || []).map((item) => ({
        id: item?.id != null ? String(item.id) : '',
        nameUz: item?.nameUz || '',
        nameRu: item?.nameRu || '',
    }));

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const buildCacheKey = (name) => `telegram-cache-${name}`;

const readCache = (key) => {
    if (typeof window === 'undefined') return null;
    try {
        const raw = sessionStorage.getItem(buildCacheKey(key));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (Date.now() - parsed.timestamp < CACHE_TTL) {
            return parsed.data;
        }
    } catch (error) {
        console.warn('Failed to read cache', error);
    }
    return null;
};

const writeCache = (key, data) => {
    if (typeof window === 'undefined') return;
    try {
        sessionStorage.setItem(
            buildCacheKey(key),
            JSON.stringify({
                timestamp: Date.now(),
                data,
            })
        );
    } catch (error) {
        console.warn('Failed to write cache', error);
    }
};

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
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    useSwipeNavigation();
    const dayOptions = useMemo(() => generateDays(5), []);
    const activeLangCode = i18n.language?.split('-')[0] || 'uz';
    const initialDoctorRef = useRef(location.state?.doctor || null);
    const bookingRef = useRef(null);
    const [doctorTypes, setDoctorTypes] = useState([]);
    const [typeLoading, setTypeLoading] = useState(false);
    const [topCategoryOptions, setTopCategoryOptions] = useState([]);
    const [categoryOptions, setCategoryOptions] = useState([]);
    const [lowCategoryOptions, setLowCategoryOptions] = useState([]);
    const [topCategoryLoading, setTopCategoryLoading] = useState(false);
    const [categoryLoading, setCategoryLoading] = useState(false);
    const [lowCategoryLoading, setLowCategoryLoading] = useState(false);
    const [selectedTopCategoryId, setSelectedTopCategoryId] = useState(null);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [selectedLowCategoryId, setSelectedLowCategoryId] = useState(null);
    const [selectedType, setSelectedType] = useState(() =>
        initialDoctorRef.current?.speciality ? String(initialDoctorRef.current.speciality) : ''
    );
    const [selectedDate, setSelectedDate] = useState(dayOptions[0].value);
    const [selectedTime, setSelectedTime] = useState('');
    const [rawDoctors, setRawDoctors] = useState(() =>
        initialDoctorRef.current ? [initialDoctorRef.current] : []
    );
    const [selectedDoctorId, setSelectedDoctorId] = useState(initialDoctorRef.current?.id || null);
    const [doctorLoading, setDoctorLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState(() => {
        const normalized = initialDoctorRef.current
            ? normalizeDoctor(initialDoctorRef.current, activeLangCode)
            : null;
        return normalized?.name || '';
    });
    const [searchTouched, setSearchTouched] = useState(false);
    const getCategoryLabel = useCallback(
        (item) => {
            if (!item) return '';
            return activeLangCode === 'ru'
                ? item.nameRu || item.nameUz || ''
                : item.nameUz || item.nameRu || '';
        },
        [activeLangCode]
    );

    const filterOptions = useMemo(() => {
        if (doctorTypes.length) {
            return doctorTypes.map((type, index) => ({
                id: String(type.id),
                nameUz: type.nameUz,
                nameRu: type.nameRu,
                icon:
                    fallbackTypeOptions[index % fallbackTypeOptions.length]?.icon ||
                    fallbackTypeOptions[0].icon,
            }));
        }
        return fallbackTypeOptions;
    }, [doctorTypes]);

    useEffect(() => {
        const cachedTypes = readCache('doctor-types');
        if (cachedTypes?.length) {
            setDoctorTypes(cachedTypes);
        }

        const loadDoctorTypes = async () => {
            setTypeLoading(true);
            try {
                const response = await api.post('/api/doctortype/all', {});
                if (response.data?.resultCode === 0) {
                    const list = response.data?.data || [];
                    setDoctorTypes(list);
                    writeCache('doctor-types', list);
                } else {
                    setDoctorTypes([]);
                }
            } catch (error) {
                if (!cachedTypes) {
                    setDoctorTypes([]);
                }
            } finally {
                setTypeLoading(false);
            }
        };
        loadDoctorTypes();
    }, []);

    useEffect(() => {
        let isActive = true;

        const cachedTop = readCache('top-categories');
        if (cachedTop?.length) {
            const mapped = mapCategoryOptions(cachedTop);
            setTopCategoryOptions(mapped);
            setSelectedTopCategoryId((prev) => prev || (mapped[0]?.id ?? prev));
        }
        const cachedCat = readCache('categories');
        if (cachedCat?.length) {
            const mapped = mapCategoryOptions(cachedCat);
            setCategoryOptions(mapped);
            setSelectedCategoryId((prev) => prev || (mapped[0]?.id ?? prev));
        }
        const cachedLow = readCache('low-categories');
        if (cachedLow?.length) {
            const mapped = mapCategoryOptions(cachedLow);
            setLowCategoryOptions(mapped);
            setSelectedLowCategoryId((prev) => prev || (mapped[0]?.id ?? prev));
        }

        const loadTopCategories = async () => {
            setTopCategoryLoading(true);
            try {
                const response = await topCategoryAPI.getAll();
                if (!isActive) return;
                if (response.data?.resultCode === 0) {
                    const mapped = mapCategoryOptions(response.data?.data);
                    setTopCategoryOptions(mapped);
                    writeCache('top-categories', response.data?.data || []);
                    if (mapped.length) {
                        setSelectedTopCategoryId((prev) => prev || mapped[0].id);
                    }
                } else if (!cachedTop) {
                    setTopCategoryOptions([]);
                }
            } catch (error) {
                if (isActive && !cachedTop) {
                    setTopCategoryOptions([]);
                }
            } finally {
                if (isActive) {
                    setTopCategoryLoading(false);
                }
            }
        };
        const loadCategories = async () => {
            setCategoryLoading(true);
            try {
                const response = await categoryAPI.getAll();
                if (!isActive) return;
                if (response.data?.resultCode === 0) {
                    const mapped = mapCategoryOptions(response.data?.data);
                    setCategoryOptions(mapped);
                    writeCache('categories', response.data?.data || []);
                    if (mapped.length) {
                        setSelectedCategoryId((prev) => prev || mapped[0].id);
                    }
                } else if (!cachedCat) {
                    setCategoryOptions([]);
                }
            } catch (error) {
                if (isActive && !cachedCat) {
                    setCategoryOptions([]);
                }
            } finally {
                if (isActive) {
                    setCategoryLoading(false);
                }
            }
        };
        const loadLowCategories = async () => {
            setLowCategoryLoading(true);
            try {
                const response = await lowCategoryAPI.getAll();
                if (!isActive) return;
                if (response.data?.resultCode === 0) {
                    const mapped = mapCategoryOptions(response.data?.data);
                    setLowCategoryOptions(mapped);
                    writeCache('low-categories', response.data?.data || []);
                    if (mapped.length) {
                        setSelectedLowCategoryId((prev) => prev || mapped[0].id);
                    }
                } else if (!cachedLow) {
                    setLowCategoryOptions([]);
                }
            } catch (error) {
                if (isActive && !cachedLow) {
                    setLowCategoryOptions([]);
                }
            } finally {
                if (isActive) {
                    setLowCategoryLoading(false);
                }
            }
        };

        loadTopCategories();
        loadCategories();
        loadLowCategories();

        return () => {
            isActive = false;
        };
    }, []); 

    useEffect(() => {
        if (!filterOptions.length) return;
        const exists = filterOptions.some((type) => String(type.id) === String(selectedType));
        if (exists && selectedType) {
            return;
        }
        if (initialDoctorRef.current?.speciality && doctorTypes.length) {
            setSelectedType(String(initialDoctorRef.current.speciality));
        } else {
            setSelectedType(String(filterOptions[0].id));
        }
    }, [selectedType, filterOptions, doctorTypes.length]);

    const fetchDoctorsBySpeciality = useCallback(
        async (specialityId) => {
            if (!specialityId) return;
            if (!doctorTypes.length) return;

            setDoctorLoading(true);
            try {
                const response = await api.post('/api/doctor/bySpeciality', {
                    specialityId: String(specialityId),
                });
                if (response.data?.resultCode === 0) {
                    let doctorsList = response.data?.data || [];
                    if (
                        initialDoctorRef.current &&
                        String(initialDoctorRef.current.speciality) === String(specialityId)
                    ) {
                        const exists = doctorsList.some((doc) => doc.id === initialDoctorRef.current.id);
                        if (!exists) {
                            doctorsList = [initialDoctorRef.current, ...doctorsList];
                        }
                    }
                    setRawDoctors(doctorsList);
                    if (doctorsList.length) {
                        if (!doctorsList.some((doc) => doc.id === selectedDoctorId)) {
                            setSelectedDoctorId(doctorsList[0].id);
                        }
                    } else {
                        setSelectedDoctorId(null);
                    }
                } else {
                    const fallback = initialDoctorRef.current ? [initialDoctorRef.current] : [];
                    setRawDoctors(fallback);
                    setSelectedDoctorId(fallback[0]?.id || null);
                }
            } catch (error) {
                const fallback = initialDoctorRef.current ? [initialDoctorRef.current] : [];
                setRawDoctors(fallback);
                setSelectedDoctorId(fallback[0]?.id || null);
            } finally {
                setDoctorLoading(false);
            }
        },
        [doctorTypes.length, selectedDoctorId]
    );

    useEffect(() => {
        if (!selectedType) return;
        if (!doctorTypes.length) return;
        fetchDoctorsBySpeciality(selectedType);
    }, [selectedType, doctorTypes.length, fetchDoctorsBySpeciality]);

    useEffect(() => {
        if (!searchTouched && initialDoctorRef.current) {
            const normalized = normalizeDoctor(initialDoctorRef.current, activeLangCode);
            setSearchQuery(normalized?.name || '');
        }
    }, [activeLangCode, searchTouched]);

    const normalizedDoctors = useMemo(
        () => normalizeDoctorList(rawDoctors, activeLangCode),
        [rawDoctors, activeLangCode]
    );

    const topCategoryValue = useMemo(
        () => topCategoryOptions.find((opt) => opt.id === selectedTopCategoryId) || null,
        [topCategoryOptions, selectedTopCategoryId]
    );
    const categoryValue = useMemo(
        () => categoryOptions.find((opt) => opt.id === selectedCategoryId) || null,
        [categoryOptions, selectedCategoryId]
    );
    const lowCategoryValue = useMemo(
        () => lowCategoryOptions.find((opt) => opt.id === selectedLowCategoryId) || null,
        [lowCategoryOptions, selectedLowCategoryId]
    );

    useEffect(() => {
        if (!selectedDoctorId && normalizedDoctors.length) {
            setSelectedDoctorId(normalizedDoctors[0].id);
        }
    }, [normalizedDoctors, selectedDoctorId]);

    const effectiveSearch = searchTouched ? searchQuery.trim().toLowerCase() : '';

    const filteredDoctors = useMemo(() => {
        if (!effectiveSearch) return normalizedDoctors;
        return normalizedDoctors.filter((doctor) => {
            const content = `${doctor.name} ${doctor.specialization} ${doctor.bookingCode}`
                .toLowerCase()
                .replace(/\s+/g, ' ');
            return content.includes(effectiveSearch);
        });
    }, [normalizedDoctors, effectiveSearch]);

    const currentDoctor = useMemo(() => {
        if (selectedDoctorId) {
            const matched = normalizedDoctors.find((doctor) => doctor.id === selectedDoctorId);
            if (matched) {
                return matched;
            }
        }
        return normalizedDoctors[0] || null;
    }, [normalizedDoctors, selectedDoctorId]);

    const selectedDay = dayOptions.find((d) => d.value === selectedDate);
    const selectedFilter = filterOptions.find((type) => String(type.id) === String(selectedType));
    const selectedFilterName =
        selectedFilter && activeLangCode === 'ru'
            ? selectedFilter.nameRu || selectedFilter.nameUz
            : selectedFilter?.nameUz || selectedFilter?.nameRu || '';
    const noOptionsText = t('booking.noOptions', "Ma'lumot topilmadi");
    const loadingOptionsText = t('booking.loadingOptions', "Ma'lumotlar yuklanmoqda...");
    const selectRows = [
        {
            id: 'top',
            icon: '🩺',
            placeholder: t('booking.topCategoryPlaceholder', 'Yuqori kategoriya'),
            options: topCategoryOptions,
            value: topCategoryValue,
            loading: topCategoryLoading,
            onChange: (option) => setSelectedTopCategoryId(option?.id || null),
        },
        {
            id: 'cat',
            icon: '🦷',
            placeholder: t('booking.categoryPlaceholder', 'Kategoriya'),
            options: categoryOptions,
            value: categoryValue,
            loading: categoryLoading,
            onChange: (option) => setSelectedCategoryId(option?.id || null),
        },
        {
            id: 'low',
            icon: '🖥️',
            placeholder: t('booking.lowCategoryPlaceholder', 'Quyi kategoriya'),
            options: lowCategoryOptions,
            value: lowCategoryValue,
            loading: lowCategoryLoading,
            onChange: (option) => setSelectedLowCategoryId(option?.id || null),
        },
    ];

    const goBack = () => navigate(-1);

    const handleSearchChange = (event) => {
        setSearchTouched(true);
        setSearchQuery(event.target.value);
    };

    const handleDoctorSelect = (doctorId) => {
        setSelectedDoctorId(doctorId);
        if (bookingRef.current) {
            bookingRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const goAccept = () => {
        if (!selectedTime || !currentDoctor) return;
        navigate('/telegram/booking/accept', {
            state: {
                doctor: currentDoctor,
                date: selectedDay,
                time: selectedTime,
                filters: {
                    specialityId: selectedType,
                    specialityName: selectedFilterName,
                    searchQuery,
                    topCategory: topCategoryValue ? getCategoryLabel(topCategoryValue) : '',
                    category: categoryValue ? getCategoryLabel(categoryValue) : '',
                    lowCategory: lowCategoryValue ? getCategoryLabel(lowCategoryValue) : '',
                },
            },
        });
    };

    return (
        <Page>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton size="small" onClick={goBack} sx={{ color: '#1d4ed8' }}>
                        <ArrowBackIosNewRoundedIcon />
                    </IconButton>
                    <Typography fontWeight={800} fontSize="1.2rem" color="#1d4ed8">
                        {t('booking.title', 'Joy band qilish')}
                    </Typography>
                </Stack>
                <Stack direction="row" spacing={1}>
                    <TelegramLanguageToggle ariaLabel={t('booking.languageToggle', "Tilni o'zgartirish")} />
                    <TelegramCloseButton />
                </Stack>
            </Stack>

            <Stack spacing={1.2} mb={1.5}>
                {selectRows.map((row) => (
                    <Paper
                        key={row.id}
                        sx={{
                            borderRadius: 16,
                            px: 1.5,
                            py: 0.8,
                            backgroundColor: '#fff',
                            boxShadow: '0 12px 30px rgba(15,23,42,0.08)',
                        }}
                    >
                        <Autocomplete
                            options={row.options}
                            value={row.value}
                            onChange={(event, newValue) => row.onChange(newValue)}
                            getOptionLabel={(option) => getCategoryLabel(option)}
                            isOptionEqualToValue={(option, value) =>
                                option?.id && value?.id ? option.id === value.id : option === value
                            }
                            loading={row.loading}
                            loadingText={loadingOptionsText}
                            noOptionsText={noOptionsText}
                            popupIcon={<ArrowForwardIosRoundedIcon sx={{ fontSize: 16, color: '#1d4ed8' }} />}
                            forcePopupIcon
                            ListboxProps={{ style: { maxHeight: 220 } }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    placeholder={
                                        row.value ? getCategoryLabel(row.value) || row.placeholder : row.placeholder
                                    }
                                    variant="standard"
                                    InputProps={{
                                        ...params.InputProps,
                                        disableUnderline: true,
                                        startAdornment: (
                                            <Box sx={{ display: 'flex', alignItems: 'center', mr: 1, fontSize: 20 }}>
                                                <span role="img" aria-hidden="true">
                                                    {row.icon}
                                                </span>
                                            </Box>
                                        ),
                                    }}
                                />
                            )}
                        />
                    </Paper>
                ))}
            </Stack>

            <Stack spacing={1} mb={1.5}>
                {filterOptions.map((type) => (
                    <FilterChip
                        key={type.id}
                        label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
                                <span style={{ fontSize: 16 }}>{type.icon}</span>
                                {activeLangCode === 'ru' ? type.nameRu || type.nameUz : type.nameUz || type.nameRu}
                            </Box>
                        }
                        clickable
                        active={String(selectedType) === String(type.id)}
                        onClick={() => setSelectedType(String(type.id))}
                    />
                ))}
                {typeLoading && (
                    <Typography fontSize="0.85rem" color="#6b7280">
                        {t('booking.loadingSpecialities', "Mutaxassisliklar yuklanmoqda...")}
                    </Typography>
                )}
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
                    <InputBase
                        fullWidth
                        value={searchQuery}
                        onChange={handleSearchChange}
                        placeholder={t('booking.search', "Shifokor F.I.Sh orqali qidiruv")}
                        sx={{ ml: 1, fontWeight: 600, color: '#0f172a' }}
                    />
                </Box>

                {currentDoctor ? (
                    <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                        <Avatar
                            src={currentDoctor.avatar}
                            alt={currentDoctor.name}
                            imgProps={{ loading: 'lazy' }}
                            sx={{ width: 64, height: 64, borderRadius: 14 }}
                        />
                        <Box sx={{ flex: 1 }}>
                            <Typography fontWeight={800}>{currentDoctor.name}</Typography>
                            <Typography color="#6b7280" fontSize="0.95rem">
                                {currentDoctor.specialization}
                            </Typography>
                            <Stack direction="row" alignItems="center" spacing={1} mt={0.5}>
                                <StarRateRoundedIcon sx={{ color: '#fbbf24', fontSize: 20 }} />
                                <Typography fontWeight={700}>{currentDoctor.rating}</Typography>
                                <Divider orientation="vertical" flexItem />
                                <Typography color="#0f172a" fontWeight={700}>
                                    120 000 so'm
                                </Typography>
                            </Stack>
                        </Box>
                        <Chip
                            variant="outlined"
                            label={`Bron: ${currentDoctor.bookingCode}`}
                            icon={<ConfirmationNumberRoundedIcon />}
                            sx={{ borderRadius: 12 }}
                        />
                    </Stack>
                ) : (
                    <Typography color="#6b7280" textAlign="center" mb={2}>
                        {doctorLoading
                            ? t('booking.loadingDoctors', 'Shifokorlar yuklanmoqda...')
                            : t('booking.noDoctor', 'Shifokorlar topilmadi')}
                    </Typography>
                )}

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
                {doctorLoading ? (
                    <Paper
                        sx={{
                            p: 2,
                            textAlign: 'center',
                            borderRadius: 12,
                            border: '1px dashed #dbe1f7',
                        }}
                    >
                        <Stack alignItems="center" spacing={1}>
                            <CircularProgress size={24} />
                            <Typography color="#6b7280">
                                {t('booking.loadingDoctors', 'Shifokorlar yuklanmoqda...')}
                            </Typography>
                        </Stack>
                    </Paper>
                ) : filteredDoctors.length ? (
                    filteredDoctors.map((doctor) => (
                        <Card
                            key={doctor.id}
                            sx={{
                                display: 'flex',
                                gap: 1.4,
                                alignItems: 'center',
                                cursor: 'pointer',
                            }}
                            onClick={() => handleDoctorSelect(doctor.id)}
                        >
                            <Avatar
                                src={doctor.avatar}
                                alt={doctor.name}
                                imgProps={{ loading: 'lazy' }}
                                sx={{ width: 70, height: 70, borderRadius: 16 }}
                            />
                            <Box sx={{ flex: 1 }}>
                                <Typography fontWeight={800}>{doctor.name}</Typography>
                                <Typography color="#6b7280">{doctor.specialization}</Typography>
                                <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
                                    <AccessTimeRoundedIcon sx={{ fontSize: 18, color: '#334155' }} />
                                    <Typography color="#334155" fontSize="0.95rem">
                                        {doctor.time}
                                    </Typography>
                                    <StarRateRoundedIcon sx={{ fontSize: 18, color: '#fbbf24' }} />
                                    <Typography fontWeight={700}>{doctor.rating}</Typography>
                                </Stack>
                                <Typography color="#6b7280" fontSize="0.9rem">
                                    {t('booking.bookingCodeLabel', 'Bron raqami')}: {doctor.bookingCode}
                                </Typography>
                            </Box>
                            <IconButton
                                sx={{
                                    backgroundColor:
                                        String(selectedDoctorId) === String(doctor.id) ? '#1d4ed8' : '#111827',
                                    color: '#fff',
                                    borderRadius: 14,
                                }}
                                onClick={() => handleDoctorSelect(doctor.id)}
                            >
                                <ArrowForwardIosRoundedIcon fontSize="small" />
                            </IconButton>
                        </Card>
                    ))
                ) : (
                    <Paper
                        sx={{
                            p: 2,
                            textAlign: 'center',
                            borderRadius: 12,
                            border: '1px dashed #dbe1f7',
                        }}
                    >
                        <Typography color="#6b7280">
                            {t('booking.noDoctor', 'Shifokorlar topilmadi')}
                        </Typography>
                    </Paper>
                )}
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
                    disabled={!selectedTime || !currentDoctor}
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

