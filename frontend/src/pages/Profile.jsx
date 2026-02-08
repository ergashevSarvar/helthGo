// src/pages/Profile.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Avatar,
    Grid,
    IconButton,
    CircularProgress,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
} from '@mui/material';
import {
    PhotoCamera,
    Save as SaveIcon,
    Edit as EditIcon,
    Cancel as CancelIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';

export default function Profile() {
    const { t } = useTranslation();
    const [activeItem, setActiveItem] = useState('profile');
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [userData, setUserData] = useState(null);
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();

    // Helper function to convert hex to rgba
    const hexToRgba = (hex, alpha) => {
        if (!hex || typeof hex !== 'string') {
            return `rgba(102, 126, 234, ${alpha || 1})`;
        }
        const cleanHex = hex.startsWith('#') ? hex : `#${hex}`;
        if (cleanHex.length !== 7) {
            return `rgba(102, 126, 234, ${alpha || 1})`;
        }
        const r = parseInt(cleanHex.slice(1, 3), 16);
        const g = parseInt(cleanHex.slice(3, 5), 16);
        const b = parseInt(cleanHex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha || 1})`;
    };
    const [formData, setFormData] = useState({
        login: '',
        firstname: '',
        lastname: '',
        middlename: '',
        email: '',
        phone: '',
        address: '',
        gender: '',
        passport_no: '',
        pinfl: '',
        userType: '',
        description: '',
        passwordOpen: '',
        passwordConfirm: '',
        birthDate: '',
    });
    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoFile, setPhotoFile] = useState(null);

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');

        fetchUserData();
    }, []);

    useEffect(() => {
        console.log('PhotoPreview state changed:', photoPreview?.substring(0, 100) + '...');
    }, [photoPreview]);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            const storedUserData = localStorage.getItem('userData');
            if (storedUserData) {
                const user = JSON.parse(storedUserData);
                setUserData(user);

                // Fetch full user data from API
                const response = await api.post('/api/user/userById', { userId: user.id });

                if (response.data.resultCode === 0) {
                    const fullUserData = response.data.data;
                    console.log('Full user data received:', fullUserData);
                    console.log('Photo field value:', fullUserData.photo);
                    setUserData(fullUserData);
                    setFormData({
                        login: fullUserData.login || '',
                        firstname: fullUserData.firstname || '',
                        lastname: fullUserData.lastname || '',
                        middlename: fullUserData.middlename || '',
                        email: fullUserData.email || '',
                        phone: fullUserData.phone || '',
                        address: fullUserData.address || '',
                        gender: fullUserData.gender === 'M' ? 'male' : fullUserData.gender === 'F' ? 'female' : fullUserData.gender || '',
                        passport_no: fullUserData.passport_no || '',
                        pinfl: fullUserData.pinfl || '',
                        userType: fullUserData.userType || '',
                        description: fullUserData.description || '',
                        passwordOpen: '',
                        passwordConfirm: '',
                        birthDate: fullUserData.birthDate ? (() => {
                            if (fullUserData.birthDate.match(/^\d{2}\.\d{2}\.\d{4}$/)) {
                                const [d, m, y] = fullUserData.birthDate.split('.');
                                return `${y}-${m}-${d}`;
                            }
                            return fullUserData.birthDate;
                        })() : '',
                    });
                    // Set photo preview if photo exists
                    if (fullUserData.photo && fullUserData.photo.trim() !== '') {
                        console.log('Setting photo preview for:', fullUserData.photo.substring(0, 50) + '...');
                        // Photo comes as base64 string from backend
                        if (fullUserData.photo.startsWith('data:image/')) {
                            // Already base64 format from backend
                            console.log('Photo is base64 format');
                            setPhotoPreview(fullUserData.photo);
                        } else if (fullUserData.photo.startsWith('http://') || fullUserData.photo.startsWith('https://')) {
                            // Legacy URL format
                            console.log('Photo is URL format');
                            setPhotoPreview(fullUserData.photo);
                        } else {
                            // Fallback: construct URL (for backward compatibility)
                            console.log('Photo is filename, constructing URL');
                            const baseURL = api.defaults.baseURL || '';
                            const photoUrl = `${baseURL}/photos/${fullUserData.photo}`;
                            console.log('Constructed photo URL:', photoUrl);
                            setPhotoPreview(photoUrl);
                        }
                    } else {
                        console.log('No photo data available');
                        setPhotoPreview(null);
                    }
                } else {
                    toast.error(response.data.resultNote || t('error_loading_data'));
                }
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            toast.error(t('error_loading_data'));
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSelectChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                toast.error(t('only_image_files_accepted'));
                return;
            }
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error(t('file_size_error_5mb'));
                return;
            }
            setPhotoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        try {
            // Validate passwords if user wants to change password
            // If either field has a value, both must be filled and match
            if (formData.passwordOpen || formData.passwordConfirm) {
                if (!formData.passwordOpen || formData.passwordOpen.trim() === '') {
                    toast.error(t('password_required'));
                    return;
                }
                if (!formData.passwordConfirm || formData.passwordConfirm.trim() === '') {
                    toast.error(t('password_confirm_required'));
                    return;
                }
                if (formData.passwordOpen !== formData.passwordConfirm) {
                    toast.error(t('passwords_do_not_match'));
                    return;
                }
                // Validate password length (minimum 4 characters)
                if (formData.passwordOpen.trim().length < 4) {
                    toast.error(t('password_min_length_error'));
                    return;
                }
            }

            // Clean user data - only include fields that exist in User entity
            const updatedUser = {
                id: userData?.id || null,
                login: formData.login || userData?.login || '',
                firstname: formData.firstname || '',
                lastname: formData.lastname || '',
                middlename: formData.middlename || '',
                email: formData.email || '',
                phone: formData.phone || '',
                address: formData.address || '',
                gender: formData.gender || '',
                passport_no: formData.passport_no || '',
                pinfl: formData.pinfl || '',
                userType: formData.userType || userData?.userType || '',
                description: formData.description || '',
                birthDate: formData.birthDate || '',
            };

            // Only include password if both passwords match and are not empty
            if (formData.passwordOpen && formData.passwordOpen.trim() !== '' &&
                formData.passwordConfirm && formData.passwordConfirm.trim() !== '' &&
                formData.passwordOpen === formData.passwordConfirm) {
                updatedUser.password = formData.passwordOpen;
                updatedUser.passwordOpen = formData.passwordOpen;
            } else if (userData?.passwordOpen) {
                // Keep existing passwordOpen if not changing
                updatedUser.passwordOpen = userData.passwordOpen;
            }

            // Remove undefined values to avoid sending unnecessary data (but keep null for id)
            Object.keys(updatedUser).forEach(key => {
                if (updatedUser[key] === undefined) {
                    delete updatedUser[key];
                }
            });

            // Create FormData
            const formDataToSend = new FormData();
            formDataToSend.append('user', JSON.stringify(updatedUser));

            if (photoFile) {
                formDataToSend.append('photo', photoFile);
            }

            const response = await api.post('/api/user/saveUser', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.resultCode === 0) {
                const savedUser = response.data.data;
                setUserData(savedUser);
                localStorage.setItem('userData', JSON.stringify(savedUser));
                setEditMode(false);
                setPhotoFile(null);
                // Clear password fields after successful save
                setFormData(prev => ({
                    ...prev,
                    passwordOpen: '',
                    passwordConfirm: '',
                }));
                toast.success(response.data.resultNote || t('save_success'));

                // Update photo preview if photo was saved
                if (savedUser.photo && savedUser.photo.trim() !== '') {
                    // Photo comes as base64 string from backend
                    if (savedUser.photo.startsWith('data:image/')) {
                        // Already base64 format from backend
                        setPhotoPreview(savedUser.photo);
                    } else if (savedUser.photo.startsWith('http://') || savedUser.photo.startsWith('https://')) {
                        // Legacy URL format
                        setPhotoPreview(savedUser.photo);
                    } else {
                        // Fallback: construct URL (for backward compatibility)
                        const baseURL = api.defaults.baseURL || '';
                        setPhotoPreview(`${baseURL}/photos/${savedUser.photo}`);
                    }
                } else {
                    setPhotoPreview(null);
                }
            } else {
                toast.error(response.data.resultNote || t('save_error'));
            }
        } catch (error) {
            console.error('Error saving user data:', error);
            toast.error(error.response?.data?.resultNote || t('save_error'));
        }
    };

    const handleCancel = () => {
        setEditMode(false);
        setFormData({
            login: userData?.login || '',
            firstname: userData?.firstname || '',
            lastname: userData?.lastname || '',
            middlename: userData?.middlename || '',
            email: userData?.email || '',
            phone: userData?.phone || '',
            address: userData?.address || '',
            gender: userData?.gender === 'M' ? 'male' : userData?.gender === 'F' ? 'female' : userData?.gender || '',
            passport_no: userData?.passport_no || '',
            pinfl: userData?.pinfl || '',
            userType: userData?.userType || '',
            description: userData?.description || '',
            passwordOpen: '',
            passwordConfirm: '',
            birthDate: userData?.birthDate ? (() => {
                if (userData.birthDate.match(/^\d{2}\.\d{2}\.\d{4}$/)) {
                    const [d, m, y] = userData.birthDate.split('.');
                    return `${y}-${m}-${d}`;
                }
                return userData.birthDate;
            })() : '',
        });
        setPhotoFile(null);
        if (userData?.photo && userData.photo.trim() !== '') {
            // Photo comes as base64 string from backend
            if (userData.photo.startsWith('data:image/')) {
                // Already base64 format from backend
                setPhotoPreview(userData.photo);
            } else if (userData.photo.startsWith('http://') || userData.photo.startsWith('https://')) {
                // Legacy URL format
                setPhotoPreview(userData.photo);
            } else {
                // Fallback: construct URL (for backward compatibility)
                const baseURL = api.defaults.baseURL || '';
                setPhotoPreview(`${baseURL}/photos/${userData.photo}`);
            }
        } else {
            setPhotoPreview(null);
        }
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    if (loading) {
        return (
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
            >
                <Box
                    sx={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '100vh',
                    }}
                >
                    <CircularProgress />
                </Box>
            </ModernLayout>
        );
    }

    return (
        <>
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
            >
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                }}>
                    {/* Profile Header Card */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 4,
                            borderRadius: 3,
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                            background: isDark ? hexToRgba(theme.colors.surface, 0.8) : hexToRgba(theme.colors.surface, 0.6),
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            {/* Left: Profile Info */}
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                                <Box sx={{ position: 'relative' }}>
                                    <Avatar
                                        src={photoPreview || undefined}
                                        onError={(e) => {
                                            // If photo fails to load, hide the src to show fallback
                                            console.error('Avatar image failed to load:', photoPreview);
                                            e.target.style.display = 'none';
                                        }}
                                        onLoad={() => {
                                            console.log('Avatar image loaded successfully:', photoPreview?.substring(0, 50) + '...');
                                        }}
                                        sx={{
                                            width: 100,
                                            height: 100,
                                            border: isDark ? '4px solid rgba(255, 255, 255, 0.1)' : '4px solid #fff',
                                            boxShadow: isDark ? `0 4px 12px ${hexToRgba(theme.colors.primary, 0.3)}` : `0 4px 12px ${hexToRgba(theme.colors.primary, 0.15)}`,
                                            bgcolor: photoPreview ? 'transparent' : theme.colors.primary,
                                        }}
                                    >
                                        {!photoPreview && (userData?.firstname?.[0]?.toUpperCase() || userData?.lastname?.[0]?.toUpperCase() || 'U')}
                                    </Avatar>
                                    {editMode && (
                                        <IconButton
                                            component="label"
                                            sx={{
                                                position: 'absolute',
                                                bottom: 0,
                                                right: 0,
                                                backgroundColor: theme.colors.primary,
                                                color: 'white',
                                                width: 36,
                                                height: 36,
                                                boxShadow: `0 2px 8px ${hexToRgba(theme.colors.primary, 0.4)}`,
                                                '&:hover': {
                                                    backgroundColor: theme.colors.primaryDark,
                                                    boxShadow: `0 4px 12px ${hexToRgba(theme.colors.primary, 0.6)}`,
                                                },
                                            }}
                                        >
                                            <PhotoCamera fontSize="small" />
                                            <input
                                                type="file"
                                                hidden
                                                accept="image/*"
                                                onChange={handlePhotoChange}
                                            />
                                        </IconButton>
                                    )}
                                </Box>
                                <Box>
                                    <Typography variant="h4" fontWeight="bold" sx={{ color: 'text.primary', mb: 0.5 }}>
                                        {[userData?.lastname, userData?.firstname, userData?.middlename]
                                            .filter(Boolean)
                                            .join(' ')}
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: theme.colors.primary, fontWeight: 600, mb: 0.5 }}>
                                        {userData?.userType}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {userData?.email}
                                    </Typography>
                                </Box>
                            </Box>

                            {/* Right: Edit Button */}
                            {!editMode ? (
                                <Button
                                    variant="contained"
                                    startIcon={<EditIcon />}
                                    onClick={() => setEditMode(true)}
                                    sx={{
                                        borderRadius: 2.5,
                                        background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                        textTransform: 'none',
                                        fontSize: '15px',
                                        fontWeight: 600,
                                        px: 3,
                                        py: 1.2,
                                        boxShadow: `0 4px 12px ${hexToRgba(theme.colors.primary, 0.3)}`,
                                        '&:hover': {
                                            background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                                            boxShadow: `0 6px 16px ${hexToRgba(theme.colors.primary, 0.4)}`,
                                        },
                                    }}
                                >
                                    {t('edit')}
                                </Button>
                            ) : (
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<CancelIcon />}
                                        onClick={handleCancel}
                                        sx={{
                                            borderRadius: 2.5,
                                            textTransform: 'none',
                                            borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : '#e0e0e0',
                                            color: isDark ? 'text.secondary' : '#718096',
                                            '&:hover': {
                                                borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : '#cbd5e0',
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : '#f7fafc',
                                            },
                                        }}
                                    >
                                        {t('cancel')}
                                    </Button>
                                    <Button
                                        variant="contained"
                                        startIcon={<SaveIcon />}
                                        onClick={handleSave}
                                        sx={{
                                            borderRadius: 2.5,
                                            textTransform: 'none',
                                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                            fontWeight: 600,
                                            boxShadow: `0 4px 12px ${hexToRgba(theme.colors.primary, 0.3)}`,
                                            '&:hover': {
                                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                                                boxShadow: `0 6px 16px ${hexToRgba(theme.colors.primary, 0.4)}`,
                                            },
                                        }}
                                    >
                                        {t('save')}
                                    </Button>
                                </Box>
                            )}
                        </Box>
                    </Paper>

                    {/* Profile Details */}
                    <Paper
                        elevation={0}
                        sx={{
                            p: 4,
                            borderRadius: 3,
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                            background: isDark ? hexToRgba(theme.colors.surface, 0.8) : hexToRgba(theme.colors.surface, 0.6),
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                        }}
                    >
                        <Typography variant="h5" fontWeight="bold" sx={{ color: 'text.primary', mb: 4 }}>
                            {t('personal_information')}
                        </Typography>

                        <Grid container spacing={3}>
                            {/* Login */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('login_label')}
                                    name="login"
                                    value={formData.login}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Firstname */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('firstname_label')}
                                    name="firstname"
                                    value={formData.firstname}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Lastname */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('lastname_label')}
                                    name="lastname"
                                    value={formData.lastname}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Middlename */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('middlename_label')}
                                    name="middlename"
                                    value={formData.middlename}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Email */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('email_label')}
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Phone */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('phone_label')}
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Address */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('address_label')}
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Birth Date */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('tg_profile_birth_date') || "Tu'gilgan sana"}
                                    name="birthDate"
                                    type="date"
                                    value={formData.birthDate || ''}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    InputLabelProps={{ shrink: true }}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Gender */}
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth disabled={!editMode}>
                                    <InputLabel>{t('gender_label')}</InputLabel>
                                    <Select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleSelectChange}
                                        label={t('gender_label')}
                                        sx={{
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        }}
                                    >
                                        <MenuItem value="male">{t('male')}</MenuItem>
                                        <MenuItem value="female">{t('female')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* User Type */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('user_type_label')}
                                    name="userType"
                                    value={formData.userType}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Passport No */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('passport_label')}
                                    name="passport_no"
                                    value={formData.passport_no}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* PINFL */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('pinfl_label')}
                                    name="pinfl"
                                    value={formData.pinfl}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Description */}
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label={t('description_label')}
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    disabled={!editMode}
                                    variant="outlined"
                                    multiline
                                    rows={4}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '12px',
                                            transition: 'all 0.3s ease',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                '& .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                    borderWidth: '2px',
                                                },
                                            },
                                        },
                                        '& .MuiInputLabel-root': {
                                            '&.Mui-focused': {
                                                color: theme.colors.primary,
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {/* Password Fields - Only show in edit mode */}
                            {editMode && (
                                <>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label={t('new_password')}
                                            name="passwordOpen"
                                            type="password"
                                            value={formData.passwordOpen}
                                            onChange={handleInputChange}
                                            variant="outlined"
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                    borderRadius: '12px',
                                                    transition: 'all 0.3s ease',
                                                    '&:hover': {
                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: theme.colors.primary,
                                                        },
                                                    },
                                                    '&.Mui-focused': {
                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: theme.colors.primary,
                                                            borderWidth: '2px',
                                                        },
                                                    },
                                                },
                                                '& .MuiInputLabel-root': {
                                                    '&.Mui-focused': {
                                                        color: theme.colors.primary,
                                                    },
                                                },
                                            }}
                                        />
                                    </Grid>
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label={t('confirm_password')}
                                            name="passwordConfirm"
                                            type="password"
                                            value={formData.passwordConfirm}
                                            onChange={handleInputChange}
                                            variant="outlined"
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                    borderRadius: '12px',
                                                    transition: 'all 0.3s ease',
                                                    '&:hover': {
                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: theme.colors.primary,
                                                        },
                                                    },
                                                    '&.Mui-focused': {
                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                            borderColor: theme.colors.primary,
                                                            borderWidth: '2px',
                                                        },
                                                    },
                                                },
                                                '& .MuiInputLabel-root': {
                                                    '&.Mui-focused': {
                                                        color: theme.colors.primary,
                                                    },
                                                },
                                            }}
                                        />
                                    </Grid>
                                </>
                            )}
                        </Grid>
                    </Paper>
                </Box>
            </ModernLayout>
            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

