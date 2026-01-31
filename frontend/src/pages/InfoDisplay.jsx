import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Fade, Divider, Chip } from '@mui/material';
import { styled, keyframes } from '@mui/material/styles';
import { QRCodeCanvas } from 'qrcode.react';
import { AccessTime, Person, LocalAtm, CalendarToday } from '@mui/icons-material';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import api from '../api/axios';

// Animation keyframes for background
const gradientAnimation = keyframes`
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
`;

const floatAnimation = keyframes`
    0% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(100px, 100px) rotate(180deg); }
    100% { transform: translate(0, 0) rotate(360deg); }
`;

const PageWrapper = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    width: '100vw',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab)',
    backgroundSize: '400% 400%',
    animation: `${gradientAnimation} 15s ease infinite`,
    overflow: 'hidden',
    position: 'relative',
}));

// Floating blurred circles for modern effect
const FloatingShape = styled(Box)(({ top, left, size, color, delay }) => ({
    position: 'absolute',
    top: top,
    left: left,
    width: size,
    height: size,
    borderRadius: '50%',
    background: color,
    filter: 'blur(80px)',
    opacity: 0.6,
    zIndex: 1,
    animation: `${floatAnimation} 20s ease-in-out infinite`,
    animationDelay: delay,
}));

const GlassCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(6),
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(255, 255, 255, 0.90)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '32px',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
    maxWidth: '900px',
    width: '90%',
    zIndex: 10,
    textAlign: 'center',
    transition: 'all 0.3s ease-in-out',
}));

const LogoImage = styled('img')({
    width: '180px',
    marginBottom: '24px',
    filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))',
});

const Slogans = [
    "Salomatligingiz — bizning oliy maqsadimiz",
    "Zamonaviy texnologiyalar va yuqori malaka",
    "Ishonchli tashxis, samarali davolash",
    "Sizning sog'lig'ingiz — ishonchli qo'llarda",
    "Har bir bemorga alohida g'amxo'rlik"
];

