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
import { useTranslation } from 'react-i18next';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import { getTelegramLang } from '../utils/language';
import useSwipeNavigation from '../hooks/useSwipeNavigation';
import useTelegramBackButton from '../hooks/useTelegramBackButton';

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

const languageCopy = {
    uz: {
        title: "Фойдаланувчи маълумотлари",
        lastname: "Фамилия",
        firstname: "Исм",
        middlename: "Отасининг исми",
        mainPhone: "Асосий телефон рақам",
        extraPhone: "Қўшимча телефон рақам",
        gender: "Жинси",
        birthDate: "Туғилган сана",
        birthPlaceholder: "КК / ОО / ЙЙЙЙ",
        genderOptions: {
            female: "Аёл",
            male: "Эркак",
        },
        save: "Сақлаш",
        saving: "Сақланмоқда...",
        toggleLabel: "Тилни ўзгартириш",
        success: "Профиль муваффақиятли янгиланди!",
        tokenError: "Токен топилмади. Илтимос, қайта кириң.",
        error: "Профиль янгиланишида хатолик",
    },
    ru: {
        title: "Данные пользователя",
        lastname: "Фамилия",
        firstname: "Имя",
        middlename: "Отчество",
        mainPhone: "Основной номер телефона",
        extraPhone: "Дополнительный номер телефона",
        gender: "Пол",
        birthDate: "Дата рождения",
        birthPlaceholder: "ДД / ММ / ГГГГ",
        genderOptions: {
            female: "Женщина",
            male: "Мужчина",
        },
        save: "Сохранить",
        saving: "Сохраняем...",
        toggleLabel: "Сменить язык",
        success: "Профиль успешно обновлён!",
        tokenError: "Токен не найден. Войдите снова.",
        error: "Ошибка при обновлении профиля",
    },
};

export default function TelegramProfile() {
    const navigate = useNavigate();
    const { i18n } = useTranslation();
    const lang = getTelegramLang(i18n.language);
    const copy = languageCopy[lang];
    useSwipeNavigation();
    useTelegramBackButton(() => navigate(-1), [navigate]);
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
                toast.error(copy.tokenError);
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

            toast.success(copy.success);
            setTimeout(() => {
                navigate('/telegram/dashboard');
            }, 1200);
        } catch (error) {
            console.error('Profile update error:', error);
            toast.error(error.response?.data?.message || copy.error);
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
                        {copy.title}
                    </Typography>
                </Stack>
                <TelegramLanguageToggle ariaLabel={copy.toggleLabel} />
            </Box>

            <form onSubmit={handleSubmit}>
                <FieldLabel>{copy.lastname}</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>{copy.firstname}</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>{copy.middlename}</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="middlename"
                        value={formData.middlename}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>{copy.mainPhone}</FieldLabel>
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

                <FieldLabel>{copy.extraPhone}</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="phone1"
                        value={formData.phone1}
                        onChange={handleInputChange}
                    />
                </InputShell>

                <FieldLabel>{copy.gender}</FieldLabel>
                <InputShell>
                    <FormControl fullWidth variant="standard">
                        <InputLabel shrink={false} sx={{ display: 'none' }}>
                            {copy.gender}
                        </InputLabel>
                        <Select
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            disableUnderline
                        >
                            <MenuItem value="Ayol">{copy.genderOptions.female}</MenuItem>
                            <MenuItem value="Erkak">{copy.genderOptions.male}</MenuItem>
                        </Select>
                    </FormControl>
                </InputShell>

                <FieldLabel>{copy.birthDate}</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="birthDate"
                        placeholder={copy.birthPlaceholder}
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
                        {loading ? copy.saving : copy.save}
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
