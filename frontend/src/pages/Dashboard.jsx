// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    DialogContentText,
} from '@mui/material';
import {
    School as SchoolIcon,
    Person as PersonIcon,
    TrendingUp as TrendingUpIcon,
    AttachMoney as MoneyIcon,
    Class as ClassIcon,
    Book as BookIcon,
    ExitToApp as ExitIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import StatsCard from '../components/StatsCard';
import logoImage from '../assets/logo.png';

export default function Dashboard() {
    const { t } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('dashboard');
    const [userData, setUserData] = useState(null);
    const [exitDialogOpen, setExitDialogOpen] = useState(false);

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

    const handleExitClick = () => {
        setExitDialogOpen(true);
    };

    const handleExitConfirm = () => {
        // Clear all session data from localStorage
        localStorage.clear();
        
        // Clear sessionStorage as well
        sessionStorage.clear();
        
        // Close the dialog
        setExitDialogOpen(false);
        
        // Redirect to login page
        window.location.href = '/login';
    };

    const handleExitCancel = () => {
        setExitDialogOpen(false);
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
            case 'superadmin':
                return [
                    {
                        title: t('doctors'),
                        value: '24',
                        subtitle: t('active'),
                        trend: '+3',
                        icon: <SchoolIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('patients'),
                        value: '1,247',
                        subtitle: t('since_last_week'),
                        trend: '+156',
                        icon: <PersonIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('queues'),
                        value: '89',
                        subtitle: t('active'),
                        icon: <TrendingUpIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('categories'),
                        value: '12',
                        subtitle: t('total_courses'),
                        icon: <BookIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
            case 'admin':
                return [
                    {
                        title: t('doctors'),
                        value: '24',
                        subtitle: t('active'),
                        trend: '+3',
                        icon: <SchoolIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('doctor_schedules'),
                        value: '156',
                        subtitle: t('since_last_week'),
                        trend: '+12',
                        icon: <TrendingUpIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('categories'),
                        value: '12',
                        subtitle: t('active'),
                        icon: <BookIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('top_categories'),
                        value: '5',
                        subtitle: t('total_courses'),
                        icon: <ClassIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
            case 'doctor':
                return [
                    {
                        title: t('patients'),
                        value: '47',
                        subtitle: t('active'),
                        icon: <PersonIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('queues'),
                        value: '12',
                        subtitle: t('since_last_week'),
                        trend: '+3',
                        icon: <TrendingUpIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('reports'),
                        value: '94%',
                        subtitle: t('completed'),
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('dashboard'),
                        value: '100%',
                        subtitle: t('active'),
                        icon: <BookIcon />,
                        iconBg: '#fff3e0',
                    },
                ];
            case 'user':
                return [
                    {
                        title: t('queues'),
                        value: '3',
                        subtitle: t('active'),
                        icon: <TrendingUpIcon />,
                        iconBg: '#e3f2fd',
                    },
                    {
                        title: t('profile'),
                        value: '85%',
                        subtitle: t('completed'),
                        icon: <PersonIcon />,
                        iconBg: '#f3e5f5',
                    },
                    {
                        title: t('dashboard'),
                        value: '100%',
                        subtitle: t('active'),
                        icon: <MoneyIcon />,
                        iconBg: '#e8f5e9',
                    },
                    {
                        title: t('status'),
                        value: t('active'),
                        subtitle: t('since_last_week'),
                        icon: <BookIcon />,
                        iconBg: '#fff3e0',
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

                {/* Exit Button - Prominent placement */}
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                    <Button
                        variant="outlined"
                        startIcon={<ExitIcon />}
                        onClick={handleExitClick}
                        sx={{
                            borderColor: '#d32f2f',
                            borderWidth: 2,
                            color: '#d32f2f',
                            fontWeight: 'bold',
                            fontSize: '16px',
                            '&:hover': {
                                borderColor: '#b71c1c',
                                borderWidth: 2,
                                backgroundColor: 'rgba(211, 47, 47, 0.04)',
                                color: '#b71c1c',
                            },
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 4,
                            py: 1.5,
                        }}
                    >
                        {t('exit_system')}
                    </Button>
                </Box>

                {/* Welcome Section with Logo */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 4,
                        mb: 4,
                        borderRadius: '16px',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                    }}
                >
                    <Box
                        component="img"
                        src={logoImage}
                        alt="Hadicha Medical Logo"
                        sx={{
                            width: { xs: '80px', sm: '100px', md: '120px' },
                            height: 'auto',
                            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
                        }}
                    />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="h4" fontWeight="bold" gutterBottom>
                            {t('welcome')}, {[userData?.lastname, userData?.firstname, userData?.middlename].filter(Boolean).join(' ') || 'User'}!
                        </Typography>
                        <Typography variant="body1" sx={{ opacity: 0.9 }}>
                            {t('dashboard_welcome_message')}
                        </Typography>
                    </Box>
                </Paper>

                {/* Stats Cards - 4 boxes in one row */}
                <Box sx={{ display: 'flex', gap: 2, mb: 6, width: '100%', flexWrap: 'wrap' }}>
                    {stats.map((stat, index) => (
                        <Box key={index} sx={{ flex: 1, minWidth: 0 }}>
                            <StatsCard {...stat} />
                        </Box>
                    ))}
                    {/* Exit Button Card for all user types */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Paper
                            elevation={3}
                            sx={{
                                p: 3,
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)',
                                border: '2px solid #d32f2f',
                                cursor: 'pointer',
                                transition: 'all 0.3s',
                                '&:hover': {
                                    transform: 'translateY(-4px)',
                                    boxShadow: '0 8px 16px rgba(211, 47, 47, 0.2)',
                                },
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                            onClick={handleExitClick}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 2,
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 56,
                                        height: 56,
                                        borderRadius: '50%',
                                        backgroundColor: 'rgba(211, 47, 47, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <ExitIcon sx={{ fontSize: 32, color: '#d32f2f' }} />
                                </Box>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        color: '#d32f2f',
                                        fontWeight: 'bold',
                                        textAlign: 'center',
                                    }}
                                >
                                    {t('exit_system')}
                                </Typography>
                            </Box>
                        </Paper>
                    </Box>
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

            {/* Exit Confirmation Dialog */}
            <Dialog
                open={exitDialogOpen}
                onClose={handleExitCancel}
                PaperProps={{
                    sx: { borderRadius: '12px' }
                }}
            >
                <DialogTitle sx={{ fontWeight: 'bold', color: '#d32f2f' }}>
                    {t('exit_confirm')}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {t('exit_confirm_text')}
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ p: 3, gap: 2 }}>
                    <Button 
                        onClick={handleExitCancel}
                        variant="outlined"
                        sx={{ 
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontWeight: 'bold'
                        }}
                    >
                        {t('exit_cancel')}
                    </Button>
                    <Button 
                        onClick={handleExitConfirm}
                        variant="contained"
                        color="error"
                        sx={{ 
                            backgroundColor: '#d32f2f',
                            '&:hover': {
                                backgroundColor: '#b71c1c',
                            },
                            borderRadius: '8px',
                            textTransform: 'none',
                            fontWeight: 'bold'
                        }}
                    >
                        {t('exit_yes')}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
