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
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import logoImage from '../assets/logo.png';

export default function DashboardHeader({ user, title }) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);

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
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                    component="img"
                    src={logoImage}
                    alt="Hadicha Medical Logo"
                    sx={{
                        width: { xs: '40px', sm: '50px', md: '60px' },
                        height: 'auto',
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                    }}
                />
                <Box>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                        {title || t('dashboard')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {t('welcome')}, {[user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User'}!
                    </Typography>
                </Box>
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

                {/* Settings */}
                <IconButton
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
                        sx={{
                            width: 40,
                            height: 40,
                            bgcolor: 'primary.main',
                            cursor: 'pointer',
                        }}
                    >
                        {user?.firstname?.[0]?.toUpperCase() || 'U'}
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
            </Box>
        </Box>
    );
}

