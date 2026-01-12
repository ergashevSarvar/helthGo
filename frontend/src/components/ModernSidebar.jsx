// src/components/ModernSidebar.jsx
import React, { useState } from 'react';
import {
    Box,
    Drawer,
    List,
    ListItemButton,
    Avatar,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
    IconButton,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import logoImage from '../assets/logo_main.png';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import {
    Dashboard as DashboardIcon,
    Person as PersonIcon,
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
    Handshake as PartnerIcon,
    Description as DescriptionIcon,
} from '@mui/icons-material';

const SIDEBAR_WIDTH = 72;

// Define menu items based on user type
const getMenuItems = (userType, t) => {
    const commonItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    const adminItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('doctors'), icon: <DoctorIcon />, id: 'doctors' },
        { text: t('doctor_schedules'), icon: <ScheduleIcon />, id: 'doctor_schedules' },
        { text: t('holidays'), icon: <HolidayIcon />, id: 'holidays' },
        { text: t('bookings'), icon: <BookingIcon />, id: 'bookings' },
        { text: t('patients'), icon: <PatientsIcon />, id: 'patients' },
        { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
        { text: t('partners'), icon: <PartnerIcon />, id: 'partners' },
        'divider',
        { text: t('top_categories'), icon: <TopCategoryIcon />, id: 'top_categories' },
        { text: t('categories'), icon: <CategoryIcon />, id: 'categories' },
        { text: t('low_categories'), icon: <LowCategoryIcon />, id: 'low_categories' },
        { text: t('specializations'), icon: <SpecializationIcon />, id: 'specializations' },
        'divider',
        { text: t('settings'), icon: <SettingsIcon />, id: 'settings' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    const superAdminItems = adminItems;

    const doctorItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('patients'), icon: <PatientsIcon />, id: 'doctor_patients' },
        { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
        { text: t('hisobot'), icon: <DescriptionIcon />, id: 'doctor_reports' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    const userItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('queues'), icon: <QueueIcon />, id: 'navbatlar' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    switch (userType?.toLowerCase()) {
        case 'superadmin':
            return superAdminItems;
        case 'admin':
            return adminItems;
        case 'doctor':
            return doctorItems;
        case 'user':
            return userItems;
        default:
            return commonItems;
    }
};

export default function ModernSidebar({ user, onMenuItemClick, activeItem }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const userRole = (user?.userType || user?.user_type);
    const menuItems = getMenuItems(userRole, t);
    const [exitDialogOpen, setExitDialogOpen] = useState(false);

    // Photo display logic
    const getPhotoSrc = (photo) => {
        if (!photo || photo.trim() === '') return null;
        if (photo.startsWith('data:image/')) return photo;
        if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;
        const baseURL = api.defaults.baseURL || '';
        return `${baseURL}/photos/${photo}`;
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
            case 'doctor_patients':
                navigate('/doctor-patients');
                break;
            case 'doctor_reports':
                navigate('/doctor-reports');
                break;
            case 'navbatlar':
                window.open('/navbatlar-display', '_blank');
                break;
            case 'settings':
                navigate('/settings');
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
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = '/login';
    };

    const handleExitCancel = () => {
        setExitDialogOpen(false);
    };

    return (
        <>
        <Drawer
            variant="permanent"
            sx={{
                width: SIDEBAR_WIDTH,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: SIDEBAR_WIDTH,
                    boxSizing: 'border-box',
                    background: 'rgba(255, 255, 255, 0.7)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    borderRight: '1px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '4px 0px 24px rgba(76, 91, 167, 0.08)',
                    overflowX: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100vh',
                    position: 'fixed',
                    top: 0,
                    left: 0,
                },
            }}
        >
            {/* Logo */}
            <Box sx={{ 
                p: 2, 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                minHeight: 72,
            }}>
                <Box
                    component="img"
                    src={logoImage}
                    alt="Logo"
                    sx={{
                        width: 40,
                        height: 40,
                        objectFit: 'contain',
                        cursor: 'pointer',
                    }}
                    onClick={() => navigate('/dashboard')}
                />
            </Box>

            {/* User Avatar */}
            <Box sx={{ px: 1.5, pb: 2 }}>
                <Tooltip title={[user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User'} placement="right" arrow>
                    <Avatar
                        src={getPhotoSrc(user?.photo)}
                        sx={{
                            width: 48,
                            height: 48,
                            margin: '0 auto',
                            bgcolor: 'primary.main',
                            fontSize: '1.25rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: '2px solid rgba(255, 255, 255, 0.5)',
                            boxShadow: '0px 4px 16px rgba(76, 91, 167, 0.24)',
                            '&:hover': {
                                boxShadow: '0px 8px 20px rgba(76, 91, 167, 0.32)',
                                transform: 'scale(1.05)',
                            },
                            transition: 'all 0.2s ease',
                        }}
                        onClick={() => navigate('/profile')}
                    >
                        {!getPhotoSrc(user?.photo) && (user?.firstname?.[0]?.toUpperCase() || 'U')}
                    </Avatar>
                </Tooltip>
            </Box>

            {/* Menu Items */}
            <List sx={{ 
                px: 1,
                flexGrow: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                '&::-webkit-scrollbar': {
                    width: '4px',
                },
                '&::-webkit-scrollbar-thumb': {
                    backgroundColor: 'rgba(0, 0, 0, 0.1)',
                    borderRadius: '4px',
                },
            }}>
                {menuItems.map((item, index) => {
                    if (item === 'divider') {
                        return (
                            <Box
                                key={`divider-${index}`}
                                sx={{
                                    height: '1px',
                                    bgcolor: 'rgba(226, 232, 240, 0.6)',
                                    my: 1.5,
                                    mx: 1.5,
                                }}
                            />
                        );
                    }

                    const isActive = activeItem === item.id;
                    const isExit = item.id === 'exit';

                    return (
                        <Tooltip key={item.id} title={item.text} placement="right" arrow>
                            <ListItemButton
                                onClick={() => handleMenuClick(item.id)}
                                sx={{
                                    borderRadius: '12px',
                                    mb: 0.5,
                                    minHeight: 48,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    px: 0,
                                    background: isActive 
                                        ? 'linear-gradient(135deg, #4C5BA7 0%, #3A4480 100%)'
                                        : 'transparent',
                                    color: isActive 
                                        ? '#ffffff' 
                                        : isExit 
                                            ? 'error.main' 
                                            : 'rgba(76, 91, 167, 0.7)',
                                    boxShadow: isActive ? '0px 4px 16px rgba(76, 91, 167, 0.24)' : 'none',
                                    '&:hover': {
                                        background: isActive
                                            ? 'linear-gradient(135deg, #3A4480 0%, #2D3566 100%)'
                                            : isExit
                                                ? 'rgba(245, 101, 101, 0.1)'
                                                : 'rgba(76, 91, 167, 0.1)',
                                        color: isActive 
                                            ? '#ffffff' 
                                            : isExit 
                                                ? 'error.main' 
                                                : 'primary.main',
                                        transform: 'translateX(2px)',
                                        boxShadow: isActive ? '0px 6px 20px rgba(76, 91, 167, 0.32)' : '0px 2px 8px rgba(76, 91, 167, 0.12)',
                                    },
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                <Box sx={{ 
                                    fontSize: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    {item.icon}
                                </Box>
                            </ListItemButton>
                        </Tooltip>
                    );
                })}
            </List>
        </Drawer>

        {/* Exit Confirmation Dialog */}
        <Dialog
            open={exitDialogOpen}
            onClose={handleExitCancel}
            PaperProps={{
                sx: { 
                    borderRadius: '16px',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    boxShadow: '0px 16px 48px rgba(76, 91, 167, 0.24)',
                }
            }}
        >
            <DialogTitle sx={{ 
                fontWeight: 700,
                fontSize: '1.25rem',
                color: 'error.main',
            }}>
                {t('exit_confirm_title')}
            </DialogTitle>
            <DialogContent>
                <DialogContentText sx={{ fontSize: '1rem' }}>
                    {t('exit_confirm_text')}
                </DialogContentText>
            </DialogContent>
            <DialogActions sx={{ p: 3, gap: 2 }}>
                <Button 
                    onClick={handleExitCancel}
                    variant="outlined"
                    sx={{ 
                        borderRadius: '10px',
                        px: 3,
                        borderWidth: '1.5px',
                        '&:hover': {
                            borderWidth: '1.5px',
                        },
                    }}
                >
                    {t('no') || 'YO\'Q'}
                </Button>
                <Button 
                    onClick={handleExitConfirm}
                    variant="contained"
                    color="error"
                    sx={{ 
                        borderRadius: '10px',
                        px: 3,
                    }}
                >
                    {t('yes') || 'HA'}
                </Button>
            </DialogActions>
        </Dialog>
        </>
    );
}

