// src/components/ModernLayout.jsx
import React from 'react';
import { Box } from '@mui/material';
import ModernSidebar from './ModernSidebar';
import ModernHeader from './ModernHeader';

const SIDEBAR_WIDTH = 72;

export default function ModernLayout({ 
    user, 
    activeItem, 
    onMenuItemClick,
    title,
    children 
}) {
    return (
        <Box sx={{ 
            display: 'flex', 
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #E8EBF3 0%, #EEF0F8 50%, #E5E9F5 100%)',
            position: 'relative',
            '&::before': {
                content: '""',
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle at 20% 50%, rgba(76, 91, 167, 0.06) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(118, 75, 162, 0.04) 0%, transparent 50%)',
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
                    ml: `${SIDEBAR_WIDTH + 20}px`, // Sidebar width + left margin (10px) + gap (10px)
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative',
                    zIndex: 1,
                }}
            >
                {/* Header */}
                <ModernHeader user={user} title={title} />

                {/* Page Content */}
                <Box
                    sx={{
                        flexGrow: 1,
                        mt: '72px', // Header height
                        p: 3,
                        pl: 2,
                    }}
                >
                    {children}
                </Box>
            </Box>
        </Box>
    );
}

