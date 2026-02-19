// src/components/ModernSidebar.jsx
import React, { useState } from 'react';
import {
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemText,
    Avatar,
    Tooltip,
    Typography,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
    useTheme as useMuiTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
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
    Settings as SettingsIcon,
    Logout as LogoutIcon,
    Event as HolidayIcon,
    Work as SpecializationIcon,
    BookOnline as BookingIcon,
    Handshake as PartnerIcon,
    Description as DescriptionIcon,
    Category as CategoryIcon,
    Group as UsersIcon,
    AdminPanelSettings as AdminPanelSettingsIcon,
    Feedback as FeedbackIcon,
} from '@mui/icons-material';

const SIDEBAR_WIDTH_EXPANDED = 240;
const SIDEBAR_WIDTH_COMPACT = 72;

// Define menu items based on user type
const getMenuItems = (user, t) => {
    const userType = user?.userType || user?.user_type;

    const commonItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    const adminItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('users') || 'Foydalanuvchilar', icon: <UsersIcon />, id: 'doctors' },
        { text: t('doctor_schedules'), icon: <ScheduleIcon />, id: 'doctor_schedules' },
        { text: t('holidays'), icon: <HolidayIcon />, id: 'holidays' },
        { text: t('bookings'), icon: <BookingIcon />, id: 'bookings' },
        { text: t('patients'), icon: <PatientsIcon />, id: 'patients' },
        { text: t('partners'), icon: <PartnerIcon />, id: 'partners' },
        'divider',
        { text: t('classifier'), icon: <CategoryIcon />, id: 'classifier' },
        'divider',
        { text: t('hisobotlar'), icon: <DescriptionIcon />, id: 'reports' },
        { text: t('settings'), icon: <SettingsIcon />, id: 'settings' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    const superAdminItems = [...adminItems]; // Copy admin items

    const doctorItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('patients'), icon: <PatientsIcon />, id: 'doctor_patients' },
        { text: t('hisobot'), icon: <DescriptionIcon />, id: 'doctor_reports' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    const userItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        'divider',
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('exit_system'), icon: <LogoutIcon />, id: 'exit', color: 'error' },
    ];

    let items = [];
    switch (userType?.toLowerCase()) {
        case 'superadmin':
            items = superAdminItems;
            break;
        case 'admin':
            items = adminItems;
            break;
        case 'doctor':
            items = doctorItems;
            break;
        case 'user':

            items = userItems;
            break;
        default:
            items = commonItems;
    }

    // Special check for user 'Sarvar' (PgAdmin)
    if (user?.login === 'Sarvar') {
        const dashboardIndex = items.findIndex(i => i.id === 'dashboard');
        if (dashboardIndex !== -1) {
            items.splice(dashboardIndex + 1, 0, { text: 'PgAdmin', icon: <AdminPanelSettingsIcon />, id: 'pg_admin', color: 'warning' });
        } else {
            items.unshift({ text: 'PgAdmin', icon: <AdminPanelSettingsIcon />, id: 'pg_admin', color: 'warning' });
        }
    }

    // So'rovnomalar: superadmin va admin (user_type) uchun
    const canSeeSurveys = user?.login === 'Sarvar' || (userType && ['superadmin', 'admin'].includes(userType.toLowerCase()));
    if (canSeeSurveys) {
        const pgAdminIndex = items.findIndex(i => i.id === 'pg_admin');
        if (pgAdminIndex !== -1) {
            items.splice(pgAdminIndex + 1, 0, { text: "So'rovnomalar", icon: <FeedbackIcon />, id: 'survey_comments', color: 'primary' });
        } else {
            const dashboardIndex = items.findIndex(i => i.id === 'dashboard');
            if (dashboardIndex !== -1) {
                items.splice(dashboardIndex + 1, 0, { text: "So'rovnomalar", icon: <FeedbackIcon />, id: 'survey_comments', color: 'primary' });
            } else {
                items.unshift({ text: "So'rovnomalar", icon: <FeedbackIcon />, id: 'survey_comments', color: 'primary' });
            }
        }
    }

    return items;
};

