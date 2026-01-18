// src/pages/Classifier.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Button,
    Fade,
    Fab,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';
import { setFavicon } from '../utils/favicon';
import TopCategories from './TopCategories';
import Categories from './Categories';
import LowCategories from './LowCategories';
import Specializations from './Specializations';
import Rooms from './Rooms';

export default function Classifier() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState(0);
    const [userData, setUserData] = useState(null);
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();
    
    // Refs for child components
    const topCategoriesRef = useRef(null);
    const categoriesRef = useRef(null);
    const lowCategoriesRef = useRef(null);
    const specializationsRef = useRef(null);
    const roomsRef = useRef(null);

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
        t('rooms') || 'Хоналар',
    ];

    const handleTabChange = (index) => {
        setActiveTab(index);
    };

    const handleAddClick = () => {
        // Call openDialog method of the active tab's component
        // Use setTimeout to ensure refs are available
        setTimeout(() => {
            switch (activeTab) {
                case 0:
                    if (topCategoriesRef.current && typeof topCategoriesRef.current.openDialog === 'function') {
                        topCategoriesRef.current.openDialog();
                    }
                    break;
                case 1:
                    if (categoriesRef.current && typeof categoriesRef.current.openDialog === 'function') {
                        categoriesRef.current.openDialog();
                    }
                    break;
                case 2:
                    if (lowCategoriesRef.current && typeof lowCategoriesRef.current.openDialog === 'function') {
                        lowCategoriesRef.current.openDialog();
                    }
                    break;
                case 3:
                    if (specializationsRef.current && typeof specializationsRef.current.openDialog === 'function') {
                        specializationsRef.current.openDialog();
                    }
                    break;
                case 4:
                    if (roomsRef.current && typeof roomsRef.current.openDialog === 'function') {
                        roomsRef.current.openDialog();
                    }
                    break;
                default:
                    break;
            }
        }, 0);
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
                <Box sx={{ position: 'relative', width: '100%', minWidth: 0 }}>
                    <Box sx={{ 
                        display: activeTab === 0 ? 'block' : 'none',
                        width: '100%',
                        minWidth: 0,
                        overflow: 'hidden'
                    }}>
                        <TopCategories ref={topCategoriesRef} hideLayout={true} />
                    </Box>
                    <Box sx={{ 
                        display: activeTab === 1 ? 'block' : 'none',
                        width: '100%',
                        minWidth: 0,
                        overflow: 'hidden'
                    }}>
                        <Categories ref={categoriesRef} hideLayout={true} />
                    </Box>
                    <Box sx={{ 
                        display: activeTab === 2 ? 'block' : 'none',
                        width: '100%',
                        minWidth: 0,
                        overflow: 'hidden'
                    }}>
                        <LowCategories ref={lowCategoriesRef} hideLayout={true} />
                    </Box>
                    <Box sx={{ 
                        display: activeTab === 3 ? 'block' : 'none',
                        width: '100%',
                        minWidth: 0,
                        overflow: 'hidden'
                    }}>
                        <Specializations ref={specializationsRef} hideLayout={true} />
                    </Box>
                    <Box sx={{ 
                        display: activeTab === 4 ? 'block' : 'none',
                        width: '100%',
                        minWidth: 0,
                        overflow: 'hidden'
                    }}>
                        <Rooms ref={roomsRef} hideLayout={true} />
                    </Box>
                </Box>
            </Box>

            {/* Floating Action Button - Single button for all tabs */}
            <Fab
                color="primary"
                aria-label="add"
                sx={{
                    position: 'fixed',
                    bottom: 24,
                    right: 24,
                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                    boxShadow: `0 8px 24px ${hexToRgba(theme.colors.primary, 0.4)}`,
                    width: 64,
                    height: 64,
                    zIndex: 1000,
                    '&:hover': {
                        background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                        boxShadow: `0 12px 32px ${hexToRgba(theme.colors.primary, 0.6)}`,
                        transform: 'scale(1.1)',
                    },
                    transition: 'all 0.3s ease'
                }}
                onClick={handleAddClick}
            >
                <AddIcon sx={{ fontSize: 28 }} />
            </Fab>
        </ModernLayout>
    );
}

