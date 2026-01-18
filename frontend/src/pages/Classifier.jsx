// src/pages/Classifier.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Fade,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';
import { setFavicon } from '../utils/favicon';
import TopCategories from './TopCategories';
import Categories from './Categories';
import LowCategories from './LowCategories';
import Specializations from './Specializations';

export default function Classifier() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState(0);
    const [userData, setUserData] = useState(null);
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();

    useEffect(() => {
        setFavicon('/logo_main.png');
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                setUserData(JSON.parse(storedUserData));
            } catch (error) {
                console.error('Error parsing user data:', error);
            }
        }
    }, []);

    const tabs = [
        t('top_categories') || 'Юқори категориялар',
        t('categories') || 'Категориялар',
        t('low_categories') || 'Қуйи категориялар',
        t('specializations') || 'Мутахассисликлар',
    ];

    const handleTabChange = (index) => {
        setActiveTab(index);
    };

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

    return (
        <ModernLayout
            user={userData}
            activeItem="classifier"
            title={t('classifier') || 'Таснифлагич'}
            onMenuItemClick={() => {}}
        >
            <Box sx={{ p: 3 }}>
                {/* Tabs - Custom styled like Reports.jsx */}
                <Box
                    sx={{
                        display: 'flex',
                        gap: 1,
                        p: 1,
                        borderRadius: '12px',
                        backgroundColor: isDark
                            ? 'rgba(255, 255, 255, 0.05)'
                            : '#ffffff',
                        mb: 3,
                        width: 'fit-content',
                    }}
                >
                    {tabs.map((tab, index) => (
                        <Button
                            key={index}
                            onClick={() => handleTabChange(index)}
                            sx={{
                                textTransform: 'none',
                                fontWeight: activeTab === index ? 600 : 500,
                                fontSize: '0.875rem',
                                minHeight: '36px',
                                px: 2,
                                py: 0.75,
                                borderRadius: '8px',
                                whiteSpace: 'nowrap',
                                color: activeTab === index
                                    ? theme.colors.primary
                                    : 'text.primary',
                                backgroundColor: activeTab === index
                                    ? `${theme.colors.primary}15`
                                    : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'transparent'),
                                border: 'none',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                '&:hover': {
                                    backgroundColor: activeTab === index
                                        ? `${theme.colors.primary}25`
                                        : (isDark
                                            ? 'rgba(255, 255, 255, 0.08)'
                                            : 'rgba(0, 0, 0, 0.04)'),
                                },
                            }}
                        >
                            {tab}
                        </Button>
                    ))}
                </Box>

                {/* Content based on active tab */}
                <Fade in={activeTab === 0} timeout={300}>
                    <Box sx={{ 
                        display: activeTab === 0 ? 'block' : 'none',
                        width: '100%',
                        overflow: 'hidden'
                    }}>
                        <TopCategories hideLayout={true} />
                    </Box>
                </Fade>
                <Fade in={activeTab === 1} timeout={300}>
                    <Box sx={{ 
                        display: activeTab === 1 ? 'block' : 'none',
                        width: '100%',
                        overflow: 'hidden'
                    }}>
                        <Categories hideLayout={true} />
                    </Box>
                </Fade>
                <Fade in={activeTab === 2} timeout={300}>
                    <Box sx={{ 
                        display: activeTab === 2 ? 'block' : 'none',
                        width: '100%',
                        overflow: 'hidden'
                    }}>
                        <LowCategories hideLayout={true} />
                    </Box>
                </Fade>
                <Fade in={activeTab === 3} timeout={300}>
                    <Box sx={{ 
                        display: activeTab === 3 ? 'block' : 'none',
                        width: '100%',
                        overflow: 'hidden'
                    }}>
                        <Specializations hideLayout={true} />
                    </Box>
                </Fade>
            </Box>
        </ModernLayout>
    );
}

