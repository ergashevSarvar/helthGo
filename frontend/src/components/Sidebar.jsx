// src/components/Sidebar.jsx
import React, { useState } from 'react';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    Divider,
    IconButton,
    Avatar,
    Badge,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
    Dashboard as DashboardIcon,
    LocalShipping as TrackingIcon,
    Receipt as TransactionsIcon,
    Assessment as ReportsIcon,
    Description as InvoiceIcon,
    Message as MessageIcon,
    Group as MembersIcon,
    Info as InfoIcon,
    Settings as SettingsIcon,
    School as SchoolIcon,
    Person as PersonIcon,
    Book as BookIcon,
    Class as ClassIcon,
    Payment as PaymentIcon,
    MenuOpen as MenuOpenIcon,
    Menu as MenuIcon,
} from '@mui/icons-material';

const drawerWidth = 260;

// Define menu items based on user type
const getMenuItems = (userType, t) => {
    const commonItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('settings'), icon: <SettingsIcon />, id: 'settings' },
    ];

    const adminItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('teachers'), icon: <SchoolIcon />, id: 'teachers' },
        { text: t('students'), icon: <MembersIcon />, id: 'students' },
        { text: t('classes'), icon: <ClassIcon />, id: 'classes' },
        { text: t('courses'), icon: <BookIcon />, id: 'courses' },
        { text: t('payments'), icon: <PaymentIcon />, id: 'payments' },
        { text: t('reports'), icon: <ReportsIcon />, id: 'reports' },
        { text: t('messages'), icon: <MessageIcon />, id: 'messages', badge: 4 },
        { text: t('settings'), icon: <SettingsIcon />, id: 'settings' },
    ];

    const managerItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('courses'), icon: <BookIcon />, id: 'courses' },
        { text: t('students'), icon: <MembersIcon />, id: 'students' },
        { text: t('reports'), icon: <ReportsIcon />, id: 'reports' },
        { text: t('settings'), icon: <SettingsIcon />, id: 'settings' },
    ];

    const teacherItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('classes'), icon: <ClassIcon />, id: 'classes' },
        { text: t('students'), icon: <MembersIcon />, id: 'students' },
        { text: t('reports'), icon: <TrackingIcon />, id: 'attendance' },
        { text: t('messages'), icon: <MessageIcon />, id: 'messages', badge: 2 },
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
        { text: t('settings'), icon: <SettingsIcon />, id: 'settings' },
    ];

    const studentItems = [
        { text: t('dashboard'), icon: <DashboardIcon />, id: 'dashboard' },
        { text: t('classes'), icon: <ClassIcon />, id: 'classes' },
        { text: t('reports'), icon: <ReportsIcon />, id: 'grades' },
        { text: t('payments'), icon: <PaymentIcon />, id: 'payments' },
        { text: t('messages'), icon: <MessageIcon />, id: 'messages' },
        { text: t('profile'), icon: <PersonIcon />, id: 'profile' },
    ];

    switch (userType?.toLowerCase()) {
        case 'admin':
            return adminItems;
        case 'teacher':
            return teacherItems;
        case 'manager':
            return managerItems;
        case 'student':
            return studentItems;
        default:
            return commonItems;
    }
};

export default function Sidebar({ user, onMenuItemClick, activeItem, open, onToggle }) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const userRole = (user?.userType || user?.user_type);
    const menuItems = getMenuItems(userRole, t);

    const handleMenuClick = (itemId) => {
        onMenuItemClick(itemId);
        
        // Navigate to corresponding route
        if (itemId === 'dashboard') {
            navigate('/dashboard');
        } else if (itemId === 'profile') {
            navigate('/profile');
        } else if (itemId === 'courses') {
            navigate('/courses');
        }
        // Add more navigation logic for other menu items
    };

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: open ? drawerWidth : 70,
                flexShrink: 0,
                transition: 'width 0.3s',
                '& .MuiDrawer-paper': {
                    width: open ? drawerWidth : 70,
                    boxSizing: 'border-box',
                    backgroundColor: '#fff',
                    borderRight: '1px solid #e0e0e0',
                    transition: 'width 0.3s',
                    overflowX: 'hidden',
                },
            }}
        >
            {/* Header */}
            <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {open && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                            sx={{
                                width: 36,
                                height: 36,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: '1.2rem',
                            }}
                        >
                            O
                        </Box>
                        <Typography variant="h6" fontWeight="bold" color="primary">
                            O'quv
                        </Typography>
                    </Box>
                )}
                <IconButton onClick={onToggle} size="small">
                    {open ? <MenuOpenIcon /> : <MenuIcon />}
                </IconButton>
            </Box>

            <Divider />

            {/* User Info */}
            {open && (
                <Box sx={{ p: 2, textAlign: 'center' }}>
                    <Avatar
                        sx={{
                            width: 64,
                            height: 64,
                            margin: '0 auto',
                            bgcolor: 'primary.main',
                            fontSize: '1.5rem',
                        }}
                    >
                        {user?.firstname?.[0]?.toUpperCase() || 'U'}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1, fontSize: '0.95rem' }}>
                        {[user?.lastname, user?.firstname, user?.middlename].filter(Boolean).join(' ') || 'User'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {user?.userType || 'User'}
                    </Typography>
                </Box>
            )}

            <Divider />

            {/* Menu Items */}
            <List sx={{ px: 1, pt: 2 }}>
                {open && (
                    <Typography
                        variant="caption"
                        sx={{
                            px: 2,
                            py: 1,
                            color: 'text.secondary',
                            fontWeight: 600,
                            fontSize: '0.7rem',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px',
                        }}
                    >
                        Main
                    </Typography>
                )}
                {menuItems.map((item) => (
                    <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
                        <ListItemButton
                            onClick={() => handleMenuClick(item.id)}
                            sx={{
                                borderRadius: '8px',
                                mx: 1,
                                px: open ? 2 : 1.5,
                                justifyContent: open ? 'initial' : 'center',
                                backgroundColor:
                                    activeItem === item.id ? 'primary.main' : 'transparent',
                                color: activeItem === item.id ? 'white' : 'text.primary',
                                '&:hover': {
                                    backgroundColor:
                                        activeItem === item.id ? 'primary.dark' : 'action.hover',
                                },
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: 0,
                                    mr: open ? 2 : 'auto',
                                    justifyContent: 'center',
                                    color: activeItem === item.id ? 'white' : 'text.secondary',
                                }}
                            >
                                {item.badge ? (
                                    <Badge badgeContent={item.badge} color="error">
                                        {item.icon}
                                    </Badge>
                                ) : (
                                    item.icon
                                )}
                            </ListItemIcon>
                            {open && (
                                <ListItemText
                                    primary={item.text}
                                    primaryTypographyProps={{
                                        fontSize: '0.95rem',
                                        fontWeight: activeItem === item.id ? 600 : 500,
                                    }}
                                />
                            )}
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>

            {/* Footer Text */}
            {open && (
                <Box
                    sx={{
                        mt: 'auto',
                        mb: 2,
                        px: 2,
                        textAlign: 'center',
                    }}
                >
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                        {t('education_center')}
                    </Typography>
                </Box>
            )}
        </Drawer>
    );
}

