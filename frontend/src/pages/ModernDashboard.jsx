// src/pages/ModernDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Avatar,
    Chip,
    CircularProgress,
    useTheme as useMuiTheme,
} from '@mui/material';
import {
    TrendingUp as TrendingUpIcon,
    TrendingDown as TrendingDownIcon,
    People as PeopleIcon,
    LocalHospital as LocalHospitalIcon,
    AttachMoney as MoneyIcon,
    Event as EventIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';

// Statistika Card komponenti
const StatCard = ({ title, value, icon: Icon, trend, trendValue, color, loading }) => {
    const isPositiveTrend = trend === 'up';
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    
    return (
        <Paper
            sx={{
                p: 3,
                height: '100%',
                borderRadius: 3,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : '0px 4px 16px rgba(76, 91, 167, 0.06)',
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: isDark ? '0px 8px 24px rgba(0, 0, 0, 0.4)' : '0px 8px 24px rgba(76, 91, 167, 0.12)',
                    background: isDark ? 'rgba(45, 45, 45, 0.95)' : 'rgba(255, 255, 255, 0.75)',
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                <Box
                    sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 2.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: `linear-gradient(135deg, ${color}20 0%, ${color}35 100%)`,
                        backdropFilter: 'blur(10px)',
                        border: `1px solid ${color}30`,
                        boxShadow: `0px 4px 12px ${color}15`,
                    }}
                >
                    <Icon sx={{ fontSize: 28, color }} />
                </Box>
                {trendValue && (
                    <Chip
                        icon={isPositiveTrend ? <TrendingUpIcon /> : <TrendingDownIcon />}
                        label={`${isPositiveTrend ? '+' : ''}${trendValue}%`}
                        size="small"
                        sx={{
                            height: 28,
                            bgcolor: isPositiveTrend ? 'rgba(72, 187, 120, 0.1)' : 'rgba(245, 101, 101, 0.1)',
                            color: isPositiveTrend ? '#38A169' : '#C53030',
                            fontWeight: 600,
                            '& .MuiChip-icon': {
                                color: isPositiveTrend ? '#38A169' : '#C53030',
                                fontSize: 18,
                            },
                        }}
                    />
                )}
            </Box>
            
            <Typography
                variant="body2"
                sx={{
                    color: 'text.secondary',
                    mb: 1,
                    fontWeight: 500,
                }}
            >
                {title}
            </Typography>
            
            {loading ? (
                <CircularProgress size={32} />
            ) : (
                <Typography
                    variant="h4"
                    sx={{
                        fontWeight: 700,
                        color: 'text.primary',
                        letterSpacing: '-0.02em',
                    }}
                >
                    {value}
                </Typography>
            )}
        </Paper>
    );
};

// Oxirgi bookinglar card komponenti
const RecentBookingCard = ({ booking, getDoctorName, getPatientName, getLowCategoryName, formatDate }) => {
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    
    const getStatusColor = (status) => {
        switch (status) {
            case 0: return '#4299E1'; // info
            case 1: return '#48BB78'; // success
            case 2: return '#F56565'; // error
            default: return '#CBD5E0';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 0: return 'Yaratilgan';
            case 1: return 'Yakunlangan';
            case 2: return 'Bekor qilingan';
            default: return 'Noma\'lum';
        }
    };

    return (
        <Box
            sx={{
                p: 2.5,
                borderRadius: 2,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.5)',
                background: isDark ? 'rgba(45, 45, 45, 0.6)' : 'rgba(255, 255, 255, 0.4)',
                backdropFilter: 'blur(16px) saturate(150%)',
                WebkitBackdropFilter: 'blur(16px) saturate(150%)',
                mb: 2,
                transition: 'all 0.2s ease',
                '&:hover': {
                    background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                    borderColor: 'primary.main',
                    transform: 'translateX(4px)',
                    boxShadow: isDark ? '0px 4px 12px rgba(0, 0, 0, 0.3)' : '0px 4px 12px rgba(76, 91, 167, 0.12)',
                },
                '&:last-child': {
                    mb: 0,
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}>
                <Box sx={{ display: 'flex', gap: 1.5, flex: 1 }}>
                    <Avatar
                        sx={{
                            width: 40,
                            height: 40,
                            bgcolor: 'primary.main',
                            fontSize: '0.875rem',
                            fontWeight: 600,
                        }}
                    >
                        {getPatientName(booking.patientId)?.[0]?.toUpperCase() || 'P'}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: 600,
                                color: 'text.primary',
                                mb: 0.5,
                            }}
                        >
                            {getPatientName(booking.patientId)}
                        </Typography>
                        <Typography
                            variant="caption"
                            sx={{
                                color: 'text.secondary',
                                display: 'block',
                            }}
                        >
                            {getLowCategoryName(booking.lowCategoryId)}
                        </Typography>
                    </Box>
                </Box>
                <Chip
                    label={getStatusText(booking.status)}
                    size="small"
                    sx={{
                        height: 24,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        bgcolor: `${getStatusColor(booking.status)}15`,
                        color: getStatusColor(booking.status),
                        border: `1px solid ${getStatusColor(booking.status)}30`,
                    }}
                />
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LocalHospitalIcon sx={{ fontSize: 14 }} />
                    {getDoctorName(booking.doctorId)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <EventIcon sx={{ fontSize: 14 }} />
                    {formatDate(booking.startTime)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 600 }}>
                    {booking.price?.toLocaleString()} so'm
                </Typography>
            </Box>
        </Box>
    );
};

