import React, { useState } from 'react';
import {
    Box,
    Button,
    Container,
    Typography,
    TextField,
    Paper,
    InputAdornment,
    CircularProgress
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import PersonIcon from '@mui/icons-material/Person';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function Register() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // Read the theme preference set by the Landing Page
    const isDarkMode = localStorage.getItem('guestTheme') === 'dark';
    const lang = localStorage.getItem('guestLang') || 'uz';

    const tDict = {
        uz: {
            back: "Bosh sahifaga qaytish",
            title: "Ro'yxatdan o'tish",
            desc: "Klinikangiz ma'lumotlarini kiriting va tizimdan foydalanishni boshlang.",
            clinicName: "Klinika nomi (Yuridik nom)",
            address: "Manzil",
            phone: "Telefon raqami",
            adminName: "Boshqaruvchi F.I.O",
            submitBtn: "Klinikani Ro'yxatdan O'tkazish",
            success: "Klinika muvaffaqiyatli ro'yxatdan o'tdi!",
            error: "Ro'yxatdan o'tishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring."
        },
        ru: {
            back: "Вернуться на главную",
            title: "Регистрация клиники",
            desc: "Введите данные вашей клиники, чтобы начать использовать систему.",
            clinicName: "Название клиники (Юр. лицо)",
            address: "Адрес",
            phone: "Номер телефона",
            adminName: "Ф.И.О. руководителя",
            submitBtn: "Зарегистрировать клинику",
            success: "Клиника успешно зарегистрирована!",
            error: "Произошла ошибка при регистрации. Пожалуйста, попробуйте еще раз."
        }
    };
    const t = tDict[lang];

    const [formData, setFormData] = useState({
        clinicName: '',
        address: '',
        phone: '',
        adminName: '',
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // In a real application, replace this with the actual backend API call.
            // E.g., const res = await axios.post('http://localhost:8080/api/v1/auth/register-clinic', formData);
            const res = await fetch('http://localhost:8080/api/v1/auth/register-clinic', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!res.ok) {
                throw new Error('Registration failed');
            }

            toast.success(t.success);
            navigate('/login');
        } catch (error) {
            console.error(error);
            toast.error(t.error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: isDarkMode ? 'linear-gradient(135deg, #0B0F19 0%, #1A2035 100%)' : 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)',
            p: 2
        }}>
            <Container maxWidth="sm">
                <Paper elevation={isDarkMode ? 24 : 4} sx={{
                    p: { xs: 4, md: 6 },
                    borderRadius: 4,
                    background: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.9)',
                    backdropFilter: 'blur(20px)',
                    border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)',
                    color: isDarkMode ? 'white' : '#1E293B'
                }}>
                    <Button
                        startIcon={<ArrowBackIcon />}
                        onClick={() => navigate('/')}
                        sx={{ color: isDarkMode ? 'rgba(255,255,255,0.7)' : 'rgba(30,41,59,0.7)', mb: 4, textTransform: 'none' }}
                    >
                        {t.back}
                    </Button>

                    <Box sx={{ textAlign: 'center', mb: 5 }}>
                        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: isDarkMode ? '#00C6FF' : '#0072FF' }}>
                            {t.title}
                        </Typography>
                        <Typography variant="body1" sx={{ color: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(30,41,59,0.7)' }}>
                            {t.desc}
                        </Typography>
                    </Box>

                    <form onSubmit={handleSubmit}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

                            <TextField
                                fullWidth
                                required
                                variant="outlined"
                                label={t.clinicName}
                                name="clinicName"
                                value={formData.clinicName}
                                onChange={handleChange}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LocalHospitalIcon sx={{ color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }} />
                                        </InputAdornment>
                                    ),
                                    sx: { color: isDarkMode ? 'white' : '#1E293B' }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        '& fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' },
                                        '&:hover fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.3)' },
                                        '&.Mui-focused fieldset': { borderColor: isDarkMode ? '#00C6FF' : '#0072FF' },
                                    },
                                    '& .MuiInputLabel-root': { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' },
                                    '& .MuiInputLabel-root.Mui-focused': { color: isDarkMode ? '#00C6FF' : '#0072FF' }
                                }}
                            />

                            <TextField
                                fullWidth
                                required
                                variant="outlined"
                                label={t.address}
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LocationOnIcon sx={{ color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }} />
                                        </InputAdornment>
                                    ),
                                    sx: { color: isDarkMode ? 'white' : '#1E293B' }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        '& fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' },
                                        '&:hover fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.3)' },
                                        '&.Mui-focused fieldset': { borderColor: isDarkMode ? '#00C6FF' : '#0072FF' },
                                    },
                                    '& .MuiInputLabel-root': { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' },
                                    '& .MuiInputLabel-root.Mui-focused': { color: isDarkMode ? '#00C6FF' : '#0072FF' }
                                }}
                            />

                            <TextField
                                fullWidth
                                required
                                variant="outlined"
                                label={t.phone}
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="+998 90 123 45 67"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PhoneIcon sx={{ color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }} />
                                        </InputAdornment>
                                    ),
                                    sx: { color: isDarkMode ? 'white' : '#1E293B' }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        '& fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' },
                                        '&:hover fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.3)' },
                                        '&.Mui-focused fieldset': { borderColor: isDarkMode ? '#00C6FF' : '#0072FF' },
                                    },
                                    '& .MuiInputLabel-root': { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' },
                                    '& .MuiInputLabel-root.Mui-focused': { color: isDarkMode ? '#00C6FF' : '#0072FF' }
                                }}
                            />

                            <TextField
                                fullWidth
                                required
                                variant="outlined"
                                label={t.adminName}
                                name="adminName"
                                value={formData.adminName}
                                onChange={handleChange}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PersonIcon sx={{ color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.4)' }} />
                                        </InputAdornment>
                                    ),
                                    sx: { color: isDarkMode ? 'white' : '#1E293B' }
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        '& fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' },
                                        '&:hover fieldset': { borderColor: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.3)' },
                                        '&.Mui-focused fieldset': { borderColor: isDarkMode ? '#00C6FF' : '#0072FF' },
                                    },
                                    '& .MuiInputLabel-root': { color: isDarkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' },
                                    '& .MuiInputLabel-root.Mui-focused': { color: isDarkMode ? '#00C6FF' : '#0072FF' }
                                }}
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                disabled={loading}
                                sx={{
                                    mt: 2,
                                    py: 1.5,
                                    borderRadius: '30px',
                                    fontSize: '1.1rem',
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)',
                                    boxShadow: '0 10px 20px rgba(0, 114, 255, 0.3)',
                                    transition: 'all 0.3s',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 15px 25px rgba(0, 114, 255, 0.4)',
                                    },
                                    '&:disabled': {
                                        background: 'rgba(255,255,255,0.1)',
                                        color: 'rgba(255,255,255,0.3)'
                                    }
                                }}
                            >
                                {loading ? <CircularProgress size={26} color="inherit" /> : t.submitBtn}
                            </Button>
                        </Box>
                    </form>
                </Paper>
            </Container>
        </Box>
    );
}
