// src/components/Sidebar.jsx
import React, { useState } from 'react';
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
} from '@mui/icons-material';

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
    const { t } = useTranslation();
    const navigate = useNavigate();
    const userRole = (user?.userType || user?.user_type);
    const menuSections = getMenuSections(userRole, t);
    const [exitDialogOpen, setExitDialogOpen] = useState(false);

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

    return (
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
    );
}

