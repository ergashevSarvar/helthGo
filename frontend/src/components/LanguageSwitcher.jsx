// src/components/LanguageSwitcher.jsx
import React from 'react';
import { Box, Menu, MenuItem, Typography, useTheme as useMuiTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';

// SVG Flags as components (exported for reuse)
export const UzbekistanFlag = () => (
    <svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="8" fill="#1EB53A"/>
        <rect y="8" width="32" height="1" fill="#CE1126"/>
        <rect y="9" width="32" height="6" fill="#FFFFFF"/>
        <rect y="15" width="32" height="1" fill="#CE1126"/>
        <rect y="16" width="32" height="8" fill="#0099B5"/>
        <circle cx="6" cy="4" r="2.5" fill="#FFFFFF"/>
        <circle cx="7" cy="4" r="2" fill="#0099B5"/>
    </svg>
);

export const RussiaFlag = () => (
    <svg width="32" height="24" viewBox="0 0 32 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="32" height="8" fill="#FFFFFF"/>
        <rect y="8" width="32" height="8" fill="#0039A6"/>
        <rect y="16" width="32" height="8" fill="#D52B1E"/>
    </svg>
);

const languages = [
    { code: 'uz', name: 'Ўзбекча', displayLabel: 'UZ', flag: <UzbekistanFlag /> },
    { code: 'ru', name: 'Русский', displayLabel: 'RU', flag: <RussiaFlag /> },
];

export default function LanguageSwitcher() {
    const { i18n } = useTranslation();
    const { theme, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const [anchorEl, setAnchorEl] = React.useState(null);
    const open = Boolean(anchorEl);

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

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const changeLanguage = (languageCode) => {
        i18n.changeLanguage(languageCode);
        handleClose();
    };

    const currentLang = languages.find((lang) => lang.code === i18n.language) || languages[0];

    return (
        <>
            <Box
                onClick={handleClick}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    cursor: 'pointer',
                    px: 1.5,
                    py: 0.8,
                    borderRadius: '8px',
                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.1) : hexToRgba(theme.colors.primary, 0.05),
                    border: isDark ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                    transition: 'all 0.2s',
                    '&:hover': {
                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : hexToRgba(theme.colors.primary, 0.1),
                        borderColor: theme.colors.primary,
                    },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>{currentLang.flag}</Box>
                <Typography variant="body2" fontWeight="600" sx={{ color: 'text.primary' }}>
                    {currentLang.name}
                </Typography>
            </Box>

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                PaperProps={{
                    sx: {
                        mt: 1,
                        minWidth: 200,
                        borderRadius: '12px',
                        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : `0 4px 20px ${hexToRgba(theme.colors.primary, 0.15)}`,
                        backgroundColor: isDark ? muiTheme.palette.background.paper : '#ffffff',
                        border: isDark ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                    },
                }}
            >
                {languages.map((lang) => (
                    <MenuItem
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        selected={i18n.language === lang.code}
                        sx={{
                            gap: 2,
                            py: 1.5,
                            px: 2,
                            color: 'text.primary',
                            '&.Mui-selected': {
                                backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.2 : 0.1),
                                color: theme.colors.primary,
                                '&:hover': {
                                    backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.3 : 0.15),
                                },
                            },
                            '&:hover': {
                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.05),
                            },
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>{lang.flag}</Box>
                        <Typography sx={{ fontWeight: i18n.language === lang.code ? 600 : 400 }}>
                            {lang.name}
                        </Typography>
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}
