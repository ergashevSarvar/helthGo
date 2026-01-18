// src/components/ModernLayout.jsx
import React from 'react';
import { Box } from '@mui/material';
import { useTheme } from '../context/ThemeContext';
import ModernSidebar from './ModernSidebar';
import ModernHeader from './ModernHeader';

export default function ModernLayout({ 
    user, 
    activeItem, 
    onMenuItemClick = () => {},
    title,
    children 
}) {
    const { theme, actualMode } = useTheme();
    const isDark = actualMode === 'dark';
    
    return (
        <Box sx={{ 
            display: 'flex', 
            minHeight: '100vh',
            background: isDark 
                ? theme.colors.background 
                : `linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.background} 50%, ${theme.colors.background} 100%)`,
            position: 'relative',
            '&::before': {
                content: '""',
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: isDark
                    ? 'none'
                    : `radial-gradient(circle at 20% 50%, ${theme.colors.primary}06 0%, transparent 50%), radial-gradient(circle at 80% 80%, ${theme.colors.secondary}04 0%, transparent 50%)`,
                pointerEvents: 'none',
                zIndex: 0,
            }
        }}>
            {/* Sidebar */}
            <ModernSidebar
                user={user}
                activeItem={activeItem}
                onMenuItemClick={onMenuItemClick}
            />

            {/* Main Content Area */}
            <Box
                component="main"    
                sx={{
                    flexGrow: 1,
                    ml: '20px', // Static 20px margin-left
                    mr: '20px', // Static 20px margin-right
                    width: 'calc(100vw - 40px)', // 20px left margin + 20px right margin
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    zIndex: 1,
                    maxWidth: 'none', // Max width cheklovini olib tashlash
                }}
            >
                {/* Header */}
                <ModernHeader user={user} title={title} />

                {/* Page Content */}
                <Box
                    sx={{
                        flexGrow: 1,
                        mt: '64px', // Header height
                        p: 1,
                        px: 1,
                        pr: 1.5, // Right padding to prevent content from sticking to the edge
                        overflow: 'visible',
                        minHeight: 0,
                    }}
                >
                    {children}
                </Box>
            </Box>
        </Box>
    );
}

