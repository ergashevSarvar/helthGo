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
    backgroundImage: `linear-gradient(rgba(59, 7, 255, 0.35), rgba(59, 7, 255, 0.35)), url(${backgroundImage})`,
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
    width: '100%',
    margin: 0,
    [theme.breakpoints.down('md')]: {
        padding: theme.spacing(2),
    },
}));

const FormBox = styled(Box)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: theme.spacing(4),
    backgroundColor: '#fff',
    minHeight: { xs: 'auto', md: '100vh' },
    width: '100%',
    margin: 0,
    [theme.breakpoints.down('md')]: {
        padding: theme.spacing(3),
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
                minHeight: { xs: '100vh', md: '100vh' },
                height: { xs: 'auto', md: '100vh' },
                display: 'flex', 
                flexDirection: { xs: 'column', md: 'row' },
                margin: 0,
                padding: 0,
                overflow: { xs: 'auto', md: 'hidden' },
                overflowX: 'hidden',
                WebkitOverflowScrolling: 'touch',
            }}>
                {/* Left Hero */}
                <BackgroundBox flex={1}>
                    <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        mb: 4
                    }}>
                        <Box
                            component="img"
                            src={logoImage}
                            alt="Hadicha Medical Logo"
                            sx={{
                                width: { xs: '120px', sm: '150px', md: '180px' },
                                height: 'auto',
                                mb: 3,
                                filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))',
                                animation: 'fadeIn 0.8s ease-in',
                                '@keyframes fadeIn': {
                                    '0%': { opacity: 0, transform: 'translateY(-20px)' },
                                    '100%': { opacity: 1, transform: 'translateY(0)' }
                                }
                            }}
                        />
                        <Typography variant="h1" fontWeight="bold"
                                    sx={{ 
                                        fontSize: { xs: '2.2rem', sm: '3rem', md: '4rem' }, 
                                        lineHeight: 1.2,
                                        textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                                    }}>
                            Xush kelibsiz !
                        </Typography>
                        <Typography variant="h4" fontWeight="medium"
                                    sx={{ 
                                        fontSize: { xs: '1.4rem', sm: '1.8rem', md: '2rem' }, 
                                        mt: 1,
                                        textShadow: '1px 1px 2px rgba(0,0,0,0.3)'
                                    }}>
                            Hadicha Medical
                        </Typography>
                    </Box>
                    <Typography variant="caption"
                                sx={{ mt: 'auto', pt: { xs: 6, md: 10 }, fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                        © {new Date().getFullYear()} Hadicha Medical
                    </Typography>
                </BackgroundBox>

                {/* Right Form */}
                <FormBox flex={1} sx={{ maxWidth: { xs: '100%', md: '500px' }, overflow: 'auto' }}>
                    <Container maxWidth="sm" sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', pt: { xs: 4, md: 6 } }}>
                        <Box sx={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center',
                            mb: 4,
                            mt: { xs: 2, md: 0 }
                        }}>
                            <Box
                                component="img"
                                src={logoImage}
                                alt="Hadicha Medical Logo"
                                sx={{
                                    width: { xs: '80px', sm: '100px', md: '120px' },
                                    height: 'auto',
                                    mb: 2,
                                    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                                }}
                            />
                            <Typography variant="h4" fontWeight="bold" gutterBottom
                                        sx={{ fontSize: { xs: '1.8rem', md: '2.125rem' } }}>
                                Hadicha Medical
                            </Typography>
                            <Typography variant="h5" gutterBottom
                                        sx={{ fontSize: { xs: '1.4rem', md: '1.75rem' }, color: 'text.secondary' }}>
                                Xush kelibsiz!
                            </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary" gutterBottom
                                    sx={{ fontSize: { xs: '0.875rem', md: '1rem' }, lineHeight: 1.5 }}>
                            Tizimda profilingiz yo'qmi? <br />
                            <Link href="#" underline="none" color="primary">
                                Admin bilan bog'laning
                            </Link>
                        </Typography>

                        <Box component="form" onSubmit={handleSubmit} mt={4}>
                            <Stack spacing={3}>
                                <TextField
                                    fullWidth label="Login" variant="outlined" type="text"
                                    value={login} onChange={(e) => setLogin(e.target.value)}
                                    InputProps={{ style: { fontSize: '1rem' } }}
                                    required
                                />
                                <TextField
                                    fullWidth label="Parol" variant="outlined" type="password"
                                    value={password} onChange={(e) => setPassword(e.target.value)}
                                    InputProps={{ style: { fontSize: '1rem' } }}
                                    required
                                />
                                <Button
                                    fullWidth variant="contained" size="large" type="submit"
                                    disabled={loading}
                                    sx={{
                                        backgroundColor: '#000', color: '#fff', py: 1.8, fontSize: '1rem',
                                        '&:hover': { backgroundColor: '#333' },
                                    }}
                                >
                                    {loading ? 'Yuklanmoqda...' : 'Tizimga kirish'}
                                </Button>
                            </Stack>
                        </Box>

                        <Box textAlign="center" mt={2}>
                            <Link href="#" underline="none" color="primary" sx={{ fontSize: '0.9rem' }}>
                                Parolni unutdingizmi?
                            </Link>
                        </Box>
                    </Container>
                </FormBox>
            </Box>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}
