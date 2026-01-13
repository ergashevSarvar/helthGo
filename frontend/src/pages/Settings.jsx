// src/pages/Settings.jsx
import React, { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Tabs,
    Tab,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import ThemeSelector from '../components/ThemeSelector';
import {
    Palette as ThemeIcon,
    Language as LanguageIcon,
    Notifications as NotificationIcon,
} from '@mui/icons-material';
import { setFavicon } from '../utils/favicon';

function TabPanel({ children, value, index, ...other }) {
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`settings-tabpanel-${index}`}
            aria-labelledby={`settings-tab-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
        </div>
    );
}

export default function Settings() {
    const [activeItem, setActiveItem] = useState('settings');
    const [tabValue, setTabValue] = useState(0);
    const [userData, setUserData] = useState(null);
    const { t } = useTranslation();
    const { theme } = useTheme();

    React.useEffect(() => {
        setFavicon('/logo_main.png');
        
        // Get user data from localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                const user = JSON.parse(storedUserData);
                setUserData(user);
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, []);

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: theme.colors.background }}>
            <Sidebar
                user={userData}
                onMenuItemClick={handleMenuItemClick}
                activeItem={activeItem}
            />
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, md: 3 },
                    transition: 'all 0.3s',
                    width: '100%',
                    maxWidth: '100%',
                    overflow: { xs: 'auto', md: 'auto' },
                    overflowX: 'hidden',
                }}
            >
                <DashboardHeader 
                    user={userData} 
                    title={t('settings') || 'Sozlamalar'} 
                />

                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: '12px',
                        border: '1px solid #e0e0e0',
                        overflow: 'hidden',
                    }}
                >
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        sx={{
                            borderBottom: 1,
                            borderColor: 'divider',
                            backgroundColor: theme.colors.surface,
                            '& .MuiTab-root': {
                                textTransform: 'none',
                                fontSize: '1rem',
                                fontWeight: 500,
                            },
                            '& .Mui-selected': {
                                color: `${theme.colors.primary} !important`,
                            },
                            '& .MuiTabs-indicator': {
                                backgroundColor: theme.colors.primary,
                            },
                        }}
                    >
                        <Tab
                            icon={<ThemeIcon />}
                            iconPosition="start"
                            label={t('theme') || 'Mavzu'}
                        />
                        <Tab
                            icon={<LanguageIcon />}
                            iconPosition="start"
                            label={t('language') || 'Til'}
                        />
                        <Tab
                            icon={<NotificationIcon />}
                            iconPosition="start"
                            label={t('notifications') || 'Bildirishnomalar'}
                        />
                    </Tabs>

                    <Box sx={{ p: 3 }}>
                        <TabPanel value={tabValue} index={0}>
                            <ThemeSelector />
                        </TabPanel>
                        <TabPanel value={tabValue} index={1}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: '12px', border: '1px solid #e0e0e0' }}>
                                <Typography variant="h6" gutterBottom>
                                    {t('language_settings') || 'Til sozlamalari'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('language_change_description') || 'Tilni o\'zgartirish uchun yuqoridagi tilni tanlang'}
                                </Typography>
                            </Paper>
                        </TabPanel>
                        <TabPanel value={tabValue} index={2}>
                            <Paper elevation={0} sx={{ p: 3, borderRadius: '12px', border: '1px solid #e0e0e0' }}>
                                <Typography variant="h6" gutterBottom>
                                    {t('notification_settings') || 'Bildirishnoma sozlamalari'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('notification_settings_description') || 'Bildirishnoma sozlamalari tez orada qo\'shiladi'}
                                </Typography>
                            </Paper>
                        </TabPanel>
                    </Box>
                </Paper>
            </Box>
        </Box>
    );
}
