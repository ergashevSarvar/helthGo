// src/components/Sidebar.jsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import jsQR from "jsqr";
import { QrScanner } from '@yudiel/react-qr-scanner';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Divider,
    IconButton,
    Avatar,
    Badge,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import logoImage from '../assets/logo.png';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import {
    Dashboard as DashboardIcon,
    LocalShipping as TrackingIcon,
    Receipt as TransactionsIcon,
    Assessment as ReportsIcon,
    Description as InvoiceIcon,
    Message as MessageIcon,
    Group as MembersIcon,
    Info as InfoIcon,
    Settings as SettingsIcon,
    School as SchoolIcon,
    Person as PersonIcon,
    Book as BookIcon,
    Class as ClassIcon,
    Payment as PaymentIcon,
    MenuOpen as MenuOpenIcon,
    Menu as MenuIcon,
    LocalHospital as DoctorIcon,
    Schedule as ScheduleIcon,
    People as PatientsIcon,
    Queue as QueueIcon,
    Category as CategoryIcon,
    CategoryOutlined as TopCategoryIcon,
    SubdirectoryArrowRight as LowCategoryIcon,
    SupervisorAccount as SuperAdminIcon,
    ExitToApp as ExitIcon,
    Logout as LogoutIcon,
    Event as HolidayIcon,
    Work as SpecializationIcon,
    BookOnline as BookingIcon,
    QrCode2 as QrCodeIcon,
} from '@mui/icons-material';




// Alternative implementation using @yudiel/react-qr-scanner (React 18 compatible!)
const SimpleQrScanner = ({ onDetected, onError, instruction }) => {
    const handleScan = (detectedCodes) => {
        if (detectedCodes && detectedCodes.length > 0) {
            const data = detectedCodes[0].rawValue;
            if (data) {
                onDetected?.(data);
            }
        }
    };

    const handleError = (err) => {
        console.error('QR Scanner error:', err);
        onError?.(err?.message || 'QR scanner error');
    };

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 360,
                mx: 'auto',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: 3,
                position: 'relative',
            }}
        >
            <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    right: 8,
                    textAlign: 'center',
                    zIndex: 2,
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: 1,
                    p: 1,
                }}
            >
                {instruction}
            </Typography>
            <QrScanner
                onScan={handleScan}
                onError={handleError}
                constraints={{
                    facingMode: 'environment'
                }}
                styles={{
                    container: {
                        width: '100%',
                        height: 'auto'
                    },
                    video: {
                        width: '100%',
                        height: 'auto'
                    }
                }}
            />
        </Box>
    );
};

// Original implementation using jsQR (more customizable)
const SidebarQrScanner = ({ onDetected, onError, instruction }) => {
    const videoRef = useRef(null);
    const frameRef = useRef(null);
    const streamRef = useRef(null);
    const detectorRef = useRef(null);
    const [initializing, setInitializing] = useState(true);
    const [localError, setLocalError] = useState('');

    useEffect(() => {
        if (typeof window === 'undefined') return () => {};
        let canceled = false;

        const stopStream = () => {
            if (frameRef.current) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = null;
            }
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop());
                streamRef.current = null;
            }
        };

        const scanFrame = async () => {
            if (!videoRef.current || canceled) return;

            const video = videoRef.current;

            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const qr = jsQR(imageData.data, canvas.width, canvas.height);

            if (qr && qr.data) {
                onDetected?.(qr.data);
                return; // Stop scanning after detection
            }

            frameRef.current = requestAnimationFrame(scanFrame);
        };

        const startScanner = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: "environment" }
                });

                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await videoRef.current.play();
                    setInitializing(false);
                    scanFrame();
                }
            } catch (err) {
                const message = err?.message || "Camera permission denied.";
                setLocalError(message);
                onError?.(message);
                setInitializing(false);
            }
        };


        startScanner();

        return () => {
            canceled = true;
            stopStream();
        };
    }, [onDetected, onError]);

    if (localError) {
        return (
            <Typography color="error" align="center" sx={{ mt: 2 }}>
                {localError}
            </Typography>
        );
    }

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 360,
                mx: 'auto',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: 3,
                position: 'relative',
                backgroundColor: '#000',
            }}
        >
            {initializing && (
                <Typography
                    variant="body2"
                    color="white"
                    sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        right: 8,
                        textAlign: 'center',
                        zIndex: 2,
                    }}
                >
                    {instruction}
                </Typography>
            )}
            <video
                ref={videoRef}
                muted
                playsInline
                autoPlay
                style={{ width: '100%', display: 'block' }}
            />
        </Box>
    );
};

