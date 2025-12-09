// src/components/Sidebar.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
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
import { toast } from 'react-toastify';
import logoImage from '../assets/logo.png';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import {
    Dashboard as DashboardIcon,
    Person as PersonIcon,
    MenuOpen as MenuOpenIcon,
    Menu as MenuIcon,
    LocalHospital as DoctorIcon,
    Schedule as ScheduleIcon,
    People as PatientsIcon,
    Queue as QueueIcon,
    Category as CategoryIcon,
    CategoryOutlined as TopCategoryIcon,
    SubdirectoryArrowRight as LowCategoryIcon,
    Settings as SettingsIcon,
    Logout as LogoutIcon,
    Event as HolidayIcon,
    Work as SpecializationIcon,
    BookOnline as BookingIcon,
    QrCode2 as QrCodeIcon,
    Handshake as PartnerIcon,
    CheckCircle as CheckCircleIcon,
    ContentCopy as ContentCopyIcon,
    Description as DescriptionIcon,
    Print as PrintIcon,
} from '@mui/icons-material';




// Alternative implementation using @yudiel/react-qr-scanner (React 18 compatible!)
const SimpleQrScanner = ({ onDetected, onError, instruction }) => {
    const lastScannedRef = useRef(null);
    const scanTimeoutRef = useRef(null);

    const handleScan = (detectedCodes) => {
        if (detectedCodes && detectedCodes.length > 0) {
            const data = detectedCodes[0].rawValue;
            if (data) {
                // Prevent duplicate scans within 2 seconds
                if (lastScannedRef.current === data && scanTimeoutRef.current) {
                    return;
                }
                
                lastScannedRef.current = data;
                
                // Clear previous timeout
                if (scanTimeoutRef.current) {
                    clearTimeout(scanTimeoutRef.current);
                }
                
                // Reset after 2 seconds to allow re-scanning the same code
                scanTimeoutRef.current = setTimeout(() => {
                    lastScannedRef.current = null;
                }, 2000);
                
                console.log('QR Code detected:', data);
                onDetected?.(data);
            }
        }
    };

    const handleError = (err) => {
        console.error('QR Scanner error:', err);
        onError?.(err?.message || 'QR scanner error');
    };

    useEffect(() => {
        return () => {
            if (scanTimeoutRef.current) {
                clearTimeout(scanTimeoutRef.current);
            }
        };
    }, []);

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 500,
                mx: 'auto',
                borderRadius: 2,
                overflow: 'hidden',
                boxShadow: 3,
                position: 'relative',
                backgroundColor: '#000',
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
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    borderRadius: 1,
                    p: 1.5,
                    fontWeight: 600,
                }}
            >
                {instruction}
            </Typography>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '80%',
                    height: '80%',
                    border: '2px dashed rgba(76, 175, 80, 0.8)',
                    borderRadius: 2,
                    zIndex: 1,
                    pointerEvents: 'none',
                }}
            />
            <Scanner
                onScan={handleScan}
                onError={handleError}
                constraints={{
                    facingMode: 'environment',
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    }
                }}
                scanDelay={300}
                styles={{
                    container: {
                        width: '100%',
                        height: 'auto',
                        minHeight: '400px',
                        position: 'relative',
                    },
                    video: {
                        width: '100%',
                        height: 'auto',
                        minHeight: '400px',
                        objectFit: 'cover',
                    },
                    finderBorder: {
                        borderColor: 'rgba(76, 175, 80, 0.8)',
                    }
                }}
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
                { text: t('partners'), icon: <PartnerIcon />, id: 'partners' },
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
                { text: t('partners'), icon: <PartnerIcon />, id: 'partners' },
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
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const qrInstruction = t('qr_scanner_instruction');
    const tgHintText = t('qr_scanner_tg_hint');
    const userRole = (user?.userType || user?.user_type);
    const [telegramQrSupported, setTelegramQrSupported] = useState(false);
    const [telegramQrError, setTelegramQrError] = useState(false);

    // Check Telegram QR support on mount
    useEffect(() => {
        const checkTelegramSupport = async () => {
            if (typeof window === 'undefined') return;

            const tg = window.Telegram?.WebApp;
            if (!tg) return;

            // Check if methods exist
            const hasShowQrPopup = typeof tg.showScanQrPopup === 'function';
            const hasOnEvent = typeof tg.onEvent === 'function';
            const hasOffEvent = typeof tg.offEvent === 'function';
            const isTelegramEnv = tg.initData || tg.initDataUnsafe || tg.platform;

            if (!hasShowQrPopup || !hasOnEvent || !hasOffEvent || !isTelegramEnv) {
                return;
            }

            // Test if the method actually works (not just exists)
            try {
                // We can't actually test showScanQrPopup without showing it,
                // so we'll assume it's supported if methods exist and we're in Telegram
                // The error will be handled in the useEffect below
                setTelegramQrSupported(true);
            } catch (error) {
                console.warn('Telegram QR scanner test failed:', error);
                setTelegramQrError(true);
            }
        };

        checkTelegramSupport();
    }, []);
    const menuSections = getMenuSections(userRole, t);
    const [exitDialogOpen, setExitDialogOpen] = useState(false);
    const [qrScannerOpen, setQrScannerOpen] = useState(false);
    const [lastQrValue, setLastQrValue] = useState('');
    const [qrError, setQrError] = useState('');
    const [checkDialogOpen, setCheckDialogOpen] = useState(false);
    const [checkBooking, setCheckBooking] = useState(null);

    const handleQrDetected = useCallback(async (value) => {
        if (!value) return;

        const bookingId =value.trim();
        

        setLastQrValue(value);
        setQrError("");

        // 🔊 SUCCESS SOUND
        if (successAudioRef.current) {
            successAudioRef.current.currentTime = 0;
            successAudioRef.current.play().catch(() => {});
        }

        try {
            // 1️⃣ Backendga status=2 qilish
            const response = await api.post("/api/booking/markAsUsed", {
                id: bookingId
            });

            const data = response.data?.data;
            if (!data) {
                setQrError("Ushbu buyurtma tizimda topilmadi");
                return;
            }

            // Check uchun kerak bo‘ladigan qiymatlar
            const serviceName = data.categories?.lowCategory?.nameUz || "Xizmat";
            const price = data.categories?.lowCategory?.price1 || data.price || 0;

            // Sanani formatlash
            const visitDate = data.visitDate ? data.visitDate : "-";
            const visitTime = data.visitTime ? data.visitTime : "-";

            // 2️⃣ Success notification
            toast.success("Buyurtma yetib keldi maqomiga o'tkazildi", {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });

            // 3️⃣ Open check dialog with booking data
            setCheckBooking(data);
            setCheckDialogOpen(true);

        } catch (err) {
            console.error(err);
            setQrError(err.response?.data?.resultNote || "Ushbu buyurtma tizimda topilmadi");
        }

        // Don't close the scanner - let user see the scanned content and scan more if needed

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
            case 'partners':
                navigate('/partners');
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

    const handleCheckDialogClose = () => {
        setCheckDialogOpen(false);
        setCheckBooking(null);
    };

    const handlePrintCheck = () => {
        window.print();
    };

    // Helper functions for check dialog
    const getPatientFullName = (patientId) => {
        if (!checkBooking || !checkBooking.patient) return "Noma'lum";
        const patient = checkBooking.patient;
        return [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ') || "Noma'lum";
    };

    const getDoctorFullName = (doctorId) => {
        if (!checkBooking || !checkBooking.doctor) return "Noma'lum";
        const doctor = checkBooking.doctor;
        return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || "Noma'lum";
    };

    const getLowCategoryName = (lowCategoryId) => {
        if (!checkBooking || !checkBooking.categories?.lowCategory) return "Noma'lum xizmat";
        const lowCategory = checkBooking.categories.lowCategory;
        return i18n.language === 'ru' 
            ? (lowCategory.nameRu || lowCategory.nameUz || "Noma'lum xizmat")
            : (lowCategory.nameUz || lowCategory.nameRu || "Noma'lum xizmat");
    };

    const handleCopyQrValue = async () => {
        if (!lastQrValue) return;
        try {
            await navigator.clipboard.writeText(lastQrValue);
            // Show temporary success feedback
            const originalValue = lastQrValue;
            setLastQrValue(originalValue + ' ✓'); // Add checkmark temporarily
            setTimeout(() => {
                setLastQrValue(originalValue);
            }, 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    useEffect(() => {
        if (!qrScannerOpen) return;

        const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

        // If Telegram QR is supported and no error occurred, try to use it
        if (tg && telegramQrSupported && !telegramQrError) {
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
                setTelegramQrError(true);
                setTelegramQrSupported(false);
                // Don't close the scanner dialog - let it fall back to React scanner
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
        }
    }, [qrScannerOpen, qrInstruction, handleQrDetected, telegramQrSupported, telegramQrError]);

    return (
        <>
        <Drawer
            variant="permanent"
            sx={{
                width: open ? drawerWidth : 70,
                flexShrink: 0,
                transition: 'width 0.3s',
                alignSelf: 'flex-start',
                '& .MuiDrawer-paper': {
                    width: open ? drawerWidth : 70,
                    boxSizing: 'border-box',
                    backgroundColor: '#fff',
                    borderRight: '1px solid #e0e0e0',
                    transition: 'width 0.3s',
                    overflowX: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    height: 'fit-content',
                    maxHeight: '100vh',
                    position: 'relative',
                    alignSelf: 'flex-start',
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
                flexGrow: 0,
                flexShrink: 1,
                overflowY: { xs: 'auto', md: 'auto' },
                overflowX: 'hidden',
                minHeight: 0,
                maxHeight: { xs: 'none', md: 'calc(100vh - 300px)' },
                WebkitOverflowScrolling: 'touch',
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
                    {telegramQrSupported && !telegramQrError ? (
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
                            {!qrScannerOpen && (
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
                                mt: 3,
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
                                overflow: 'hidden',
                                position: 'relative',
                                animation: 'slideIn 0.3s ease-out',
                                '@keyframes slideIn': {
                                    from: {
                                        opacity: 0,
                                        transform: 'translateY(-10px)',
                                    },
                                    to: {
                                        opacity: 1,
                                        transform: 'translateY(0)',
                                    },
                                },
                            }}
                        >
                            {/* Decorative background pattern */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    opacity: 0.1,
                                    backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                                    backgroundSize: '20px 20px',
                                }}
                            />
                            
                            <Box sx={{ position: 'relative', p: 3 }}>
                                {/* Header with icon */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                    <Box
                                        sx={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: '12px',
                                            background: 'rgba(255, 255, 255, 0.2)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backdropFilter: 'blur(10px)',
                                        }}
                                    >
                                        <CheckCircleIcon sx={{ color: 'white', fontSize: 24 }} />
                                    </Box>
                                    <Typography
                                        variant="subtitle2"
                                        sx={{
                                            color: 'white',
                                            fontWeight: 700,
                                            fontSize: '0.875rem',
                                            letterSpacing: '0.5px',
                                            textTransform: 'uppercase',
                                        }}
                                    >
                                        {t('qr_scanner_last_value') || "O'qilgan QR kod"}
                                    </Typography>
                                </Box>

                                {/* QR Code Value */}
                                <Box
                                    sx={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                        borderRadius: '12px',
                                        p: 2.5,
                                        border: '1px solid rgba(255, 255, 255, 0.3)',
                                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                                        position: 'relative',
                                    }}
                                >
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            wordBreak: 'break-all',
                                            fontFamily: 'monospace',
                                            fontSize: '0.9rem',
                                            fontWeight: 500,
                                            color: '#2d3748',
                                            lineHeight: 1.6,
                                            pr: 5,
                                        }}
                                    >
                                        {lastQrValue}
                                    </Typography>
                                    
                                    {/* Copy Button */}
                                    <IconButton
                                        onClick={handleCopyQrValue}
                                        size="small"
                                        sx={{
                                            position: 'absolute',
                                            top: 8,
                                            right: 8,
                                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                            color: '#667eea',
                                            '&:hover': {
                                                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                                                transform: 'scale(1.1)',
                                            },
                                            transition: 'all 0.2s ease',
                                        }}
                                        title="Nusxalash"
                                    >
                                        <ContentCopyIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            </Box>
                        </Box>
                    )}
                    {qrError && (
                        <Box
                            sx={{
                                mt: 2,
                                borderRadius: '16px',
                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                boxShadow: '0 8px 24px rgba(245, 87, 108, 0.3)',
                                overflow: 'hidden',
                                position: 'relative',
                                animation: 'slideIn 0.3s ease-out',
                            }}
                        >
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    opacity: 0.1,
                                    backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                                    backgroundSize: '20px 20px',
                                }}
                            />
                            <Box sx={{ position: 'relative', p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: '10px',
                                        background: 'rgba(255, 255, 255, 0.2)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backdropFilter: 'blur(10px)',
                                        flexShrink: 0,
                                    }}
                                >
                                    <Typography sx={{ color: 'white', fontSize: '20px', fontWeight: 'bold' }}>!</Typography>
                                </Box>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: 'white',
                                        fontWeight: 600,
                                        fontSize: '0.9rem',
                                        lineHeight: 1.5,
                                    }}
                                >
                                    {qrError}
                                </Typography>
                            </Box>
                        </Box>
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

            {/* Check/Receipt Dialog */}
            <Dialog
                open={checkDialogOpen}
                onClose={handleCheckDialogClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { 
                        borderRadius: '16px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    pb: 1,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    borderRadius: '16px 16px 0 0',
                    flexShrink: 0
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ 
                            bgcolor: 'rgba(255,255,255,0.2)', 
                            borderRadius: '50%', 
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <DescriptionIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            СЧЁТ / Чек
                        </Typography>
                    </Box>
                </DialogTitle>
                
                <DialogContent sx={{ pt: 3, pb: 2 }}>
                    {checkBooking && (
                        <Box 
                            id="check-content"
                            sx={{
                                width: '100%',
                                maxWidth: '400px',
                                margin: '0 auto',
                                fontFamily: 'monospace',
                                fontSize: '14px',
                                lineHeight: '1.4',
                                '@media print': {
                                    maxWidth: '100%',
                                    margin: 0,
                                    fontSize: '11px !important',
                                    lineHeight: '1.3 !important',
                                }
                            }}
                        >
                            {/* Header with Date/Time */}
                            <Box sx={{ textAlign: 'left', mb: 2, fontSize: '12px' }}>
                                {(() => {
                                    const now = new Date();
                                    const date = now.toLocaleDateString('ru-RU', { 
                                        day: '2-digit', 
                                        month: '2-digit', 
                                        year: 'numeric' 
                                    });
                                    const time = now.toLocaleTimeString('ru-RU', { 
                                        hour: '2-digit', 
                                        minute: '2-digit' 
                                    });
                                    return `${date}, ${time}`;
                                })()}
                            </Box>

                            {/* Logo */}
                            <Box sx={{ textAlign: 'center', mb: 2 }}>
                                <Box
                                    component="img"
                                    src={logoImage}
                                    alt="Logo"
                                    sx={{
                                        maxWidth: '120px',
                                        height: 'auto',
                                        '@media print': {
                                            maxWidth: '35mm !important',
                                            width: '35mm !important',
                                            height: 'auto !important',
                                        }
                                    }}
                                />
                            </Box>

                            {/* Clinic Information */}
                            <Box sx={{ textAlign: 'center', mb: 2, fontSize: '13px' }}>
                                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                                    Манзил: Яшнабад тумани, Андижон 1-тор 33/2
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                                    Саодат тиш клиникаси ва паспорт столы
                                </Typography>
                                <Typography variant="body2">
                                    Тел: +998(95)870-57-33
                                </Typography>
                            </Box>

                            {/* Separator */}
                            <Box sx={{ borderTop: '1px dashed #000', my: 2 }} />

                            {/* Receipt Title */}
                            <Typography 
                                variant="h6" 
                                sx={{ 
                                    textAlign: 'center', 
                                    fontWeight: 'bold', 
                                    mb: 2,
                                    fontSize: '16px'
                                }}
                            >
                                СЧЁТ
                            </Typography>

                            {/* Patient Information */}
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    Пациент: {getPatientFullName(checkBooking.patientId)}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    ФИО: {getPatientFullName(checkBooking.patientId)}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    {(() => {
                                        const startTime = checkBooking.startTime 
                                            ? new Date(checkBooking.startTime) 
                                            : null;
                                        if (startTime && !isNaN(startTime)) {
                                            return `Дата приёма: ${startTime.toLocaleDateString('ru-RU', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric'
                                            })}`;
                                        }
                                        return 'Дата приёма: - - -';
                                    })()}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    Доктор: {getDoctorFullName(checkBooking.doctorId)}
                                </Typography>
                            </Box>

                            {/* Separator */}
                            <Box sx={{ borderTop: '1px dashed #000', my: 2 }} />

                            {/* Service Table Header */}
                            <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                mb: 1,
                                fontWeight: 'bold',
                                fontSize: '13px'
                            }}>
                                <Typography variant="body2" sx={{ width: '30px' }}>№</Typography>
                                <Typography variant="body2" sx={{ flex: 1, textAlign: 'left', ml: 1 }}>Услуга</Typography>
                                <Typography variant="body2" sx={{ width: '100px', textAlign: 'right' }}>Цена</Typography>
                            </Box>

                            {/* Service Item */}
                            <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                mb: 1,
                                fontSize: '13px',
                                '@media print': {
                                    display: 'flex !important',
                                    visibility: 'visible !important',
                                }
                            }}>
                                <Typography variant="body2" sx={{ 
                                    width: '30px',
                                    '@media print': {
                                        visibility: 'visible !important',
                                        display: 'block !important',
                                    }
                                }}>1</Typography>
                                <Typography variant="body2" sx={{ 
                                    flex: 1, 
                                    textAlign: 'left', 
                                    ml: 1,
                                    '@media print': {
                                        visibility: 'visible !important',
                                        display: 'block !important',
                                    }
                                }}>
                                    {getLowCategoryName(checkBooking.lowCategoryId)}
                                </Typography>
                                <Typography variant="body2" sx={{ 
                                    width: '100px', 
                                    textAlign: 'right',
                                    '@media print': {
                                        visibility: 'visible !important',
                                        display: 'block !important',
                                    }
                                }}>
                                    {checkBooking.price ? checkBooking.price.toLocaleString() : '0'}
                                </Typography>
                            </Box>

                            {/* Separator */}
                            <Box sx={{ borderTop: '1px dashed #000', my: 2 }} />

                            {/* Total */}
                            <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                fontWeight: 'bold',
                                fontSize: '14px'
                            }}>
                                <Typography variant="body2">ИТОГО:</Typography>
                                <Typography variant="body2">
                                    {checkBooking.price ? checkBooking.price.toLocaleString() : '0'} сум
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                
                <DialogActions sx={{ p: 3, pt: 2, flexShrink: 0, gap: 2 }}>
                    <Button
                        onClick={handleCheckDialogClose}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                        }}
                    >
                        {t('close')}
                    </Button>
                    <Button
                        onClick={handlePrintCheck}
                        variant="contained"
                        startIcon={<PrintIcon />}
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        }}
                    >
                        Печать / Печат
                    </Button>
                </DialogActions>
            </Dialog>
        
        <audio ref={successAudioRef} src="/sounds/check.mp3" preload="auto" />
        </>
    );
}

