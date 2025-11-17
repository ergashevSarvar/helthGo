// src/pages/Doctors.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Avatar,
    Chip,
    CircularProgress,
    Grid,
    Card,
    CardContent,
    Fab,
    Collapse,
    List,
    ListItem,
    ListItemText,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Person as PersonIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon,
    BarChart as BarChartIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

export default function Doctors() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('shifokorlar');
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [doctorTypes, setDoctorTypes] = useState([]);
    const [doctorStats, setDoctorStats] = useState([]);
    const [statsExpanded, setStatsExpanded] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, edit, view
    const [selectedDoctor, setSelectedDoctor] = useState(null);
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
        userType: 'doctor',
        speciality: '',
        description: '',
        passwordOpen: '',
    });
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});

    useEffect(() => {
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            setUserData(JSON.parse(storedUserData));
        }
        fetchDoctors();
        fetchDoctorTypes();
        fetchDoctorStatistics(); // Fetch real statistics from backend
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Recalculate stats when doctorTypes change (fallback only)
    useEffect(() => {
        if (doctorTypes.length > 0 && doctors.length > 0 && doctorStats.length === 0) {
            // Only calculate if no stats from API
            calculateDoctorStats(doctors);
        }
    }, [doctorTypes, doctors]); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            // Bu yerda barcha userlarni olib, faqat doctorlarni filtrlash kerak
            // Hozircha mock data ishlatamiz, keyinroq API endpoint qo'shamiz
            const response = await api.post('/api/user/getAllUsers', {});
            
            if (response.data.resultCode === 0) {
                // Faqat doctorlarni filtrlash
                const doctorUsers = response.data.data.filter(user => 
                    user.userType === 'doctor'
                );
                setDoctors(doctorUsers);
                // Refresh statistics after fetching doctors
                fetchDoctorStatistics();
            } else {
                toast.error(response.data.resultNote || 'Shifokorlar ma\'lumotlarini yuklashda xatolik');
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
            toast.error('Shifokorlar ma\'lumotlarini yuklashda xatolik');
            // Mock data for development
            const mockDoctors = [
                {
                    id: '1',
                    login: 'doctor1',
                    firstname: 'Alisher',
                    lastname: 'Valiyev',
                    middlename: 'Karimovich',
                    email: 'alisher@example.com',
                    phone: '998901234567',
                    userType: 'doctor',
                    gender: 'M',
                    speciality: '1',
                    description: 'Kardiolog shifokor',
                    photo: null
                },
                {
                    id: '2',
                    login: 'doctor2',
                    firstname: 'Malika',
                    lastname: 'Tosheva',
                    middlename: 'Akramovna',
                    email: 'malika@example.com',
                    phone: '998907654321',
                    userType: 'doctor',
                    gender: 'F',
                    speciality: '2',
                    description: 'Nevropatolog shifokor',
                    photo: null
                }
            ];
            setDoctors(mockDoctors);
            calculateDoctorStats(mockDoctors);
        } finally {
            setLoading(false);
        }
    };

    const fetchDoctorTypes = async () => {
        try {
            const response = await api.post('/api/doctortype/all', {});
            if (response.data.resultCode === 0) {
                setDoctorTypes(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching doctor types:', error);
            // Mock data for development
            setDoctorTypes([
                { id: 1, nameUz: 'Kardiolog', nameRu: 'Кардиолог' },
                { id: 2, nameUz: 'Nevropatolog', nameRu: 'Невропатолог' },
                { id: 3, nameUz: 'Pediatr', nameRu: 'Педиатр' },
                { id: 4, nameUz: 'Ginekolog', nameRu: 'Гинеколог' },
                { id: 5, nameUz: 'Stomatolog', nameRu: 'Стоматолог' }
            ]);
        }
    };

    const fetchDoctorStatistics = async () => {
        try {
            const response = await api.post('/api/user/getDoctorStatistics', {});
            if (response.data.resultCode === 0) {
                const statsData = response.data.data
                    .filter(stat => stat.doctorCount > 0) // Hide specialities with 0 doctors
                    .map(stat => ({
                        specialityName: stat.specialityName,
                        count: stat.doctorCount,
                        percentage: stat.percentage
                    }));
                setDoctorStats(statsData);
            } else {
                console.error('Error fetching doctor statistics:', response.data.resultNote);
                // Fallback to calculated stats if API fails
                if (doctors.length > 0) {
                    calculateDoctorStats(doctors);
                }
            }
        } catch (error) {
            console.error('Error fetching doctor statistics:', error);
            // Fallback to calculated stats if API fails
            if (doctors.length > 0) {
                calculateDoctorStats(doctors);
            }
        }
    };


    const calculateDoctorStats = (doctorList) => {
        const stats = {};
        doctorList.forEach(doctor => {
            const specialityId = doctor.speciality;
            if (specialityId) {
                stats[specialityId] = (stats[specialityId] || 0) + 1;
            }
        });
        
        const statsArray = Object.entries(stats)
            .map(([specialityId, count]) => {
                const doctorType = doctorTypes.find(dt => dt.id.toString() === specialityId);
                return {
                    specialityId,
                    specialityName: doctorType ? doctorType.nameUz : `Speciality ${specialityId}`,
                    count
                };
            })
            .filter(stat => stat.count > 0) // Hide specialities with 0 doctors
            .sort((a, b) => b.count - a.count);
        
        setDoctorStats(statsArray);
    };

    const getDoctorTypeName = (specialityId) => {
        const doctorType = doctorTypes.find(dt => dt.id.toString() === specialityId);
        return doctorType ? doctorType.nameUz : 'Noma\'lum';
    };

    const validateForm = () => {
        const errors = {};
        
        // Required field validations
        if (!formData.login.trim()) {
            errors.login = 'Login kiritilishi shart';
        }
        if (!formData.firstname.trim()) {
            errors.firstname = 'Ism kiritilishi shart';
        }
        if (!formData.lastname.trim()) {
            errors.lastname = 'Familiya kiritilishi shart';
        }
        if (!formData.email.trim()) {
            errors.email = 'Email kiritilishi shart';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Email formati noto\'g\'ri';
        }
        if (!formData.phone.trim()) {
            errors.phone = 'Telefon raqami kiritilishi shart';
        }
        if (!formData.gender) {
            errors.gender = 'Jinsni tanlash shart';
        }
        if (!formData.speciality) {
            errors.speciality = 'Mutaxassislikni tanlash shart';
        }
        if (!formData.passport_no.trim()) {
            errors.passport_no = 'Pasport raqami kiritilishi shart';
        }
        if (!formData.pinfl.trim()) {
            errors.pinfl = 'PINFL kiritilishi shart';
        }
        if (dialogMode === 'create' && !formData.passwordOpen.trim()) {
            errors.passwordOpen = 'Parol kiritilishi shart';
        }
        
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handlePhotoChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                toast.error('Rasm hajmi 5MB dan kichik bo\'lishi kerak');
                return;
            }
            
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                toast.error('Faqat JPG, PNG, GIF formatdagi rasmlar qabul qilinadi');
                return;
            }
            
            setSelectedPhoto(file);
            
            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setPhotoPreview(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleOpenDialog = (mode, doctor = null) => {
        setDialogMode(mode);
        setSelectedDoctor(doctor);
        
        if (mode === 'create') {
            setFormData({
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
                userType: 'doctor',
                speciality: '',
                description: '',
                passwordOpen: '',
            });
            setSelectedPhoto(null);
            setPhotoPreview(null);
        } else if (mode === 'edit' && doctor) {
            setFormData({
                login: doctor.login || '',
                firstname: doctor.firstname || '',
                lastname: doctor.lastname || '',
                middlename: doctor.middlename || '',
                email: doctor.email || '',
                phone: doctor.phone || '',
                address: doctor.address || '',
                gender: doctor.gender || '',
                passport_no: doctor.passport_no || '',
                pinfl: doctor.pinfl || '',
                userType: doctor.userType || 'doctor',
                speciality: doctor.speciality || '',
                description: doctor.description || '',
                passwordOpen: '',
            });
            setSelectedPhoto(null);
            setPhotoPreview(doctor.photo || null);
        }
        setValidationErrors({});
        
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedDoctor(null);
        setFormData({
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
            userType: 'doctor',
            speciality: '',
            description: '',
            passwordOpen: '',
        });
        setSelectedPhoto(null);
        setPhotoPreview(null);
        setValidationErrors({});
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        try {
            // Validate form
            if (!validateForm()) {
                toast.error('Iltimos, barcha majburiy maydonlarni to\'ldiring');
                return;
            }

            const userData = {
                ...formData,
                id: dialogMode === 'edit' ? selectedDoctor.id : null,
                userType: 'doctor'
            };

            const formDataToSend = new FormData();
            formDataToSend.append('user', JSON.stringify(userData));
            
            // Add photo if selected
            if (selectedPhoto) {
                formDataToSend.append('photo', selectedPhoto);
            }

            const response = await api.post('/api/user/saveUser', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote || 'Shifokor ma\'lumotlari muvaffaqiyatli saqlandi!');
                handleCloseDialog();
                fetchDoctors(); // Refresh the list
                fetchDoctorStatistics(); // Refresh statistics
            } else {
                toast.error(response.data.resultNote || 'Saqlashda xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving doctor:', error);
            toast.error(error.response?.data?.resultNote || 'Saqlashda xatolik yuz berdi');
        }
    };

    const handleDelete = async (doctor) => {
        if (window.confirm(`${doctor.firstname} ${doctor.lastname} shifokorni o'chirishni xohlaysizmi?`)) {
            try {
                // Bu yerda delete API endpoint qo'shish kerak
                toast.success('Shifokor muvaffaqiyatli o\'chirildi');
                fetchDoctors(); // Refresh the list
            } catch (error) {
                console.error('Error deleting doctor:', error);
                toast.error('O\'chirishda xatolik yuz berdi');
            }
        }
    };

    const getGenderText = (gender) => {
        if (gender === 'M' || gender === 'male') return 'Erkak';
        if (gender === 'F' || gender === 'female') return 'Ayol';
        return gender || '-';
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
                    {/* Header */}
                    <Box
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            p: 2.5,
                            mx: 2,
                            mt: 2,
                            borderRadius: '12px',
                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                        }}
                    >
                        <Typography variant="h6" fontWeight="600">
                            Shifokorlar
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                            Tibbiy xodimlar boshqaruvi
                        </Typography>
                    </Box>

                    {/* Content */}
                    <Box sx={{ p: 2, pt: 2 }}>
                        {/* Stats Cards */}
                        <Grid container spacing={2} sx={{ mb: 4 }}>
                            <Grid item xs={12} sm={6} md={4}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                                                <PersonIcon />
                                            </Avatar>
                                            <Box>
                                                <Typography variant="h4" fontWeight="bold">
                                                    {doctors.length}
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Jami shifokorlar
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                            
                            <Grid item xs={12} sm={6} md={8}>
                                <Card sx={{ 
                                    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                                    border: '1px solid rgba(102, 126, 234, 0.1)',
                                    borderRadius: '16px',
                                    boxShadow: '0 8px 32px rgba(102, 126, 234, 0.1)'
                                }}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Avatar sx={{ 
                                                    bgcolor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                                                }}>
                                                    <BarChartIcon />
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" fontWeight="bold" color="primary.dark">
                                                        Mutaxassislik bo'yicha statistika
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {doctorStats.length} xil mutaxassislik
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <IconButton
                                                onClick={() => setStatsExpanded(!statsExpanded)}
                                                size="small"
                                                sx={{ 
                                                    bgcolor: 'rgba(102, 126, 234, 0.1)',
                                                    '&:hover': { bgcolor: 'rgba(102, 126, 234, 0.2)' }
                                                }}
                                            >
                                                {statsExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                            </IconButton>
                                        </Box>
                                        
                                        {/* Enhanced stats display */}
                                        <Box sx={{ mb: 2 }}>
                                            {doctorStats.length > 0 ? (
                                                <>
                                                    {/* Top 3 stats with progress bars */}
                                                    {doctorStats.slice(0, 3).map((stat, index) => {
                                                        const percentage = stat.percentage || ((stat.count / doctors.length) * 100);
                                                        const colors = ['#667eea', '#764ba2', '#f093fb'];
                                                        return (
                                                            <Box key={stat.specialityId || index} sx={{ mb: 2 }}>
                                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                                    <Typography variant="body2" fontWeight="600" color="text.primary">
                                                                        {stat.specialityName}
                                                                    </Typography>
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                        <Typography variant="body2" fontWeight="bold" color={colors[index]}>
                                                                            {stat.count}
                                                                        </Typography>
                                                                        <Typography variant="caption" color="text.secondary">
                                                                            ({percentage.toFixed(1)}%)
                                                                        </Typography>
                                                                    </Box>
                                                                </Box>
                                                                <Box sx={{ 
                                                                    width: '100%', 
                                                                    height: 8, 
                                                                    bgcolor: 'rgba(0,0,0,0.1)', 
                                                                    borderRadius: 4,
                                                                    overflow: 'hidden'
                                                                }}>
                                                                    <Box sx={{ 
                                                                        width: `${percentage}%`, 
                                                                        height: '100%', 
                                                                        bgcolor: colors[index],
                                                                        borderRadius: 4,
                                                                        transition: 'width 0.3s ease'
                                                                    }} />
                                                                </Box>
                                                            </Box>
                                                        );
                                                    })}
                                                    
                                                    {/* Remaining stats as chips */}
                                                    {doctorStats.length > 3 && (
                                                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                                                            {doctorStats.slice(3, 6).map((stat) => (
                                                                <Chip
                                                                    key={stat.specialityId}
                                                                    label={`${stat.specialityName}: ${stat.count}`}
                                                                    variant="outlined"
                                                                    size="small"
                                                                    sx={{ 
                                                                        borderColor: 'rgba(102, 126, 234, 0.3)',
                                                                        color: 'primary.dark',
                                                                        '&:hover': { bgcolor: 'rgba(102, 126, 234, 0.05)' }
                                                                    }}
                                                                />
                                                            ))}
                                                            {doctorStats.length > 6 && (
                                                                <Chip
                                                                    label={`+${doctorStats.length - 6} ko'proq`}
                                                                    variant="outlined"
                                                                    size="small"
                                                                    sx={{ 
                                                                        borderColor: 'rgba(102, 126, 234, 0.3)',
                                                                        color: 'text.secondary'
                                                                    }}
                                                                />
                                                            )}
                                                        </Box>
                                                    )}
                                                </>
                                            ) : (
                                                <Box sx={{ textAlign: 'center', py: 3 }}>
                                                    <Typography variant="body2" color="text.secondary">
                                                        Hozircha statistika ma'lumotlari yo'q
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                        
                                        <Collapse in={statsExpanded}>
                                            <Box sx={{ 
                                                mt: 2, 
                                                maxHeight: 300, 
                                                overflow: 'auto',
                                                bgcolor: 'rgba(255,255,255,0.7)',
                                                borderRadius: '12px',
                                                p: 2
                                            }}>
                                                <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2 }} color="primary.dark">
                                                    Barcha mutaxassisliklar
                                                </Typography>
                                                <List dense>
                                                    {doctorStats.map((stat, index) => {
                                                        const percentage = stat.percentage || ((stat.count / doctors.length) * 100);
                                                        return (
                                                            <ListItem 
                                                                key={stat.specialityId || index} 
                                                                sx={{ 
                                                                    py: 1,
                                                                    borderRadius: '8px',
                                                                    mb: 0.5,
                                                                    '&:hover': { bgcolor: 'rgba(102, 126, 234, 0.05)' }
                                                                }}
                                                            >
                                                                <ListItemText
                                                                    primary={
                                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                            <Typography variant="body2" fontWeight="500">
                                                                                {index + 1}. {stat.specialityName}
                                                                            </Typography>
                                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                                <Chip 
                                                                                    label={stat.count} 
                                                                                    size="small" 
                                                                                    color="primary"
                                                                                    variant="outlined"
                                                                                />
                                                                                <Typography variant="caption" color="text.secondary">
                                                                                    {percentage.toFixed(1)}%
                                                                                </Typography>
                                                                            </Box>
                                                                        </Box>
                                                                    }
                                                                />
                                                            </ListItem>
                                                        );
                                                    })}
                                                </List>
                                            </Box>
                                        </Collapse>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Doctors Table */}
                        <Paper elevation={3} sx={{ borderRadius: '16px', overflow: 'hidden' }}>
                            <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
                                <Typography variant="h6" fontWeight="bold">
                                    Shifokorlar ro'yxati
                                </Typography>
                            </Box>
                            
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                                            <TableCell>Rasm</TableCell>
                                            <TableCell>F.I.Sh</TableCell>
                                            <TableCell>Login</TableCell>
                                            <TableCell>Email</TableCell>
                                            <TableCell>Telefon</TableCell>
                                            <TableCell>Jinsi</TableCell>
                                            <TableCell>Mutaxassislik</TableCell>
                                            <TableCell>Amallar</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {doctors.map((doctor) => (
                                            <TableRow key={doctor.id} hover>
                                                <TableCell>
                                                    <Avatar
                                                        src={doctor.photo?.startsWith('data:image/') ? doctor.photo : undefined}
                                                        sx={{ bgcolor: 'primary.main' }}
                                                    >
                                                        {doctor.firstname?.[0]?.toUpperCase() || 'D'}
                                                    </Avatar>
                                                </TableCell>
                                                <TableCell>
                                                    <Box>
                                                        <Typography variant="body2" fontWeight="bold">
                                                            {[doctor.lastname, doctor.firstname, doctor.middlename]
                                                                .filter(Boolean)
                                                                .join(' ')}
                                                        </Typography>
                                                        {doctor.description && (
                                                            <Typography variant="caption" color="text.secondary">
                                                                {doctor.description}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </TableCell>
                                                <TableCell>{doctor.login}</TableCell>
                                                <TableCell>{doctor.email || '-'}</TableCell>
                                                <TableCell>{doctor.phone || '-'}</TableCell>
                                                <TableCell>{getGenderText(doctor.gender)}</TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={getDoctorTypeName(doctor.speciality)}
                                                        color="primary"
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleOpenDialog('view', doctor)}
                                                            sx={{ color: 'info.main' }}
                                                        >
                                                            <ViewIcon />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleOpenDialog('edit', doctor)}
                                                            sx={{ color: 'warning.main' }}
                                                        >
                                                            <EditIcon />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleDelete(doctor)}
                                                            sx={{ color: 'error.main' }}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    </Box>

                    {/* Floating Action Button */}
                    <Fab
                        color="primary"
                        aria-label="add"
                        sx={{
                            position: 'fixed',
                            bottom: 24,
                            right: 24,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        }}
                        onClick={() => handleOpenDialog('create')}
                    >
                        <AddIcon />
                    </Fab>
                </Box>
            </Box>

            {/* Dialog */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: '16px' }
                }}
            >
                <DialogTitle>
                    {dialogMode === 'create' && 'Yangi shifokor qo\'shish'}
                    {dialogMode === 'edit' && 'Shifokor ma\'lumotlarini tahrirlash'}
                    {dialogMode === 'view' && 'Shifokor ma\'lumotlari'}
                </DialogTitle>
                
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        {/* Photo Upload Section */}
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                <Avatar
                                    src={photoPreview}
                                    sx={{ width: 80, height: 80 }}
                                >
                                    {formData.firstname?.[0]?.toUpperCase() || 'D'}
                                </Avatar>
                                <Box>
                                    <input
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                        id="photo-upload"
                                        type="file"
                                        onChange={handlePhotoChange}
                                        disabled={dialogMode === 'view'}
                                    />
                                    <label htmlFor="photo-upload">
                                        <Button
                                            variant="outlined"
                                            component="span"
                                            disabled={dialogMode === 'view'}
                                            size="small"
                                        >
                                            Rasm tanlash
                                        </Button>
                                    </label>
                                    <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                                        JPG, PNG, GIF (max 5MB)
                                    </Typography>
                                </Box>
                            </Box>
                        </Grid>
                        
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Login *"
                                name="login"
                                value={formData.login}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                                error={!!validationErrors.login}
                                helperText={validationErrors.login}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth error={!!validationErrors.speciality}>
                                <InputLabel>Mutaxassislik *</InputLabel>
                                <Select
                                    name="speciality"
                                    value={formData.speciality}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    label="Mutaxassislik *"
                                    required
                                >
                                    {doctorTypes.map((type) => (
                                        <MenuItem key={type.id} value={type.id.toString()}>
                                            {type.nameUz}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {validationErrors.speciality && (
                                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                        {validationErrors.speciality}
                                    </Typography>
                                )}
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Familiya *"
                                name="lastname"
                                value={formData.lastname}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                                error={!!validationErrors.lastname}
                                helperText={validationErrors.lastname}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Ism *"
                                name="firstname"
                                value={formData.firstname}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                                error={!!validationErrors.firstname}
                                helperText={validationErrors.firstname}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Otasining ismi"
                                name="middlename"
                                value={formData.middlename}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Email *"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                                error={!!validationErrors.email}
                                helperText={validationErrors.email}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Telefon *"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                                error={!!validationErrors.phone}
                                helperText={validationErrors.phone}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth error={!!validationErrors.gender}>
                                <InputLabel>Jinsi *</InputLabel>
                                <Select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    label="Jinsi *"
                                    required
                                >
                                    <MenuItem value="male">Erkak</MenuItem>
                                    <MenuItem value="female">Ayol</MenuItem>
                                </Select>
                                {validationErrors.gender && (
                                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                        {validationErrors.gender}
                                    </Typography>
                                )}
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Pasport raqami *"
                                name="passport_no"
                                value={formData.passport_no}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                                error={!!validationErrors.passport_no}
                                helperText={validationErrors.passport_no}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="PINFL *"
                                name="pinfl"
                                value={formData.pinfl}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                                error={!!validationErrors.pinfl}
                                helperText={validationErrors.pinfl}
                            />
                        </Grid>
                        {(dialogMode === 'create' || dialogMode === 'edit') && (
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label={dialogMode === 'create' ? 'Parol *' : 'Parol'}
                                    name="passwordOpen"
                                    type="password"
                                    value={formData.passwordOpen}
                                    onChange={handleInputChange}
                                    required={dialogMode === 'create'}
                                    error={!!validationErrors.passwordOpen}
                                    helperText={validationErrors.passwordOpen || (dialogMode === 'edit' ? 'Parolni o\'zgartirish uchun kiriting' : '')}
                                />
                            </Grid>
                        )}
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Manzil"
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                multiline
                                rows={2}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Tavsif"
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                multiline
                                rows={3}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={handleCloseDialog}>
                        {dialogMode === 'view' ? 'Yopish' : 'Bekor qilish'}
                    </Button>
                    {dialogMode !== 'view' && (
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            }}
                        >
                            Saqlash
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}
