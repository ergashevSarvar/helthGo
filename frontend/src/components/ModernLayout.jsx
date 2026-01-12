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
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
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
                    ml: `${SIDEBAR_WIDTH}px`,
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                }}
            >
                {/* Header */}
                <ModernHeader user={user} title={title} />

                {/* Page Content */}
                <Box
                    sx={{
                        flexGrow: 1,
                        mt: '72px', // Header height
                        p: 4,
                    }}
                >
                    {children}
                </Box>
            </Box>
        </Box>
    );
}

