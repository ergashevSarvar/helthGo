// src/pages/Login.jsx
import React, { useState, useEffect } from 'react';
import {
    Box, Button, Container, TextField, Typography, Link, Stack
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import backgroundImage from '../assets/background.jpg';
import logoImage from '../assets/logo_main.png';
import { styled } from '@mui/material/styles';
import api from '../api/axios';
import { getUrlParams, isTelegramWebApp, isTelegramBotUser } from '../utils/telegram';
import { setFavicon } from '../utils/favicon';

const BackgroundBox = styled(Box)(({ theme }) => ({
    background: `linear-gradient(135deg, rgba(102, 126, 234, 0.9) 0%, rgba(118, 75, 162, 0.9) 100%), url(${backgroundImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing(4),
    textAlign: 'center',
    minHeight: { xs: '50vh', md: '100vh' },
    height: { xs: '50vh', md: '100vh' },
    width: '100%',
    margin: 0,
    position: 'relative',
    overflow: 'hidden',
    borderRadius: { xs: '0', md: '24px' },
    marginRight: { xs: 0, md: theme.spacing(2) },
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.15) 0%, transparent 50%)',
        pointerEvents: 'none',
    },
    '&::after': {
        content: '""',
        position: 'absolute',
        top: '-50%',
        right: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    [theme.breakpoints.down('md')]: {
        padding: theme.spacing(2),
        borderRadius: '0',
        marginRight: 0,
    },
}));

const FormBox = styled(Box)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: theme.spacing(4),
    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    minHeight: { xs: 'auto', md: '100vh' },
    width: '100%',
    margin: 0,
    position: 'relative',
    overflow: 'hidden',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: '-50%',
        right: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    [theme.breakpoints.down('md')]: {
        padding: theme.spacing(3),
    },
}));

const GlassCard = styled(Box)(({ theme }) => ({
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    borderRadius: '24px',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.05)',
    padding: theme.spacing(4),
    position: 'relative',
    zIndex: 1,
    transition: 'all 0.3s ease',
    '&:hover': {
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15), 0 4px 12px rgba(0, 0, 0, 0.08)',
        transform: 'translateY(-2px)',
    },
    [theme.breakpoints.down('md')]: {
        padding: theme.spacing(3),
        borderRadius: '20px',
    },
}));

const GlassButton = styled(Button)(({ theme }) => ({
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: '#fff',
    padding: theme.spacing(1.5, 3),
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: 600,
    textTransform: 'none',
    boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)',
    transition: 'all 0.3s ease',
    '&:hover': {
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        boxShadow: '0 6px 24px rgba(99, 102, 241, 0.5)',
        transform: 'translateY(-2px)',
    },
    '&:disabled': {
        background: 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)',
        boxShadow: 'none',
        color: 'rgba(255, 255, 255, 0.7)',
    },
}));

const GlassTextField = styled(TextField)(({ theme }) => ({
    '& .MuiOutlinedInput-root': {
        background: 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(10px)',
        borderRadius: '12px',
        transition: 'all 0.3s ease',
        '&:hover': {
            background: 'rgba(255, 255, 255, 0.95)',
        },
        '&.Mui-focused': {
            background: 'rgba(255, 255, 255, 1)',
            boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)',
        },
        '& fieldset': {
            borderColor: 'rgba(0, 0, 0, 0.1)',
            borderWidth: '1px',
        },
        '&:hover fieldset': {
            borderColor: 'rgba(99, 102, 241, 0.3)',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#6366f1',
            borderWidth: '2px',
        },
        '& input': {
            color: '#2c3e50',
        },
    },
    '& .MuiInputLabel-root': {
        color: 'rgba(0, 0, 0, 0.6)',
        '&.Mui-focused': {
            color: '#6366f1',
        },
    },
}));

export default function Login() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Remove body margins and scrollbars for login page (only on desktop)
    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');
        
        // Check if mobile device (screen width < 960px)
        const isMobile = window.innerWidth < 960;
        
        document.body.style.margin = '0';
        document.body.style.padding = '0';
        document.documentElement.style.margin = '0';
        document.documentElement.style.padding = '0';
        
        // Only hide overflow on desktop (large screens)
        // On mobile, allow scrolling
        if (!isMobile) {
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
            document.documentElement.style.overflow = 'auto';
        }
        
        // Handle window resize
        const handleResize = () => {
            const isMobileNow = window.innerWidth < 960;
            if (!isMobileNow) {
                document.body.style.overflow = 'hidden';
                document.documentElement.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = 'auto';
                document.documentElement.style.overflow = 'auto';
            }
        };
        
        window.addEventListener('resize', handleResize);
        
        // Cleanup on unmount
        return () => {
            document.body.style.margin = '';
            document.body.style.padding = '';
            document.body.style.overflow = '';
            document.documentElement.style.margin = '';
            document.documentElement.style.padding = '';
            document.documentElement.style.overflow = '';
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    // Check if this is a Telegram WebApp user and redirect accordingly
    useEffect(() => {
        const searchQuery = location.search || '';

        // Only redirect to Telegram login if this is actually a Telegram WebApp
        if (isTelegramWebApp()) {
            navigate(`/telegram/login${searchQuery}`, { replace: true });
            return;
        }
        
        // For regular web users, only handle Telegram auto-login if they came from Telegram bot
        if (isTelegramBotUser()) {
            const urlParams = getUrlParams();
            handleTelegramAutoLogin(urlParams.phone, urlParams.telegram_id);
        }
    }, [location.search, navigate]);

    const handleTelegramAutoLogin = async (phone, telegramId) => {
        setLoading(true);
        try {
            // Authenticate with backend using Telegram login endpoint
            const res = await api.post('/api/auth/telegram-login', {
                phone: phone,
                telegramId: telegramId,
                firstName: '',
                lastName: ''
            });
            
            // Store token and user data
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', res.data.fullName || 'User');
            localStorage.setItem('telegramUser', 'true');
            
            if (res.data.user) {
                localStorage.setItem('userData', JSON.stringify(res.data.user));
                // Custom event yuborish - ThemeContext'ga signal
                window.dispatchEvent(new Event('userDataUpdated'));
            }
            
            console.log('Telegram auto-login successful:', res.data);
            toast.success('Muvaffaqiyatli kirish!');
            
            // Redirect to dashboard
            navigate('/dashboard');
        } catch (err) {
            console.error('Telegram auto-login error:', err);
            toast.error(err.response?.data?.message || 'Avtomatik kirish xato');
            // If auto-login fails, redirect to telegram login page for manual handling
            navigate(`/telegram/login?phone=${phone}&telegram_id=${telegramId}`, { replace: true });
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Send PLAIN password – backend handles hashing/comparison
            const res = await api.post('/api/auth/login', {
                login,
                password,  // Plain text, e.g., "1"
                middlename: '',  // If required
                passportNo: ''   // If required
            });
            
            // Store token
            localStorage.setItem('token', res.data.token);
            
            // Store user first name for quick access
            localStorage.setItem('user', res.data.fullName || res.data.firstName || 'User');
            
            // Store full user data for dashboard
            if (res.data.user) {
                localStorage.setItem('userData', JSON.stringify(res.data.user));
                // Custom event yuborish - ThemeContext'ga signal
                window.dispatchEvent(new Event('userDataUpdated'));
            }
            
            console.log(res.data);
            toast.success('Muvaffaqiyatli kirish!');
            // Regular web users always go to main dashboard, not Telegram dashboard
            navigate('/dashboard');
        } catch (err) {
            console.error('Login error:', err);  // Add for debug
            toast.error(err.response?.data?.message || 'Login yoki parol xato');
        } finally {
            setLoading(false);
        }
    };


    return (
        <>
            <Box sx={{ 
                minHeight: '100vh',
                height: '100vh',
                maxHeight: '100vh',
                display: 'flex', 
                flexDirection: { xs: 'column', md: 'row' },
                margin: 0,
                padding: { xs: 0, md: 2 },
                overflow: 'hidden',
                WebkitOverflowScrolling: 'touch',
                background: { xs: '#f8fafc', md: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)' },
            }}>
                {/* Left Hero */}
                <BackgroundBox flex={1}>
                    <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        mb: 4,
                        position: 'relative',
                        zIndex: 1,
                    }}>
                        <Typography variant="h1" fontWeight="bold"
                                    sx={{ 
                                        fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.5rem' }, 
                                        lineHeight: 1.2,
                                        textShadow: '0 4px 20px rgba(0,0,0,0.3)',
                                        mb: 1,
                                        background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        backgroundClip: 'text',
                                    }}>
                            Xush kelibsiz!
                        </Typography>
                        <Typography variant="h4" fontWeight="medium"
                                    sx={{ 
                                        fontSize: { xs: '1.5rem', sm: '2rem', md: '2.5rem' }, 
                                        mt: 1,
                                        textShadow: '0 2px 10px rgba(0,0,0,0.2)',
                                        opacity: 0.95,
                                    }}>
                            Hadicha Medical
                        </Typography>
                        <Typography variant="body1"
                                    sx={{ 
                                        mt: 2,
                                        fontSize: { xs: '1rem', md: '1.125rem' },
                                        opacity: 0.9,
                                        maxWidth: '500px',
                                        px: 2,
                                    }}>
                            Tibbiy xizmatlar uchun professional platforma
                        </Typography>
                    </Box>
                    <Typography variant="caption"
                                sx={{ 
                                    mt: 'auto', 
                                    pt: { xs: 6, md: 10 }, 
                                    fontSize: { xs: '0.75rem', md: '0.875rem' },
                                    opacity: 0.8,
                                    position: 'relative',
                                    zIndex: 1,
                                }}>
                        © {new Date().getFullYear()} Hadicha Medical. Barcha huquqlar himoyalangan.
                    </Typography>
                </BackgroundBox>

                {/* Right Form */}
                <FormBox flex={1} sx={{ 
                    maxWidth: { xs: '100%', md: '600px' }, 
                    overflow: 'hidden',
                    height: { xs: '50vh', md: '100%' },
                    maxHeight: { xs: '50vh', md: '100%' },
                }}>
                    <Container maxWidth="sm" sx={{ 
                        height: '100%', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'center', 
                        pt: { xs: 4, md: 0 }, 
                        pb: { xs: 4, md: 0 },
                        overflow: 'hidden',
                    }}>
                        <GlassCard>
                            <Box sx={{ 
                                display: 'flex', 
                                flexDirection: 'column', 
                                alignItems: 'center',
                                mb: 4,
                            }}>
                                <Box
                                    component="img"
                                    src={logoImage}
                                    alt="Hadicha Medical Logo"
                                    sx={{
                                        width: { xs: '90px', sm: '110px', md: '130px' },
                                        height: 'auto',
                                        mb: 2,
                                        filter: 'drop-shadow(0 4px 12px rgba(99, 102, 241, 0.2))',
                                    }}
                                />
                                <Typography variant="h4" fontWeight="bold" gutterBottom
                                            sx={{ 
                                                fontSize: { xs: '1.75rem', md: '2.25rem' },
                                                background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                                WebkitBackgroundClip: 'text',
                                                WebkitTextFillColor: 'transparent',
                                                backgroundClip: 'text',
                                            }}>
                                    Hadicha Medical
                                </Typography>
                                <Typography variant="h6" gutterBottom
                                            sx={{ 
                                                fontSize: { xs: '1.1rem', md: '1.25rem' }, 
                                                color: 'text.secondary',
                                                fontWeight: 400,
                                            }}>
                                    Tizimga kirish
                                </Typography>
                            </Box>

                            <Box component="form" onSubmit={handleSubmit}>
                                <Stack spacing={2.5}>
                                    <GlassTextField
                                        fullWidth 
                                        label="Login" 
                                        variant="outlined" 
                                        type="text"
                                        value={login} 
                                        onChange={(e) => setLogin(e.target.value)}
                                        InputProps={{ 
                                            style: { 
                                                fontSize: '1rem',
                                                padding: '12px 16px',
                                            } 
                                        }}
                                        InputLabelProps={{
                                            style: {
                                                fontSize: '0.95rem',
                                            }
                                        }}
                                        required
                                    />
                                    <GlassTextField
                                        fullWidth 
                                        label="Parol" 
                                        variant="outlined" 
                                        type="password"
                                        value={password} 
                                        onChange={(e) => setPassword(e.target.value)}
                                        InputProps={{ 
                                            style: { 
                                                fontSize: '1rem',
                                                padding: '12px 16px',
                                            } 
                                        }}
                                        InputLabelProps={{
                                            style: {
                                                fontSize: '0.95rem',
                                            }
                                        }}
                                        required
                                    />
                                    <Box sx={{ pt: 1 }}>
                                        <GlassButton
                                            fullWidth 
                                            variant="contained" 
                                            size="large" 
                                            type="submit"
                                            disabled={loading}
                                        >
                                            {loading ? 'Yuklanmoqda...' : 'Tizimga kirish'}
                                        </GlassButton>
                                    </Box>
                                </Stack>
                            </Box>

                            <Box sx={{ mt: 3, textAlign: 'center' }}>
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.875rem', mb: 1 }}>
                                    Tizimda profilingiz yo'qmi?
                                </Typography>
                                <Link 
                                    href="#" 
                                    underline="none" 
                                    sx={{ 
                                        fontSize: '0.9rem',
                                        color: '#6366f1',
                                        fontWeight: 500,
                                        '&:hover': {
                                            color: '#4f46e5',
                                            textDecoration: 'underline',
                                        },
                                    }}
                                >
                                    Admin bilan bog'laning
                                </Link>
                            </Box>

                            <Box textAlign="center" mt={3}>
                                <Link 
                                    href="#" 
                                    underline="none" 
                                    sx={{ 
                                        fontSize: '0.875rem',
                                        color: 'text.secondary',
                                        '&:hover': {
                                            color: '#6366f1',
                                            textDecoration: 'underline',
                                        },
                                    }}
                                >
                                    Parolni unutdingizmi?
                                </Link>
                            </Box>
                        </GlassCard>
                    </Container>
                </FormBox>
            </Box>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}