export default function ModernSidebar({ user, onMenuItemClick, activeItem }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { theme, sidebarExpanded } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const userRole = (user?.userType || user?.user_type);
    const menuItems = getMenuItems(user, t);
    const [exitDialogOpen, setExitDialogOpen] = useState(false);

    const sidebarWidth = sidebarExpanded ? SIDEBAR_WIDTH_EXPANDED : SIDEBAR_WIDTH_COMPACT;

    // Photo display logic
    const getPhotoSrc = (photo) => {
        if (!photo || photo.trim() === '') return null;
        if (photo.startsWith('data:image/')) return photo;
        if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;
        const baseURL = api.defaults.baseURL || '';
        return `${baseURL}/photos/${photo}`;
    };

    const handleMenuClick = (itemId) => {
        if (onMenuItemClick) {
            onMenuItemClick(itemId);
        }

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
            case 'classifier':
                navigate('/classifier');
                break;
            case 'bookings':
                navigate('/bookings');
                break;
            case 'doctor_patients':
                navigate('/doctor-patients');
                break;
            case 'doctor_reports':
            case 'reports':
                if (userRole?.toLowerCase() === 'doctor') {
                    navigate('/doctor-reports');
                } else {
                    navigate('/reports');
                }
                break;
            case 'settings':
                navigate('/settings');
                break;
            case 'partners':
                navigate('/partners');
                break;
            case 'pg_admin':
                navigate('/pg-admin');
                break;
            case 'survey_comments':
                navigate('/survey-comments');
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
                    width: sidebarWidth,
                    flexShrink: 0,
                    transition: 'width 0.3s ease',
                    '& .MuiDrawer-paper': {
                        width: sidebarWidth,
                        boxSizing: 'border-box',
                        background: isDark ? 'rgba(26, 26, 26, 0.9)' : 'rgba(255, 255, 255, 0.5)',
                        backdropFilter: 'blur(24px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                        border: isDark ? `1px solid rgba(255, 255, 255, 0.1)` : `1px solid ${theme.colors.primary}15`,
                        borderRadius: '16px',
                        boxShadow: isDark ? '0 8px 32px rgba(0, 0, 0, 0.4)' : `0 8px 32px ${theme.colors.primary}08`,
                        overflow: 'hidden',
                        overflowX: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        height: 'calc(100vh - 20px)',
                        position: 'fixed',
                        top: '10px',
                        left: '10px',
                        transition: 'width 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
                    },
                }}
            >
                {/* Logo - Only visible in compact mode */}
                {!sidebarExpanded && (
                    <Box sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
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
                                backgroundColor: isDark ? '#ffffff' : 'transparent',
                                borderRadius: isDark ? '8px' : '0',
                                padding: isDark ? '4px' : '0',
                            }}
                            onClick={() => navigate('/dashboard')}
                        />
                        <Typography
                            variant="caption"
                            sx={{
                                mt: 0.5,
                                fontWeight: 600,
                                color: 'text.primary',
                                fontSize: '0.7rem',
                            }}
                        >
                            HADICHA
                        </Typography>
                    </Box>
                )}

                {/* User Avatar */}
                <Box sx={{ px: sidebarExpanded ? 2 : 1.5, pb: 2 }}>
                    {sidebarExpanded ? (
                        <Box
                            onClick={() => navigate('/profile')}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                                p: 1.5,
                                borderRadius: '12px',
                                cursor: 'pointer',
                            }}
                        >
                            <Avatar
                                src={getPhotoSrc(user?.photo)}
                                sx={{
                                    width: 40,
                                    height: 40,
                                    bgcolor: 'primary.main',
                                    fontSize: '1rem',
                                    fontWeight: 600,
                                }}
                            >
                                {!getPhotoSrc(user?.photo) && (user?.firstname?.[0]?.toUpperCase() || 'U')}
                            </Avatar>
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        lineHeight: 1.2,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {[user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User'}
                                </Typography>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: 'text.secondary',
                                        fontSize: '0.75rem',
                                    }}
                                >
                                    {user?.userType || user?.user_type || 'User'}
                                </Typography>
                            </Box>
                        </Box>
                    ) : (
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
                    )}
                </Box>

                {/* Menu Items */}
                <List sx={{
                    px: sidebarExpanded ? 0.75 : 1,
                    flexGrow: 1,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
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
                                        bgcolor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(226, 232, 240, 0.6)',
                                        my: 1.5,
                                        mx: sidebarExpanded ? 2 : 1.5,
                                    }}
                                />
                            );
                        }

                        const isActive = activeItem === item.id;
                        const isExit = item.id === 'exit';

                        const listItemButton = (
                            <ListItemButton
                                onClick={() => handleMenuClick(item.id)}
                                sx={{
                                    borderRadius: sidebarExpanded ? '12px' : '50%',
                                    mb: 0.5,
                                    minHeight: 48,
                                    width: sidebarExpanded ? 'calc(100% - 12px)' : 48,
                                    maxWidth: sidebarExpanded ? 'calc(100% - 12px)' : 48,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: sidebarExpanded ? 'flex-start' : 'center',
                                    px: sidebarExpanded ? 1.25 : 0,
                                    mx: sidebarExpanded ? '6px' : 'auto',
                                    gap: sidebarExpanded ? 1 : 0,
                                    overflow: 'hidden',
                                    boxSizing: 'border-box',
                                    background: isActive
                                        ? `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`
                                        : isExit
                                            ? isDark ? 'rgba(245, 101, 101, 0.2)' : 'rgba(245, 101, 101, 0.1)'
                                            : isDark ? 'rgba(45, 45, 45, 0.6)' : 'rgba(255, 255, 255, 0.6)',
                                    color: isActive
                                        ? '#ffffff'
                                        : isExit
                                            ? 'error.main'
                                            : theme.colors.text,
                                    boxShadow: isActive
                                        ? `0px 4px 16px ${theme.colors.primary}24`
                                        : '0 2px 8px rgba(0, 0, 0, 0.05)',
                                    transition: 'all 0.2s ease',
                                    '&:hover': {
                                        background: isActive
                                            ? `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primaryDark} 100%)`
                                            : isExit
                                                ? isDark ? 'rgba(245, 101, 101, 0.3)' : 'rgba(245, 101, 101, 0.2)'
                                                : isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                                        color: isActive
                                            ? '#ffffff'
                                            : isExit
                                                ? 'error.main'
                                                : theme.colors.primary,
                                        transform: sidebarExpanded ? 'none' : 'translateY(-2px)',
                                        boxShadow: isActive
                                            ? `0px 6px 20px ${theme.colors.primary}32`
                                            : '0 4px 12px rgba(0, 0, 0, 0.1)',
                                    },
                                }}
                            >
                                <Box sx={{
                                    fontSize: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    minWidth: '24px',
                                    width: '24px',
                                }}>
                                    {item.icon}
                                </Box>
                                {sidebarExpanded && (
                                    <ListItemText
                                        primary={item.text}
                                        sx={{
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            minWidth: 0,
                                            flex: 1,
                                            maxWidth: '100%',
                                            margin: 0,
                                            padding: 0,
                                        }}
                                        primaryTypographyProps={{
                                            sx: {
                                                fontWeight: isActive ? 600 : 500,
                                                fontSize: '0.875rem',
                                                color: 'inherit',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                                maxWidth: '100%',
                                            }
                                        }}
                                    />
                                )}
                            </ListItemButton>
                        );

                        // Tooltip faqat compact holatda ko'rsatiladi
                        if (sidebarExpanded) {
                            return <Box key={item.id}>{listItemButton}</Box>;
                        }

                        return (
                            <Tooltip key={item.id} title={item.text} placement="right" arrow>
                                {listItemButton}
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
                        border: (theme) => theme.palette.mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.3)',
                        background: (theme) => theme.palette.mode === 'dark' ? 'rgba(26, 26, 26, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: (theme) => theme.palette.mode === 'dark' ? '0px 16px 48px rgba(0, 0, 0, 0.5)' : '0px 16px 48px rgba(76, 91, 167, 0.24)',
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

