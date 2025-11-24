// src/components/StatsCard.jsx
import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

export default function StatsCard({ title, value, subtitle, trend, icon, iconBg }) {
    const isPositive = trend && parseFloat(trend) > 0;

    // Define gradient backgrounds
    const getBackgroundColor = (bgColor) => {
        const colorMap = {
            '#e3f2fd': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '#f3e5f5': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            '#e8f5e9': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            '#fff3e0': 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        };
        return colorMap[bgColor] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    };

    return (
        <Paper
            elevation={0}
            sx={{
                p: 2.5,
                borderRadius: '16px',
                height: '100%',
                width: '100%',
                minHeight: '120px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: getBackgroundColor(iconBg),
                color: '#fff',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.3s',
                boxSizing: 'border-box',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.15)',
                },
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: -50,
                    right: -50,
                    width: 150,
                    height: 150,
                    borderRadius: '50%',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                },
            }}
        >
            <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    {trend && (
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.5,
                                backgroundColor: 'rgba(255,255,255,0.2)',
                                px: 1,
                                py: 0.5,
                                borderRadius: '6px',
                            }}
                        >
                            {isPositive ? <TrendingUp fontSize="small" /> : <TrendingDown fontSize="small" />}
                            <Typography variant="caption" fontWeight="bold">
                                {trend}
                            </Typography>
                        </Box>
                    )}
                    <Box
                        sx={{
                            width: 56,
                            height: 56,
                            borderRadius: '12px',
                            backgroundColor: 'rgba(255,255,255,0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            ml: 'auto',
                        }}
                    >
                        {icon}
                    </Box>
                </Box>
                <Typography variant="body2" sx={{ mb: 1, fontSize: '0.813rem', opacity: 0.9, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {title}
                </Typography>
                <Typography variant="h3" fontWeight="bold" sx={{ mb: 0.5, fontSize: '1.75rem' }}>
                    {value}
                </Typography>
            </Box>
            {subtitle && (
                <Typography variant="caption" sx={{ mt: 'auto', pt: 1, opacity: 0.8, fontSize: '0.75rem' }}>
                    {subtitle}
                </Typography>
            )}
        </Paper>
    );
}

