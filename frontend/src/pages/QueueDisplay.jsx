// src/pages/QueueDisplay.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Box,
    AppBar,
    Toolbar,
    Typography,
    IconButton,
    Grid,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    CircularProgress,
    Collapse,
    Grow,
} from '@mui/material';
import {
    Fullscreen as FullscreenIcon,
    FullscreenExit as FullscreenExitIcon,
    People as PeopleIcon,
    AccessTime as TimeIcon,
    MedicalServices as MedicalIcon,
    CheckCircle as CheckIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../components/LanguageSwitcher';
import logoImage from '../assets/logo.png';
import api from '../api/axios';
import { topCategoryAPI, categoryAPI, lowCategoryAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';

export default function QueueDisplay() {
    const { t, i18n } = useTranslation();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const [newBookingIds, setNewBookingIds] = useState(new Set());
    const [stats, setStats] = useState({
        total: 0,
        inQueue: 0,
        inConsultation: 0,
        completed: 0,
        cancelled: 0,
    });
    const [displayStats, setDisplayStats] = useState({
        total: 0,
        inQueue: 0,
        inConsultation: 0,
        completed: 0,
        cancelled: 0,
    });
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [categories, setCategories] = useState({
        topCategories: [],
        categories: [],
        lowCategories: [],
    });
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const statsAnimationRef = useRef(null);

    // Get current user for filtering
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');

    // Animate stats numbers smoothly
    const animateStats = (targetStats) => {
        if (statsAnimationRef.current) {
            cancelAnimationFrame(statsAnimationRef.current);
        }

        const startStats = { ...displayStats };
        const duration = 1000; // 1 second animation
        const startTime = Date.now();

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function for smooth animation
            const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

            const easedProgress = easeOutCubic(progress);

            setDisplayStats({
                total: Math.round(startStats.total + (targetStats.total - startStats.total) * easedProgress),
                inQueue: Math.round(startStats.inQueue + (targetStats.inQueue - startStats.inQueue) * easedProgress),
                inConsultation: Math.round(startStats.inConsultation + (targetStats.inConsultation - startStats.inConsultation) * easedProgress),
                completed: Math.round(startStats.completed + (targetStats.completed - startStats.completed) * easedProgress),
                cancelled: Math.round(startStats.cancelled + (targetStats.cancelled - startStats.cancelled) * easedProgress),
            });

            if (progress < 1) {
                statsAnimationRef.current = requestAnimationFrame(animate);
            } else {
                setDisplayStats(targetStats);
            }
        };

        animate();
    };

    const fetchCategories = async () => {
        try {
            const [topCats, cats, lowCats] = await Promise.all([
                topCategoryAPI.getAll(),
                categoryAPI.getAll(),
                lowCategoryAPI.getAll()
            ]);

            setCategories({
                topCategories: topCats.data.data || [],
                categories: cats.data.data || [],
                lowCategories: lowCats.data.data || [],
            });
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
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
                const allUsers = patientsResponse.data.data || [];
                setPatients(allUsers);
            }
        } catch (error) {
            console.error('Error fetching doctors/patients:', error);
        }
    };

    const fetchBookings = useCallback(async (isAutoRefresh = false) => {
        try {
            // Only show loading on initial load, not on auto-refresh
            if (!isAutoRefresh) {
                setLoading(true);
            }

            // Ensure categories and users are loaded - fetch fresh data
            let currentCategories = categories;
            let currentDoctors = doctors;
            let currentPatients = patients;

            if (categories.topCategories.length === 0 || doctors.length === 0 || patients.length === 0) {
                // Fetch categories
                const [topCats, cats, lowCats] = await Promise.all([
                    topCategoryAPI.getAll(),
                    categoryAPI.getAll(),
                    lowCategoryAPI.getAll()
                ]);
                currentCategories = {
                    topCategories: topCats.data.data || [],
                    categories: cats.data.data || [],
                    lowCategories: lowCats.data.data || [],
                };
                setCategories(currentCategories);

                // Fetch doctors and patients
                const doctorsResponse = await api.post('/api/doctor/all', {});
                if (doctorsResponse.data.resultCode === 0) {
                    currentDoctors = doctorsResponse.data.data || [];
                    setDoctors(currentDoctors);
                }

                const patientsResponse = await api.post('/api/user/getAllUsers', {});
                if (patientsResponse.data.resultCode === 0) {
                    currentPatients = patientsResponse.data.data || [];
                    setPatients(currentPatients);
                }
            }

            // Build API call based on user role
            let response;

            // Add filtering for doctors - they should only see their own bookings
            if (userData?.user_type?.toLowerCase() === 'doctor' && userData?.id) {
                response = await api.post('/api/booking/getAllByDoctorId', {
                    doctorId: userData.id
                });
            } else {
                // Admin/SuperAdmin see all bookings
                response = await api.post('/api/booking/getAll');
            }
            let bookingData = response.data.data || [];

            // Enrich booking data with category names
            bookingData = bookingData.map(booking => {
                // Find categories by ID with flexible type comparison
                const topCategory = currentCategories.topCategories.find(tc => {
                    if (!tc || !tc.id || !booking.topCategoryId) return false;
                    return tc.id === booking.topCategoryId || 
                           Number(tc.id) === Number(booking.topCategoryId) ||
                           String(tc.id) === String(booking.topCategoryId);
                });
                
                const category = currentCategories.categories.find(c => {
                    if (!c || !c.id || !booking.categoryId) return false;
                    return c.id === booking.categoryId || 
                           Number(c.id) === Number(booking.categoryId) ||
                           String(c.id) === String(booking.categoryId);
                });
                
                const lowCategory = currentCategories.lowCategories.find(lc => {
                    if (!lc || !lc.id || !booking.lowCategoryId) return false;
                    return lc.id === booking.lowCategoryId || 
                           Number(lc.id) === Number(booking.lowCategoryId) ||
                           String(lc.id) === String(booking.lowCategoryId);
                });

                // Get names based on current language
                const isRu = i18n.language === 'ru';
                const topCategoryName = topCategory 
                    ? (isRu ? (topCategory.nameRu || topCategory.nameUz || '') : (topCategory.nameUz || topCategory.nameRu || ''))
                    : t('queue_unknown');
                const categoryName = category 
                    ? (isRu ? (category.nameRu || category.nameUz || '') : (category.nameUz || category.nameRu || ''))
                    : t('queue_unknown');
                const lowCategoryName = lowCategory 
                    ? (isRu ? (lowCategory.nameRu || lowCategory.nameUz || '') : (lowCategory.nameUz || lowCategory.nameRu || ''))
                    : t('queue_unknown');

                return {
                    ...booking,
                    topCategoryName: topCategoryName || t('queue_unknown'),
                    categoryName: categoryName || t('queue_unknown'),
                    lowCategoryName: lowCategoryName || t('queue_unknown'),
                };
            });

            // Filter only bookings with status === 0 (In Queue)
            bookingData = bookingData.filter(booking => booking.status === 0);

            // Detect new bookings for animation
            const existingIds = new Set(bookings.map(b => b.id));
            const newIds = new Set();
            bookingData.forEach(booking => {
                if (!existingIds.has(booking.id)) {
                    newIds.add(booking.id);
                }
            });

            if (newIds.size > 0) {
                setNewBookingIds(newIds);
                // Clear new booking highlight after animation
                setTimeout(() => setNewBookingIds(new Set()), 3000);
            }

            setBookings(bookingData);

            // Calculate statistics - all bookings are now status === 0 (In Queue)
            const newStats = {
                total: bookingData.length,
                inQueue: bookingData.length, // All filtered bookings are in queue
                inConsultation: 0, // No bookings in consultation (filtered out)
                completed: 0, // No completed bookings (filtered out)
                cancelled: 0, // No cancelled bookings (filtered out)
            };

            setStats(newStats);

            // Animate stats if not initial load
            if (!isInitialLoad && isAutoRefresh) {
                animateStats(newStats);
            } else {
                setDisplayStats(newStats);
                setIsInitialLoad(false);
            }

        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            // Only set loading to false on initial load
            if (!isAutoRefresh) {
                setLoading(false);
            }
        }
    }, [categories, doctors, patients, userData, i18n.language, t, isInitialLoad]);

    useEffect(() => {
        // Set favicon
        setFavicon('/logo.png');

        const loadData = async () => {
            await Promise.all([
                fetchCategories(),
                fetchDoctorsAndPatients()
            ]);
            // Fetch bookings after categories and users are loaded
            await fetchBookings(false);
        };

        loadData();

        // Auto refresh bookings every 30 seconds without showing loading
        const interval = setInterval(() => fetchBookings(true), 30000);
        return () => {
            clearInterval(interval);
            if (statsAnimationRef.current) {
                cancelAnimationFrame(statsAnimationRef.current);
            }
        };
    }, []);

    // Cleanup animation on unmount
    useEffect(() => {
        return () => {
            if (statsAnimationRef.current) {
                cancelAnimationFrame(statsAnimationRef.current);
            }
        };
    }, []);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const getStatusInfo = (booking) => {
        const { status, startTime, finishedTime } = booking;

        // status 0 = created/in queue
        if (status === 0) {
            return { color: 'warning', text: t('queue_in_queue') };
        }

        // status 1 = completed, but check timing to distinguish consultation vs completed
        if (status === 1) {
            if (startTime && !finishedTime) {
                // Has start time but no finish time = in consultation
                return { color: 'info', text: t('queue_in_consultation') };
            } else if (finishedTime) {
                // Has finish time = completed
                return { color: 'success', text: t('queue_completed') };
            } else {
                // Completed but no timing info
                return { color: 'success', text: t('queue_completed') };
            }
        }

        // status 2 = cancelled
        if (status === 2) {
            return { color: 'error', text: t('queue_cancelled') };
        }

        return { color: 'default', text: t('queue_unknown') };
    };

    const getStatusColor = (booking) => getStatusInfo(booking).color;
    const getStatusText = (booking) => getStatusInfo(booking).text;

    const getDoctorName = (doctorId) => {
        if (!doctorId) return t('queue_unknown');
        const doctor = doctors.find(d => {
            if (!d || !d.id) return false;
            return d.id === doctorId || 
                   String(d.id).toLowerCase() === String(doctorId).toLowerCase() ||
                   String(d.id).trim() === String(doctorId).trim();
        });
        if (doctor) {
            return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || t('queue_unknown');
        }
        return t('queue_unknown');
    };

    const getPatientName = (patientId) => {
        if (!patientId) return t('queue_unknown');
        const patient = patients.find(p => {
            if (!p || !p.id) return false;
            return p.id === patientId || 
                   String(p.id).toLowerCase() === String(patientId).toLowerCase() ||
                   String(p.id).trim() === String(patientId).trim();
        });
        if (patient) {
            return [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ') || t('queue_unknown');
        }
        return t('queue_unknown');
    };

    const formatDateTime = (dateTimeString) => {
        if (!dateTimeString) return '-';
        const date = new Date(dateTimeString);
        return date.toLocaleString('uz-UZ', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getCardIcon = (titleKey) => {
        switch (titleKey) {
            case "queue_all": return <PeopleIcon sx={{ fontSize: 56, color: '#667eea' }} />;
            case "queue_in_queue": return <TimeIcon sx={{ fontSize: 56, color: '#f57c00' }} />;
            case "queue_in_consultation": return <MedicalIcon sx={{ fontSize: 56, color: '#1976d2' }} />;
            case "queue_completed": return <CheckIcon sx={{ fontSize: 56, color: '#388e3c' }} />;
            default: return null;
        }
    };

    const StatCard = ({ titleKey, value, color = 'primary' }) => {
        const title = t(titleKey);
        return (
        <Card sx={{
            background: '#ffffff',
            color: '#333',
            borderRadius: 2,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            border: '1px solid #e0e0e0',
            transition: 'transform 0.2s ease-in-out',
            '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
            },
        }}>
            <CardContent sx={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'flex-start',
                p: 2,
                gap: 2,
                minHeight: 'auto',
            }}>
                {getCardIcon(titleKey)}
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'flex-start',
                    flex: 1,
                }}>
                    <Typography variant="h4" component="div" sx={{
                        fontWeight: 'bold',
                        mb: 0.5,
                        color: '#333',
                        lineHeight: 1.2,
                        transition: 'all 0.3s ease-in-out'
                    }}>
                        {loading && isInitialLoad ? <CircularProgress size={24} /> : `${value} ta`}
                    </Typography>
                    <Typography variant="body2" sx={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#666', textTransform: 'uppercase' }}>
                        {title.toUpperCase()}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
        );
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            background: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            margin: 0,
            padding: 0,
            width: '100%',
        }}>
            {/* AppBar */}
            <AppBar position="static" sx={{
                background: 'rgba(255, 255, 255, 0.98)',
                backdropFilter: 'blur(15px)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
                borderBottom: '1px solid rgba(102, 126, 234, 0.1)',
                margin: 0,
                padding: 0,
                minHeight: 'auto',
            }}>
                <Toolbar sx={{ 
                    justifyContent: 'space-between', 
                    px: 2, 
                    py: 1.5,
                    minHeight: 'auto !important',
                    margin: 0,
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box
                            component="img"
                            src={logoImage}
                            alt="Hadicha Medical Logo"
                            sx={{ height: 40, width: 'auto' }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 'bold',
                                    background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}
                            >
                                Hadicha Medical
                            </Typography>
                            <Typography variant="h5" sx={{ color: '#666', fontWeight: 'bold' }}>
                                |
                            </Typography>
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 'bold',
                                    color: '#333',
                                }}
                            >
                                {t('queue_management')}
                            </Typography>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <LanguageSwitcher />
                        <IconButton
                            onClick={toggleFullscreen}
                            sx={{
                                color: '#667eea',
                                '&:hover': {
                                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                }
                            }}
                        >
                            {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
                        </IconButton>
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Main Content Container */}
            <Box sx={{
                mx: 2,
                my: 3,
                background: '#ffffff',
                borderRadius: 3,
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                overflow: 'hidden',
            }}>
                {/* Statistics Cards */}
                <Box sx={{ p: 3, pt: 2 }}>
                    <Grid container spacing={2} sx={{ mb: 3 }}>
                        <Grid item xs={6} sm={3} md={3}>
                            <StatCard
                                titleKey="queue_all"
                                value={displayStats.total}
                                color="primary"
                            />
                        </Grid>
                        <Grid item xs={6} sm={3} md={3}>
                            <StatCard
                                titleKey="queue_in_queue"
                                value={displayStats.inQueue}
                                color="warning"
                            />
                        </Grid>
                        <Grid item xs={6} sm={3} md={3}>
                            <StatCard
                                titleKey="queue_in_consultation"
                                value={displayStats.inConsultation}
                                color="info"
                            />
                        </Grid>
                        <Grid item xs={6} sm={3} md={3}>
                            <StatCard
                                titleKey="queue_completed"
                                value={displayStats.completed}
                                color="success"
                            />
                        </Grid>
                    </Grid>

                    {/* Bookings Table */}
                <TableContainer
                    component={Paper}
                    sx={{
                        borderRadius: 2,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        background: '#ffffff',
                        border: '1px solid #e0e0e0',
                    }}
                >
                    <Table>
                        <TableHead>
                            <TableRow sx={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #e9ecef' }}>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem', width: '80px', textAlign: 'center' }}>
                                    {t('queue_table_number')}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    {t('queue_table_patient')}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    {t('queue_table_doctor')}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    {t('queue_table_top_category')}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    {t('queue_table_low_category')}
                                </TableCell>
                                <TableCell sx={{
                                    fontWeight: 'bold',
                                    fontSize: '1.1rem',
                                }}>
                                    {t('queue_table_status')}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                    {t('queue_table_booking_time')}
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                        <CircularProgress size={50} />
                                        <Typography variant="h6" sx={{ mt: 2 }}>
                                            {t('queue_loading')}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : bookings.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                        <Typography variant="h6" color="text.secondary">
                                            {t('queue_no_data')}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                bookings.map((booking, rowIndex) => (
                                    <Grow
                                        key={booking.id}
                                        in={true}
                                        timeout={500}
                                        style={{ transformOrigin: '0 0 0' }}
                                    >
                                        <TableRow
                                            sx={{
                                                '&:nth-of-type(odd)': {
                                                    backgroundColor: '#f8f9fa',
                                                },
                                                '&:hover': {
                                                    backgroundColor: '#e9ecef',
                                                },
                                                transition: 'background-color 0.2s ease',
                                                ...(newBookingIds.has(booking.id) && {
                                                    backgroundColor: '#e8f5e8 !important',
                                                    animation: 'newBookingHighlight 3s ease-in-out',
                                                    '@keyframes newBookingHighlight': {
                                                        '0%': { backgroundColor: '#e8f5e8' },
                                                        '50%': { backgroundColor: '#c8e6c9' },
                                                        '100%': { backgroundColor: '#f8f9fa' },
                                                    },
                                                }),
                                            }}
                                        >
                                        <TableCell sx={{ fontSize: '1.1rem', py: 2, fontWeight: 'bold', textAlign: 'center' }}>
                                            {rowIndex + 1}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '1rem', py: 2 }}>
                                            {getPatientName(booking.patientId)}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '1rem', py: 2 }}>
                                            {getDoctorName(booking.doctorId)}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '1rem', py: 2 }}>
                                            {booking.topCategoryName}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '1rem', py: 2 }}>
                                            {booking.lowCategoryName}
                                        </TableCell>
                                        <TableCell sx={{ py: 2 }}>
                                            <Chip
                                                label={getStatusText(booking)}
                                                color={getStatusColor(booking)}
                                                sx={{
                                                    fontSize: '1rem',
                                                    fontWeight: 'bold',
                                                    px: 2,
                                                    py: 1,
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell sx={{ fontSize: '1rem', py: 2 }}>
                                            {formatDateTime(booking.bookingTime || booking.startTime)}
                                        </TableCell>
                                        </TableRow>
                                    </Grow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
        </Box>
    );
}
