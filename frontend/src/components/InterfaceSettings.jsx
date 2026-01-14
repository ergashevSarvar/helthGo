// src/components/InterfaceSettings.jsx
import React from 'react';
import {
    Drawer,
    IconButton,
    Box,
    Typography,
    ToggleButtonGroup,
    ToggleButton,
    Grid,
    Paper,
    Divider,
} from '@mui/material';
import {
    Close as CloseIcon,
    Circle as CircleIcon,
    ViewSidebar as ViewSidebarIcon,
    ViewCompact as ViewCompactIcon,
    LightMode as LightModeIcon,
    DarkMode as DarkModeIcon,
    BrightnessAuto as BrightnessAutoIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { getThemeList } from '../theme/themes';
import { useTheme as useMuiTheme } from '@mui/material';

export default function InterfaceSettings({ open, onClose }) {
    const { t } = useTranslation();
    const { theme, themeId, themeMode, actualMode, changeTheme, changeThemeMode, sidebarExpanded, setSidebarExpanded } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const themes = getThemeList(true); // Dark theme'ni menu color'dan olib tashlaymiz

    const handleLayoutChange = (event, newLayout) => {
        if (newLayout !== null) {
            setSidebarExpanded(newLayout === 'expanded');
        }
    };

    const handleModeChange = (event, newMode) => {
        if (newMode !== null) {
            changeThemeMode(newMode);
        }
    };

    const handleThemeChange = (newThemeId) => {
        // Rang tanlanganda, avtomatik light mode'ga o'tkazamiz
        if (themeMode === 'dark') {
            changeThemeMode('light');
        }
        changeTheme(newThemeId);
        // changeTheme funksiyasi allaqachon API'ga saqlaydi
    };

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: { xs: '85vw', sm: 400 },
                    maxWidth: 400,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    backgroundImage: 'none',
                }
            }}
        >
            <Box sx={{ 
                p: 3, 
                height: '100%', 
                overflowY: 'auto',
                backgroundColor: isDark ? theme.colors.surface : 'transparent',
            }}>
                {/* Header */}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 3,
                        pb: 2,
                        borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                    }}
                >
                    <Typography variant="h6" fontWeight="bold" sx={{ color: 'text.primary' }}>
                        {t('interface_settings') || 'Interfeys boshqaruvi'}
                    </Typography>
                    <IconButton onClick={onClose} size="small" sx={{ color: 'text.primary' }}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                {/* Content */}
                <Box>
                    {/* Theme Mode (Light/Dark/System) */}
                    <Box sx={{ mb: 4 }}>
                        <Typography
                            variant="subtitle2"
                            sx={{
                                mb: 2,
                                color: 'text.secondary',
                                fontWeight: 600,
                                fontSize: '0.875rem',
                            }}
                        >
                            {t('theme_mode') || 'Mavzu rejimi'}
                        </Typography>
                        <ToggleButtonGroup
                            value={themeMode}
                            exclusive
                            onChange={handleModeChange}
                            fullWidth
                            sx={{
                                '& .MuiToggleButton-root': {
                                    py: 1.5,
                                    borderRadius: '12px',
                                    border: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : '2px solid #e0e0e0',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    flex: 1,
                                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
                                    color: 'text.primary',
                                    '&:not(:last-of-type)': {
                                        marginRight: '8px',
                                    },
                                    '&.Mui-selected': {
                                        backgroundColor: `${theme.colors.primary}15`,
                                        borderColor: theme.colors.primary,
                                        color: theme.colors.primary,
                                        '&:hover': {
                                            backgroundColor: `${theme.colors.primary}25`,
                                        },
                                    },
                                    '&:hover': {
                                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                                    },
                                },
                            }}
                        >
                            <ToggleButton value="light">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LightModeIcon fontSize="small" />
                                    <Typography variant="body2" fontWeight="inherit">
                                        {t('light_mode') || 'Yorug\'lik'}
                                    </Typography>
                                </Box>
                            </ToggleButton>
                            <ToggleButton value="dark">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <DarkModeIcon fontSize="small" />
                                    <Typography variant="body2" fontWeight="inherit">
                                        {t('dark_mode') || 'Qorong\'u'}
                                    </Typography>
                                </Box>
                            </ToggleButton>
                            <ToggleButton value="system">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <BrightnessAutoIcon fontSize="small" />
                                    <Typography variant="body2" fontWeight="inherit">
                                        {t('system_mode') || 'Tizim'}
                                    </Typography>
                                </Box>
                            </ToggleButton>
                        </ToggleButtonGroup>
                    </Box>

                    {/* Menyu rangi */}
                    <Box sx={{ mb: 4 }}>
                        <Typography
                            variant="subtitle2"
                            sx={{
                                mb: 2,
                                color: 'text.secondary',
                                fontWeight: 600,
                                fontSize: '0.875rem',
                            }}
                        >
                            {t('menu_color') || 'Menyu rangi'}
                        </Typography>
                        <Grid container spacing={2}>
                            {themes.map((themeItem) => (
                            <Grid item xs={6} key={themeItem.id}>
                                <Paper
                                    onClick={() => handleThemeChange(themeItem.id)}
                                    sx={{
                                        p: 2,
                                        borderRadius: '12px',
                                        border: `2px solid ${themeId === themeItem.id ? themeItem.colors.primary : (isDark ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0')}`,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        backgroundColor: themeId === themeItem.id 
                                            ? `${themeItem.colors.primary}08` 
                                            : (isDark ? 'rgba(255, 255, 255, 0.05)' : '#fff'),
                                        '&:hover': {
                                            borderColor: themeItem.colors.primary,
                                            transform: 'translateY(-2px)',
                                            boxShadow: isDark ? '0px 4px 12px rgba(0, 0, 0, 0.3)' : 2,
                                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#f5f5f5',
                                        },
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <CircleIcon
                                            sx={{
                                                fontSize: 28,
                                                color: themeItem.colors.primary,
                                            }}
                                        />
                                        <Typography
                                            variant="body2"
                                            fontWeight={themeId === themeItem.id ? 700 : 500}
                                            sx={{ color: 'text.primary' }}
                                        >
                                            {themeItem.nameUz}
                                        </Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                            ))}
                        </Grid>
                    </Box>

                    {/* Andoza */}
                    <Box>
                        <Typography
                            variant="subtitle2"
                            sx={{
                                mb: 2,
                                color: 'text.secondary',
                                fontWeight: 600,
                                fontSize: '0.875rem',
                            }}
                        >
                            {t('layout') || 'Andoza'}
                        </Typography>
                        <ToggleButtonGroup
                            value={sidebarExpanded ? 'expanded' : 'compact'}
                            exclusive
                            onChange={handleLayoutChange}
                            fullWidth
                            sx={{
                                '& .MuiToggleButton-root': {
                                    py: 1.5,
                                    borderRadius: '12px',
                                    border: '2px solid #e0e0e0',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    flex: 1,
                                    '&:first-of-type': {
                                        marginRight: '8px',
                                    },
                                    '&.Mui-selected': {
                                        backgroundColor: `${theme.colors.primary}15`,
                                        borderColor: theme.colors.primary,
                                        color: theme.colors.primary,
                                        '&:hover': {
                                            backgroundColor: `${theme.colors.primary}25`,
                                        },
                                    },
                                },
                            }}
                        >
                            <ToggleButton value="compact">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <ViewCompactIcon />
                                    <Typography variant="body2" fontWeight="inherit">
                                        {t('classic') || 'Klassik'}
                                    </Typography>
                                </Box>
                            </ToggleButton>
                            <ToggleButton value="expanded">
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <ViewSidebarIcon />
                                    <Typography variant="body2" fontWeight="inherit">
                                        {t('standard') || 'Standart'}
                                    </Typography>
                                </Box>
                            </ToggleButton>
                        </ToggleButtonGroup>

                        {/* Layout Preview */}
                        <Box
                            sx={{
                                mt: 2,
                                p: 2,
                                borderRadius: '12px',
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#f5f5f5',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                            }}
                        >
                            <Box
                                sx={{
                                    width: sidebarExpanded ? 80 : 40,
                                    height: 60,
                                    backgroundColor: theme.colors.primary,
                                    borderRadius: '8px',
                                    transition: 'all 0.3s',
                                }}
                            />
                            <Box sx={{ 
                                flex: 1, 
                                height: 60, 
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#fff', 
                                borderRadius: '8px' 
                            }} />
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Drawer>
    );
}
