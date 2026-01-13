// src/components/DashboardHeader.jsx
import React from 'react';
import {
    Box,
    Typography,
    IconButton,
    InputBase,
    Badge,
    Avatar,
    Menu,
    MenuItem,
    Divider,
} from '@mui/material';
import {
    Search as SearchIcon,
    Notifications as NotificationsIcon,
    Settings as SettingsIcon,
    Person as PersonIcon,
    Logout as LogoutIcon,
    Palette as PaletteIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import LanguageSwitcher from './LanguageSwitcher';
import InterfaceSettings from './InterfaceSettings';
import api from '../api/axios';

export default function DashboardHeader({ user, title }) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { theme } = useTheme();
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [interfaceSettingsOpen, setInterfaceSettingsOpen] = React.useState(false);
    const open = Boolean(anchorEl);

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

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userData');
        navigate('/login');
    };

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 4,
                pb: 2,
                borderBottom: '1px solid #e0e0e0',
            }}
        >
            <Box>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                    {title || t('dashboard')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('welcome')}, {[user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User'}!
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {/* Search */}
                <Box
                    sx={{
                        display: { xs: 'none', md: 'flex' },
                        alignItems: 'center',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '10px',
                        px: 2,
                        py: 1,
                        minWidth: 250,
                    }}
                >
                    <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
                    <InputBase
                        placeholder={t('search')}
                        sx={{ flex: 1, fontSize: '0.9rem' }}
                    />
                </Box>

                {/* Language Switcher */}
                <LanguageSwitcher />

                {/* Notifications */}
                <IconButton
                    sx={{
                        backgroundColor: '#f5f5f5',
                        '&:hover': { backgroundColor: '#e0e0e0' },
                    }}
                >
                    <Badge badgeContent={3} color="error">
                        <NotificationsIcon />
                    </Badge>
                </IconButton>

                {/* Interface Settings */}
                <IconButton
                    onClick={() => setInterfaceSettingsOpen(true)}
                    sx={{
                        backgroundColor: `${theme.colors.primary}10`,
                        color: theme.colors.primary,
                        '&:hover': { 
                            backgroundColor: `${theme.colors.primary}20`,
                        },
                    }}
                >
                    <PaletteIcon />
                </IconButton>

                {/* Settings */}
                <IconButton
                    onClick={() => navigate('/settings')}
                    sx={{
                        backgroundColor: '#f5f5f5',
                        '&:hover': { backgroundColor: '#e0e0e0' },
                    }}
                >
                    <SettingsIcon />
                </IconButton>

                {/* User Menu */}
                <Box
                    onClick={handleClick}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        cursor: 'pointer',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: '10px',
                        '&:hover': { backgroundColor: '#f5f5f5' },
                    }}
                >
                    <Box sx={{ textAlign: 'right', display: { xs: 'none', sm: 'block' } }}>
                        <Typography variant="body2" fontWeight="600">
                            {[user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {user?.userType || user?.user_type || 'User'}
                        </Typography>
                    </Box>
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
                            width: 40,
                            height: 40,
                            bgcolor: getPhotoSrc(user?.photo) ? 'transparent' : 'primary.main',
                            cursor: 'pointer',
                        }}
                    >
                        {!getPhotoSrc(user?.photo) && (user?.firstname?.[0]?.toUpperCase() || 'U')}
                    </Avatar>
                </Box>

                <Menu
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleClose}
                    PaperProps={{
                        sx: {
                            mt: 1,
                            minWidth: 200,
                            borderRadius: '10px',
                        },
                    }}
                >
                    <MenuItem onClick={() => { navigate('/profile'); handleClose(); }}>
                        <PersonIcon sx={{ mr: 2 }} fontSize="small" />
                        {t('profile')}
                    </MenuItem>
                    <MenuItem onClick={handleClose}>
                        <SettingsIcon sx={{ mr: 2 }} fontSize="small" />
                        {t('settings')}
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                        <LogoutIcon sx={{ mr: 2 }} fontSize="small" />
                        {t('logout')}
                    </MenuItem>
                </Menu>

                {/* Interface Settings Modal */}
                <InterfaceSettings
                    open={interfaceSettingsOpen}
                    onClose={() => setInterfaceSettingsOpen(false)}
                />
            </Box>
        </Box>
    );
}

