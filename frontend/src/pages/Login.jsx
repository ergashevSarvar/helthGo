// src/pages/Login.jsx
import React, { useState, useEffect } from 'react';
import {
    Box, Button, Container, TextField, Typography, Link, Stack
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import backgroundImage from '../assets/background.jpg';
import { styled } from '@mui/material/styles';
import api from '../api/axios';
import { getUrlParams, isTelegramWebApp } from '../utils/telegram';

const BackgroundBox = styled(Box)(({ theme }) => ({
    backgroundImage: `linear-gradient(rgba(59, 7, 255, 0.35), rgba(59, 7, 255, 0.35)), url(${backgroundImage})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing(4),
    textAlign: 'center',
    [theme.breakpoints.down('md')]: {
        minHeight: '40vh',
        padding: theme.spacing(3),
    },
}));

const FormBox = styled(Box)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: theme.spacing(4),
    backgroundColor: '#fff',
    [theme.breakpoints.down('md')]: {
        padding: theme.spacing(3),
        minHeight: '60vh',
    },
}));

export default function Login() {
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Check if this is a Telegram user and redirect to Telegram login
    useEffect(() => {
        const searchQuery = location.search || '';

        // Automatically redirect Telegram WebApp visitors to Telegram login flow
        if (isTelegramWebApp()) {
            navigate(`/telegram/login${searchQuery}`, { replace: true });
            return;
        }
        
        const urlParams = getUrlParams();
        
        // If we have Telegram parameters, redirect to Telegram login page
        if (urlParams.phone && urlParams.telegram_id) {
            navigate(`/telegram/login?phone=${urlParams.phone}&telegram_id=${urlParams.telegram_id}`, { replace: true });
        }
    }, [location.search, navigate]);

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
            <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
                {/* Left Hero */}
                <BackgroundBox flex={1}>
                    <Typography variant="h1" fontWeight="bold"
                                sx={{ fontSize: { xs: '2.2rem', sm: '3rem', md: '4rem' }, lineHeight: 1.2 }}>
                        Xush kelibsiz
                    </Typography>
                    <Typography variant="h4" fontWeight="medium"
                                sx={{ fontSize: { xs: '1.4rem', sm: '1.8rem', md: '2rem' }, mt: 1 }}>
                        O'quv Markaz
                    </Typography>
                    <Typography variant="caption"
                                sx={{ mt: 'auto', pt: { xs: 6, md: 10 }, fontSize: { xs: '0.75rem', md: '0.875rem' } }}>
                        © 2025 O'quv Markaz
                    </Typography>
                </BackgroundBox>

                {/* Right Form */}
                <FormBox flex={1} maxWidth={{ xs: '100%', md: 500 }}>
                    <Container maxWidth="sm">
                        <Typography variant="h4" fontWeight="bold" gutterBottom
                                    sx={{ fontSize: { xs: '1.8rem', md: '2.125rem' } }}>
                            O'quv Markaz
                        </Typography>
                        <Typography variant="h5" gutterBottom
                                    sx={{ fontSize: { xs: '1.4rem', md: '1.75rem' } }}>
                            Xush kelibsiz!
                        </Typography>
                        <Typography variant="body2" color="text.secondary" gutterBottom
                                    sx={{ fontSize: { xs: '0.875rem', md: '1rem' }, lineHeight: 1.5 }}>
                            Tizimda profilingiz yo'qmi? <br />
                            <Link href="#" underline="none" color="primary">
                                O'quv markaz menejeri bilan bog'laning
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
