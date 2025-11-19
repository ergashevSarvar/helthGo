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
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import api from '../api/axios';

export default function Profile() {
    const { t } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('profile');
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [userData, setUserData] = useState(null);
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
    });
    const [photoPreview, setPhotoPreview] = useState(null);
    const [photoFile, setPhotoFile] = useState(null);

    useEffect(() => {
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
                    toast.error(response.data.resultNote || 'Ma\'lumotlarni yuklashda xatolik');
                }
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            toast.error('Ma\'lumotlarni yuklashda xatolik');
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
                toast.error('Faqat rasm fayllari qabul qilinadi');
                return;
            }
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error('Fayl hajmi 5MB dan katta bo\'lmasligi kerak');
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
                    toast.error('Parol kiritilishi shart');
                    return;
                }
                if (!formData.passwordConfirm || formData.passwordConfirm.trim() === '') {
                    toast.error('Parolni tasdiqlash kiritilishi shart');
                    return;
                }
                if (formData.passwordOpen !== formData.passwordConfirm) {
                    toast.error('Parollar mos kelmaydi');
                    return;
                }
                // Validate password length (minimum 4 characters)
                if (formData.passwordOpen.trim().length < 4) {
                    toast.error('Parol kamida 4 belgidan iborat bo\'lishi kerak');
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
                toast.success(response.data.resultNote || 'Ma\'lumotlar muvaffaqiyatli saqlandi!');
                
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
                toast.error(response.data.resultNote || 'Saqlashda xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving user data:', error);
            toast.error(error.response?.data?.resultNote || 'Saqlashda xatolik yuz berdi');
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

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
                <Sidebar
                    user={userData}
                    onMenuItemClick={handleMenuItemClick}
                    activeItem={activeItem}
                    open={sidebarOpen}
                    onToggle={handleSidebarToggle}
                />
                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        p: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    return (
        <>
            <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
                <Sidebar
                    user={userData}
                    onMenuItemClick={handleMenuItemClick}
                    activeItem={activeItem}
                    open={sidebarOpen}
                    onToggle={handleSidebarToggle}
                />

                <Box
                    component="main"
                    sx={{
                        flexGrow: 1,
                        width: '100%',
                        maxWidth: '100%',
                        overflow: 'hidden',
                        backgroundColor: '#f8f9fa',
                    }}
                >
                {/* Subtle Gradient Header */}
                <Box
                    sx={{
                        background: 'linear-gradient(135deg, #e8f4f8 0%, #f5e8ff 100%)',
                        height: '120px',
                    }}
                />

                {/* Profile Content */}
                <Box sx={{ px: { xs: 2, md: 4 }, pb: 4 }}>
                    <DashboardHeader user={userData} title={t('page_profile')} />
                    {/* Profile Header Card */}
                    <Paper
                        elevation={3}
                        sx={{
                            p: 4,
                            borderRadius: '20px',
                            backgroundColor: '#fff',
                            mt: -6,
                            mb: 4,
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
                                            border: '4px solid #fff',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                            bgcolor: photoPreview ? 'transparent' : '#667eea',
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
                                                backgroundColor: '#667eea',
                                                color: 'white',
                                                width: 36,
                                                height: 36,
                                                '&:hover': {
                                                    backgroundColor: '#764ba2',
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
                                    <Typography variant="h4" fontWeight="bold" sx={{ color: '#2d3748', mb: 0.5 }}>
                                        {[userData?.lastname, userData?.firstname, userData?.middlename]
                                            .filter(Boolean)
                                            .join(' ')}
                                    </Typography>
                                    <Typography variant="body1" sx={{ color: '#667eea', fontWeight: 600, mb: 0.5 }}>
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
                                        borderRadius: '12px',
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        textTransform: 'none',
                                        fontSize: '15px',
                                        fontWeight: 600,
                                        px: 3,
                                        py: 1.2,
                                    }}
                                >
                                    Tahrirlash
                                </Button>
                            ) : (
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        startIcon={<CancelIcon />}
                                        onClick={handleCancel}
                                        sx={{
                                            borderRadius: '12px',
                                            textTransform: 'none',
                                            borderColor: '#e0e0e0',
                                            color: '#718096',
                                            '&:hover': {
                                                borderColor: '#cbd5e0',
                                                backgroundColor: '#f7fafc',
                                            },
                                        }}
                                    >
                                        Bekor qilish
                                    </Button>
                                    <Button
                                        variant="contained"
                                        startIcon={<SaveIcon />}
                                        onClick={handleSave}
                                        sx={{
                                            borderRadius: '12px',
                                            textTransform: 'none',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            fontWeight: 600,
                                        }}
                                    >
                                        Saqlash
                                    </Button>
                                </Box>
                            )}
                        </Box>
                    </Paper>

                    {/* Profile Details Card */}
                    <Grid container spacing={3}>

                        {/* Profile Details */}
                        <Grid item xs={12}>
                            <Paper
                                elevation={3}
                                sx={{
                                    p: 4,
                                    borderRadius: '20px',
                                    backgroundColor: '#fff',
                                }}
                            >
                                <Typography variant="h5" fontWeight="bold" sx={{ color: '#2d3748', mb: 4 }}>
                                    Shaxsiy Ma'lumotlar
                                </Typography>

                                    <Grid container spacing={3}>
                                        {/* Login */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Login"
                                                name="login"
                                                value={formData.login}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* User Type */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Foydalanuvchi turi"
                                                name="userType"
                                                value={formData.userType}
                                                disabled={true}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Lastname */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Familiya"
                                                name="lastname"
                                                value={formData.lastname}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Firstname */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Ism"
                                                name="firstname"
                                                value={formData.firstname}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Middlename */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Otasining ismi"
                                                name="middlename"
                                                value={formData.middlename}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Email */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Email"
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Phone */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Telefon"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Gender */}
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth variant="filled" disabled={!editMode}>
                                                <InputLabel>Jinsi</InputLabel>
                                                <Select
                                                    name="gender"
                                                    value={formData.gender}
                                                    onChange={handleSelectChange}
                                                    sx={{
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    }}
                                                >
                                                    <MenuItem value="male">Erkak</MenuItem>
                                                    <MenuItem value="female">Ayol</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>

                                        {/* Passport */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Pasport raqami"
                                                name="passport_no"
                                                value={formData.passport_no}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* PINFL */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="PINFL"
                                                name="pinfl"
                                                value={formData.pinfl}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Password */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Parol"
                                                name="passwordOpen"
                                                type="password"
                                                value={formData.passwordOpen}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                helperText={editMode && formData.passwordOpen && formData.passwordConfirm && formData.passwordOpen !== formData.passwordConfirm ? "Parollar mos kelmaydi" : ""}
                                                error={editMode && formData.passwordOpen && formData.passwordConfirm && formData.passwordOpen !== formData.passwordConfirm}
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Password Confirm */}
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Parolni tasdiqlash"
                                                name="passwordConfirm"
                                                type="password"
                                                value={formData.passwordConfirm}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                helperText={editMode && formData.passwordOpen && formData.passwordConfirm && formData.passwordOpen !== formData.passwordConfirm ? "Parollar mos kelmaydi" : ""}
                                                error={editMode && formData.passwordOpen && formData.passwordConfirm && formData.passwordOpen !== formData.passwordConfirm}
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Address */}
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label="Manzil"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                multiline
                                                rows={3}
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        {/* Description */}
                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label="Tavsif"
                                                name="description"
                                                value={formData.description}
                                                onChange={handleInputChange}
                                                disabled={!editMode}
                                                variant="filled"
                                                multiline
                                                rows={3}
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        backgroundColor: '#f7fafc',
                                                        borderRadius: '12px',
                                                        '&:hover': {
                                                            backgroundColor: '#edf2f7',
                                                        },
                                                        '&.Mui-focused': {
                                                            backgroundColor: '#f7fafc',
                                                        },
                                                        '&::before, &::after': {
                                                            display: 'none',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                </Paper>
                            </Grid>
                        </Grid>
                    </Box>

                </Box>
            </Box>
            
            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

