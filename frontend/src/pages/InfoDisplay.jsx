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
                            console.log("WebSocket Message Received:", payload); // Debug logging

                            // Robust check: Ensure bookingId matches (string comparison)
                            // payload.statusPayment === 1 means PAID
                            const isSameBooking = String(payload.bookingId) === String(bookingInfo.id);
                            const isPaid = Number(payload.statusPayment) === 1;

                            if (isSameBooking && isPaid) {
                                console.log(`Payment confirmed for booking ${payload.bookingId}. Resetting display.`);
                                setBookingInfo(null);
                            } else if (isSameBooking) {
                                console.log(`Update for current booking ${payload.bookingId}, but statusPayment is ${payload.statusPayment} (Not 1).`);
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
                <GlassCard elevation={10} sx={{
                    maxWidth: '900px',
                    width: '95%',
                    p: { xs: 2, md: 3 }, // Reduced padding further
                    maxHeight: '98vh',
                    overflow: 'hidden'
                }}>
                    <Box sx={{ position: 'relative', width: '100%' }}>
                        {/* Close button area */}
                        <Box sx={{ position: 'absolute', top: -10, right: -10, cursor: 'pointer', zIndex: 100 }} onClick={() => setBookingInfo(null)}>
                            {/* Invisible click area */}
                        </Box>

                        <Typography variant="h6" sx={{ mb: 1, color: '#444', fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', fontSize: '1rem' }}>
                            To'lov uchun QR kod
                        </Typography>

                        {/* Top: Center QR Code */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                            <Box sx={{
                                p: 1.5,
                                bgcolor: '#fff',
                                borderRadius: '20px',
                                boxShadow: '0 8px 25px rgba(0,0,0,0.08)',
                                border: '1px solid rgba(0,0,0,0.04)',
                                position: 'relative',
                                display: 'inline-flex'
                            }}>
                                <QRCodeCanvas
                                    value={bookingInfo.qrUrl}
                                    size={180} // Reduced size
                                    level={"H"}
                                />
                            </Box>
                        </Box>

                        <Divider sx={{ mb: 2, opacity: 0.5 }} />

                        {/* Patient Name - Reduced size */}
                        <Typography variant="h4" sx={{
                            fontWeight: 800,
                            color: '#1a237e',
                            mb: 3,
                            textTransform: 'uppercase',
                            fontSize: { xs: '1.4rem', md: '2rem' }, // Much smaller as requested
                            lineHeight: 1.2
                        }}>
                            {bookingInfo.patientName}
                        </Typography>

                        {/* Info Grid - More compact */}
                        <Box sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            gap: { xs: 1.5, md: 3 },
                            flexWrap: 'wrap',
                            alignItems: 'stretch'
                        }}>
                            {/* Time */}
                            <Paper elevation={0} sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                p: 1.5,
                                borderRadius: 3,
                                bgcolor: 'rgba(33, 150, 243, 0.08)',
                                minWidth: '130px'
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5, color: '#1565c0' }}>
                                    <CalendarToday sx={{ fontSize: '1rem' }} />
                                    <Typography variant="caption" fontWeight={600} fontSize="0.8rem">Vaqt</Typography>
                                </Box>
                                <Typography variant="subtitle1" fontWeight={700} color="#0d47a1" lineHeight={1.2}>
                                    {formatDate(bookingInfo.startTime)}
                                </Typography>
                                <Typography variant="h6" fontWeight={700} color="#0d47a1" lineHeight={1.2}>
                                    {formatTime(bookingInfo.startTime)}
                                </Typography>
                            </Paper>

                            {/* Doctor */}
                            <Paper elevation={0} sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                p: 1.5,
                                borderRadius: 3,
                                bgcolor: 'rgba(0, 0, 0, 0.04)',
                                minWidth: '150px',
                                maxWidth: '280px'
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5, color: '#555' }}>
                                    <Person sx={{ fontSize: '1rem' }} />
                                    <Typography variant="caption" fontWeight={600} fontSize="0.8rem">Shifokor</Typography>
                                </Box>
                                <Typography variant="h6" fontWeight={600} color="#333" sx={{ lineHeight: 1.2, fontSize: '1.1rem' }}>
                                    {bookingInfo.doctorName}
                                </Typography>
                            </Paper>

                            {/* Price */}
                            <Paper elevation={0} sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                p: 1.5,
                                borderRadius: 3,
                                bgcolor: 'rgba(76, 175, 80, 0.08)',
                                minWidth: '130px'
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5, color: '#2e7d32' }}>
                                    <LocalAtm sx={{ fontSize: '1rem' }} />
                                    <Typography variant="caption" fontWeight={600} fontSize="0.8rem">Narx</Typography>
                                </Box>
                                <Typography variant="h5" sx={{ fontWeight: 800, color: '#1b5e20', mt: 0.5, fontSize: '1.4rem' }}>
                                    {bookingInfo.price?.toLocaleString()}
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 500 }}>
                                    so'm
                                </Typography>
                            </Paper>
                        </Box>

                    </Box>
                </GlassCard>
            )}
        </PageWrapper>
    );
}