const drawerWidth = 260;

// Define menu items based on user type - grouped by sections
const getMenuSections = (userType, t) => {
    const commonSections = [
        {
            title: t('menu_main'),
            items: [
                { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
                { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
            ]
        },
        {
            title: t('menu_profile'),
            items: [
                { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
                { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit' },
            ]
        }
    ];

    const superAdminSections = [
        {
            title: t('menu_main'),
            items: [
                { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
                { text: t('doctors'), icon: <DoctorIcon />, id: 'doctors' },
                { text: t('doctor_schedules'), icon: <ScheduleIcon />, id: 'doctor_schedules' },
                { text: t('holidays'), icon: <HolidayIcon />, id: 'holidays' },
                { text: t('bookings'), icon: <BookingIcon />, id: 'bookings' },
                { text: t('qr_scanner_menu'), icon: <QrCodeIcon />, id: 'qr_scanner' },
                { text: t('patients'), icon: <PatientsIcon />, id: 'patients' },
                { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
            ]
        },
        {
            title: t('menu_categories'),
            items: [
                { text: t('top_categories'), icon: <TopCategoryIcon />, id: 'top_categories' },
                { text: t('categories'), icon: <CategoryIcon />, id: 'categories' },
                { text: t('low_categories'), icon: <LowCategoryIcon />, id: 'low_categories' },
                { text: t('specializations'), icon: <SpecializationIcon />, id: 'specializations' },
            ]
        },
        {
            title: t('menu_settings'),
            items: [
                { text: t('settings'), icon: <SettingsIcon />, id: 'settings' },
            ]
        },
        {
            title: t('menu_profile'),
            items: [
                { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
                { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit' },
            ]
        }
    ];

    const adminSections = [
        {
            title: t('menu_main'),
            items: [
                { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
                { text: t('doctors'), icon: <DoctorIcon />, id: 'doctors' },
                { text: t('doctor_schedules'), icon: <ScheduleIcon />, id: 'doctor_schedules' },
                { text: t('holidays'), icon: <HolidayIcon />, id: 'holidays' },
                { text: t('bookings'), icon: <BookingIcon />, id: 'bookings' },
                { text: t('qr_scanner_menu'), icon: <QrCodeIcon />, id: 'qr_scanner' },
                { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
            ]
        },
        {
            title: t('menu_categories'),
            items: [
                { text: t('top_categories'), icon: <TopCategoryIcon />, id: 'top_categories' },
                { text: t('categories'), icon: <CategoryIcon />, id: 'categories' },
                { text: t('low_categories'), icon: <LowCategoryIcon />, id: 'low_categories' },
                { text: t('specializations'), icon: <SpecializationIcon />, id: 'specializations' },
            ]
        },
        {
            title: t('menu_profile'),
            items: [
                { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
                { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit' },
            ]
        }
    ];

    const doctorSections = [
        {
            title: t('menu_main'),
            items: [
                { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
                { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
            ]
        },
        {
            title: t('menu_profile'),
            items: [
                { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
                { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit' },
            ]
        }
    ];

    const userSections = [
        {
            title: t('menu_main'),
            items: [
                { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
                { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
            ]
        },
        {
            title: t('menu_profile'),
            items: [
                { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
                { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit' },
            ]
        }
    ];

    switch (userType?.toLowerCase()) {
        case 'superadmin':
            return superAdminSections;
        case 'admin':
            return adminSections;
        case 'doctor':
            return doctorSections;
        case 'user':
            return userSections;
        default:
            return commonSections;
    }
};

export default function Sidebar({ user, onMenuItemClick, activeItem, open, onToggle }) {
    const successAudioRef = useRef(null);
    const { t } = useTranslation();
    const navigate = useNavigate();
    const qrInstruction = t('qr_scanner_instruction');
    const tgHintText = t('qr_scanner_tg_hint');
    const userRole = (user?.userType || user?.user_type);
    const isTelegramScannerSupported = useMemo(() => {
        if (typeof window === 'undefined') return false;
        const tg = window.Telegram?.WebApp;
        // Check if Telegram WebApp exists and has the required methods
        if (!tg) return false;

        // Check if the methods exist
        const hasShowQrPopup = typeof tg.showScanQrPopup === 'function';
        const hasOnEvent = typeof tg.onEvent === 'function';
        const hasOffEvent = typeof tg.offEvent === 'function';

        // Additional check: ensure we're in a Telegram environment
        const isTelegramEnv = tg.initData || tg.initDataUnsafe || tg.platform;

        return Boolean(hasShowQrPopup && hasOnEvent && hasOffEvent && isTelegramEnv);
    }, []);
    const menuSections = getMenuSections(userRole, t);
    const [exitDialogOpen, setExitDialogOpen] = useState(false);
    const [qrScannerOpen, setQrScannerOpen] = useState(false);
    const [lastQrValue, setLastQrValue] = useState('');
    const [qrError, setQrError] = useState('');

    const handleQrDetected = useCallback(async (value) => {
        if (!value) return;

        const [bookingId, patientId, doctorId, lowCategoryId, categoryId, topCategoryId] =
            value.trim().split("|");

        setLastQrValue(value);
        setQrError("");

        // 🔊 SUCCESS SOUND
        if (successAudioRef.current) {
            successAudioRef.current.currentTime = 0;
            successAudioRef.current.play().catch(() => {});
        }

        try {
            // 1️⃣ Backendga status=2 qilish
            const response = await api.post("/api/booking/save", {
                id: bookingId,
                patientId,
                doctorId,
                lowCategoryId,
                categoryId,
                topCategoryId,
                status: 2
            });

            const data = response.data?.data;
            if (!data) {
                alert("Booking topilmadi!");
                return;
            }

            // Check uchun kerak bo‘ladigan qiymatlar
            const doctorName = data.doctor?.fullName || "Noma'lum shifokor";
            const serviceName = data.categories?.lowCategory?.nameUz || "Xizmat";
            const topCat = data.categories?.topCategory?.nameUz || "";
            const cat = data.categories?.category?.nameUz || "";
            const price = data.categories?.lowCategory?.price1 || data.price || 0;

            // Sanani formatlash
            const visitDate = data.visitDate ? data.visitDate : "-";
            const visitTime = data.visitTime ? data.visitTime : "-";

            // 2️⃣ PRINT WINDOW
            const printWindow = window.open("", "_blank", "width=300,height=800");

            if (printWindow) {
                printWindow.document.write(`
                    <html>
                    <head>
                        <meta charset="UTF-8" />
                        <title>Check</title>
                        <style>
                            body {
                                font-family: monospace;
                                width: 260px;
                                padding: 10px;
                            }
                            .center { text-align:center; }
                            .bold { font-weight:bold; }
                            .line { border-bottom:1px dashed #000; margin:10px 0; }
                            table { width:100%; font-size:13px; }
                            td { padding:4px 0; }
                        </style>
                    </head>
                    <body>

                        <div class="center">
                            <img src="/logo.png" width="60"><br/>
                            <div style="font-size:11px; margin-top:4px">
                                Манзил: Яшнабад тумани, Андижон 1-тор 33/2<br/>
                                Саодат тиш клиникаси ва паспорт столы<br/>
                                Тел: +998(95)870-57-33
                            </div>
                        </div>

                        <div class="line"></div>

                        <div class="center bold" style="font-size:16px;">СЧЁТ</div>

                        <div class="bold">Пациент: ${data.phone}</div>
                        <div><b>ФИО:</b> ${data.doctor.fullName}</div>

                        <div><b>Дата приёма:</b> ${visitDate} ${visitTime}</div>

                        <div class="line"></div>

                        <table>
                            <tr class="bold">
                                <td>№</td>
                                <td>Услуга</td>
                                <td style="text-align:right">Цена</td>
                            </tr>

                            <tr>
                                <td>1</td>
                                <td>${serviceName}</td>
                                <td style="text-align:right">${price.toLocaleString()}</td>
                            </tr>
                        </table>

                        <div class="line"></div>

                        <div class="bold" style="text-align:right; font-size:15px;">
                            ИТОГО: ${price.toLocaleString()} сум
                        </div>

                        <script>
                            window.onload = function() {
                                window.print();
                                window.onafterprint = function() {
                                    window.close();
                                };
                            };
                        </script>

                    </body>
                    </html>
                `);

                printWindow.document.close();
            }

        } catch (err) {
            console.error(err);
            alert("Status yangilashda xatolik!");
        }

        setQrScannerOpen(false);

    }, []);

    
    

    const handleQrScannerError = useCallback((message) => {
        setQrError(message || '');
        if (message) {
            console.error('QR scanner error:', message);
        }
    }, []);

    // Photo display logic
    const getPhotoSrc = (photo) => {
        if (!photo || photo.trim() === '') return null;

        // Photo comes as base64 string from backend
        if (photo.startsWith('data:image/')) {
            // Already base64 format from backend
            return photo;
        } else if (photo.startsWith('http://') || photo.startsWith('https://')) {
            // Legacy URL format
            return photo;
        } else {
            // Fallback: construct URL (for backward compatibility)
            const baseURL = api.defaults.baseURL || '';
            return `${baseURL}/photos/${photo}`;
        }
    };

    const handleMenuClick = (itemId) => {
        onMenuItemClick(itemId);
        
        // Navigate to corresponding route
        switch (itemId) {
            case 'dashboard':
                navigate('/dashboard');
                break;
            case 'profile':
                navigate('/profile');
                break;
            case 'doctors':
                navigate('/doctors');
                break;
            case 'doctor_schedules':
                navigate('/doctor-working-hours');
                break;
            case 'holidays':
                navigate('/holidays');
                break;
            case 'patients':
                navigate('/patients');
                break;
            case 'queues':
                // For doctors, navigate to bookings page
                if (userRole?.toLowerCase() === 'doctor') {
                    navigate('/bookings');
                } else {
                    navigate('/queues');
                }
                break;
            case 'top_categories':
                navigate('/top-categories');
                break;
            case 'categories':
                navigate('/categories');
                break;
            case 'low_categories':
                navigate('/low-categories');
                break;
            case 'specializations':
                navigate('/specializations');
                break;
            case 'bookings':
                navigate('/bookings');
                break;
            case 'navbatlar':
                // Open in new tab
                window.open('/navbatlar-display', '_blank');
                break;
            case 'settings':
                navigate('/settings');
                break;
            case 'qr_scanner':
                setLastQrValue('');
                setQrError('');
                setQrScannerOpen(true);
                break;
            case 'exit':
                handleExitClick();
                break;
            default:
                break;
        }
    };

    const handleExitClick = () => {
        setExitDialogOpen(true);
    };

    const handleExitConfirm = () => {
        // Clear all session data
        localStorage.clear();
        sessionStorage.clear();
        
        // Redirect to login page
        window.location.href = '/login';
    };

    const handleExitCancel = () => {
        setExitDialogOpen(false);
    };

    const handleQrScannerClose = () => {
        setQrScannerOpen(false);
        setQrError('');
        setLastQrValue('');
    };

    useEffect(() => {
        if (!qrScannerOpen || !isTelegramScannerSupported) return;
        const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;
        if (!tg) return;

        const qrHandler = (payload) => {
            const text = payload?.data || payload?.qrText || payload;
            if (text) {
                handleQrDetected(String(text));
                try {
                    tg.closeScanQrPopup?.();
                } catch (error) {
                    console.warn('Failed to close QR scanner popup:', error);
                }
            }
        };

        try {
            tg.onEvent('qrTextReceived', qrHandler);
            tg.showScanQrPopup({ text: qrInstruction });
        } catch (error) {
            console.error('Failed to initialize Telegram QR scanner:', error);
            setQrError('QR scanner is not supported in this environment');
            setQrScannerOpen(false);
            return;
        }

        return () => {
            try {
                tg.offEvent?.('qrTextReceived', qrHandler);
                tg.closeScanQrPopup?.();
            } catch (error) {
                console.warn('Failed to cleanup QR scanner:', error);
            }
        };
    }, [qrScannerOpen, qrInstruction, handleQrDetected, isTelegramScannerSupported]);

    return (
        <>
        <Drawer
            variant="permanent"
            sx={{
                width: open ? drawerWidth : 70,
                flexShrink: 0,
                transition: 'width 0.3s',
                '& .MuiDrawer-paper': {
                    width: open ? drawerWidth : 70,
                    boxSizing: 'border-box',
                    backgroundColor: '#fff',
                    borderRight: '1px solid #e0e0e0',
                    transition: 'width 0.3s',
                    overflowX: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100vh',
                    position: 'relative',
                },
            }}
        >
            {/* Header */}
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 }}>
                {open && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
                        <Box
                            component="img"
                            src={logoImage}
                            alt="Hadicha Medical Logo"
                            sx={{
                                width: 28,
                                height: 28,
                                objectFit: 'contain',
                                flexShrink: 0,
                            }}
                        />
                        <Typography 
                            variant="h6" 
                            fontWeight="bold" 
                            color="primary"
                            sx={{
                                fontSize: { xs: '0.9rem', sm: '1rem' },
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                flex: 1,
                                minWidth: 0,
                            }}
                        >
                            Hadicha Medical
                        </Typography>
                    </Box>
                )}
                {!open && (
                    <Box
                        component="img"
                        src={logoImage}
                        alt="Hadicha Medical Logo"
                        sx={{
                            width: 28,
                            height: 28,
                            objectFit: 'contain',
                            mx: 'auto',
                        }}
                    />
                )}
                <IconButton onClick={onToggle} size="small" sx={{ flexShrink: 0 }}>
                    {open ? <MenuOpenIcon /> : <MenuIcon />}
                </IconButton>
            </Box>

            <Divider />

            {/* User Info */}
            {open && (
                <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Avatar
                        src={getPhotoSrc(user?.photo)}
                        onError={(e) => {
                            // If photo fails to load, hide the src to show fallback
                            console.error('Avatar image failed to load:', getPhotoSrc(user?.photo));
                            e.target.style.display = 'none';
                        }}
                        onLoad={() => {
                            console.log('Avatar image loaded successfully');
                        }}
                        sx={{
                            width: 64,
                            height: 64,
                            margin: '0 auto',
                            bgcolor: getPhotoSrc(user?.photo) ? 'transparent' : 'primary.main',
                            fontSize: '1.5rem',
                        }}
                    >
                        {!getPhotoSrc(user?.photo) && (user?.firstname?.[0]?.toUpperCase() || 'U')}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1, fontSize: '0.95rem' }}>
                        {[user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {user?.userType || 'User'}
                    </Typography>
                </Box>
            )}

            <Divider />

            {/* Menu Items */}
            <List sx={{ 
                px: 1, 
                pt: 2, 
                flex: 1, 
                overflowY: 'auto',
                minHeight: 0,
                maxHeight: 'calc(100vh - 300px)',
            }}>
                {menuSections.map((section, sectionIndex) => (
                    <Box key={sectionIndex}>
                        {open && (
                            <Typography
                                variant="caption"
                                sx={{
                                    px: 2,
                                    py: 1,
                                    color: 'text.secondary',
                                    fontWeight: 600,
                                    fontSize: '0.7rem',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    display: 'block',
                                }}
                            >
                                {section.title}
                            </Typography>
                        )}
                        {section.items.map((item) => (
                            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    onClick={() => handleMenuClick(item.id)}
                                    sx={{
                                        borderRadius: '8px',
                                        mx: 1,
                                        px: open ? 2 : 1.5,
                                        justifyContent: open ? 'initial' : 'center',
                                        backgroundColor:
                                            activeItem === item.id ? 'primary.main' : 'transparent',
                                        color: activeItem === item.id ? 'white' : (item.id === 'exit' ? '#d32f2f' : 'text.primary'),
                                        '&:hover': {
                                            backgroundColor:
                                                activeItem === item.id ? 'primary.dark' : 
                                                (item.id === 'exit' ? 'rgba(211, 47, 47, 0.08)' : 'action.hover'),
                                        },
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            minWidth: 0,
                                            mr: open ? 2 : 'auto',
                                            justifyContent: 'center',
                                            color: activeItem === item.id ? 'white' : (item.id === 'exit' ? '#d32f2f' : 'text.secondary'),
                                        }}
                                    >
                                        {item.badge ? (
                                            <Badge badgeContent={item.badge} color="error">
                                                {item.icon}
                                            </Badge>
                                        ) : (
                                            item.icon
                                        )}
                                    </ListItemIcon>
                                    {open && (
                                        <ListItemText
                                            primary={item.text}
                                            primaryTypographyProps={{
                                                fontSize: '0.95rem',
                                                fontWeight: activeItem === item.id ? 600 : 500,
                                                color: activeItem === item.id ? 'white' : (item.id === 'exit' ? '#d32f2f' : 'text.primary'),
                                            }}
                                        />
                                    )}
                                </ListItemButton>
                            </ListItem>
                        ))}
                        {sectionIndex < menuSections.length - 1 && (
                            <Box sx={{ py: 2 }}>
                                <Divider sx={{ mx: 2 }} />
                            </Box>
                        )}
                    </Box>
                ))}
            </List>

            {/* Exit Confirmation Dialog */}
            <Dialog
                open={exitDialogOpen}
                onClose={handleExitCancel}
                PaperProps={{
                    sx: { borderRadius: '12px' }
                }}
            >
                <DialogTitle sx={{ fontWeight: 'bold', color: '#d32f2f' }}>
                    {t('exit_confirm_title')}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {t('exit_confirm_text')}
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 3, gap: 2 }}>
                    <Button 
                        onClick={handleExitCancel}
                        variant="outlined"
                        sx={{ 
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontWeight: 'bold',
                            px: 3,
                        }}
                    >
                        YO'Q
                    </Button>
                    <Button 
                        onClick={handleExitConfirm}
                        variant="contained"
                        color="error"
                        sx={{ 
                            backgroundColor: '#d32f2f',
                            '&:hover': {
                                backgroundColor: '#b71c1c',
                            },
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontWeight: 'bold',
                            px: 3,
                        }}
                    >
                        HA
                    </Button>
                </DialogActions>
            </Dialog>

            {/* QR Scanner Dialog */}
            <Dialog
                open={qrScannerOpen}
                onClose={handleQrScannerClose}
                fullWidth
                maxWidth="sm"
                PaperProps={{
                    sx: { borderRadius: '16px' }
                }}
            >
                <DialogTitle sx={{ fontWeight: 'bold' }}>
                    {t('qr_scanner_title')}
                </DialogTitle>
                <DialogContent dividers>
                    <DialogContentText sx={{ mb: 2 }}>
                        {qrInstruction}
                    </DialogContentText>
                    {isTelegramScannerSupported ? (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ textAlign: 'center', mt: 2 }}
                        >
                            {tgHintText}
                        </Typography>
                    ) : (
                        <Box>
                            {qrScannerOpen && (
                                <SimpleQrScanner
                                    onDetected={handleQrDetected}
                                    onError={handleQrScannerError}
                                    instruction={qrInstruction}
                                />
                            )}
                            {!qrScannerOpen && !isTelegramScannerSupported && (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ textAlign: 'center', mt: 2, p: 2 }}
                                >
                                    {t('qr_scanner_fallback_message', 'QR scanner is not available. Please use a device with camera support.')}
                                </Typography>
                            )}
                        </Box>
                    )}
                    {lastQrValue && (
                        <Box
                            sx={{
                                mt: 2,
                                p: 1.5,
                                borderRadius: 2,
                                bgcolor: 'grey.100',
                                wordBreak: 'break-word',
                            }}
                        >
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}
                            >
                                {t('qr_scanner_last_value')}
                            </Typography>
                            <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>
                                {lastQrValue}
                            </Typography>
                        </Box>
                    )}
                    {qrError && (
                        <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                            {qrError}
                        </Typography>
                    )}
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button
                        onClick={handleQrScannerClose}
                        variant="contained"
                        sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 'bold' }}
                    >
                        {t('close')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Footer Text */}
            {open && (
                <Box
                    sx={{
                        mb: 2,
                        px: 2,
                        textAlign: 'center',
                    }}
                >
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                        {t('medical_center')}
                    </Typography>
                </Box>
            )}
        </Drawer>
        
        <audio ref={successAudioRef} src="/sounds/check.mp3" preload="auto" />
        </>
    );
}

