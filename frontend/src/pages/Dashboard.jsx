// src/pages/Dashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
} from '@mui/material';
import {
    School as SchoolIcon,
    Person as PersonIcon,
    TrendingUp as TrendingUpIcon,
    AttachMoney as MoneyIcon,
    Class as ClassIcon,
    Book as BookIcon,
    LocalHospital as LocalHospitalIcon,
    AccessTime as AccessTimeIcon,
    MedicalServices as MedicalServicesIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import StatsCard from '../components/StatsCard';
import logoImage from '../assets/logo_main.png';
import api from '../api/axios';
import { lowCategoryAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';

export default function Dashboard() {
    const { t, i18n } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('dashboard');
    const [userData, setUserData] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [lowCategories, setLowCategories] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(true);
    const [dailyStatistics, setDailyStatistics] = useState(null);
    const [loadingStatistics, setLoadingStatistics] = useState(true);

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');
        
        // Get user data from localStorage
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

    // Auto-refresh statistics every minute
    useEffect(() => {
        if (!userData) return;

        const interval = setInterval(() => {
            fetchDailyStatistics();
        }, 60000); // 1 minute = 60000 milliseconds

        return () => clearInterval(interval);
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

    const fetchRecentBookings = useCallback(async () => {
        try {
            setLoadingBookings(true);
            const userType = userData?.userType || userData?.user_type;
            let response;

            // If user is a doctor, fetch only their bookings
            if (userType?.toLowerCase() === 'doctor' && userData?.id) {
                response = await api.post('/api/booking/getAllByDoctorId', {
                    doctorId: userData.id,
                });
            } else if (userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin') {
                // For admin/superadmin, fetch all bookings
                response = await api.post('/api/booking/getAll', {});
            } else {
                setLoadingBookings(false);
                return;
            }

            if (response.data.resultCode === 0) {
                let bookings = response.data.data || [];

                // Debug: Log booking data
                console.log('Fetched bookings:', bookings);
                if (bookings.length > 0) {
                    console.log('First booking patientId:', bookings[0].patientId, 'Type:', typeof bookings[0].patientId);
                }

                // Filter only paid bookings (statusPayment === 1)
                bookings = bookings.filter(booking => booking.statusPayment === 1);

                // Sort by insTime (most recent first), fallback to startTime
                bookings = bookings.sort((a, b) => {
                    const dateA = a.insTime ? new Date(a.insTime) : (a.startTime ? new Date(a.startTime) : new Date(0));
                    const dateB = b.insTime ? new Date(b.insTime) : (b.startTime ? new Date(b.startTime) : new Date(0));
                    return dateB - dateA; // Descending order (newest first)
                });

                // Take only the last 5 bookings
                setRecentBookings(bookings.slice(0, 5));
            }
        } catch (error) {
            console.error('Error fetching recent bookings:', error);
        } finally {
            setLoadingBookings(false);
        }
    }, [userData]);

    // Auto-refresh bookings every 3 minutes
    useEffect(() => {
        if (!userData) return;

        const interval = setInterval(() => {
            fetchRecentBookings();
        }, 180000); // 3 minutes = 180000 milliseconds

        return () => clearInterval(interval);
    }, [userData, fetchRecentBookings]);

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
        console.log('Menu item clicked:', itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const fetchDoctorsAndPatients = async () => {
        try {
            // Fetch doctors
            const doctorsResponse = await api.post('/api/doctor/all', {});
            if (doctorsResponse.data.resultCode === 0) {
                setDoctors(doctorsResponse.data.data || []);
            }

            // Fetch all users (to get patients)
            const patientsResponse = await api.post('/api/user/getAllUsers', {});
            if (patientsResponse.data.resultCode === 0) {
                // Get all users, not just filtered ones - patient_id might match any user
                const allUsers = patientsResponse.data.data || [];
                setPatients(allUsers);
                // Debug: Log users data
                console.log('Fetched users/patients:', allUsers.length);
                if (allUsers.length > 0) {
                    console.log('First user id:', allUsers[0].id, 'Type:', typeof allUsers[0].id);
                    console.log('First user name:', allUsers[0].firstname, allUsers[0].lastname);
                }
            }
        } catch (error) {
            console.error('Error fetching doctors/patients:', error);
        }
    };

    const fetchLowCategories = async () => {
        try {
            const response = await lowCategoryAPI.getAll();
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
        if (!patientId) {
            console.log('getPatientName: patientId is empty');
            return 'Noma\'lum';
        }
        
        // Debug logging
        console.log('getPatientName: Looking for patientId:', patientId, 'Type:', typeof patientId);
        console.log('getPatientName: Available patients count:', patients.length);
        if (patients.length > 0) {
            console.log('getPatientName: First patient id:', patients[0].id, 'Type:', typeof patients[0].id);
        }
        
        // Try to find by id (both string and number comparison, case-insensitive)
        const patient = patients.find(p => {
            if (!p || !p.id) return false;
            // Direct match
            if (p.id === patientId) return true;
            // String comparison (case-insensitive)
            if (String(p.id).toLowerCase() === String(patientId).toLowerCase()) return true;
            // Trim and compare
            if (String(p.id).trim() === String(patientId).trim()) return true;
            return false;
        });
        
        if (patient) {
            const name = [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ');
            console.log('getPatientName: Found patient:', name);
            return name || 'Noma\'lum';
        }
        
        console.log('getPatientName: Patient not found for id:', patientId);
        return 'Noma\'lum';
    };

    const getLowCategoryName = (lowCategoryId) => {
        if (!lowCategoryId) return 'Noma\'lum';
        const lowCategory = lowCategories.find(lc => 
            lc.id === lowCategoryId || 
            lc.id === Number(lowCategoryId) ||
            String(lc.id) === String(lowCategoryId)
        );
        if (lowCategory) {
            // Return name based on current language
            return i18n.language === 'ru' 
                ? (lowCategory.nameRu || lowCategory.nameUz || 'Noma\'lum')
                : (lowCategory.nameUz || lowCategory.nameRu || 'Noma\'lum');
        }
        return 'Noma\'lum';
    };

    const getStatusText = (status) => {
        switch (status) {
            case 0: return t('booking_status_created') || 'Yaratilgan';
            case 1: return t('booking_status_completed') || 'Yakunlangan';
            case 2: return t('booking_status_cancelled') || 'Bekor qilingan';
            default: return 'Noma\'lum';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 0: return 'info'; // created - blue
            case 1: return 'success'; // completed - green
            case 2: return 'error'; // cancelled - red
            default: return 'default';
        }
    };

    const getPaymentStatusText = (statusPayment) => {
        switch (statusPayment) {
            case 0: return t('booking_payment_not_paid') || 'To\'lanmagan';
            case 1: return t('booking_payment_paid') || 'To\'langan';
            default: return 'Noma\'lum';
        }
    };

    const getPaymentStatusColor = (statusPayment) => {
        return statusPayment === 1 ? 'success' : 'warning';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });
    };

    // Get stats based on user type
    const getStatsForUserType = (userType) => {
        switch (userType?.toLowerCase()) {
            case 'superadmin':
                if (!dailyStatistics) {
                    return [
                        {
                            title: 'Jami shifokorlar',
                            value: loadingStatistics ? '...' : '0',
                            subtitle: 'Yuklanmoqda...',
                            icon: <LocalHospitalIcon />,
                            iconBg: '#e3f2fd',
                        },
                        {
                            title: 'Jami bronlar',
                            value: loadingStatistics ? '...' : '0',
                            subtitle: 'Yuklanmoqda...',
                            icon: <BookIcon />,
                            iconBg: '#f3e5f5',
                        },
                        {
                            title: 'Jami tushum',
                            value: loadingStatistics ? '...' : '0',
                            subtitle: 'Yuklanmoqda...',
                            icon: <MoneyIcon />,
                            iconBg: '#e8f5e9',
                        },
                        {
                            title: 'Jami tushum (0.5%)',
                            value: loadingStatistics ? '...' : '0 so\'m',
                            subtitle: 'Yuklanmoqda...',
                            icon: <MoneyIcon />,
                            iconBg: '#f3e5f5',
                        },
                    ];
                }
                return [
                    {
                        title: 'Jami shifokorlar',
                        value: `${dailyStatistics.totalDoctors || 0} nafar`,
                        subtitle: `Jami shifokorlar: ${dailyStatistics.totalDoctors || 0} nafar | Faol shifokorlar: ${dailyStatistics.activeDoctors || 0} nafar | Ta'tildagi shifokorlar: ${dailyStatistics.doctorsOnHoliday || 0} nafar`,
                        icon: <LocalHospitalIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: 'Jami bronlar',
                        value: `${dailyStatistics.totalBookings || 0} ta`,
                        subtitle: `Jami bronlar: ${dailyStatistics.totalBookings || 0} ta | Yakunlangan bronlar: ${dailyStatistics.completedBookings || 0} ta | Kutilayotgan bronlar: ${dailyStatistics.pendingBookings || 0} ta`,
                        icon: <BookIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: 'Jami tushum',
                        value: dailyStatistics.totalRevenue ? `${dailyStatistics.totalRevenue.toLocaleString('uz-UZ')} so'm` : '0 so\'m',
                        subtitle: `Jami tushum: ${dailyStatistics.totalRevenue ? dailyStatistics.totalRevenue.toLocaleString('uz-UZ') : '0'} so'm | Naqd tushum: ${dailyStatistics.cashRevenue ? dailyStatistics.cashRevenue.toLocaleString('uz-UZ') : '0'} so'm | Elektron tushum: ${dailyStatistics.electronicRevenue ? dailyStatistics.electronicRevenue.toLocaleString('uz-UZ') : '0'} so'm`,
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: 'Jami tushum (0.5%)',
                        value: dailyStatistics.totalRevenue ? `${(dailyStatistics.totalRevenue * 0.005).toLocaleString('uz-UZ')} so'm` : '0 so\'m',
                        subtitle: `Jami tushum: ${dailyStatistics.totalRevenue ? dailyStatistics.totalRevenue.toLocaleString('uz-UZ') : '0'} so'm | Naqd tushum: ${dailyStatistics.cashRevenue ? dailyStatistics.cashRevenue.toLocaleString('uz-UZ') : '0'} so'm | Elektron tushum: ${dailyStatistics.electronicRevenue ? dailyStatistics.electronicRevenue.toLocaleString('uz-UZ') : '0'} so'm`,
                        icon: <MoneyIcon />,
                        iconBg: '#f3e5f5',
                    },
                ];
            case 'admin':
                if (!dailyStatistics) {
                    return [
                        {
                            title: 'Jami shifokorlar',
                            value: loadingStatistics ? '...' : '0',
                            subtitle: 'Yuklanmoqda...',
                            icon: <LocalHospitalIcon />,
                            iconBg: '#e3f2fd',
                        },
                        {
                            title: 'Jami bronlar',
                            value: loadingStatistics ? '...' : '0',
                            subtitle: 'Yuklanmoqda...',
                            icon: <BookIcon />,
                            iconBg: '#f3e5f5',
                        },
                        {
                            title: 'Jami tushum',
                            value: loadingStatistics ? '...' : '0',
                            subtitle: 'Yuklanmoqda...',
                            icon: <MoneyIcon />,
                            iconBg: '#e8f5e9',
                        },
                    ];
                }
                return [
                    {
                        title: 'Jami shifokorlar',
                        value: `${dailyStatistics.totalDoctors || 0} nafar`,
                        subtitle: `Jami shifokorlar: ${dailyStatistics.totalDoctors || 0} nafar | Faol shifokorlar: ${dailyStatistics.activeDoctors || 0} nafar | Ta'tildagi shifokorlar: ${dailyStatistics.doctorsOnHoliday || 0} nafar`,
                        icon: <LocalHospitalIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: 'Jami bronlar',
                        value: `${dailyStatistics.totalBookings || 0} ta`,
                        subtitle: `Jami bronlar: ${dailyStatistics.totalBookings || 0} ta | Yakunlangan bronlar: ${dailyStatistics.completedBookings || 0} ta | Kutilayotgan bronlar: ${dailyStatistics.pendingBookings || 0} ta`,
                        icon: <BookIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: 'Jami tushum',
                        value: dailyStatistics.totalRevenue ? `${dailyStatistics.totalRevenue.toLocaleString('uz-UZ')} so'm` : '0 so\'m',
                        subtitle: `Jami tushum: ${dailyStatistics.totalRevenue ? dailyStatistics.totalRevenue.toLocaleString('uz-UZ') : '0'} so'm | Naqd tushum: ${dailyStatistics.cashRevenue ? dailyStatistics.cashRevenue.toLocaleString('uz-UZ') : '0'} so'm | Elektron tushum: ${dailyStatistics.electronicRevenue ? dailyStatistics.electronicRevenue.toLocaleString('uz-UZ') : '0'} so'm`,
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                ];
            case 'doctor':
                return [
                    {
                        title: t('patients'),
                        value: '47',
                        subtitle: t('active'),
                        icon: <PersonIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('queues'),
                        value: '12',
                        subtitle: t('since_last_week'),
                        trend: '+3',
                        icon: <TrendingUpIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('reports'),
                        value: '94%',
                        subtitle: t('completed'),
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('dashboard'),
                        value: '100%',
                        subtitle: t('active'),
                        icon: <BookIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
            case 'user':
                return [
                    {
                        title: t('queues'),
                        value: '3',
                        subtitle: t('active'),
                        icon: <TrendingUpIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('profile'),
                        value: '85%',
                        subtitle: t('completed'),
                        icon: <PersonIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('dashboard'),
                        value: '100%',
                        subtitle: t('active'),
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('status'),
                        value: t('active'),
                        subtitle: t('since_last_week'),
                        icon: <BookIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
            default:
                return [
                    {
                        title: t('dashboard'),
                        value: '0',
                        subtitle: 'No data',
                        icon: <PersonIcon />,
                        iconBg: '#e3f2fd',
                    },
                ];
        }
    };

    const stats = getStatsForUserType(userData?.userType || userData?.user_type);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <Sidebar
                user={userData}
                onMenuItemClick={handleMenuItemClick}
                activeItem={activeItem}
                open={sidebarOpen}
                onToggle={handleSidebarToggle}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, md: 3 },
                    transition: 'all 0.3s',
                    width: '100%',
                    maxWidth: '100%',
                    overflow: { xs: 'auto', md: 'auto' },
                    overflowX: 'hidden',
                }}
            >
                <DashboardHeader user={userData} title={t('page_dashboard')} />

                {/* Welcome Section with Logo */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 2.5,
                        mb: 3,
                        borderRadius: '16px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                >
                    <Box
                        sx={{
                            width: { xs: '70px', sm: '80px', md: '90px' },
                            height: { xs: '70px', sm: '80px', md: '90px' },
                            borderRadius: '50%',
                            backgroundColor: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                            flexShrink: 0,
                        }}
                    >
                        <Box
                            component="img"
                            src={logoImage}
                            alt="Hadicha Medical Logo"
                            sx={{
                                width: { xs: '50px', sm: '58px', md: '65px' },
                                height: 'auto',
                            }}
                        />
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" fontWeight="bold" gutterBottom>
                            {t('welcome')}, {[userData?.lastname, userData?.firstname, userData?.middlename].filter(Boolean).join(' ') || 'User'}!
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9 }}>
                            {t('dashboard_welcome_message')}
                        </Typography>
                    </Box>
                </Paper>

                {/* Stats Cards - responsive boxes in one row */}
                <Box sx={{ display: 'flex', gap: 2, mb: 3, width: '100%', flexWrap: 'wrap' }}>
                    {stats.map((stat, index) => (
                        <Box key={index} sx={{ flex: 1, minWidth: 0 }}>
                            <StatsCard {...stat} />
                        </Box>
                    ))}
                </Box>

                {/* Recent Activity Table */}
                <Box>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: '12px',
                            border: '1px solid #e0e0e0',
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                            <Typography variant="h6" fontWeight="bold">
                                {t('recent_bookings') || 'So\'nggi navbatlar'}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 600 }}
                            >
                                {t('view_all')}
                            </Typography>
                        </Box>

                        <TableContainer>
                            {loadingBookings ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                                    <CircularProgress size={40} />
                                </Box>
                            ) : (
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('booking_doctor') || 'Shifokor'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('booking_patient') || 'Bemor'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('low_categories') || 'Xizmat turi'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('booking_price') || 'Summa'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('date') || 'Sana'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('booking_online_live') || 'Online/Jonli'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('status') || 'Holat'}</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>{t('booking_status_payment') || 'To\'lov holati'}</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {recentBookings.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {t('booking_no_data') || 'Ma\'lumot topilmadi'}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            recentBookings.map((booking) => (
                                                <TableRow
                                                    key={booking.id}
                                                    sx={{
                                                        '&:hover': { backgroundColor: '#f5f5f5' },
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {getDoctorName(booking.doctorId)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {getPatientName(booking.patientId)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={500}>
                                                            {getLowCategoryName(booking.lowCategoryId)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={600} color="primary.main">
                                                            {booking.price ? booking.price.toLocaleString() : '0'} {i18n.language === 'ru' ? 'сум' : 'so\'m'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2">
                                                            {formatDate(booking.startTime || booking.insTime)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={booking.bookType === 'TG' ? 'Online' : 'Jonli'}
                                                            color={booking.bookType === 'TG' ? 'info' : 'success'}
                                                            size="small"
                                                            sx={{
                                                                fontWeight: 600,
                                                                borderRadius: '6px',
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={getStatusText(booking.status)}
                                                            color={getStatusColor(booking.status)}
                                                            size="small"
                                                            sx={{
                                                                fontWeight: 600,
                                                                borderRadius: '6px',
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={getPaymentStatusText(booking.statusPayment)}
                                                            color={getPaymentStatusColor(booking.statusPayment)}
                                                            size="small"
                                                            sx={{
                                                                fontWeight: 600,
                                                                borderRadius: '6px',
                                                            }}
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            )}
                        </TableContainer>
                    </Paper>
                </Box>
            </Box>
        </Box>
    );
}
