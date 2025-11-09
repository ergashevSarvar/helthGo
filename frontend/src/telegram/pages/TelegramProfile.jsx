// src/telegram/pages/TelegramProfile.jsx
import React, { useState, useEffect } from 'react';
import {
    Box, Typography, TextField, Button, Paper, Container, 
    FormControl, InputLabel, Select, MenuItem, Avatar, 
    Grid, Divider, Alert
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { styled } from '@mui/material/styles';
import api from '../../api/axios';
import { initTelegramWebApp, isTelegramWebApp } from '../../utils/telegram';

const ProfileContainer = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
    padding: theme.spacing(2),
}));

const ProfileCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    borderRadius: '16px',
    maxWidth: '600px',
    margin: '0 auto',
    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
}));

export default function TelegramProfile() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        middlename: '',
        phone: '',
        email: '',
        address: '',
        gender: '',
        birthDate: ''
    });

    useEffect(() => {
        // Initialize Telegram WebApp
        if (isTelegramWebApp()) {
            initTelegramWebApp();
        }

        // Load user data from localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            const user = JSON.parse(storedUserData);
            setUserData(user);
            setFormData({
                firstname: user.firstname || '',
                lastname: user.lastname || '',
                middlename: user.middlename || '',
                phone: user.phone || '',
                email: user.email || '',
                address: user.address || '',
                gender: user.gender || '',
                birthDate: user.birthDate || ''
            });
        }
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                toast.error('Token topilmadi. Qayta kiring.');
                navigate('/telegram/login');
                return;
            }

            // Update user profile
            const response = await api.put('/api/users/profile', formData, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // Update localStorage with new data
            localStorage.setItem('userData', JSON.stringify(response.data));
            localStorage.setItem('user', `${formData.firstname} ${formData.lastname}`);

            toast.success('Profil muvaffaqiyatli yangilandi!');
            
            // Redirect to dashboard after successful update
            setTimeout(() => {
                navigate('/telegram/dashboard');
            }, 1500);

        } catch (error) {
            console.error('Profile update error:', error);
            toast.error(error.response?.data?.message || 'Profil yangilashda xatolik');
        } finally {
            setLoading(false);
        }
    };

    const handleSkip = () => {
        navigate('/telegram/dashboard');
    };

    return (
        <ProfileContainer>
            <Container maxWidth="md">
                <ProfileCard elevation={3}>
                    <Box sx={{ textAlign: 'center', mb: 3 }}>
                        <Avatar 
                            sx={{ 
                                width: 80, 
                                height: 80, 
                                mx: 'auto', 
                                mb: 2,
                                bgcolor: 'primary.main',
                                fontSize: '2rem'
                            }}
                        >
                            👤
                        </Avatar>
                        <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
                            Foydalanuvchi ma'lumotlari
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            O'quv markaz tizimiga xush kelibsiz
                        </Typography>
                    </Box>

                    <Alert severity="info" sx={{ mb: 3 }}>
                        Ma'lumotlaringizni to'ldiring yoki keyinroq to'ldirish uchun "O'tkazib yuborish" tugmasini bosing
                    </Alert>

                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Familiya"
                                    name="lastname"
                                    value={formData.lastname}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Ism"
                                    name="firstname"
                                    value={formData.firstname}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Otasining ismi"
                                    name="middlename"
                                    value={formData.middlename}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Asosiy telefon raqam"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                    disabled // Phone comes from Telegram
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Qo'shimcha telefon raqam"
                                    name="phone1"
                                    value={formData.phone1 || ''}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Manzil"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                    multiline
                                    rows={2}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth variant="outlined">
                                    <InputLabel>Jinsi</InputLabel>
                                    <Select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleInputChange}
                                        label="Jinsi"
                                    >
                                        <MenuItem value="Ayol">Ayol</MenuItem>
                                        <MenuItem value="Erkak">Erkak</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Tug'ilgan Sana"
                                    name="birthDate"
                                    type="date"
                                    value={formData.birthDate}
                                    onChange={handleInputChange}
                                    variant="outlined"
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                />
                            </Grid>
                        </Grid>

                        <Divider sx={{ my: 3 }} />

                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                            <Button
                                variant="outlined"
                                size="large"
                                onClick={handleSkip}
                                sx={{ minWidth: '140px' }}
                            >
                                O'tkazib yuborish
                            </Button>
                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                disabled={loading}
                                sx={{ minWidth: '140px' }}
                            >
                                {loading ? 'Saqlanmoqda...' : 'Saqlash'}
                            </Button>
                        </Box>
                    </form>
                </ProfileCard>
            </Container>

            <ToastContainer 
                position="top-center" 
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </ProfileContainer>
    );
}
