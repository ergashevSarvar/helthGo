import React, { useState, useEffect, useRef } from 'react';
import { Box, Paper, Typography, IconButton, Tooltip, useTheme as useMuiTheme } from '@mui/material';
import { CheckCircle as CheckCircleIcon, DragIndicator as DragIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

const ActivePatientBox = ({ activeBookings, onFinishTreatment }) => {
    const { t } = useTranslation();
    const theme = useMuiTheme();
    const [position, setPosition] = useState({ x: window.innerWidth - 320, y: 100 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const boxRef = useRef(null);

    // Countdown logic
    const [timers, setTimers] = useState({});
    const processingIds = useRef(new Set());

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            const newTimers = {};

            activeBookings.forEach(booking => {
                // Skip if already processing finish request
                if (processingIds.current.has(booking.id)) return;

                if (!booking.arrivedTime) return;

                // Parse arrivedTime 
                // We assume server sends Local Time (e.g., "2024-02-06T15:30:00")
                // We trust the browser to interpret this as Local Time matching the server's timezone (Uzbekistan)
                let arrivedStr = booking.arrivedTime;

                // If it's an array (Jackson default for LocalDateTime sometimes), convert to string
                if (Array.isArray(arrivedStr)) {
                    // [yyyy, MM, dd, HH, mm, ss]
                    const [y, m, d, h, min, s] = arrivedStr;
                    arrivedStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}T${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}:${String(s || 0).padStart(2, '0')}`;
                }

                // Do NOT force Z if it looks like an ISO string without offset (Local Time).
                // Only if we are sure it's UTC should we append Z.
                // Given the issue described, we'll try treating it as Local.
                const arrived = new Date(arrivedStr);

                // Calculate total time: treatTime + breakTime (minutes)
                // Default to 20 + 5 if not found
                let treatTime = 20;
                let breakTime = 5;

                // Data flow: backend returns 'categories' map with 'lowCategory' inside
                // Check multiple possible paths for robustness
                const lowCat = booking.categories?.lowCategory || booking.lowCategory;

                if (lowCat) {
                    // Ensure values are numbers
                    if (lowCat.treatTime !== undefined && lowCat.treatTime !== null) {
                        treatTime = Number(lowCat.treatTime);
                    }
                    if (lowCat.breakTime !== undefined && lowCat.breakTime !== null) {
                        breakTime = Number(lowCat.breakTime);
                    }
                }

                // calculate end time for treatment (visual countdown target)
                // treatTime determines when it starts blinking negative
                const treatEndTime = new Date(arrived.getTime() + treatTime * 60000);

                // calculate auto finish time (treatTime + breakTime)
                // this determines when we automatically set status=1
                const autoFinishTime = new Date(arrived.getTime() + (treatTime + breakTime) * 60000);

                const diff = treatEndTime - now;
                const isOverdue = diff < 0;

                // Auto-finish check
                if (now > autoFinishTime) {
                    // Trigger finish
                    processingIds.current.add(booking.id);
                    onFinishTreatment(booking);
                    return; // Skip timer update
                }

                const absDiff = Math.abs(diff);
                const minutes = Math.floor(absDiff / 60000);
                const seconds = Math.floor((absDiff % 60000) / 1000);

                newTimers[booking.id] = {
                    minutes,
                    seconds: String(seconds).padStart(2, '0'),
                    isOverdue,
                    // Debug info (optional, removed for production cleanliness)
                };
            });

            setTimers(newTimers);
        }, 1000);

        return () => clearInterval(interval);
    }, [activeBookings, onFinishTreatment]); // dependency added for onFinishTreatment

    // Drag logic
    const handleMouseDown = (e) => {
        if (e.target.closest('.finish-btn')) return; // Don't drag if clicking button
        setIsDragging(true);
        setDragOffset({
            x: e.clientX - position.x,
            y: e.clientY - position.y
        });
    };

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isDragging) {
                setPosition({
                    x: e.clientX - dragOffset.x,
                    y: e.clientY - dragOffset.y
                });
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, dragOffset]);

    if (!activeBookings || activeBookings.length === 0) return null;

    return (
        <Paper
            ref={boxRef}
            elevation={4}
            sx={{
                position: 'fixed',
                left: position.x,
                top: position.y,
                width: 320,
                zIndex: 1300,
                borderRadius: 2,
                overflow: 'hidden',
                backgroundColor: theme.palette.background.paper,
                boxShadow: theme.shadows[8],
                border: `1px solid ${theme.palette.divider}`
            }}
        >
            {/* Header */}
            <Box
                onMouseDown={handleMouseDown}
                sx={{
                    p: 1.5,
                    bgcolor: theme.palette.primary.main,
                    color: '#fff',
                    cursor: 'move',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    userSelect: 'none'
                }}
            >
                <Typography variant="subtitle1" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <DragIcon fontSize="small" />
                    {t('active_patients') || 'Aktiv bemorlar'} ({activeBookings.length})
                </Typography>
            </Box>

            {/* List */}
            <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                <style>
                    {`
                        @keyframes blink {
                            0% { opacity: 1; }
                            50% { opacity: 0.5; }
                            100% { opacity: 1; }
                        }
                    `}
                </style>
                {activeBookings.map((booking) => {
                    const timer = timers[booking.id] || { minutes: 0, seconds: '00', isOverdue: false };
                    const patientName = booking.patient
                        ? `${booking.patient.lastname || ''} ${booking.patient.firstname || ''}`.trim()
                        : 'Noma\'lum';

                    return (
                        <Box
                            key={booking.id}
                            sx={{
                                p: 2,
                                borderBottom: `1px solid ${theme.palette.divider}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                '&:last-child': { borderBottom: 'none' },
                                bgcolor: timer.isOverdue ? 'rgba(255, 0, 0, 0.05)' : 'transparent'
                            }}
                        >
                            <Box sx={{ flex: 1, mr: 1, overflow: 'hidden' }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.2 }} noWrap>
                                    {patientName}
                                </Typography>
                                <Typography
                                    variant="body1"
                                    sx={{
                                        color: 'error.main',
                                        fontWeight: 800,
                                        fontSize: '1.2rem',
                                        display: 'block',
                                        mt: 0.5,
                                        animation: timer.isOverdue ? 'blink 1s linear infinite' : 'none'
                                    }}
                                >
                                    {timer.isOverdue ? '-' : ''}{timer.minutes}:{timer.seconds}
                                </Typography>
                            </Box>

                            <Tooltip title={t('end_treatment') || 'Yakunlash'}>
                                <IconButton
                                    size="small"
                                    className="finish-btn"
                                    onClick={() => onFinishTreatment(booking)}
                                    color="success"
                                    sx={{
                                        bgcolor: 'success.light',
                                        color: 'success.contrastText',
                                        '&:hover': { bgcolor: 'success.main' },
                                        width: 38,
                                        height: 38
                                    }}
                                >
                                    <CheckCircleIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    );
                })}
            </Box>
        </Paper>
    );
};

export default ActivePatientBox;
