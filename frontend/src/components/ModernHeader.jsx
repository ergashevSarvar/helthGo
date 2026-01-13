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
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';

const SIDEBAR_WIDTH = 72;

export default function ModernHeader({ user, title }) {
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [anchorEl, setAnchorEl] = React.useState(null);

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
                left: SIDEBAR_WIDTH,
                width: `calc(100% - ${SIDEBAR_WIDTH}px)`,
                background: 'rgba(255, 255, 255, 0.5)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                boxShadow: '0px 2px 8px rgba(76, 91, 167, 0.04)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.4)',
            }}
        >
            <Toolbar sx={{ minHeight: '72px !important', px: 2 }}>
                {/* Title */}
                <Box sx={{ flexGrow: 1 }}>
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 700,
                            color: 'text.primary',
                            letterSpacing: '-0.02em',
                        }}
                    >
                        {title}
                    </Typography>
                </Box>

                {/* Right side actions */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* Notifications */}
                    <IconButton
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: '12px',
                            border: '1px solid rgba(255, 255, 255, 0.6)',
                            background: 'rgba(255, 255, 255, 0.5)',
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: '0px 4px 12px rgba(76, 91, 167, 0.08)',
                            '&:hover': {
                                background: 'rgba(255, 255, 255, 0.7)',
                                borderColor: 'primary.main',
                                boxShadow: '0px 6px 16px rgba(76, 91, 167, 0.12)',
                            },
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <Badge
                            badgeContent={0}
                            color="error"
                            sx={{
                                '& .MuiBadge-badge': {
                                    fontSize: '0.625rem',
                                    height: '18px',
                                    minWidth: '18px',
                                    borderRadius: '9px',
                                },
                            }}
                        >
                            <NotificationsIcon sx={{ fontSize: '20px', color: 'text.secondary' }} />
                        </Badge>
                    </IconButton>

                    {/* User Menu */}
                    <Box
                        onClick={handleProfileMenuOpen}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            cursor: 'pointer',
                            height: 44,
                            px: 1.5,
                            borderRadius: '12px',
                            border: '1px solid rgba(255, 255, 255, 0.6)',
                            background: 'rgba(255, 255, 255, 0.5)',
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: '0px 4px 12px rgba(76, 91, 167, 0.08)',
                            '&:hover': {
                                background: 'rgba(255, 255, 255, 0.7)',
                                borderColor: 'primary.main',
                                boxShadow: '0px 6px 16px rgba(76, 91, 167, 0.12)',
                            },
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <Avatar
                            src={getPhotoSrc(user?.photo)}
                            sx={{
                                width: 32,
                                height: 32,
                                bgcolor: 'primary.main',
                                fontSize: '0.875rem',
                                fontWeight: 600,
                            }}
                        >
                            {!getPhotoSrc(user?.photo) && (user?.firstname?.[0]?.toUpperCase() || 'U')}
                        </Avatar>
                        <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 600,
                                    color: 'text.primary',
                                    lineHeight: 1.1,
                                    mb: 0.25,
                                }}
                            >
                                {fullName}
                            </Typography>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: 'text.secondary',
                                    textTransform: 'capitalize',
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
                            elevation: 0,
                            sx: {
                                mt: 1.5,
                                minWidth: 200,
                                borderRadius: '12px',
                                border: '1px solid rgba(255, 255, 255, 0.3)',
                                background: 'rgba(255, 255, 255, 0.9)',
                                backdropFilter: 'blur(20px) saturate(180%)',
                                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                                boxShadow: '0px 8px 24px rgba(76, 91, 167, 0.16)',
                                '& .MuiMenuItem-root': {
                                    borderRadius: '8px',
                                    mx: 1,
                                    my: 0.5,
                                    px: 2,
                                    py: 1.5,
                                },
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
                </Box>
            </Toolbar>
        </AppBar>
    );
}

