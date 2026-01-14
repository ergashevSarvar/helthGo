// src/components/ModernLayout.jsx
import React from 'react';
import { Box } from '@mui/material';
import { useTheme } from '../context/ThemeContext';
import ModernSidebar from './ModernSidebar';
import ModernHeader from './ModernHeader';

const SIDEBAR_WIDTH_EXPANDED = 240;
const SIDEBAR_WIDTH_COMPACT = 72;

export default function ModernLayout({ 
    user, 
    activeItem, 
    onMenuItemClick,
    title,
    children 
}) {
    const { sidebarExpanded, theme, actualMode } = useTheme();
    const isDark = actualMode === 'dark';
    const sidebarWidth = sidebarExpanded ? SIDEBAR_WIDTH_EXPANDED : SIDEBAR_WIDTH_COMPACT;
    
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
                style={{
                    marginLeft: `${10 + sidebarWidth + 15 + 13}px`,
                }}
                sx={{
                    flexGrow: 1,
                    width: `calc(100vw - ${10 + sidebarWidth + 15 + 13}px)`, // To'liq viewport width egallash
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    zIndex: 1,
                    transition: 'margin-left 0.3s ease, width 0.3s ease',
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
                        p: 2,
                        px: 2,
                    }}
                >
                    {children}
                </Box>
            </Box>
        </Box>
    );
}

