// src/telegram/pages/TelegramDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Card,
    CardContent,
    Avatar,
    Button,
    Chip,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    Divider,
} from '@mui/material';
import {
    Person as PersonIcon,
    School as SchoolIcon,
    Schedule as ScheduleIcon,
    Payment as PaymentIcon,
    Phone as PhoneIcon,
    Email as EmailIcon,
    LocationOn as LocationIcon,
    ExitToApp as ExitIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { styled } from '@mui/material/styles';
import { closeTelegramWebApp } from '../../utils/telegram';

const TelegramContainer = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    padding: theme.spacing(2),
}));

const WelcomeCard = styled(Card)(({ theme }) => ({
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    marginBottom: theme.spacing(3),
    borderRadius: '16px',
}));

const StatsCard = styled(Card)(({ theme }) => ({
    borderRadius: '12px',
    height: '100%',
    transition: 'transform 0.2s',
    '&:hover': {
        transform: 'translateY(-4px)',
    },
}));

const InfoCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    borderRadius: '12px',
    marginBottom: theme.spacing(2),
}));

export default function TelegramDashboard() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        // Check if user is authenticated via Telegram
        const isTelegramUser = localStorage.getItem('telegramUser');
        const token = localStorage.getItem('token');
        
        if (!isTelegramUser || !token) {
            navigate('/telegram/login');
            return;
        }

        // Get user data from localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                setUserData(JSON.parse(storedUserData));
            } catch (error) {
                console.error('Error parsing user data:', error);
            }
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('userData');
        localStorage.removeItem('telegramUser');
        
        // Close Telegram WebApp if available
        closeTelegramWebApp();
        
        navigate('/telegram/login');
    };

    const studentStats = [
        {
            title: 'Faol Kurslar',
            value: '3',
            icon: <SchoolIcon />,
            color: '#4CAF50',
        },
        {
            title: 'Keyingi Dars',
            value: 'Bugun 14:00',
            icon: <ScheduleIcon />,
            color: '#2196F3',
        },
        {
            title: 'To\'lovlar',
            value: '85%',
            subtitle: 'to\'langan',
            icon: <PaymentIcon />,
            color: '#FF9800',
        },
        {
            title: 'Baholar',
            value: '4.7',
            subtitle: 'o\'rtacha',
            icon: <PersonIcon />,
            color: '#9C27B0',
        },
    ];

    const recentActivities = [
        { title: 'Java asoslari darsi yakunlandi', date: '09/11/2024', type: 'lesson' },
        { title: 'Yangi vazifa berildi', date: '08/11/2024', type: 'assignment' },
        { title: 'To\'lov amalga oshirildi', date: '07/11/2024', type: 'payment' },
        { title: 'Imtihon natijalari e\'lon qilindi', date: '06/11/2024', type: 'result' },
    ];

    if (!userData) {
        return (
            <TelegramContainer>
                <Typography>Ma'lumotlar yuklanmoqda...</Typography>
            </TelegramContainer>
        );
    }

    return (
        <TelegramContainer>
            {/* Welcome Card */}
            <WelcomeCard>
                <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar 
                            sx={{ 
                                width: 60, 
                                height: 60, 
                                mr: 2, 
                                bgcolor: 'rgba(255,255,255,0.2)' 
                            }}
                        >
                            {userData.firstname?.charAt(0) || 'U'}
                        </Avatar>
                        <Box>
                            <Typography variant="h5" fontWeight="bold">
                                Xush kelibsiz, {userData.firstname || 'Foydalanuvchi'}!
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                Telegram Web App orqali
                            </Typography>
                        </Box>
                    </Box>
                    <Chip 
                        label={userData.userType || 'Student'} 
                        sx={{ 
                            bgcolor: 'rgba(255,255,255,0.2)', 
                            color: 'white',
                            fontWeight: 'bold'
                        }} 
                    />
                </CardContent>
            </WelcomeCard>

            {/* Stats Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {studentStats.map((stat, index) => (
                    <Grid item xs={6} sm={3} key={index}>
                        <StatsCard>
                            <CardContent sx={{ textAlign: 'center', p: 2 }}>
                                <Box
                                    sx={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: '12px',
                                        backgroundColor: stat.color,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        margin: '0 auto 12px',
                                        color: 'white',
                                    }}
                                >
                                    {stat.icon}
                                </Box>
                                <Typography variant="h6" fontWeight="bold" sx={{ mb: 0.5 }}>
                                    {stat.value}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.75rem' }}>
                                    {stat.title}
                                </Typography>
                                {stat.subtitle && (
                                    <Typography variant="caption" color="text.secondary">
                                        {stat.subtitle}
                                    </Typography>
                                )}
                            </CardContent>
                        </StatsCard>
                    </Grid>
                ))}
            </Grid>

            {/* User Info */}
            <InfoCard>
                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                    Shaxsiy Ma'lumotlar
                </Typography>
                <List dense>
                    <ListItem>
                        <ListItemIcon>
                            <PersonIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText 
                            primary={`${userData.firstname || ''} ${userData.lastname || ''}`.trim() || 'Noma\'lum'}
                            secondary="To'liq ism"
                        />
                    </ListItem>
                    <ListItem>
                        <ListItemIcon>
                            <PhoneIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText 
                            primary={userData.phone || 'Noma\'lum'}
                            secondary="Telefon raqam"
                        />
                    </ListItem>
                    {userData.email && (
                        <ListItem>
                            <ListItemIcon>
                                <EmailIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText 
                                primary={userData.email}
                                secondary="Email"
                            />
                        </ListItem>
                    )}
                    {userData.address && (
                        <ListItem>
                            <ListItemIcon>
                                <LocationIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText 
                                primary={userData.address}
                                secondary="Manzil"
                            />
                        </ListItem>
                    )}
                </List>
            </InfoCard>

            {/* Recent Activities */}
            <InfoCard>
                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                    So'nggi Faoliyat
                </Typography>
                <List>
                    {recentActivities.map((activity, index) => (
                        <React.Fragment key={index}>
                            <ListItem>
                                <ListItemText 
                                    primary={activity.title}
                                    secondary={activity.date}
                                />
                                <Chip 
                                    label={activity.type} 
                                    size="small" 
                                    variant="outlined"
                                />
                            </ListItem>
                            {index < recentActivities.length - 1 && <Divider />}
                        </React.Fragment>
                    ))}
                </List>
            </InfoCard>

            {/* Logout Button */}
            <Box sx={{ textAlign: 'center', mt: 3 }}>
                <Button
                    variant="outlined"
                    color="error"
                    startIcon={<ExitIcon />}
                    onClick={handleLogout}
                    sx={{ borderRadius: '8px' }}
                >
                    Chiqish
                </Button>
            </Box>
        </TelegramContainer>
    );
}
