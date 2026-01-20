// src/components/ModernHeader.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    AppBar,
    Toolbar,
    Typography,
    Avatar,
    IconButton,
    Badge,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    Divider,
} from '@mui/material';
import {
    Notifications as NotificationsIcon,
    Person as PersonIcon,
    Logout as LogoutIcon,
    Palette as PaletteIcon,
    KeyboardArrowDown as KeyboardArrowDownIcon,
    Queue as QueueIcon,
    ViewSidebar as ViewSidebarIcon,
    ViewCompact as ViewCompactIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import InterfaceSettings from './InterfaceSettings';
import LanguageSwitcher from './LanguageSwitcher';
import api from '../api/axios';
import { useTheme as useMuiTheme } from '@mui/material';

export default function ModernHeader({ user, title }) {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const { theme, actualMode, sidebarExpanded, toggleSidebar } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [interfaceSettingsOpen, setInterfaceSettingsOpen] = React.useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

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

    const handleProfileMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleProfileMenuClose = () => {
        setAnchorEl(null);
    };

    const handleProfileClick = () => {
        navigate('/profile');
        handleProfileMenuClose();
    };

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = '/login';
    };

    // Photo display logic
    const getPhotoSrc = (photo) => {
        if (!photo || photo.trim() === '') return null;
        if (photo.startsWith('data:image/')) return photo;
        if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;
        const baseURL = api.defaults.baseURL || '';
        return `${baseURL}/photos/${photo}`;
    };

    const fullName = [user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User';

    // Update time every second
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // Format date and time
    const formatDate = (date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const dayOfWeek = date.getDay();
        
        const weekDays = [
            t('sunday') || 'Якшанба',
            t('monday') || 'Душанба',
            t('tuesday') || 'Сешанба',
            t('wednesday') || 'Чоршанба',
            t('thursday') || 'Пайшанба',
            t('friday') || 'Жума',
            t('saturday') || 'Шанба',
        ];
        
        return `${day}.${month}.${year}, ${weekDays[dayOfWeek]}`;
    };

    const formatTime = (date) => {
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${hours} : ${minutes} : ${seconds}`;
    };

    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{
                left: '20px', // Static 20px left position
                width: 'calc(100vw - 20px)', // Static width calculation
                background: 'transparent !important',
                backgroundColor: 'transparent !important',
                boxShadow: 'none !important',
                borderBottom: 'none',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
            }}
        >
            <Toolbar sx={{ 
                minHeight: '64px !important', 
                px: 3,
                background: 'transparent !important',
                backgroundColor: 'transparent !important',
                justifyContent: 'space-between',
            }}>
                {/* Left side - Language Switcher, Sidebar Toggle Icon and User Full Name */}
                <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 2,
                    
                    marginLeft: sidebarExpanded ? '220px' : '52px', // Sidebar left (10px) + sidebar width (240px/72px) = 250px/82px
                    position: 'relative',
                    zIndex: 10, // Icon va fullName sidebar ustida bo'lishi uchun
                    transition: 'margin-left 0.3s ease',
                }}>
                    {/* Language Switcher - Chap tomonda */}
                    <LanguageSwitcher />

                    {/* Sidebar Toggle Icon */}
                    <IconButton
                        onClick={toggleSidebar}
                        sx={{
                            color: isDark ? '#ffffff' : '#1a1a1a',
                            position: 'relative',
                            zIndex: 11,
                            '&:hover': {
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                            },
                        }}
                        title={sidebarExpanded ? (t('classic') || 'Klassik') : (t('standard') || 'Standart')}
                    >
                        {sidebarExpanded ? (
                            <ViewSidebarIcon sx={{ fontSize: '24px' }} />
                        ) : (
                            <ViewCompactIcon sx={{ fontSize: '24px' }} />
                        )}
                    </IconButton>
                    
                    {/* User Full Name */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            px: 1.5,
                            py: 0.8,
                            borderRadius: '8px',
                            backgroundColor: isDark 
                                ? hexToRgba(theme.colors.primary, 0.1)
                                : hexToRgba(theme.colors.primary, 0.05),
                            border: isDark 
                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                            transition: 'all 0.2s',
                            position: 'relative',
                            zIndex: 11,
                        }}
                    >
                        <Typography 
                            variant="h6" 
                            sx={{ 
                                fontWeight: 600,
                                color: isDark ? '#ffffff' : '#1a1a1a',
                                fontSize: '1.25rem',
                            }}
                        >
                            {fullName}
                        </Typography>
                    </Box>
                </Box>

                {/* Right side actions - Date/Time Display and Icons */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* Date and Time Display */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            px: 2.5,
                            py: 1.5,
                            borderRadius: '12px',
                            backgroundColor: '#E3F2FD', // Light blue background
                            border: '1px solid rgba(33, 150, 243, 0.3)',
                            boxShadow: '0px 2px 8px rgba(33, 150, 243, 0.15)',
                            minWidth: '200px',
                            position: 'relative',
                        }}
                    >
                        {/* Date and Day */}
                        <Typography
                            variant="body2"
                            sx={{
                                color: '#1565C0', // Dark blue text
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                lineHeight: 1.2,
                                mb: 0.5,
                            }}
                        >
                            {formatDate(currentTime)}
                        </Typography>
                        {/* Time */}
                        <Typography
                            variant="h5"
                            sx={{
                                color: '#1565C0', // Dark blue text
                                fontWeight: 700,
                                fontSize: '1.75rem',
                                lineHeight: 1.2,
                                fontFamily: 'monospace',
                                letterSpacing: '0.05em',
                            }}
                        >
                            {formatTime(currentTime)}
                        </Typography>
                    </Box>

                    {/* Navbatlar (Queues) Icon */}
                    <IconButton
                        onClick={() => window.open('/navbatlar-display', '_blank')}
                        sx={{
                            '&:hover': {
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                            },
                        }}
                        title={t('queues') || 'Navbatlar'}
                    >
                        <QueueIcon sx={{ fontSize: '24px', color: 'text.primary' }} />
                    </IconButton>

                    {/* Notifications */}
                    <IconButton
                        sx={{
                            '&:hover': {
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                            },
                        }}
                    >
                        <Badge badgeContent={0} color="error">
                            <NotificationsIcon sx={{ fontSize: '24px', color: 'text.primary' }} />
                        </Badge>
                    </IconButton>

                    {/* Interface Settings Icon */}
                    <IconButton
                        onClick={() => setInterfaceSettingsOpen(true)}
                        sx={{
                            '&:hover': {
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                            },
                        }}
                    >
                        <PaletteIcon sx={{ fontSize: '24px', color: 'text.primary' }} />
                    </IconButton>

                    {/* User Menu - Glassmorphism Box */}
                    <Box
                        onClick={handleProfileMenuOpen}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            cursor: 'pointer',
                            px: 2,
                            py: 1,
                            borderRadius: '12px',
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                            background: isDark ? 'rgba(26, 26, 26, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : '0px 4px 16px rgba(0, 0, 0, 0.08)',
                            transition: 'all 0.2s ease',
                            '&:hover': {
                                background: isDark ? 'rgba(26, 26, 26, 0.95)' : 'rgba(255, 255, 255, 0.75)',
                                transform: 'translateY(-1px)',
                                boxShadow: isDark ? '0px 6px 20px rgba(0, 0, 0, 0.4)' : '0px 6px 20px rgba(0, 0, 0, 0.12)',
                            },
                        }}
                    >
                        <Avatar
                            src={getPhotoSrc(user?.photo)}
                            sx={{
                                width: 36,
                                height: 36,
                                bgcolor: 'primary.main',
                            }}
                        >
                            {!getPhotoSrc(user?.photo) && (user?.firstname?.[0]?.toUpperCase() || 'U')}
                        </Avatar>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <Typography 
                                variant="caption" 
                                sx={{ 
                                    color: isDark ? '#a1a1aa' : '#666666',
                                    lineHeight: 1,
                                }}
                            >
                                {user?.userType || user?.user_type || 'User'}
                            </Typography>
                            <KeyboardArrowDownIcon 
                                sx={{ 
                                    fontSize: '16px',
                                    color: isDark ? '#a1a1aa' : '#666666',
                                    transition: 'transform 0.2s ease',
                                    transform: anchorEl ? 'rotate(180deg)' : 'rotate(0deg)',
                                }} 
                            />
                        </Box>
                    </Box>

                    {/* User Menu Dropdown */}
                    <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleProfileMenuClose}
                        PaperProps={{
                            sx: {
                                mt: 1.5,
                                minWidth: 200,
                                borderRadius: '8px',
                                boxShadow: '0px 4px 16px rgba(0, 0, 0, 0.1)',
                            },
                        }}
                        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    >
                        <MenuItem onClick={handleProfileClick}>
                            <ListItemIcon>
                                <PersonIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText>
                                <Typography variant="body2" fontWeight={500}>
                                    {t('profile') || 'Profil'}
                                </Typography>
                            </ListItemText>
                        </MenuItem>
                        <Divider sx={{ my: 1 }} />
                        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                            <ListItemIcon>
                                <LogoutIcon fontSize="small" color="error" />
                            </ListItemIcon>
                            <ListItemText>
                                <Typography variant="body2" fontWeight={500}>
                                    {t('exit_system') || 'Chiqish'}
                                </Typography>
                            </ListItemText>
                        </MenuItem>
                    </Menu>

                    {/* Interface Settings Drawer */}
                    <InterfaceSettings
                        open={interfaceSettingsOpen}
                        onClose={() => setInterfaceSettingsOpen(false)}
                    />
                </Box>
            </Toolbar>
        </AppBar>
    );
}