export default function InfoDisplay() {
    const [sloganIndex, setSloganIndex] = useState(0);
    const [visible, setVisible] = useState(true);
    const [bookingInfo, setBookingInfo] = useState(null);

    // Listen for broadcast messages
    useEffect(() => {
        const channel = new BroadcastChannel('info_display_channel');
        channel.onmessage = (event) => {
            if (event.data && event.data.type === 'SHOW_BOOKING_QR') {
                console.log("Received booking info:", event.data.data);
                setBookingInfo(event.data.data);
            }
        };
        return () => {
            channel.close();
        };
    }, []);

    // WebSocket connection for real-time updates
    useEffect(() => {
        if (!bookingInfo) return; // Only connect if we are showing a booking

        const socketParams = {
            t: localStorage.getItem('token')
        };
        const queryString = new URLSearchParams(socketParams).toString();
        const baseURL = api.defaults.baseURL || window.location.origin;
        const socketUrl = `${baseURL}/ws?${queryString}`;

        const client = new Client({
            webSocketFactory: () => new SockJS(socketUrl),
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('InfoDisplay connected to WebSocket');
                client.subscribe('/topic/bookings', (message) => {
                    if (message.body) {
                        try {
                            const payload = JSON.parse(message.body);
                            // Check if this update is for the current booking
                            // And if payment status became 1 (PAID)
                            if (payload.bookingId &&
                                String(payload.bookingId) === String(bookingInfo.id) &&
                                payload.statusPayment === 1) {

                                console.log("Payment confirmed for booking " + payload.bookingId + ", closing display.");
                                setBookingInfo(null);
                            }
                        } catch (e) {
                            console.error("Error parsing WS message", e);
                        }
                    }
                });
            },
            onStompError: (frame) => {
                console.error('Broker reported error: ' + frame.headers['message']);
                console.error('Additional details: ' + frame.body);
            },
        });

        client.activate();

        return () => {
            if (client.active) {
                client.deactivate();
            }
        };
    }, [bookingInfo]); // Re-connect/Disconnect when bookingInfo changes

    // Slogan rotation logic
    useEffect(() => {
        if (bookingInfo) return; // Stop rotation if showing booking info

        const interval = setInterval(() => {
            setVisible(false);
            setTimeout(() => {
                setSloganIndex((prev) => (prev + 1) % Slogans.length);
                setVisible(true);
            }, 500);
        }, 5000);
        return () => clearInterval(interval);
    }, [bookingInfo]); // Re-run if bookingInfo changes (null -> value or value -> null)

    const currentSlogan = Slogans[sloganIndex];

    const formatTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        return date.toLocaleDateString('ru-RU');
    };

    return (
        <PageWrapper>
            {/* Background Decor */}
            <FloatingShape top="10%" left="10%" size="300px" color="#ff9a9e" delay="0s" />
            <FloatingShape top="60%" left="70%" size="400px" color="#a18cd1" delay="5s" />
            <FloatingShape top="30%" left="40%" size="200px" color="#fad0c4" delay="2s" />

            {/* Default View (Slogans) */}
            {!bookingInfo && (
                <GlassCard elevation={0}>
                    <Fade in={true} timeout={1000}>
                        <LogoImage src="/logo_main.png" alt="Hadicha Medical Logo" />
                    </Fade>

                    <Fade in={true} timeout={1500} style={{ transitionDelay: '300ms' }}>
                        <Typography
                            variant="h2"
                            component="h1"
                            sx={{
                                fontWeight: 800,
                                color: '#1a237e',
                                mb: 2,
                                letterSpacing: '-1px',
                                background: 'linear-gradient(45deg, #1a237e, #0d47a1)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            Hadicha Medical
                        </Typography>
                    </Fade>

                    <Box sx={{ height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Fade in={visible} timeout={500}>
                            <Typography
                                variant="h4"
                                sx={{
                                    color: '#455a64',
                                    fontWeight: 500,
                                    fontStyle: 'italic',
                                }}
                            >
                                "{currentSlogan}"
                            </Typography>
                        </Fade>
                    </Box>

                    <Box mt={6}>
                        <Typography variant="body1" color="textSecondary">
                            Navbatni kutayotganingiz uchun rahmat
                        </Typography>
                    </Box>
                </GlassCard>
            )}

            {/* Booking Info View */}
            {bookingInfo && (
                <GlassCard elevation={10} sx={{ maxWidth: '1000px', p: 4 }}>
                    <Box sx={{ position: 'relative', width: '100%' }}>
                        {/* Close button (optional, visible on hover? or just for testing) */}
                        <Box sx={{ position: 'absolute', top: -20, right: -20, cursor: 'pointer' }} onClick={() => setBookingInfo(null)}>
                            {/* Invisible click area to close if needed, implies manual close */}
                        </Box>

                        <Typography variant="h5" sx={{ mb: 3, color: '#333', fontWeight: 600 }}>
                            To'lov uchun QR kod
                        </Typography>

                        {/* Top: Center QR Code */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
                            <Box sx={{
                                p: 2,
                                bgcolor: 'white',
                                borderRadius: 4,
                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                border: '1px solid #eee'
                            }}>
                                <QRCodeCanvas
                                    value={bookingInfo.qrUrl}
                                    size={250}
                                    level={"H"}
                                    imageSettings={{
                                        src: "/logo_main.png",
                                        x: undefined,
                                        y: undefined,
                                        height: 40,
                                        width: 100, // Adjusted layout for rectangular logo
                                        excavate: true,
                                    }}
                                />
                            </Box>
                        </Box>

                        <Divider sx={{ mb: 4 }} />

                        {/* Patient Name - Large */}
                        <Typography variant="h2" sx={{
                            fontWeight: 800,
                            color: '#1a237e',
                            mb: 4,
                            textTransform: 'uppercase',
                            fontSize: { xs: '2rem', md: '3.5rem' }
                        }}>
                            {bookingInfo.patientName}
                        </Typography>

                        {/* Info Grid */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
                            {/* Time */}
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: '#555' }}>
                                    <CalendarToday />
                                    <Typography variant="h6">Vaqt</Typography>
                                </Box>
                                <Chip
                                    icon={<AccessTime />}
                                    label={`${formatDate(bookingInfo.startTime)}  ${formatTime(bookingInfo.startTime)}`}
                                    color="primary"
                                    sx={{ fontSize: '1.25rem', py: 3, px: 2, borderRadius: '16px' }}
                                />
                            </Box>

                            {/* Doctor */}
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: '#555' }}>
                                    <Person />
                                    <Typography variant="h6">Shifokor</Typography>
                                </Box>
                                <Typography variant="h4" sx={{ fontWeight: 600, color: '#333' }}>
                                    {bookingInfo.doctorName}
                                </Typography>
                            </Box>

                            {/* Price */}
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1, color: '#555' }}>
                                    <LocalAtm />
                                    <Typography variant="h6">Narx</Typography>
                                </Box>
                                <Typography variant="h4" sx={{ fontWeight: 700, color: '#2e7d32' }}>
                                    {bookingInfo.price?.toLocaleString()} so'm
                                </Typography>
                            </Box>
                        </Box>

                    </Box>
                </GlassCard>
            )}
        </PageWrapper>
    );
}
