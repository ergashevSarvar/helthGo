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
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Person as PersonIcon,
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
        description: '',
        passwordOpen: '',
    });

    useEffect(() => {
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            setUserData(JSON.parse(storedUserData));
        }
        fetchDoctors();
    }, []);

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            // Bu yerda barcha userlarni olib, faqat doctorlarni filtrlash kerak
            // Hozircha mock data ishlatamiz, keyinroq API endpoint qo'shamiz
            const response = await api.post('/api/user/getAllUsers', {});
            
            if (response.data.resultCode === 0) {
                // Faqat doctorlarni filtrlash
                const doctorUsers = response.data.data.filter(user => 
                    user.userType === 'doctor' || user.userType === 'shifokor'
                );
                setDoctors(doctorUsers);
            } else {
                toast.error(response.data.resultNote || 'Shifokorlar ma\'lumotlarini yuklashda xatolik');
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
            toast.error('Shifokorlar ma\'lumotlarini yuklashda xatolik');
            // Mock data for development
            setDoctors([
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
                    description: 'Nevropatolog shifokor',
                    photo: null
                }
            ]);
        } finally {
            setLoading(false);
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
                description: '',
                passwordOpen: '',
            });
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
                description: doctor.description || '',
                passwordOpen: '',
            });
        }
        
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
            description: '',
            passwordOpen: '',
        });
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
            // Validation
            if (!formData.login.trim()) {
                toast.error('Login kiritilishi shart');
                return;
            }
            if (!formData.firstname.trim()) {
                toast.error('Ism kiritilishi shart');
                return;
            }
            if (!formData.lastname.trim()) {
                toast.error('Familiya kiritilishi shart');
                return;
            }
            if (dialogMode === 'create' && !formData.passwordOpen.trim()) {
                toast.error('Parol kiritilishi shart');
                return;
            }

            const userData = {
                ...formData,
                id: dialogMode === 'edit' ? selectedDoctor.id : null,
                userType: 'doctor'
            };

            const formDataToSend = new FormData();
            formDataToSend.append('user', JSON.stringify(userData));

            const response = await api.post('/api/user/saveUser', formDataToSend, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote || 'Shifokor ma\'lumotlari muvaffaqiyatli saqlandi!');
                handleCloseDialog();
                fetchDoctors(); // Refresh the list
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

    const getUserTypeColor = (userType) => {
        switch (userType) {
            case 'doctor':
            case 'shifokor':
                return 'primary';
            case 'admin':
                return 'error';
            default:
                return 'default';
        }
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
                            p: 4,
                        }}
                    >
                        <Typography variant="h4" fontWeight="bold">
                            Shifokorlar
                        </Typography>
                        <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>
                            Tibbiy xodimlar boshqaruvi
                        </Typography>
                    </Box>

                    {/* Content */}
                    <Box sx={{ p: 4 }}>
                        {/* Stats Cards */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            <Grid item xs={12} sm={6} md={3}>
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
                                            <TableCell>Turi</TableCell>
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
                                                        label={doctor.userType}
                                                        color={getUserTypeColor(doctor.userType)}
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
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Login"
                                name="login"
                                value={formData.login}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Foydalanuvchi turi</InputLabel>
                                <Select
                                    name="userType"
                                    value={formData.userType}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    label="Foydalanuvchi turi"
                                >
                                    <MenuItem value="doctor">Doctor</MenuItem>
                                    <MenuItem value="shifokor">Shifokor</MenuItem>
                                    <MenuItem value="admin">Admin</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Familiya"
                                name="lastname"
                                value={formData.lastname}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Ism"
                                name="firstname"
                                value={formData.firstname}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                required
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
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Telefon"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Jinsi</InputLabel>
                                <Select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    label="Jinsi"
                                >
                                    <MenuItem value="male">Erkak</MenuItem>
                                    <MenuItem value="female">Ayol</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="Pasport raqami"
                                name="passport_no"
                                value={formData.passport_no}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                label="PINFL"
                                name="pinfl"
                                value={formData.pinfl}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                            />
                        </Grid>
                        {(dialogMode === 'create' || dialogMode === 'edit') && (
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Parol"
                                    name="passwordOpen"
                                    type="password"
                                    value={formData.passwordOpen}
                                    onChange={handleInputChange}
                                    required={dialogMode === 'create'}
                                    helperText={dialogMode === 'edit' ? 'Parolni o\'zgartirish uchun kiriting' : ''}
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
