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
    const [timeLeft, setTimeLeft] = useState(60); // 60s countdown

    // Reset timer when bookingInfo changes
    useEffect(() => {
        if (bookingInfo) {
            setTimeLeft(60);
        }
    }, [bookingInfo]);

    // Countdown Logic
    useEffect(() => {
        if (!bookingInfo || timeLeft <= 0) return;

        const timerId = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerId);
                    setBookingInfo(null); // Close when timer hits 0
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerId);
    }, [bookingInfo, timeLeft]);

    // Persistent WebSocket connection
    useEffect(() => {
        const socketParams = {
            t: localStorage.getItem('token')
        };
        const queryString = new URLSearchParams(socketParams).toString();
        const baseURL = api.defaults.baseURL || window.location.origin;
        const socketUrl = `${baseURL}/ws?${queryString}`;

        const client = new Client({
            webSocketFactory: () => new SockJS(socketUrl, null, {
                transports: ['websocket', 'xhr-streaming', 'xhr-polling']
            }),
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('InfoDisplay connected to WebSocket');

                // Subscribe to QR Broadcasts
                client.subscribe('/topic/display-qr', (message) => {
                    if (message.body) {
                        try {
                            const payload = JSON.parse(message.body);
                            if (payload.type === 'SHOW_BOOKING_QR' && payload.data) {
                                console.log("Received QR Broadcast:", payload.data);
                                setBookingInfo(payload.data);
                                setTimeLeft(60); // Reset timer to 60 seconds
                            }
                        } catch (e) {
                            console.error("Error parsing QR message", e);
                        }
                    }
                });

                // Subscribe to Payment Updates
                client.subscribe('/topic/bookings', (message) => {
                    if (message.body) {
                        try {
                            const payload = JSON.parse(message.body);
                            console.log("Payment Update Received:", payload);

                            // We need to access the LATEST bookingInfo here. 
                            // Since this is a closure, we might need a ref or functional state update, 
                            // but simply checking inside setBookingInfo callback is safer if we want to be reactive.

                            setBookingInfo(currentInfo => {
                                if (!currentInfo) return null; // No booking displayed, nothing to close

                                const isSameBooking = String(payload.bookingId) === String(currentInfo.id);
                                const isPaid = Number(payload.statusPayment) === 1;

                                if (isSameBooking && isPaid) {
                                    console.log(`Payment confirmed for booking ${payload.bookingId}. Closing display.`);
                                    return null; // Close the display
                                }
                                return currentInfo; // Keep displaying
                            });

                        } catch (e) {
                            console.error("Error parsing Payment message", e);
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
    }, []); // Run once on mount

    // Backup Polling: Check status every 3 seconds in case WS fails
    useEffect(() => {
        if (!bookingInfo) return;

        const checkStatus = async () => {
            try {
                const response = await api.post('/api/booking/getById', { id: bookingInfo.id });
                if (response.data && response.data.resultCode === 0 && response.data.data) {
                    const updatedBooking = response.data.data;
                    console.log("Polling status check:", updatedBooking.id, "Payment:", updatedBooking.statusPayment);

                    if (Number(updatedBooking.statusPayment) === 1) {
                        console.log("Polling: Payment confirmed. Closing display.");
                        setBookingInfo(null);
                    }
                }
            } catch (error) {
                console.error("Polling error:", error);
            }
        };

        const intervalId = setInterval(checkStatus, 3000);
        return () => clearInterval(intervalId);
    }, [bookingInfo]);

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
                                position: 'relative',
                                display: 'inline-flex',
                                p: '4px', // Space for the gradient border
                                borderRadius: '24px',
                                background: 'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)', // Gradient Border
                                boxShadow: '0 10px 30px -5px rgba(0, 114, 255, 0.4)', // Colored glow
                            }}>
                                <Box sx={{
                                    p: 2,
                                    bgcolor: '#fff',
                                    borderRadius: '21px', // Slightly less than outer
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}>
                                    <QRCodeCanvas
                                        value={bookingInfo.qrUrl}
                                        size={180}
                                        level={"H"}
                                    />
                                </Box>
                            </Box>
                        </Box>

                        {/* Countdown Timer */}
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                            <Chip
                                label={`To'lov uchun vaqt: ${timeLeft}s`}
                                color={timeLeft < 10 ? "error" : "primary"}
                                variant="outlined"
                                sx={{
                                    fontWeight: 'bold',
                                    fontSize: '0.9rem',
                                    borderColor: timeLeft < 10 ? '#ff1744' : '#0072FF',
                                    color: timeLeft < 10 ? '#ff1744' : '#0072FF',
                                    bgcolor: 'rgba(255,255,255,0.8)'
                                }}
                            />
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
                                <Typography variant="h6" fontWeight={700} color="#0d47a1" lineHeight={1.2} sx={{ whiteSpace: 'nowrap' }}>
                                    {formatDate(bookingInfo.startTime)} {formatTime(bookingInfo.startTime)}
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
                                    {(bookingInfo.priceElectron ?? bookingInfo.price_electron ?? 0).toLocaleString()}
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
