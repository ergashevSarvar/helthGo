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
    minHeight: '100vh',
    backgroundColor: '#ffffff',
    padding: theme.spacing(2.5, 2.5, 15), // Increased bottom padding for scroll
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
        email: '',
        address: '',
        gender: '',
        birthDate: '',
        phone1: '',
    });

    useEffect(() => {
        const storedUserData = localStorage.getItem('userData');
        const state = location.state || {};
        const hasPhoneAndTelegramId = state.phone && state.telegramId;

        if (storedUserData) {
            const user = JSON.parse(storedUserData);

            // Agar bazada login va fullname (firstname, lastname, middlename) to'liq bo'lsa, darhol dashboard'ga o'tamiz
            const hasLogin = user.login && user.login.trim();
            const hasFullName = user.firstname && user.firstname.trim() &&
                user.lastname && user.lastname.trim() &&
                user.middlename && user.middlename.trim();

            if (hasLogin && hasFullName) {
                // Ma'lumotlar to'liq - darhol dashboard'ga o'tamiz
                navigate('/telegram/dashboard');
                return;
            }

            // Convert gender from database format (M/F) to frontend format (erkak/ayol)
            let genderValue = user.gender || '';
            if (genderValue === 'M' || genderValue === 'm') {
                genderValue = 'erkak';
            } else if (genderValue === 'F' || genderValue === 'f') {
                genderValue = 'ayol';
            }

            setFormData((prev) => ({
                ...prev,
                firstname: user.firstname || '',
                lastname: user.lastname || '',
                middlename: user.middlename || '',
                phone: user.phone || '',
                email: user.email || '',
                address: user.address || '',
                gender: genderValue,
                birthDate: user.birthDate || user.birth_date || '',
                phone1: user.phone1 || '',
            }));
        } else if (hasPhoneAndTelegramId) {
            // Deleted user flow: no token, came from login with phone+telegramId in state
            const phoneNorm = (state.phone || '').replace(/\D/g, '');
            const phoneDisplay = phoneNorm.startsWith('998') ? '+' + phoneNorm : (phoneNorm ? '+998' + phoneNorm : state.phone || '');
            setFormData((prev) => ({
                ...prev,
                phone: phoneDisplay,
                firstname: state.firstName || prev.firstname,
                lastname: state.lastName || prev.lastname,
            }));
        }
    }, [navigate, location.state]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Name fieldlar uchun validatsiya va avtomatik kapitalizatsiya
        if (name === 'firstname' || name === 'lastname' || name === 'middlename') {
            // Faqat lotin/kiril harflari, bo'sh joy va ' belgisi ruxsat etiladi
            // Emojilar va boshqa symbollar tozalanadi
            if (value.length > 0 && !/^[a-zA-Zа-яА-ЯёЁ\s']*$/.test(value)) {
                return;
            }

            const formattedValue = value.length > 0
                ? value.charAt(0).toUpperCase() + value.slice(1)
                : value;
            setFormData((prev) => ({
                ...prev,
                [name]: formattedValue,
            }));
            return;
        }

        // Phone1 uchun faqat raqamlar va + belgisi
        if (name === 'phone1') {
            // Agar bo'sh bo'lsa, ruxsat ber
            if (value === '') {
                setFormData((prev) => ({
                    ...prev,
                    [name]: '',
                }));
                return;
            }

            // Faqat + belgisi va raqamlar qolsin
            let cleanValue = value.replace(/[^0-9+]/g, '');

            // Agar + bilan boshlanmasa va raqam kiritilsa, + qo'shamiz
            if (cleanValue.length > 0 && !cleanValue.startsWith('+')) {
                cleanValue = '+' + cleanValue;
            }

            // O'zbekiston raqami uchun: +998 dan boshlanishi kerak va maksimum 13 ta belgi
            if (cleanValue.startsWith('+')) {
                // Maksimum uzunlik: +998XXXXXXXXX = 13 belgi
                if (cleanValue.length <= 13) {
                    setFormData((prev) => ({
                        ...prev,
                        [name]: cleanValue,
                    }));
                }
            } else {
                setFormData((prev) => ({
                    ...prev,
                    [name]: cleanValue,
                }));
            }
            return;
        }

        // Boshqa fieldlar uchun oddiy o'zgartirish
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Validate required name fields
        if (!formData.firstname?.trim() || !formData.lastname?.trim() || !formData.middlename?.trim()) {
            toast.error(lang === 'uz'
                ? 'Исм, фамилия ва отасининг исми тўлдирилиши шарт!'
                : 'Имя, фамилия и отчество обязательны!'
            );
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const state = location.state || {};
            const isCompleteProfileFlow = !token && state.phone && state.telegramId;

            // Validate phone1 if provided
            if (formData.phone1 && formData.phone1.trim() !== '') {
                const phone1Clean = formData.phone1.trim();
                // Phone1 +998 bilan boshlanishi va 13 ta belgidan iborat bo'lishi kerak
                if (!phone1Clean.startsWith('+998') || phone1Clean.length !== 13) {
                    toast.error(lang === 'uz'
                        ? 'Қўшимча телефон рақам +998 XX XXX XX XX форматида бўлиши керак (13 та белги)'
                        : 'Дополнительный номер телефона должен быть в формате +998 XX XXX XX XX (13 символов)'
                    );
                    setLoading(false);
                    return;
                }

                // Faqat + va raqamlar borligini tekshirish
                const digitsOnly = phone1Clean.replace('+', '');
                if (!/^\d+$/.test(digitsOnly)) {
                    toast.error(lang === 'uz'
                        ? 'Телефон рақам фақат рақамлардан иборат бўлиши керак'
                        : 'Номер телефона должен содержать только цифры'
                    );
                    setLoading(false);
                    return;
                }
            }

            if (isCompleteProfileFlow) {
                // Deleted user: complete profile (reactivate or new user), no token yet
                const phoneClean = (formData.phone || state.phone || '').replace(/\D/g, '');
                const phoneForApi = phoneClean.startsWith('998') ? phoneClean : '998' + phoneClean;

                const telegramData = getTelegramInitData();
                const telegramUser = telegramData?.user;

                const completeData = {
                    phone: phoneForApi.startsWith('+') ? phoneForApi : '+' + phoneForApi,
                    telegramId: state.telegramId,
                    tgUserId: telegramUser?.id ? String(telegramUser.id) : '',
                    tgUsername: telegramUser?.username || '',
                    firstname: formData.firstname || null,
                    lastname: formData.lastname || null,
                    middlename: formData.middlename || null,
                    gender: formData.gender || null,
                    email: formData.email || null,
                    address: formData.address || null,
                    birthDate: formData.birthDate || null,
                    phone1: formData.phone1 || null,
                    phone2: formData.phone2 || null,
                };
                const response = await api.post('/api/auth/telegram-complete-profile', completeData);
                const user = response.data.user;
                const newToken = response.data.token;
                const fullName = response.data.fullName || 'User';
                localStorage.setItem('token', newToken);
                localStorage.setItem('user', fullName);
                localStorage.setItem('telegramUser', 'true');
                localStorage.setItem('userData', JSON.stringify(user || {}));
                window.dispatchEvent(new Event('userDataUpdated'));
                toast.success(copy.success);
                setTimeout(() => navigate('/telegram/dashboard'), 1500);
                return;
            }

            if (!token) {
                toast.error(copy.tokenError);
                navigate('/telegram/login');
                return;
            }

            // Normal profile update (has token)
            const telegramData = getTelegramInitData();
            const telegramUser = telegramData?.user;

            const updateData = {
                firstname: formData.firstname || null,
                lastname: formData.lastname || null,
                middlename: formData.middlename || null,
                phone: formData.phone || null,
                email: formData.email || null,
                address: formData.address || null,
                gender: formData.gender || null,
                birthDate: formData.birthDate || null,
                phone1: formData.phone1 || null,
                phone2: formData.phone2 || null,
                telegramId: state?.telegramId || '',
                tgUserId: telegramUser?.id ? String(telegramUser.id) : '',
                tgUsername: telegramUser?.username || '',
            };

            console.log('=== Profile Update Request ===');
            console.log('API baseURL:', api.defaults.baseURL);
            console.log('Update data:', updateData);

            const response = await api.put('/api/user/profile', updateData);
            const updatedUser = response.data;
            localStorage.setItem('userData', JSON.stringify(updatedUser));
            localStorage.setItem(
                'user',
                `${updatedUser.firstname || ''} ${updatedUser.lastname || ''}`.trim() || 'User'
            );

            toast.success(copy.success);
            setTimeout(() => {
                navigate('/telegram/dashboard');
            }, 1500);
        } catch (error) {
            console.error('=== Profile Update Error ===');
            console.error('Error object:', error);
            console.error('Error message:', error.message);
            console.error('Error response:', error.response);
            console.error('Error status:', error.response?.status);
            console.error('Error data:', error.response?.data);
            console.error('Error headers:', error.response?.headers);

            if (error.response?.status === 403) {
                toast.error(lang === 'uz'
                    ? 'Рухсат йўқ (403). Илтимос, ботни қайта ишга туширинг.'
                    : 'Доступ запрещён (403). Перезапустите бота.'
                );
            } else if (error.response?.status === 401) {
                toast.error(lang === 'uz'
                    ? 'Токен муддати тугади (401). Илтимос, ботни қайта ишга туширинг.'
                    : 'Токен истёк (401). Перезапустите бота.'
                );
                // Clear and redirect to telegram login
                localStorage.removeItem('token');
                localStorage.removeItem('telegramUser');
                setTimeout(() => {
                    navigate('/telegram/login');
                }, 2000);
            } else if (error.response?.status === 500) {
                toast.error(lang === 'uz'
                    ? 'Сервер хатолиги (500). Илтимос, қайта уриниб кўринг.'
                    : 'Ошибка сервера (500). Попробуйте снова.'
                );
            } else if (error.code === 'ERR_NETWORK') {
                toast.error(lang === 'uz'
                    ? 'Тармоқ хатолиги. Интернет уланишини текширинг.'
                    : 'Ошибка сети. Проверьте подключение к интернету.'
                );
            } else {
                const errorMsg = error.response?.data?.message ||
                    error.response?.data?.resultNote ||
                    error.message ||
                    copy.error;
                toast.error(errorMsg);
            }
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
                        placeholder="+998"
                        helperText={
                            formData.phone1 && formData.phone1.length > 0
                                ? `${formData.phone1.length}/13 - Format: +998XXXXXXXXX`
                                : 'Format: +998XXXXXXXXX'
                        }
                        FormHelperTextProps={{
                            style: { fontSize: '0.75rem', color: '#64748b', marginTop: 4 }
                        }}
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
                            <MenuItem value="ayol">{copy.genderOptions.female}</MenuItem>
                            <MenuItem value="erkak">{copy.genderOptions.male}</MenuItem>
                        </Select>
                    </FormControl>
                </InputShell>

                <FieldLabel>{copy.birthDate}</FieldLabel>
                <InputShell>
                    <FilledTextField
                        fullWidth
                        variant="standard"
                        name="birthDate"
                        type="date"
                        value={(() => {
                            if (!formData.birthDate) return '';
                            try {
                                // Convert DD/MM/YYYY to YYYY-MM-DD for date input
                                if (formData.birthDate.includes('/')) {
                                    const parts = formData.birthDate.split('/');
                                    if (parts.length === 3) {
                                        const day = parts[0].padStart(2, '0');
                                        const month = parts[1].padStart(2, '0');
                                        const year = parts[2];
                                        // Validate date
                                        const date = new Date(`${year}-${month}-${day}`);
                                        if (!isNaN(date.getTime())) {
                                            return `${year}-${month}-${day}`;
                                        }
                                    }
                                }
                                // If already in YYYY-MM-DD format, return as is
                                if (formData.birthDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
                                    return formData.birthDate;
                                }
                            } catch (e) {
                                console.error('Date conversion error:', e);
                            }
                            return '';
                        })()}
                        onChange={(e) => {
                            const dateValue = e.target.value;
                            // Convert YYYY-MM-DD to DD/MM/YYYY for storage
                            if (dateValue) {
                                try {
                                    const date = new Date(dateValue + 'T00:00:00');
                                    if (!isNaN(date.getTime())) {
                                        const day = String(date.getDate()).padStart(2, '0');
                                        const month = String(date.getMonth() + 1).padStart(2, '0');
                                        const year = date.getFullYear();
                                        setFormData(prev => ({
                                            ...prev,
                                            birthDate: `${day}/${month}/${year}`
                                        }));
                                    }
                                } catch (e) {
                                    console.error('Date parsing error:', e);
                                }
                            } else {
                                setFormData(prev => ({
                                    ...prev,
                                    birthDate: ''
                                }));
                            }
                        }}
                        InputLabelProps={{
                            shrink: true,
                        }}
                        inputProps={{
                            max: new Date().toISOString().split('T')[0], // Max date is today
                        }}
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
