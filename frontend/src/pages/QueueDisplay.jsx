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
    useTheme as useMuiTheme,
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
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import logoImage from '../assets/logo_main.png';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import api from '../api/axios';
import { topCategoryAPI, categoryAPI, lowCategoryAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';

// Helper function to convert hex to rgba
const hexToRgba = (hex, alpha) => {
    if (!hex || typeof hex !== 'string') {
        return `rgba(102, 126, 234, ${alpha || 1})`;
    }
    const cleanHex = hex.startsWith('#') ? hex : `#${hex}`;
    if (cleanHex.length !== 7) {
        return `rgba(102, 126, 234, ${alpha || 1})`;
    }
    const r = parseInt(cleanHex.slice(1, 3), 16);
    const g = parseInt(cleanHex.slice(3, 5), 16);
    const b = parseInt(cleanHex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha || 1})`;
};

export default function QueueDisplay() {
    const { t, i18n } = useTranslation();
    const { theme, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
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
    const fetchBookingsRef = useRef(() => { });
    const stompClientRef = useRef(null);
    const [currentTime, setCurrentTime] = useState(new Date());

    // Update current time every 30 seconds
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 30000);
        return () => clearInterval(timer);
    }, []);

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

            // Filter only paid bookings (status_payment = 1) and status === 0 (In Queue)
            bookingData = bookingData.filter(booking => booking.status === 0 && booking.statusPayment === 1);

            // Filter out bookings where start_time is in the past (before current time)
            const currentTime = new Date();
            bookingData = bookingData.filter(booking => {
                if (!booking.startTime) return true; // Keep bookings without start_time
                const startTime = new Date(booking.startTime);
                return startTime >= currentTime; // Only keep bookings with start_time >= current time
            });

            // Sort by start_time ASC: hozirgi vaqtga eng yaqin (keyingi navbatdagi) bemor tepada
            bookingData.sort((a, b) => {
                if (a.startTime && b.startTime) {
                    return new Date(a.startTime) - new Date(b.startTime);
                }
                if (a.startTime && !b.startTime) return -1;
                if (!a.startTime && b.startTime) return 1;
                return 0;
            });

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
        fetchBookingsRef.current = fetchBookings;
    }, [fetchBookings]);

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');

        const loadData = async () => {
            await Promise.all([
                fetchCategories(),
                fetchDoctorsAndPatients()
            ]);
            // Fetch bookings after categories and users are loaded
            await fetchBookings(false);
        };

        loadData();

        return () => {
            if (statsAnimationRef.current) {
                cancelAnimationFrame(statsAnimationRef.current);
            }
        };
    }, []);

    // WebSocket: yangi to'lov (status_payment=1) yoki status o'zgarishi bo'lganda ro'yxat yangilanadi
    useEffect(() => {
        const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
        const baseUrl = isLocalhost && api.defaults?.baseURL ? api.defaults.baseURL : window.location.origin;
        const socketUrl = `${String(baseUrl).replace(/\/$/, '')}/ws`;
        const client = new Client({
            webSocketFactory: () => new SockJS(socketUrl, null, { withCredentials: false }),
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe('/topic/bookings', () => {
                    if (fetchBookingsRef.current) {
                        fetchBookingsRef.current(true);
                    }
                });
            },
            onStompError: (frame) => {
                console.error('STOMP error:', frame?.headers?.message || frame?.body);
            },
        });

        client.activate();
        stompClientRef.current = client;

        return () => {
            if (stompClientRef.current) {
                stompClientRef.current.deactivate();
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
            case "queue_all": return <PeopleIcon sx={{ fontSize: 56, color: theme.colors.primary }} />;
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
                background: isDark ? hexToRgba(theme.colors.primary, 0.05) : 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                color: isDark ? '#ffffff' : '#333',
                borderRadius: 3,
                boxShadow: isDark
                    ? `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.1)}`
                    : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.08)}`,
                border: isDark
                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: isDark
                        ? `0px 8px 24px ${hexToRgba(theme.colors.primary, 0.2)}`
                        : `0px 8px 24px ${hexToRgba(theme.colors.primary, 0.15)}`,
                    background: isDark ? hexToRgba(theme.colors.primary, 0.08) : 'rgba(255, 255, 255, 0.95)',
                },
            }}>
                <CardContent sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    p: 3,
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
                            fontWeight: 700,
                            mb: 0.5,
                            color: isDark ? '#ffffff' : '#1a1a1a',
                            lineHeight: 1.2,
                            transition: 'all 0.3s ease-in-out'
                        }}>
                            {loading && isInitialLoad ? <CircularProgress size={24} /> : `${value} ta`}
                        </Typography>
                        <Typography variant="body2" sx={{
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            color: isDark ? 'rgba(255, 255, 255, 0.7)' : '#666',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                        }}>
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
            background: isDark
                ? theme.colors.background
                : `linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.background} 50%, ${theme.colors.background} 100%)`,
            display: 'flex',
            flexDirection: 'column',
            margin: 0,
            padding: 0,
            width: '100%',
            position: 'relative',
            '&::before': {
                content: '""',
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: isDark
                    ? 'none'
                    : `radial-gradient(circle at 20% 50%, ${hexToRgba(theme.colors.primary, 0.06)} 0%, transparent 50%), radial-gradient(circle at 80% 80%, ${hexToRgba(theme.colors.secondary, 0.04)} 0%, transparent 50%)`,
                pointerEvents: 'none',
                zIndex: 0,
            }
        }}>
            {/* AppBar with Glassmorphism */}
            <AppBar
                position="static"
                elevation={0}
                sx={{
                    background: isDark
                        ? 'rgba(26, 26, 26, 0.8)'
                        : 'rgba(255, 255, 255, 0.7)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    boxShadow: isDark
                        ? '0px 2px 10px rgba(0, 0, 0, 0.3)'
                        : `0px 2px 10px ${hexToRgba(theme.colors.primary, 0.08)}`,
                    borderBottom: isDark
                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                        : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                    margin: 0,
                    padding: 0,
                    minHeight: 'auto',
                    position: 'relative',
                    zIndex: 1,
                }}
            >
                <Toolbar sx={{
                    justifyContent: 'space-between',
                    px: 3,
                    py: 2,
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
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 700,
                                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}
                            >
                                Hadicha Medical
                            </Typography>
                            <Typography
                                variant="h5"
                                sx={{
                                    color: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                                    fontWeight: 'bold'
                                }}
                            >
                                |
                            </Typography>
                            <Typography
                                variant="h5"
                                sx={{
                                    fontWeight: 600,
                                    color: isDark ? '#ffffff' : '#1a1a1a',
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
                                color: theme.colors.primary,
                                '&:hover': {
                                    backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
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
                background: isDark
                    ? hexToRgba(theme.colors.primary, 0.03)
                    : 'rgba(255, 255, 255, 0.8)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                borderRadius: 3,
                boxShadow: isDark
                    ? `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.1)}`
                    : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.08)}`,
                border: isDark
                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                overflow: 'hidden',
                position: 'relative',
                zIndex: 1,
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
                        elevation={0}
                        sx={{
                            borderRadius: 2,
                            boxShadow: isDark
                                ? `0px 2px 8px ${hexToRgba(theme.colors.primary, 0.1)}`
                                : `0px 2px 8px ${hexToRgba(theme.colors.primary, 0.06)}`,
                            background: isDark
                                ? hexToRgba(theme.colors.primary, 0.02)
                                : 'rgba(255, 255, 255, 0.6)',
                            backdropFilter: 'blur(10px)',
                            WebkitBackdropFilter: 'blur(10px)',
                            border: isDark
                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                        }}
                    >
                        <Table>
                            <TableHead>
                                <TableRow sx={{
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.primary, 0.1)
                                        : hexToRgba(theme.colors.primary, 0.05),
                                    borderBottom: isDark
                                        ? `2px solid ${hexToRgba(theme.colors.primary, 0.3)}`
                                        : `2px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                }}>
                                    <TableCell sx={{
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        width: '80px',
                                        textAlign: 'center',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                    }}>
                                        {t('queue_table_number')}
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                    }}>
                                        {t('queue_table_identifier')}
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                    }}>
                                        {t('queue_table_doctor')}
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                    }}>
                                        {t('queue_table_top_category')}
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                    }}>
                                        {t('queue_table_low_category')}
                                    </TableCell>
                                    <TableCell sx={{
                                        fontWeight: 700,
                                        fontSize: '1rem',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                    }}>
                                        {t('queue_table_status')}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                            <CircularProgress size={50} sx={{ color: theme.colors.primary }} />
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    mt: 2,
                                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                                    fontWeight: 600,
                                                }}
                                            >
                                                {t('queue_loading')}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : bookings.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                                    fontWeight: 500,
                                                }}
                                            >
                                                {t('queue_no_data')}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    bookings
                                        .filter(booking => {
                                            // Show if status is NOT 'Created' (0) (meaning arrived, completed, etc.)
                                            if (booking.status !== 0) return true;

                                            // For 'Created' status, show only if start time is in the future
                                            if (!booking.startTime) return false;
                                            const startTime = new Date(booking.startTime);
                                            return startTime > currentTime;
                                        })
                                        .map((booking, rowIndex) => (
                                            <Grow
                                                key={booking.id}
                                                in={true}
                                                timeout={500}
                                                style={{ transformOrigin: '0 0 0' }}
                                            >
                                                <TableRow
                                                    sx={{
                                                        '&:nth-of-type(odd)': {
                                                            backgroundColor: isDark
                                                                ? hexToRgba(theme.colors.primary, 0.03)
                                                                : hexToRgba(theme.colors.primary, 0.02),
                                                        },
                                                        '&:hover': {
                                                            backgroundColor: isDark
                                                                ? hexToRgba(theme.colors.primary, 0.08)
                                                                : hexToRgba(theme.colors.primary, 0.05),
                                                        },
                                                        transition: 'background-color 0.2s ease',
                                                        ...(newBookingIds.has(booking.id) && {
                                                            backgroundColor: isDark
                                                                ? hexToRgba('#388e3c', 0.2) + ' !important'
                                                                : '#e8f5e8 !important',
                                                            animation: 'newBookingHighlight 3s ease-in-out',
                                                            '@keyframes newBookingHighlight': {
                                                                '0%': {
                                                                    backgroundColor: isDark
                                                                        ? hexToRgba('#388e3c', 0.2)
                                                                        : '#e8f5e8'
                                                                },
                                                                '50%': {
                                                                    backgroundColor: isDark
                                                                        ? hexToRgba('#388e3c', 0.3)
                                                                        : '#c8e6c9'
                                                                },
                                                                '100%': {
                                                                    backgroundColor: isDark
                                                                        ? hexToRgba(theme.colors.primary, 0.03)
                                                                        : hexToRgba(theme.colors.primary, 0.02)
                                                                },
                                                            },
                                                        }),
                                                    }}
                                                >
                                                    <TableCell sx={{
                                                        fontSize: '1rem',
                                                        py: 2,
                                                        fontWeight: 600,
                                                        textAlign: 'center',
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    }}>
                                                        {rowIndex + 1}
                                                    </TableCell>
                                                    <TableCell sx={{
                                                        fontSize: '0.95rem',
                                                        py: 2,
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    }}>
                                                        {booking.unicod ? (
                                                            <Box component="span" sx={{
                                                                fontWeight: 'bold',
                                                                color: theme.colors.primary,
                                                                mr: 1,
                                                                backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                                                                padding: '2px 6px',
                                                                borderRadius: '4px',
                                                                fontSize: '0.85rem'
                                                            }}>
                                                                {booking.unicod}
                                                            </Box>
                                                        ) : null}
                                                        {getPatientName(booking.patientId)}
                                                    </TableCell>
                                                    <TableCell sx={{
                                                        fontSize: '0.95rem',
                                                        py: 2,
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    }}>
                                                        {getDoctorName(booking.doctorId)}
                                                    </TableCell>
                                                    <TableCell sx={{
                                                        fontSize: '0.95rem',
                                                        py: 2,
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    }}>
                                                        {booking.topCategoryName}
                                                    </TableCell>
                                                    <TableCell sx={{
                                                        fontSize: '0.95rem',
                                                        py: 2,
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    }}>
                                                        {booking.lowCategoryName}
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Chip
                                                            label={getStatusText(booking)}
                                                            color={getStatusColor(booking)}
                                                            sx={{
                                                                fontSize: '0.875rem',
                                                                fontWeight: 600,
                                                                px: 2,
                                                                py: 0.5,
                                                            }}
                                                        />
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
        </Box >
    );
}
