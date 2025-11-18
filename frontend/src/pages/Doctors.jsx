// src/pages/Doctors.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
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
    InputAdornment,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Person as PersonIcon,
    Search as SearchIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

export default function Doctors() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('shifokorlar');
    const [loading, setLoading] = useState(true);
    const [dialogLoading, setDialogLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [doctorTypes, setDoctorTypes] = useState([]);
    const [doctorStats, setDoctorStats] = useState([]);
    const [selectedSpeciality, setSelectedSpeciality] = useState('all'); // 'all' or speciality id
    const [filteredDoctors, setFilteredDoctors] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, edit, view
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [doctorToDelete, setDoctorToDelete] = useState(null);
    const { t, i18n } = useTranslation();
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
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState({
        page: 0,
        pageSize: 10,
    });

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

    // Filter doctors based on selected specialty
    useEffect(() => {
        if (selectedSpeciality === 'all') {
            setFilteredDoctors(doctors);
        } else {
            // Call backend API to get doctors by specialty
            fetchDoctorsBySpeciality(selectedSpeciality);
        }
    }, [doctors, selectedSpeciality]); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            // Faqat shifokorlarni olish uchun maxsus endpoint
            const response = await api.post('/api/doctor/all', {});
            
            if (response.data.resultCode === 0) {
                // API allaqachon faqat doctorlarni qaytaradi
                const doctorsData = response.data.data;
                console.log('Fetched doctors with speciality:', doctorsData.map(d => ({ 
                    id: d.id, 
                    login: d.login, 
                    speciality: d.speciality, 
                    specialityType: typeof d.speciality 
                })));
                setDoctors(doctorsData);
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

    const fetchDoctorsBySpeciality = async (specialityId) => {
        try {
            const response = await api.post('/api/doctor/bySpeciality', {
                specialityId: specialityId
            });
            
            if (response.data.resultCode === 0) {
                setFilteredDoctors(response.data.data);
            } else {
                toast.error(response.data.resultNote || 'Mutaxassislik bo\'yicha shifokorlarni yuklashda xatolik');
                setFilteredDoctors([]);
            }
        } catch (error) {
            console.error('Error fetching doctors by speciality:', error);
            toast.error('Mutaxassislik bo\'yicha shifokorlarni yuklashda xatolik');
            setFilteredDoctors([]);
        }
    };

    const fetchDoctorTypes = async () => {
        try {
            const response = await api.post('/api/doctortype/all', {});
            if (response.data.resultCode === 0) {
                const types = response.data.data;
                console.log('Fetched doctor types:', types.map(dt => ({ id: dt.id, nameUz: dt.nameUz, idType: typeof dt.id })));
                setDoctorTypes(types);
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
            const response = await api.post('/api/doctortype/statistics', {});
            if (response.data.resultCode === 0) {
                const statsData = response.data.data
                    .filter(stat => stat.doctorCount > 0) // Hide specialities with 0 doctors
                    .map(stat => ({
                        specialityId: stat.specialityId,
                        specialityName: stat.specialityNameUz,
                        count: stat.doctorCount,
                        percentage: null // DoctorStatisticsDto doesn't have percentage
                    }));
                setDoctorStats(statsData);
                
                // If currently selected specialty no longer exists, switch to "all"
                if (selectedSpeciality !== 'all') {
                    const selectedExists = statsData.some(stat => 
                        String(stat.specialityId) === String(selectedSpeciality)
                    );
                    if (!selectedExists) {
                        setSelectedSpeciality('all');
                    }
                }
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
                    specialityId: specialityId, // Keep as string to match API
                    specialityName: doctorType ? doctorType.nameUz : `Speciality ${specialityId}`,
                    count
                };
            })
            .filter(stat => stat.count > 0) // Hide specialities with 0 doctors
            .sort((a, b) => b.count - a.count);
        
        setDoctorStats(statsArray);
        
        // If currently selected specialty no longer exists, switch to "all"
        if (selectedSpeciality !== 'all') {
            const selectedExists = statsArray.some(stat => 
                String(stat.specialityId) === String(selectedSpeciality)
            );
            if (!selectedExists) {
                setSelectedSpeciality('all');
            }
        }
    };

    const getDoctorTypeName = (specialityId, doctorDescription = '') => {
        // First, try to get speciality name from backend-provided data
        if (doctorDescription && doctorDescription.includes('||SPECIALITY:')) {
            const specialityPart = doctorDescription.split('||SPECIALITY:')[1];
            if (specialityPart) {
                const [nameUz, nameRu] = specialityPart.split('|');
                if (i18n.language === 'ru') {
                    return nameRu || nameUz || 'Неизвестно';
                } else {
                    return nameUz || nameRu || 'Noma\'lum';
                }
            }
        }
        
        // Fallback to original method if backend data not available
        if (!specialityId || specialityId === '' || doctorTypes.length === 0) {
            return i18n.language === 'ru' ? 'Неизвестно' : 'Noma\'lum';
        }
        
        // Try different comparison methods
        let doctorType = null;
        
        // Method 1: Direct ID comparison (number to number)
        doctorType = doctorTypes.find(dt => dt.id === specialityId);
        
        // Method 2: String comparison
        if (!doctorType) {
            const specialityIdStr = String(specialityId).trim();
            doctorType = doctorTypes.find(dt => String(dt.id).trim() === specialityIdStr);
        }
        
        // Method 3: Number comparison (convert string to number)
        if (!doctorType && !isNaN(specialityId)) {
            const specialityIdNum = Number(specialityId);
            doctorType = doctorTypes.find(dt => dt.id === specialityIdNum);
        }
        
        if (doctorType) {
            // Return name based on current language
            if (i18n.language === 'ru') {
                return doctorType.nameRu || doctorType.nameUz || 'Неизвестно';
            } else {
                return doctorType.nameUz || doctorType.nameRu || 'Noma\'lum';
            }
        }
        
        // If still not found, return unknown
        return i18n.language === 'ru' ? 'Неизвестно' : 'Noma\'lum';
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

    const handleOpenDialog = async (mode, doctor = null) => {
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
        } else if ((mode === 'edit' || mode === 'view') && doctor) {
            // For edit and view modes, fetch detailed doctor information using the API
            setDialogLoading(true);
            try {
                const response = await api.post('/api/user/userById', {
                    userId: doctor.id
                });
                
                if (response.data.resultCode === 0 && response.data.data) {
                    const doctorDetails = response.data.data;
                    setFormData({
                        login: doctorDetails.login || '',
                        firstname: doctorDetails.firstname || '',
                        lastname: doctorDetails.lastname || '',
                        middlename: doctorDetails.middlename || '',
                        email: doctorDetails.email || '',
                        phone: doctorDetails.phone || '',
                        address: doctorDetails.address || '',
                        gender: doctorDetails.gender || '',
                        passport_no: doctorDetails.passport_no || '',
                        pinfl: doctorDetails.pinfl || '',
                        userType: doctorDetails.userType || 'doctor',
                        speciality: doctorDetails.speciality || '',
                        description: doctorDetails.description || '',
                        passwordOpen: '',
                    });
                    setSelectedPhoto(null);
                    setPhotoPreview(getPhotoUrl(doctorDetails.photo));
                    setSelectedDoctor(doctorDetails);
                } else {
                    // Show specific error message from API
                    const errorMessage = response.data.resultNote || 'Foydalanuvchi ma\'lumotlari topilmadi';
                    toast.error(errorMessage);
                    
                    // Fallback to using the data from the table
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
                    setPhotoPreview(getPhotoUrl(doctor.photo));
                }
            } catch (error) {
                console.error('Error fetching doctor details:', error);
                
                // Show specific error message
                let errorMessage = 'Ma\'lumotlarni yuklashda xatolik yuz berdi';
                if (error.response?.status === 403) {
                    errorMessage = 'Ruxsat berilmagan (403). Foydalanuvchi ma\'lumotlarini ko\'rish huquqi yo\'q';
                } else if (error.response?.data?.resultNote) {
                    errorMessage = error.response.data.resultNote;
                } else if (error.response?.data?.message) {
                    errorMessage = error.response.data.message;
                }
                toast.error(errorMessage);
                
                // Fallback to using the data from the table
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
                setPhotoPreview(getPhotoUrl(doctor.photo));
            } finally {
                setDialogLoading(false);
            }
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
                userType: 'doctor',
                // If passwordOpen is provided, also set it as password for backend processing
                password: formData.passwordOpen || formData.password || ''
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
            // Show specific error message from backend
            const errorMessage = error.response?.data?.resultNote || 
                               error.response?.data?.message || 
                               error.message || 
                               'Saqlashda xatolik yuz berdi';
            toast.error(errorMessage);
        }
    };

    const handleDeleteClick = (doctor) => {
        setDoctorToDelete(doctor);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!doctorToDelete) return;
        
        try {
            const response = await api.post('/api/doctor/delete', { id: doctorToDelete.id });
            if (response.data.resultCode === 0) {
                toast.success(i18n.language === 'ru' ? 'Врач успешно удален' : 'Shifokor muvaffaqiyatli o\'chirildi');
                fetchDoctors(); // Refresh the list
                fetchDoctorStatistics(); // Refresh statistics
                setDeleteDialogOpen(false);
                setDoctorToDelete(null);
            } else {
                toast.error(response.data.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении' : 'O\'chirishda xatolik yuz berdi'));
            }
        } catch (error) {
            console.error('Error deleting doctor:', error);
            toast.error(error.response?.data?.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении врача' : 'O\'chirishda xatolik yuz berdi'));
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setDoctorToDelete(null);
    };

    const getGenderText = (gender) => {
        if (gender === 'M' || gender === 'male') return 'Erkak';
        if (gender === 'F' || gender === 'female') return 'Ayol';
        return gender || '-';
    };

    const handleSpecialityFilter = (specialityId) => {
        setSelectedSpeciality(specialityId);
    };

    // Helper function to get photo URL
    const getPhotoUrl = (photoPath) => {
        if (!photoPath) return null;
        
        // If it's already a data URL (base64), return as is
        if (photoPath.startsWith('data:image/')) {
            return photoPath;
        }
        
        // If it's already a full URL, return as is
        if (photoPath.startsWith('http://') || photoPath.startsWith('https://')) {
            return photoPath;
        }
        
        // If it's a file path, construct the URL to static/photos directory
        if (photoPath && photoPath.trim() !== '') {
            // Remove any leading slashes and construct the full URL
            const cleanPath = photoPath.replace(/^\/+/, '');
            // Try both possible backend URLs
            const baseUrl = window.location.origin;
            return `${baseUrl}/photos/${cleanPath}`;
        }
        
        return null;
    };

    // DataGrid columns definition
    const columns = [
        {
            field: 'photo',
            headerName: 'Rasm',
            width: 80,
            renderCell: (params) => (
                <Avatar
                    src={getPhotoUrl(params.row.photo)}
                    sx={{ bgcolor: 'primary.main', width: 40, height: 40 }}
                >
                    {params.row.firstname?.[0]?.toUpperCase() || 'D'}
                </Avatar>
            ),
            sortable: false,
            filterable: false,
        },
        {
            field: 'fullName',
            headerName: 'F.I.Sh',
            width: 200,
            valueGetter: (params) => {
                return [params.row.lastname, params.row.firstname, params.row.middlename]
                    .filter(Boolean)
                    .join(' ');
            },
            renderCell: (params) => (
                <Box>
                    <Typography variant="body2" fontWeight="bold">
                        {params.value}
                    </Typography>
                    {params.row.description && (
                        <Typography variant="caption" color="text.secondary">
                            {params.row.description.includes('||SPECIALITY:') 
                                ? params.row.description.split('||SPECIALITY:')[0] 
                                : params.row.description}
                        </Typography>
                    )}
                </Box>
            ),
        },
        {
            field: 'login',
            headerName: 'Login',
            width: 120,
        },
        {
            field: 'email',
            headerName: 'Email',
            width: 180,
            renderCell: (params) => params.value || '-',
        },
        {
            field: 'phone',
            headerName: 'Telefon',
            width: 130,
            renderCell: (params) => params.value || '-',
        },
        {
            field: 'gender',
            headerName: 'Jinsi',
            width: 80,
            renderCell: (params) => getGenderText(params.value),
        },
        {
            field: 'speciality',
            headerName: 'Mutaxassislik',
            width: 150,
            renderCell: (params) => (
                <Chip
                    label={getDoctorTypeName(params.value, params.row.description)}
                    color="primary"
                    size="small"
                />
            ),
        },
        {
            field: 'actions',
            headerName: 'Amallar',
            width: 120,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton
                        size="small"
                        onClick={() => handleOpenDialog('view', params.row)}
                        sx={{ color: 'info.main' }}
                    >
                        <ViewIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => handleOpenDialog('edit', params.row)}
                        sx={{ color: 'warning.main' }}
                    >
                        <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => handleDeleteClick(params.row)}
                        sx={{ color: 'error.main' }}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
            ),
            sortable: false,
            filterable: false,
        },
    ];

    // Filter doctors based on search text
    const filteredDoctorsWithSearch = filteredDoctors.filter((doctor) => {
        if (!searchText) return true;
        
        const searchLower = searchText.toLowerCase();
        const fullName = [doctor.lastname, doctor.firstname, doctor.middlename]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
        const specialityName = getDoctorTypeName(doctor.speciality, doctor.description).toLowerCase();
        
        return (
            fullName.includes(searchLower) ||
            (doctor.login || '').toLowerCase().includes(searchLower) ||
            (doctor.email || '').toLowerCase().includes(searchLower) ||
            (doctor.phone || '').toLowerCase().includes(searchLower) ||
            specialityName.includes(searchLower)
        );
    });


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
                            Tibbiy markaz shifokorlari boshqaruvi
                        </Typography>
                    </Box>

                    {/* Content */}
                    <Box sx={{ p: 3, pt: 2 }}>
                        {/* Stats Cards */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            <Grid item xs={12}>
                                <Paper sx={{ 
                                    p: 4,
                                    borderRadius: '16px',
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                    background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
                                    border: '1px solid rgba(102, 126, 234, 0.1)'
                                }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                                        <Box sx={{ 
                                            bgcolor: 'primary.main', 
                                            borderRadius: '12px', 
                                            p: 1.5, 
                                            mr: 2,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            <PersonIcon sx={{ color: 'white', fontSize: 24 }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="h5" fontWeight="bold" color="primary.main">
                                                Mutaxassislik bo'yicha statistika
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                                Jami: {doctors.length} ta shifokor ro'yxatda
                                            </Typography>
                                        </Box>
                                    </Box>
                                    
                                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                                        {/* "Barchasi" chip - always first */}
                                        <Chip
                                            label={`Barchasi: ${doctors.length}`}
                                            variant={selectedSpeciality === 'all' ? 'filled' : 'outlined'}
                                            color={selectedSpeciality === 'all' ? 'primary' : 'default'}
                                            onClick={() => handleSpecialityFilter('all')}
                                            sx={{ 
                                                fontSize: '14px',
                                                height: '40px',
                                                px: 2,
                                                cursor: 'pointer',
                                                fontWeight: selectedSpeciality === 'all' ? 'bold' : 'normal',
                                                boxShadow: selectedSpeciality === 'all' ? '0 4px 12px rgba(102, 126, 234, 0.3)' : 'none',
                                                '&:hover': {
                                                    backgroundColor: selectedSpeciality === 'all' ? 'primary.dark' : 'action.hover',
                                                    transform: 'translateY(-2px)',
                                                    boxShadow: '0 6px 16px rgba(102, 126, 234, 0.2)'
                                                },
                                                transition: 'all 0.3s ease'
                                            }}
                                        />
                                        
                                        {/* Specialty chips */}
                                        {doctorStats.length > 0 ? (
                                            doctorStats.map((stat) => (
                                                <Chip
                                                    key={stat.specialityId}
                                                    label={`${stat.specialityName}: ${stat.count}`}
                                                    variant={String(selectedSpeciality) === String(stat.specialityId) ? 'filled' : 'outlined'}
                                                    color={String(selectedSpeciality) === String(stat.specialityId) ? 'primary' : 'default'}
                                                    onClick={() => handleSpecialityFilter(stat.specialityId)}
                                                    sx={{ 
                                                        fontSize: '14px',
                                                        height: '40px',
                                                        px: 2,
                                                        cursor: 'pointer',
                                                        fontWeight: String(selectedSpeciality) === String(stat.specialityId) ? 'bold' : 'normal',
                                                        boxShadow: String(selectedSpeciality) === String(stat.specialityId) ? '0 4px 12px rgba(102, 126, 234, 0.3)' : 'none',
                                                        '&:hover': {
                                                            backgroundColor: String(selectedSpeciality) === String(stat.specialityId) ? 'primary.dark' : 'action.hover',
                                                            transform: 'translateY(-2px)',
                                                            boxShadow: '0 6px 16px rgba(102, 126, 234, 0.2)'
                                                        },
                                                        transition: 'all 0.3s ease'
                                                    }}
                                                />
                                            ))
                                        ) : (
                                            <Typography variant="body2" color="text.secondary" sx={{ ml: 2, py: 1 }}>
                                                Hozircha mutaxassislik ma'lumotlari yo'q
                                            </Typography>
                                        )}
                                    </Box>
                                </Paper>
                            </Grid>
                        </Grid>

<<<<<<< HEAD
                        {/* Doctors Table */}
                        <Paper elevation={0} sx={{ 
                            borderRadius: '20px', 
                            overflow: 'hidden',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                            border: '1px solid rgba(0,0,0,0.05)'
                        }}>
                            <Box sx={{ 
                                p: 4, 
                                borderBottom: '1px solid rgba(0,0,0,0.06)',
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                color: 'white'
                            }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Box>
                                        <Typography variant="h5" fontWeight="bold">
                                            Shifokorlar ro'yxati
                                        </Typography>
                                        <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                                            {selectedSpeciality === 'all' 
                                                ? `Jami ${filteredDoctors.length} ta shifokor`
                                                : `${filteredDoctors.length} ta shifokor topildi`
                                            }
                                        </Typography>
                                    </Box>
                                </Box>
                            </Box>
                            
                            <TableContainer sx={{ maxHeight: '70vh' }}>
                                <Table stickyHeader>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2
                                            }}>
                                                Rasm
                                            </TableCell>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2,
                                                minWidth: 200
                                            }}>
                                                F.I.Sh
                                            </TableCell>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2
                                            }}>
                                                Login
                                            </TableCell>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2,
                                                minWidth: 180
                                            }}>
                                                Email
                                            </TableCell>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2
                                            }}>
                                                Telefon
                                            </TableCell>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2
                                            }}>
                                                Jinsi
                                            </TableCell>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2,
                                                minWidth: 150
                                            }}>
                                                Mutaxassislik
                                            </TableCell>
                                            <TableCell sx={{ 
                                                backgroundColor: '#f8f9fa',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                borderBottom: '2px solid #e9ecef',
                                                py: 2,
                                                textAlign: 'center'
                                            }}>
                                                Amallar
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredDoctors.length > 0 ? (
                                            filteredDoctors.map((doctor, index) => (
                                                <TableRow 
                                                    key={doctor.id} 
                                                    hover
                                                    sx={{
                                                        '&:hover': {
                                                            backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                            transform: 'scale(1.001)',
                                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                                        },
                                                        transition: 'all 0.2s ease',
                                                        backgroundColor: index % 2 === 0 ? 'transparent' : 'rgba(0,0,0,0.02)'
                                                    }}
                                                >
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Avatar
                                                            src={getPhotoUrl(doctor.photo)}
                                                            sx={{ 
                                                                bgcolor: 'primary.main',
                                                                width: 48,
                                                                height: 48,
                                                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                                                            }}
                                                        >
                                                            {doctor.firstname?.[0]?.toUpperCase() || 'D'}
                                                        </Avatar>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Box>
                                                            <Typography variant="body1" fontWeight="600" sx={{ mb: 0.5 }}>
                                                                {[doctor.lastname, doctor.firstname, doctor.middlename]
                                                                    .filter(Boolean)
                                                                    .join(' ')}
                                                            </Typography>
                                                            {doctor.description && (
                                                                <Typography variant="caption" color="text.secondary" sx={{ 
                                                                    display: 'block',
                                                                    maxWidth: 200,
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap'
                                                                }}>
                                                                    {doctor.description.includes('||SPECIALITY:') 
                                                                        ? doctor.description.split('||SPECIALITY:')[0] 
                                                                        : doctor.description}
                                                                </Typography>
                                                            )}
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Typography variant="body2" fontWeight="500" color="primary.main">
                                                            {doctor.login}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Typography variant="body2">
                                                            {doctor.email || '-'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Typography variant="body2">
                                                            {doctor.phone || '-'}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Chip
                                                            label={getGenderText(doctor.gender)}
                                                            size="small"
                                                            variant="outlined"
                                                            color={doctor.gender === 'M' ? 'info' : 'secondary'}
                                                            sx={{ 
                                                                fontWeight: 'bold',
                                                                borderRadius: '8px'
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Chip
                                                            label={getDoctorTypeName(doctor.speciality, doctor.description)}
                                                            color="primary"
                                                            size="small"
                                                            sx={{ 
                                                                fontWeight: 'bold',
                                                                borderRadius: '12px',
                                                                boxShadow: '0 2px 8px rgba(102, 126, 234, 0.2)'
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ py: 2 }}>
                                                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleOpenDialog('view', doctor)}
                                                                sx={{ 
                                                                    color: 'info.main',
                                                                    bgcolor: 'rgba(33, 150, 243, 0.1)',
                                                                    '&:hover': {
                                                                        bgcolor: 'rgba(33, 150, 243, 0.2)',
                                                                        transform: 'scale(1.1)'
                                                                    },
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                            >
                                                                <ViewIcon fontSize="small" />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleOpenDialog('edit', doctor)}
                                                                sx={{ 
                                                                    color: 'warning.main',
                                                                    bgcolor: 'rgba(255, 152, 0, 0.1)',
                                                                    '&:hover': {
                                                                        bgcolor: 'rgba(255, 152, 0, 0.2)',
                                                                        transform: 'scale(1.1)'
                                                                    },
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                            >
                                                                <EditIcon fontSize="small" />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => handleDeleteClick(doctor)}
                                                                sx={{ 
                                                                    color: 'error.main',
                                                                    bgcolor: 'rgba(244, 67, 54, 0.1)',
                                                                    '&:hover': {
                                                                        bgcolor: 'rgba(244, 67, 54, 0.2)',
                                                                        transform: 'scale(1.1)'
                                                                    },
                                                                    transition: 'all 0.2s ease'
                                                                }}
                                                            >
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </Box>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={8} sx={{ textAlign: 'center', py: 8 }}>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                                        <PersonIcon sx={{ fontSize: 64, color: 'text.disabled' }} />
                                                        <Typography variant="h6" color="text.secondary" fontWeight="500">
                                                            {selectedSpeciality === 'all' 
                                                                ? 'Hozircha shifokorlar ro\'yxati bo\'sh' 
                                                                : 'Tanlangan mutaxassislik bo\'yicha shifokorlar topilmadi'
                                                            }
                                                        </Typography>
                                                        <Typography variant="body2" color="text.disabled">
                                                            Yangi shifokor qo'shish uchun "+" tugmasini bosing
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
=======
                        {/* Search and DataGrid */}
                        <Paper elevation={3} sx={{ borderRadius: '16px', overflow: 'hidden' }}>
                            <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6" fontWeight="bold">
                                        Shifokorlar ro'yxati
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Jami: {filteredDoctorsWithSearch.length} ta shifokor
                                    </Typography>
                                </Box>
                                
                                {/* Search Field */}
                                <TextField
                                    fullWidth
                                    variant="outlined"
                                    placeholder="Shifokor qidirish (ism, login, email, telefon, mutaxassislik...)"
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SearchIcon color="action" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '12px',
                                            backgroundColor: '#f8f9fa',
                                            '&:hover': {
                                                backgroundColor: '#f0f0f0',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#fff',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                            
                            {/* DataGrid */}
                            <Box sx={{ height: 600, width: '100%' }}>
                                <DataGrid
                                    rows={filteredDoctorsWithSearch}
                                    columns={columns}
                                    pageSize={paginationModel.pageSize}
                                    page={paginationModel.page}
                                    onPageChange={(newPage) => setPaginationModel(prev => ({ ...prev, page: newPage }))}
                                    onPageSizeChange={(newPageSize) => setPaginationModel(prev => ({ ...prev, pageSize: newPageSize }))}
                                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                                    checkboxSelection={false}
                                    disableSelectionOnClick
                                    sx={{
                                        border: 'none',
                                        '& .MuiDataGrid-cell': {
                                            borderBottom: '1px solid #f0f0f0',
                                        },
                                        '& .MuiDataGrid-columnHeaders': {
                                            backgroundColor: '#f8f9fa',
                                            borderBottom: '2px solid #e0e0e0',
                                            fontWeight: 'bold',
                                        },
                                        '& .MuiDataGrid-row:hover': {
                                            backgroundColor: '#f5f5f5',
                                        },
                                        '& .MuiDataGrid-footerContainer': {
                                            borderTop: '2px solid #e0e0e0',
                                            backgroundColor: '#f8f9fa',
                                        },
                                    }}
                                    localeText={{
                                        // Pagination
                                        footerRowSelected: (count) => `${count} ta tanlangan`,
                                        footerTotalRows: 'Jami qatorlar:',
                                        // No results
                                        noRowsLabel: selectedSpeciality === 'all' 
                                            ? 'Hozircha shifokorlar ro\'yxati bo\'sh' 
                                            : 'Tanlangan filtr bo\'yicha shifokorlar topilmadi',
                                        // Error
                                        errorOverlayDefaultLabel: 'Xatolik yuz berdi',
                                        // Pagination
                                        MuiTablePagination: {
                                            labelRowsPerPage: 'Sahifada:',
                                            labelDisplayedRows: ({ from, to, count }) => 
                                                `${from}–${to} / ${count !== -1 ? count : `${to} dan ko'p`}`,
                                        },
                                    }}
                                />
                            </Box>
>>>>>>> 63868771b88f7e2719a550c41b431491ed942257
                        </Paper>
                    </Box>

                    {/* Floating Action Button */}
                    <Fab
                        color="primary"
                        aria-label="add"
                        sx={{
                            position: 'fixed',
                            bottom: 32,
                            right: 32,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
                            width: 64,
                            height: 64,
                            '&:hover': {
                                background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                                boxShadow: '0 12px 32px rgba(102, 126, 234, 0.6)',
                                transform: 'scale(1.1)',
                            },
                            transition: 'all 0.3s ease'
                        }}
                        onClick={() => handleOpenDialog('create')}
                    >
                        <AddIcon sx={{ fontSize: 28 }} />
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
                    {dialogLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress />
                            <Typography sx={{ ml: 2 }}>Ma'lumotlar yuklanmoqda...</Typography>
                        </Box>
                    ) : (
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
                                placeholder={dialogMode === 'view' && !formData.login ? 'Ma\'lumot kiritilmagan' : ''}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            {dialogMode === 'view' ? (
                                <TextField
                                    fullWidth
                                    label="Mutaxassislik *"
                                    value={getDoctorTypeName(formData.speciality, selectedDoctor?.description)}
                                    disabled={true}
                                    placeholder={!formData.speciality ? 'Ma\'lumot kiritilmagan' : ''}
                                />
                            ) : (
                                <FormControl fullWidth error={!!validationErrors.speciality}>
                                    <InputLabel>Mutaxassislik *</InputLabel>
                                    <Select
                                        name="speciality"
                                        value={formData.speciality}
                                        onChange={handleInputChange}
                                        label="Mutaxassislik *"
                                        required
                                    >
                                        {doctorTypes.map((type) => (
                                            <MenuItem key={type.id} value={type.id.toString()}>
                                                {i18n.language === 'ru' ? (type.nameRu || type.nameUz) : (type.nameUz || type.nameRu)}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {validationErrors.speciality && (
                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                            {validationErrors.speciality}
                                        </Typography>
                                    )}
                                </FormControl>
                            )}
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
                                placeholder={dialogMode === 'view' && !formData.lastname ? 'Ma\'lumot kiritilmagan' : ''}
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
                                placeholder={dialogMode === 'view' && !formData.firstname ? 'Ma\'lumot kiritilmagan' : ''}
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
                                    displayEmpty
                                    renderValue={(selected) => {
                                        if (!selected && dialogMode === 'view') {
                                            return <em style={{ color: '#999' }}>Ma'lumot kiritilmagan</em>;
                                        }
                                        if (selected === 'M') return 'Erkak';
                                        if (selected === 'F') return 'Ayol';
                                        return selected;
                                    }}
                                >
                                    <MenuItem value="M">Erkak</MenuItem>
                                    <MenuItem value="F">Ayol</MenuItem>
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
                                value={formData.description && formData.description.includes('||SPECIALITY:') 
                                    ? formData.description.split('||SPECIALITY:')[0] 
                                    : formData.description}
                                onChange={handleInputChange}
                                disabled={dialogMode === 'view'}
                                multiline
                                rows={3}
                            />
                        </Grid>
                        </Grid>
                    )}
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

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={handleDeleteCancel}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { 
                        borderRadius: '16px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    pb: 1,
                    background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                    color: 'white',
                    borderRadius: '16px 16px 0 0'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ 
                            bgcolor: 'rgba(255,255,255,0.2)', 
                            borderRadius: '50%', 
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <DeleteIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            {i18n.language === 'ru' ? 'Подтверждение удаления' : 'O\'chirishni tasdiqlash'}
                        </Typography>
                    </Box>
                </DialogTitle>
                
                <DialogContent sx={{ pt: 3, pb: 2 }}>
                    <Typography variant="body1" sx={{ mb: 2, color: 'text.primary' }}>
                        {i18n.language === 'ru' 
                            ? 'Вы уверены, что хотите удалить врача?'
                            : 'Shifokorni o\'chirishni xohlaysizmi?'
                        }
                    </Typography>
                    {doctorToDelete && (
                        <Box sx={{ 
                            bgcolor: 'rgba(255, 107, 107, 0.1)', 
                            borderRadius: '8px', 
                            p: 2,
                            border: '1px solid rgba(255, 107, 107, 0.2)'
                        }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1, color: 'error.main' }}>
                                {i18n.language === 'ru' ? 'Врач:' : 'Shifokor:'}
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'text.primary' }}>
                                {[doctorToDelete.lastname, doctorToDelete.firstname, doctorToDelete.middlename]
                                    .filter(Boolean)
                                    .join(' ') || doctorToDelete.login}
                            </Typography>
                            {doctorToDelete.speciality && (
                                <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                                    {i18n.language === 'ru' ? 'Специальность:' : 'Mutaxassislik:'} {getDoctorTypeName(doctorToDelete.speciality, doctorToDelete.description)}
                                </Typography>
                            )}
                        </Box>
                    )}
                    <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary', fontStyle: 'italic' }}>
                        {i18n.language === 'ru' 
                            ? 'Это действие нельзя отменить.'
                            : 'Bu amalni bekor qilib bo\'lmaydi.'
                        }
                    </Typography>
                </DialogContent>
                
                <DialogActions sx={{ p: 3, pt: 2, gap: 2 }}>
                    <Button
                        onClick={handleDeleteCancel}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            borderColor: 'grey.300',
                            color: 'text.primary',
                            '&:hover': {
                                borderColor: 'grey.400',
                                bgcolor: 'grey.50'
                            }
                        }}
                    >
                        {i18n.language === 'ru' ? 'Отмена' : 'Bekor qilish'}
                    </Button>
                    <Button
                        onClick={handleDeleteConfirm}
                        variant="contained"
                        color="error"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                            boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)',
                            '&:hover': {
                                background: 'linear-gradient(135deg, #ee5a6f 0%, #dd4a5f 100%)',
                                boxShadow: '0 6px 16px rgba(255, 107, 107, 0.4)'
                            }
                        }}
                        startIcon={<DeleteIcon />}
                    >
                        {i18n.language === 'ru' ? 'Удалить' : 'O\'chirish'}
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}