export default function ModernDashboard() {
    const { t, i18n } = useTranslation();
    const [activeItem, setActiveItem] = useState('dashboard');
    const [userData, setUserData] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [lowCategories, setLowCategories] = useState([]);
    const [dailyStatistics, setDailyStatistics] = useState(null);
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [loadingStatistics, setLoadingStatistics] = useState(true);

    useEffect(() => {
        setFavicon('/logo_main.png');
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                const parsed = JSON.parse(storedUserData);
                setUserData(parsed);
            } catch (error) {
                console.error('Error parsing user data:', error);
            }
        }
    }, []);

    useEffect(() => {
        if (userData) {
            fetchRecentBookings();
            fetchDoctorsAndPatients();
            fetchLowCategories();
            fetchDailyStatistics();
        }
    }, [userData]);

    const fetchDailyStatistics = async () => {
        try {
            setLoadingStatistics(true);
            const response = await api.post('/api/statistics/daily', {});
            if (response.data.resultCode === 0) {
                setDailyStatistics(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching daily statistics:', error);
        } finally {
            setLoadingStatistics(false);
        }
    };

    const fetchRecentBookings = async () => {
        try {
            setLoadingBookings(true);
            const userType = userData?.userType || userData?.user_type;
            let response;

            if (userType?.toLowerCase() === 'doctor' && userData?.id) {
                response = await api.post('/api/booking/getAllByDoctorId', {
                    doctorId: userData.id,
                });
            } else if (userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin') {
                response = await api.post('/api/booking/getAll', {});
            } else {
                setLoadingBookings(false);
                return;
            }

            if (response.data.resultCode === 0) {
                let bookings = response.data.data || [];
                bookings = bookings.filter(booking => booking.statusPayment === 1);
                bookings = bookings.sort((a, b) => {
                    const dateA = a.insTime ? new Date(a.insTime) : (a.startTime ? new Date(a.startTime) : new Date(0));
                    const dateB = b.insTime ? new Date(b.insTime) : (b.startTime ? new Date(b.startTime) : new Date(0));
                    return dateB - dateA;
                });
                setRecentBookings(bookings.slice(0, 5));
            }
        } catch (error) {
            console.error('Error fetching recent bookings:', error);
        } finally {
            setLoadingBookings(false);
        }
    };

    const fetchDoctorsAndPatients = async () => {
        try {
            const doctorsResponse = await api.post('/api/doctor/all', {});
            if (doctorsResponse.data.resultCode === 0) {
                setDoctors(doctorsResponse.data.data || []);
            }

            const patientsResponse = await api.post('/api/user/getAllUsers', {});
            if (patientsResponse.data.resultCode === 0) {
                setPatients(patientsResponse.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching doctors/patients:', error);
        }
    };

    const fetchLowCategories = async () => {
        try {
            const response = await api.post('/api/lowCategory/all', {});
            if (response.data?.resultCode === 0) {
                setLowCategories(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching low categories:', error);
        }
    };

    const getDoctorName = (doctorId) => {
        const doctor = doctors.find(d => d.id === doctorId);
        if (doctor) {
            return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || 'Noma\'lum';
        }
        return 'Noma\'lum';
    };

    const getPatientName = (patientId) => {
        if (!patientId) return 'Noma\'lum';
        const patient = patients.find(p => p.id === patientId || String(p.id) === String(patientId));
        if (patient) {
            return [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ') || 'Noma\'lum';
        }
        return 'Noma\'lum';
    };

    const getLowCategoryName = (lowCategoryId) => {
        if (!lowCategoryId) return 'Noma\'lum';
        const lowCategory = lowCategories.find(lc => lc.id === lowCategoryId || String(lc.id) === String(lowCategoryId));
        if (lowCategory) {
            return i18n.language === 'ru' 
                ? (lowCategory.nameRu || lowCategory.nameUz || 'Noma\'lum')
                : (lowCategory.nameUz || lowCategory.nameRu || 'Noma\'lum');
        }
        return 'Noma\'lum';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    return (
        <ModernLayout
            user={userData}
            activeItem={activeItem}
            onMenuItemClick={handleMenuItemClick}
            title={t('dashboard') || 'Dashboard'}
        >
            {/* Statistics Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Bugungi Bemorlar"
                        value={dailyStatistics?.todayBookings || 0}
                        icon={PeopleIcon}
                        trend="up"
                        trendValue={dailyStatistics?.todayBookingsGrowth || 0}
                        color="#667eea"
                        loading={loadingStatistics}
                    />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Bugungi Daromad"
                        value={`${(dailyStatistics?.todayRevenue || 0).toLocaleString()} so'm`}
                        icon={MoneyIcon}
                        trend="up"
                        trendValue={dailyStatistics?.todayRevenueGrowth || 0}
                        color="#48BB78"
                        loading={loadingStatistics}
                    />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Jami Shifokorlar"
                        value={doctors.length}
                        icon={LocalHospitalIcon}
                        color="#4299E1"
                        loading={false}
                    />
                </Grid>
                <Grid item xs={12} sm={6} lg={3}>
                    <StatCard
                        title="Jami Bemorlar"
                        value={patients.length}
                        icon={PeopleIcon}
                        color="#F6AD55"
                        loading={false}
                    />
                </Grid>
            </Grid>

            {/* Recent Bookings */}
            <Grid container spacing={2}>
                <Grid item xs={12} lg={8}>
                    <Paper
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                            background: (theme) => theme.palette.mode === 'dark' ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: (theme) => theme.palette.mode === 'dark' ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : '0px 4px 16px rgba(76, 91, 167, 0.06)',
                            height: '100%',
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                mb: 3,
                                color: 'text.primary',
                            }}
                        >
                            Oxirgi Qabullar
                        </Typography>
                        
                        {loadingBookings ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                <CircularProgress />
                            </Box>
                        ) : recentBookings.length > 0 ? (
                            recentBookings.map((booking) => (
                                <RecentBookingCard
                                    key={booking.id}
                                    booking={booking}
                                    getDoctorName={getDoctorName}
                                    getPatientName={getPatientName}
                                    getLowCategoryName={getLowCategoryName}
                                    formatDate={formatDate}
                                />
                            ))
                        ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                                Qabullar yo'q
                            </Typography>
                        )}
                    </Paper>
                </Grid>

                {/* Welcome Card */}
                <Grid item xs={12} lg={4}>
                    <Paper
                        sx={{
                            p: 4,
                            borderRadius: 3,
                            border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                            background: (theme) => theme.palette.mode === 'dark' ? 'rgba(45, 45, 45, 0.6)' : 'transparent',
                            textAlign: 'center',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            position: 'relative',
                            overflow: 'hidden',
                            boxShadow: 'none',
                        }}
                    >
                        <Box sx={{ position: 'relative', zIndex: 1 }}>
                            <Avatar
                                src={userData?.photo}
                                sx={{
                                    width: 80,
                                    height: 80,
                                    margin: '0 auto 2rem',
                                    bgcolor: 'primary.main',
                                    fontSize: '2rem',
                                    fontWeight: 700,
                                    border: '3px solid #e0e0e0',
                                }}
                            >
                                {!userData?.photo && (userData?.firstname?.[0]?.toUpperCase() || 'U')}
                            </Avatar>
                            
                            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}>
                                Xush kelibsiz!
                            </Typography>
                            
                            <Typography variant="body1" sx={{ mb: 2, color: 'text.primary' }}>
                                {[userData?.lastname, userData?.firstname, userData?.middlename].filter(Boolean).join(' ')}
                            </Typography>
                            
                            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                Hadicha Medical тиббий марказига хуш келибсиз. Барча хизматлар ва маълумотлар бу ерда.
                            </Typography>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </ModernLayout>
    );
}

