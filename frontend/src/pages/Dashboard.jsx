// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
} from '@mui/material';
import {
    School as SchoolIcon,
    Person as PersonIcon,
    TrendingUp as TrendingUpIcon,
    AttachMoney as MoneyIcon,
    Class as ClassIcon,
    Book as BookIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import StatsCard from '../components/StatsCard';

export default function Dashboard() {
    const { t } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('dashboard');
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        // Get user data from localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                setUserData(JSON.parse(storedUserData));
            } catch (error) {
                console.error('Error parsing user data:', error);
            }
        }
    }, []);

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
        console.log('Menu item clicked:', itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    // Sample data for the dashboard
    const recentActivities = [
        { id: 1, title: 'Yangi talaba qo\'shildi', name: 'Alisher Valiyev', date: '02/11/2024', status: 'active' },
        { id: 2, title: 'To\'lov amalga oshirildi', name: 'Madina Karimova', date: '01/11/2024', status: 'completed' },
        { id: 3, title: 'Yangi kurs boshlandi', name: 'Java Programmalash', date: '31/10/2024', status: 'active' },
        { id: 4, title: 'Dars yakunlandi', name: 'Python asoslari', date: '30/10/2024', status: 'completed' },
    ];

    // Get stats based on user type
    const getStatsForUserType = (userType) => {
        switch (userType?.toLowerCase()) {
            case 'admin':
                return [
                    {
                        title: t('total_students'),
                        value: '1,354',
                        subtitle: t('since_last_week'),
                        trend: '+16.5%',
                        icon: <PersonIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('active_teachers'),
                        value: '45',
                        subtitle: t('since_last_week'),
                        trend: '+5.2%',
                        icon: <SchoolIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('revenue'),
                        value: '140,854 UZS',
                        subtitle: t('since_last_week'),
                        trend: '+5.2%',
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('active_courses'),
                        value: '28',
                        subtitle: t('total_courses'),
                        trend: '+2.5%',
                        icon: <BookIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
                case 'manager':
                return [
                    {
                        title: t('total_students'),
                        value: '1,354',
                        subtitle: t('since_last_week'),
                        trend: '+16.5%',
                        icon: <PersonIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('active_teachers'),
                        value: '45',
                        subtitle: t('since_last_week'),
                        trend: '+5.2%',
                        icon: <SchoolIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('revenue'),
                        value: '140,854 UZS',
                        subtitle: t('since_last_week'),
                        trend: '+5.2%',
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('active_courses'),
                        value: '28',
                        subtitle: t('total_courses'),
                        trend: '+2.5%',
                        icon: <BookIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
            case 'teacher':
                return [
                    {
                        title: t('classes'),
                        value: '6',
                        subtitle: t('active_courses'),
                        icon: <ClassIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('total_students'),
                        value: '142',
                        subtitle: t('since_last_week'),
                        trend: '+8.5%',
                        icon: <PersonIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('courses'),
                        value: '4',
                        subtitle: t('active_courses'),
                        icon: <BookIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('reports'),
                        value: '94%',
                        subtitle: t('since_last_week'),
                        trend: '+2.1%',
                        icon: <TrendingUpIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
            case 'student':
                return [
                    {
                        title: t('courses'),
                        value: '5',
                        subtitle: t('active_courses'),
                        icon: <BookIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('reports'),
                        value: '4.7',
                        subtitle: t('since_last_week'),
                        trend: '+0.3',
                        icon: <TrendingUpIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('payments'),
                        value: '85%',
                        subtitle: t('completed'),
                        icon: <MoneyIcon />,
                        iconBg: '#fff3e0',
                    },
                    {
                        title: t('reports'),
                        value: '96%',
                        subtitle: t('since_last_week'),
                        trend: '+1.5%',
                        icon: <PersonIcon />,
                        iconBg: '#f3e5f5',
                    },
                ];
            default:
                return [
                    {
                        title: t('dashboard'),
                        value: '0',
                        subtitle: 'No data',
                        icon: <PersonIcon />,
                        iconBg: '#e3f2fd',
                    },
                ];
        }
    };

    const stats = getStatsForUserType(userData?.userType || userData?.user_type);

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <Sidebar
                user={userData}
                onMenuItemClick={handleMenuItemClick}
                activeItem={activeItem}
                open={sidebarOpen}
                onToggle={handleSidebarToggle}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, md: 3 },
                    transition: 'all 0.3s',
                    width: '100%',
                    maxWidth: '100%',
                    overflow: 'hidden',
                }}
            >
                <DashboardHeader user={userData} title="Dashboard" />

                {/* Stats Cards - 4 boxes in one row */}
                <Box sx={{ display: 'flex', gap: 2, mb: 6, width: '100%' }}>
                    {stats.map((stat, index) => (
                        <Box key={index} sx={{ flex: 1, minWidth: 0 }}>
                            <StatsCard {...stat} />
                        </Box>
                    ))}
                </Box>

                {/* Recent Activity Table */}
                <Box>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: '12px',
                            border: '1px solid #e0e0e0',
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                            <Typography variant="h6" fontWeight="bold">
                                {t('recent_activity')}
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{ color: 'primary.main', cursor: 'pointer', fontWeight: 600 }}
                            >
                                {t('view_all')}
                            </Typography>
                        </Box>

                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 600 }}>{t('activity')}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{t('name_course')}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{t('date')}</TableCell>
                                        <TableCell sx={{ fontWeight: 600 }}>{t('status')}</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {recentActivities.map((activity) => (
                                        <TableRow
                                            key={activity.id}
                                            sx={{
                                                '&:hover': { backgroundColor: '#f5f5f5' },
                                                cursor: 'pointer',
                                            }}
                                        >
                                            <TableCell>{activity.title}</TableCell>
                                            <TableCell>{activity.name}</TableCell>
                                            <TableCell>{activity.date}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={
                                                        activity.status === 'active'
                                                            ? t('active')
                                                            : t('completed')
                                                    }
                                                    size="small"
                                                    sx={{
                                                        backgroundColor:
                                                            activity.status === 'active'
                                                                ? '#e3f2fd'
                                                                : '#e8f5e9',
                                                        color:
                                                            activity.status === 'active'
                                                                ? '#1976d2'
                                                                : '#2e7d32',
                                                        fontWeight: 600,
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Box>
            </Box>
        </Box>
    );
}
