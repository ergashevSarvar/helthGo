// src/telegram/pages/TelegramProfile.jsx
import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from '../../api/axios';
import { initTelegramWebApp, isTelegramWebApp } from '../../utils/telegram';
import { UzbekistanFlag } from '../../components/LanguageSwitcher';
import TelegramCloseButton from '../components/TelegramCloseButton';
import useSwipeNavigation from '../hooks/useSwipeNavigation';

const Page = styled(Box)(({ theme }) => ({
    minHeight: '100vh',
    backgroundColor: '#ffffff',
    padding: theme.spacing(2.5, 2.5, 4),
    fontFamily: "'Inter', 'Poppins', system-ui, -apple-system, sans-serif",
    color: '#111827',
    maxWidth: 430,
    margin: '0 auto',
}));

const FieldLabel = styled(Typography)({
    fontWeight: 700,
    fontSize: '1rem',
    marginBottom: 4,
    color: '#000000',
});

const InputShell = styled(Box)({
    borderRadius: 22,
    backgroundColor: '#eef3ff',
    padding: '10px 16px',
    marginBottom: 16,
});

const FilledTextField = styled(TextField)({
    '& .MuiInputBase-root': {
        backgroundColor: 'transparent',
        padding: 0,
    },
    '& .MuiInputBase-input': {
        padding: 0,
        fontSize: '0.98rem',
    },
    '& .MuiInput-underline:before, & .MuiInput-underline:after': {
        borderBottom: 'none',
    },
    '& .MuiInputLabel-root': {
        display: 'none',
    },
});

export default function TelegramProfile() {
    const navigate = useNavigate();
    useSwipeNavigation();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        middlename: '',
        phone: '',
        email: '',
        address: '',
        gender: '',
        birthDate: '',
        phone1: '',
    });

    useEffect(() => {
        if (isTelegramWebApp()) {
            initTelegramWebApp();
        }

        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            const user = JSON.parse(storedUserData);
            setFormData((prev) => ({
                ...prev,
                firstname: user.firstname || '',
                lastname: user.lastname || '',
                middlename: user.middlename || '',
                phone: user.phone || '',
                email: user.email || '',
                address: user.address || '',
                gender: user.gender || '',
                birthDate: user.birthDate || '',
            }));
        }
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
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

            const response = await api.put('/api/users/profile', formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            localStorage.setItem('userData', JSON.stringify(response.data));
            localStorage.setItem(
                'user',
                `${formData.firstname || ''} ${formData.lastname || ''}`.trim()
            );

            toast.success('Profil muvaffaqiyatli yangilandi!');
            setTimeout(() => {
                navigate('/telegram/dashboard');
            }, 1200);
        } catch (error) {
            console.error('Profile update error:', error);
            toast.error(error.response?.data?.message || 'Profil yangilashda xatolik');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Page>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 3,
                    gap: 1,
                }}
            >
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton
                        size="small"
                        onClick={() => navigate(-1)}
                        sx={{ color: '#2563eb' }}
                    >
                        <ArrowBackIosNewRoundedIcon />
                    </IconButton>
                    <Typography
                        fontWeight={800}
                        fontSize="1.3rem"
                        color="#2563eb"
                        textAlign="center"
                    >
                        Foydalanuvchi ma'lumotlari
                    </Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ display: 'flex' }}>
                        <UzbekistanFlag />
                    </Box>
                    <TelegramCloseButton size="small" />
                </Stack>
            </Box>

            <form onSubmit={handleSubmit}>
                <FieldLabel>Familiya</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>Ism</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>Otasining ismi</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="middlename"
                        value={formData.middlename}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>Asosiy telefon raqam</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        disabled
                    />
                </InputShell>

                <FieldLabel>Qo'shimcha telefon raqam</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="phone1"
                        value={formData.phone1}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>Jinsi</FieldLabel>
                <InputShell>
                    <FormControl fullWidth variant="standard">
                        <InputLabel shrink={false} sx={{ display: 'none' }}>
                            Jinsi
                        </InputLabel>
                        <Select
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            disableUnderline
                        >
                            <MenuItem value="Ayol">Ayol</MenuItem>
                            <MenuItem value="Erkak">Erkak</MenuItem>
                        </Select>
                    </FormControl>
                </InputShell>

                <FieldLabel>Tug'ilgan Sana</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="birthDate"
                        placeholder="DD / MM / YYY"
                        value={formData.birthDate}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <Box sx={{ mt: 4 }}>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={loading}
                        sx={{
                            borderRadius: 50,
                            paddingY: 1.6,
                            fontWeight: 800,
                            textTransform: 'none',
                            fontSize: '1rem',
                            background: 'linear-gradient(120deg, #2e5bff 0%, #0d6efd 100%)',
                            boxShadow: '0 18px 36px rgba(13,110,253,0.32)',
                        }}
                    >
                        {loading ? 'Saqlanmoqda...' : 'Saqlash'}
                    </Button>
                </Box>
            </form>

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
        </Page>
    );
}
