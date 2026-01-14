// src/components/ModernHeader.jsx
import React from 'react';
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
    Settings as SettingsIcon,
    Palette as PaletteIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import InterfaceSettings from './InterfaceSettings';
import LanguageSwitcher from './LanguageSwitcher';
import api from '../api/axios';
import { useTheme as useMuiTheme } from '@mui/material';

const SIDEBAR_WIDTH_EXPANDED = 240;
const SIDEBAR_WIDTH_COMPACT = 72;

export default function ModernHeader({ user, title }) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { sidebarExpanded, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [interfaceSettingsOpen, setInterfaceSettingsOpen] = React.useState(false);
    
    const sidebarWidth = sidebarExpanded ? SIDEBAR_WIDTH_EXPANDED : SIDEBAR_WIDTH_COMPACT;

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

    const handleSettingsClick = () => {
        navigate('/settings');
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

    return (
        <AppBar
            position="fixed"
            elevation={0}
            sx={{
                left: `${10 + sidebarWidth + 15 + 13}px`, // Sidebar left (10px) + sidebar width + gap (15px) + additional margin (13px)
                width: `calc(100vw - ${10 + sidebarWidth + 15 + 13}px)`, // To'liq viewport width
                background: 'transparent !important',
                backgroundColor: 'transparent !important',
                boxShadow: 'none !important',
                borderBottom: 'none',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
                transition: 'left 0.3s ease, width 0.3s ease',
            }}
        >
            <Toolbar sx={{ 
                minHeight: '64px !important', 
                px: 3,
                background: 'transparent !important',
                backgroundColor: 'transparent !important',
            }}>
                {/* Title */}
                <Box sx={{ flexGrow: 1 }}>
                    <Typography 
                        variant="h5" 
                        sx={{ 
                            fontWeight: 700,
                            color: 'text.primary',
                        }}
                    >
                        {title}
                    </Typography>
                </Box>

                {/* Right side actions */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* Language Switcher */}
                    <LanguageSwitcher />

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
                        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                            <Typography 
                                variant="body2" 
                                sx={{ 
                                    fontWeight: 600, 
                                    lineHeight: 1.2,
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                }}
                            >
                                {fullName}
                            </Typography>
                            <Typography 
                                variant="caption" 
                                sx={{ 
                                    color: isDark ? '#a1a1aa' : '#666666',
                                    lineHeight: 1,
                                }}
                            >
                                {user?.userType || user?.user_type || 'User'}
                            </Typography>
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
                        <MenuItem onClick={handleSettingsClick}>
                            <ListItemIcon>
                                <SettingsIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText>
                                <Typography variant="body2" fontWeight={500}>
                                    {t('settings') || 'Sozlamalar'}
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

