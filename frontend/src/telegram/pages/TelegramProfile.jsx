// src/telegram/pages/TelegramProfile.jsx
import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    FormControl,
    IconButton,
    MenuItem,
    Select,
    Stack,
    Typography,
    InputBase,
    FormHelperText,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import api from '../../api/axios';
import { useTranslation } from 'react-i18next';
import TelegramLanguageToggle from '../components/TelegramLanguageToggle';
import useSwipeNavigation from '../hooks/useSwipeNavigation';
import useTelegramBackButton from '../hooks/useTelegramBackButton';
import useTelegramViewport from '../hooks/useTelegramViewport';
import { getTelegramLang } from '../utils/language';
import { getTelegramInitData } from '../../utils/telegram';

const Page = styled(Box)(({ theme }) => ({
    minHeight: '100dvh',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    background: '#ffffff',
    padding: '24px 20px 110px',
    fontFamily: "'Inter', 'Poppins', system-ui, -apple-system, sans-serif",
    color: '#111827',
    maxWidth: 430,
    margin: '0 auto',
}));

const FieldLabel = styled(Typography)({
    fontWeight: 700,
    fontSize: '0.95rem',
    marginBottom: 8,
    color: '#374151', // Slightly softer black
    marginLeft: 4,
});

const InputShell = styled(Box, {
    shouldForwardProp: (prop) => prop !== 'error' && prop !== 'readOnly'
})(({ error, readOnly }) => ({
    borderRadius: 16,
    backgroundColor: readOnly ? '#f3f4f6' : '#f0f4ff', // Greyish if readonly, soft blue otherwise
    padding: '4px 16px',
    marginBottom: error ? 4 : 20,
    border: error ? '1.5px solid #ef4444' : '1.5px solid transparent',
    transition: 'all 0.2s ease-in-out',
    height: 54, // Unified height
    display: 'flex',
    alignItems: 'center',
    '&:focus-within': {
        border: error ? '1.5px solid #ef4444' : '1.5px solid #3b82f6',
        backgroundColor: readOnly ? '#f3f4f6' : '#ffffff',
        boxShadow: error ? '0 0 0 3px rgba(239, 68, 68, 0.1)' : '0 0 0 3px rgba(59, 130, 246, 0.1)',
    },
}));

const StyledInput = styled(InputBase)({
    width: '100%',
    '& .MuiInputBase-input': {
        fontSize: '1rem',
        fontWeight: 500,
        color: '#1f2937',
        '&::placeholder': {
            color: '#9ca3af',
            opacity: 1,
        },
    },
});

const ErrorText = styled(FormHelperText)({
    color: '#ef4444',
    fontSize: '0.75rem',
    fontWeight: 500,
    marginLeft: 12,
    marginBottom: 12,
});

const DatePickerInput = styled('input')({
    width: '100%',
    border: 'none',
    background: 'none',
    outline: 'none',
    fontSize: '1rem',
    fontWeight: 500,
    color: '#1f2937',
    fontFamily: 'inherit',
    appearance: 'none',
    '&::-webkit-calendar-picker-indicator': {
        filter: 'invert(37%) sepia(93%) saturate(747%) hue-rotate(190deg) brightness(95%) contrast(105%)', // Blue-ish icon
        cursor: 'pointer',
    },
});

const languageCopy = {
    uz: {
        title: "Фойдаланувчи маълумотлари",
        lastname: "Фамилия",
        firstname: "Исм",
        middlename: "Отасининг исми",
        mainPhone: "Асосий телефон рақам",
        extraPhone: "Қўшимча телефон рақам (ихтиёрий)",
        gender: "Жинси",
        birthDate: "Туғилган сана",
        genderOptions: {
            female: "Аёл",
            male: "Эркак",
        },
        save: "Сақлаш",
        saving: "Сақланмоқда...",
        success: "Профиль муваффақиятли янгиланди!",
        tokenError: "Токен топилмади. Илтимос, қайта киринг.",
        error: "Профиль янгиланишида хатолик",
        validation: {
            required: "Ушбу майдон тўлдирилиши шарт",
            phoneFormat: "+998 XX XXX XX XX форматида бўлиши керак"
        }
    },
    ru: {
        title: "Данные пользователя",
        lastname: "Фамилия",
        firstname: "Имя",
        middlename: "Отчество",
        mainPhone: "Основной номер телефона",
        extraPhone: "Доп. номер телефона (опционально)",
        gender: "Пол",
        birthDate: "Дата рождения",
        genderOptions: {
            female: "Женщина",
            male: "Мужчина",
        },
        save: "Сохранить",
        saving: "Сохраняем...",
        success: "Профиль успешно обновлён!",
        tokenError: "Токен не найден. Войдите снова.",
        error: "Ошибка при обновлении профиля",
        validation: {
            required: "Это поле обязательно для заполнения",
            phoneFormat: "Должен быть в формате +998 XX XXX XX XX"
        }
    },
};

