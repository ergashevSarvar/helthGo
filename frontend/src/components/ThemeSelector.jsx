// src/components/ThemeSelector.jsx
import React from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid,
    Radio,
    FormControlLabel,
    RadioGroup,
    Chip,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { getThemeList } from '../theme/themes';
import {
    CheckCircle as CheckIcon,
    Palette as PaletteIcon,
} from '@mui/icons-material';
import { useTheme as useMuiTheme } from '@mui/material';

export default function ThemeSelector() {
    const { t, i18n } = useTranslation();
    const { theme, themeId, themeMode, actualMode, changeTheme, changeThemeMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    // Dark mode mavzusi kartochkasini sozlamalar sahifasidan olib tashlaymiz
    const themes = getThemeList(true);

    const getThemeName = (themeItem) => {
        if (i18n.language === 'uz') return themeItem.nameUz;
        if (i18n.language === 'ru') return themeItem.nameRu;
        return themeItem.name;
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
        <Paper
            elevation={0}
            sx={{
                p: 3,
                borderRadius: '12px',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${theme.colors.primary}40`,
                backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                backgroundImage: 'none',
                boxShadow: isDark ? 'none' : `0 4px 20px ${theme.colors.primary}10`,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
                <PaletteIcon sx={{ fontSize: 32, color: theme.colors.primary }} />
                <Box>
                    <Typography variant="h6" fontWeight="bold" sx={{ color: 'text.primary' }}>
                        {t('theme_customization') || 'Mavzu sozlamalari'}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        {t('theme_customization_desc') || 'O\'zingizga mos rangni tanlang'}
                    </Typography>
                </Box>
            </Box>

            <RadioGroup
                value={themeId}
                onChange={(e) => handleThemeChange(e.target.value)}
            >
                <Grid container spacing={2}>
                    {themes.map((themeItem) => (
                        <Grid item xs={12} sm={6} md={4} key={themeItem.id}>
                            <Paper
                                elevation={themeId === themeItem.id ? 3 : 0}
                                sx={{
                                    p: 2,
                                    border: `2px solid ${themeId === themeItem.id ? themeItem.colors.primary : (isDark ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0')}`,
                                    borderRadius: '12px',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s',
                                    position: 'relative',
                                    backgroundColor: themeId === themeItem.id
                                        ? `${themeItem.colors.primary}08`
                                        : (isDark ? 'rgba(255, 255, 255, 0.05)' : '#fff'),
                                    '&:hover': {
                                        borderColor: themeItem.colors.primary,
                                        transform: 'translateY(-2px)',
                                        boxShadow: isDark ? '0px 4px 12px rgba(0, 0, 0, 0.3)' : 3,
                                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#f5f5f5',
                                    },
                                }}
                                onClick={() => handleThemeChange(themeItem.id)}
                            >
                                {themeId === themeItem.id && (
                                    <CheckIcon
                                        sx={{
                                            position: 'absolute',
                                            top: 8,
                                            right: 8,
                                            color: themeItem.colors.primary,
                                            fontSize: 24,
                                        }}
                                    />
                                )}

                                <FormControlLabel
                                    value={themeItem.id}
                                    control={
                                        <Radio
                                            sx={{
                                                display: 'none',
                                            }}
                                        />
                                    }
                                    label={
                                        <Box sx={{ width: '100%' }}>
                                            <Typography
                                                variant="subtitle1"
                                                fontWeight="bold"
                                                sx={{
                                                    mb: 1,
                                                    color: 'text.primary',
                                                }}
                                            >
                                                {getThemeName(themeItem)}
                                            </Typography>

                                            {/* Color Palette Preview */}
                                            <Box sx={{ display: 'flex', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
                                                <Box
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: '8px',
                                                        backgroundColor: themeItem.colors.primary,
                                                        border: '2px solid #fff',
                                                        boxShadow: 1,
                                                    }}
                                                />
                                                <Box
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: '8px',
                                                        backgroundColor: themeItem.colors.primaryLight,
                                                        border: '2px solid #fff',
                                                        boxShadow: 1,
                                                    }}
                                                />
                                                <Box
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: '8px',
                                                        backgroundColor: themeItem.colors.secondary,
                                                        border: '2px solid #fff',
                                                        boxShadow: 1,
                                                    }}
                                                />
                                                <Box
                                                    sx={{
                                                        width: 40,
                                                        height: 40,
                                                        borderRadius: '8px',
                                                        backgroundColor: themeItem.colors.accent,
                                                        border: '2px solid #fff',
                                                        boxShadow: 1,
                                                    }}
                                                />
                                            </Box>

                                            {/* Preview Buttons */}
                                            <Box sx={{ display: 'flex', gap: 1 }}>
                                                <Chip
                                                    label={t('preview') || 'Namuna'}
                                                    size="small"
                                                    sx={{
                                                        backgroundColor: themeItem.colors.primary,
                                                        color: '#fff',
                                                        fontWeight: 'bold',
                                                    }}
                                                />
                                                <Chip
                                                    label={t('sample') || 'Misol'}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                        borderColor: themeItem.colors.primary,
                                                        color: themeItem.colors.primary,
                                                    }}
                                                />
                                            </Box>
                                        </Box>
                                    }
                                    sx={{
                                        m: 0,
                                        width: '100%',
                                        '& .MuiFormControlLabel-label': {
                                            width: '100%',
                                        }
                                    }}
                                />
                            </Paper>
                        </Grid>
                    ))}
                </Grid>
            </RadioGroup>
        </Paper>
    );
}