export default function TelegramProfile() {
    const navigate = useNavigate();
    const location = useLocation();
    const { i18n } = useTranslation();
    const lang = getTelegramLang(i18n.language);
    const copy = languageCopy[lang];

    useSwipeNavigation();
    useTelegramBackButton(() => navigate(-1), [navigate]);
    useTelegramViewport();

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        middlename: '',
        phone: '',
        gender: '',
        birthDate: '',
        phone1: '',
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const storedUserData = localStorage.getItem('userData');
        const state = location.state || {};

        if (storedUserData) {
            const user = JSON.parse(storedUserData);

            // If profile is fully complete, skip to dashboard
            const hasLogin = user.login && user.login.trim();
            const hasFullName = user.firstname && user.firstname.trim() &&
                user.lastname && user.lastname.trim() &&
                user.middlename && user.middlename.trim();
            const hasBirthDate = user.birthDate || user.birth_date;

            if (hasLogin && hasFullName && hasBirthDate) {
                navigate('/telegram/dashboard');
                return;
            }

            let genderValue = user.gender || '';
            if (genderValue === 'M' || genderValue === 'm') genderValue = 'erkak';
            else if (genderValue === 'F' || genderValue === 'f') genderValue = 'ayol';

            setFormData({
                firstname: user.firstname || '',
                lastname: user.lastname || '',
                middlename: user.middlename || '',
                phone: user.phone || '',
                gender: genderValue,
                birthDate: user.birthDate || user.birth_date || '',
                phone1: user.phone1 || '',
            });
        } else if (state.phone && state.telegramId) {
            const phoneNorm = (state.phone || '').replace(/\D/g, '');
            const phoneDisplay = phoneNorm.startsWith('998') ? '+' + phoneNorm : (phoneNorm ? '+998' + phoneNorm : state.phone || '');
            setFormData(prev => ({
                ...prev,
                phone: phoneDisplay,
                firstname: state.firstName || '',
                lastname: state.lastName || '',
            }));
        }
    }, [navigate, location.state]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: null }));
        }

        if (['firstname', 'lastname', 'middlename'].includes(name)) {
            // Faqat lotin/kiril harflari, bo'sh joy va ' ` ‘ ’ belgilariga ruxsat beriladi
            if (value.length > 0 && !/^[a-zA-Zа-яА-ЯёЁ\s'`‘’]*$/.test(value)) return;
            const formatted = value.length > 0 ? value.charAt(0).toUpperCase() + value.slice(1) : value;
            setFormData(prev => ({ ...prev, [name]: formatted }));
            return;
        }

        if (name === 'phone1') {
            let clean = value.replace(/[^0-9+]/g, '');
            if (clean.length > 0 && !clean.startsWith('+')) clean = '+' + clean;
            if (clean.length <= 13) {
                setFormData(prev => ({ ...prev, [name]: clean }));
            }
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.lastname.trim()) newErrors.lastname = copy.validation.required;
        if (!formData.firstname.trim()) newErrors.firstname = copy.validation.required;
        if (!formData.middlename.trim()) newErrors.middlename = copy.validation.required;
        if (!formData.gender) newErrors.gender = copy.validation.required;
        if (!formData.birthDate) newErrors.birthDate = copy.validation.required;

        if (formData.phone1 && formData.phone1.trim() !== '') {
            if (!formData.phone1.startsWith('+998') || formData.phone1.length !== 13) {
                newErrors.phone1 = copy.validation.phoneFormat;
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) {
            return;
        }

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const state = location.state || {};
            const isCompleteFlow = !token && state.phone && state.telegramId;
            const telegramData = getTelegramInitData();
            const telegramUser = telegramData?.user;

            const payload = {
                ...formData,
                telegramId: state.telegramId || '',
                tgUserId: telegramUser?.id ? String(telegramUser.id) : '',
                tgUsername: telegramUser?.username || '',
            };

            if (isCompleteFlow) {
                // Formatting phone for API if needed
                if (!payload.phone.startsWith('+')) payload.phone = '+' + payload.phone;

                const response = await api.post('/api/auth/telegram-complete-profile', payload);
                const { user, token: newToken, fullName } = response.data;
                localStorage.setItem('token', newToken);
                localStorage.setItem('user', fullName || 'User');
                localStorage.setItem('telegramUser', 'true');
                localStorage.setItem('userData', JSON.stringify(user || {}));
                window.dispatchEvent(new Event('userDataUpdated'));
            } else {
                if (!token) throw new Error('Unauthorized');
                const response = await api.put('/api/user/profile', payload);
                localStorage.setItem('userData', JSON.stringify(response.data));
                localStorage.setItem('user', `${response.data.firstname} ${response.data.lastname}`.trim());
            }

            toast.success(copy.success);
            setTimeout(() => navigate('/telegram/dashboard'), 1500);
        } catch (err) {
            console.error(err);
            toast.error(err.response?.data?.message || copy.error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Page>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                    <IconButton size="small" onClick={() => navigate(-1)} sx={{ color: '#3b82f6' }}>
                        <ArrowBackIosNewRoundedIcon fontSize="small" />
                    </IconButton>
                    <Typography fontWeight={800} fontSize="1.25rem" color="#1e3a8a">
                        {copy.title}
                    </Typography>
                </Stack>
                <TelegramLanguageToggle />
            </Box>

            <form onSubmit={handleSubmit}>
                <FieldLabel>{copy.lastname}</FieldLabel>
                <InputShell error={!!errors.lastname}>
                    <StyledInput
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleInputChange}
                        placeholder="..."
                    />
                </InputShell>
                {errors.lastname && <ErrorText>{errors.lastname}</ErrorText>}

                <FieldLabel>{copy.firstname}</FieldLabel>
                <InputShell error={!!errors.firstname}>
                    <StyledInput
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleInputChange}
                        placeholder="..."
                    />
                </InputShell>
                {errors.firstname && <ErrorText>{errors.firstname}</ErrorText>}

                <FieldLabel>{copy.middlename}</FieldLabel>
                <InputShell error={!!errors.middlename}>
                    <StyledInput
                        name="middlename"
                        value={formData.middlename}
                        onChange={handleInputChange}
                        placeholder="..."
                    />
                </InputShell>
                {errors.middlename && <ErrorText>{errors.middlename}</ErrorText>}

                <FieldLabel>{copy.mainPhone}</FieldLabel>
                <InputShell readOnly>
                    <StyledInput
                        name="phone"
                        value={formData.phone}
                        readOnly
                    />
                </InputShell>

                <FieldLabel>{copy.extraPhone}</FieldLabel>
                <InputShell error={!!errors.phone1}>
                    <StyledInput
                        name="phone1"
                        value={formData.phone1}
                        onChange={handleInputChange}
                        placeholder="+998"
                    />
                </InputShell>
                {errors.phone1 && <ErrorText>{errors.phone1}</ErrorText>}

                <FieldLabel>{copy.gender}</FieldLabel>
                <InputShell error={!!errors.gender}>
                    <FormControl fullWidth variant="standard">
                        <Select
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            disableUnderline
                            sx={{ fontWeight: 500 }}
                            displayEmpty
                        >
                            <MenuItem disabled value="">
                                <Typography color="text.secondary">...</Typography>
                            </MenuItem>
                            <MenuItem value="ayol">{copy.genderOptions.female}</MenuItem>
                            <MenuItem value="erkak">{copy.genderOptions.male}</MenuItem>
                        </Select>
                    </FormControl>
                </InputShell>
                {errors.gender && <ErrorText>{errors.gender}</ErrorText>}

                <FieldLabel>{copy.birthDate}</FieldLabel>
                <InputShell error={!!errors.birthDate}>
                    <DatePickerInput
                        type="date"
                        name="birthDate"
                        value={(() => {
                            if (!formData.birthDate) return '';
                            // Handle DD.MM.YYYY to YYYY-MM-DD
                            if (formData.birthDate.includes('.')) {
                                const [d, m, y] = formData.birthDate.split('.');
                                return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
                            }
                            // Handle DD/MM/YYYY to YYYY-MM-DD
                            if (formData.birthDate.includes('/')) {
                                const [d, m, y] = formData.birthDate.split('/');
                                return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
                            }
                            return formData.birthDate.substring(0, 10);
                        })()}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val) {
                                const [y, m, d] = val.split('-');
                                setFormData(p => ({ ...p, birthDate: `${d}.${m}.${y}` }));
                            } else {
                                setFormData(p => ({ ...p, birthDate: '' }));
                            }
                            if (errors.birthDate) setErrors(prev => ({ ...prev, birthDate: null }));
                        }}
                        max={new Date().toISOString().split('T')[0]}
                    />
                </InputShell>
                {errors.birthDate && <ErrorText>{errors.birthDate}</ErrorText>}

                <Box sx={{ mt: 4 }}>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        disabled={loading}
                        sx={{
                            borderRadius: 18,
                            paddingY: 1.8,
                            fontWeight: 800,
                            textTransform: 'none',
                            fontSize: '1.05rem',
                            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                            boxShadow: '0 12px 24px rgba(59, 130, 246, 0.3)',
                            '&:active': { transform: 'scale(0.98)' },
                            transition: 'all 0.1s ease',
                        }}
                    >
                        {loading ? copy.saving : copy.save}
                    </Button>
                </Box>
            </form>

            <ToastContainer position="bottom-center" autoClose={2000} hideProgressBar />
        </Page>
    );
}
