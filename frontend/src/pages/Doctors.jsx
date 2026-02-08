// src/pages/Doctors.jsx
import React, { useState, useEffect, useMemo } from 'react';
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
    Autocomplete,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Checkbox,
    Avatar,
    Chip,
    CircularProgress,
    Grid,
    InputAdornment,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormLabel,
    useTheme as useMuiTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Person as PersonIcon,
    Search as SearchIcon,
    Close as CloseIcon,
    BarChart as StatisticsIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
} from '@mui/icons-material';
import {
    gridPageCountSelector,
    gridPageSelector,
    useGridApiContext,
    useGridSelector,
} from '@mui/x-data-grid';
import { Pagination, PaginationItem } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import DraggableFab from '../components/DraggableFab';
import api from '../api/axios';
import { lowCategoryAPI, categoryAPI, topCategoryAPI, doctorServicesAPI, roomAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';

export default function Doctors() {
    const [activeItem, setActiveItem] = useState('doctors');
    const [loading, setLoading] = useState(true);
    const [dialogLoading, setDialogLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();

    // Helper function to convert hex to rgba
    const hexToRgba = (hex, alpha) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const CustomPagination = () => {
        const apiRef = useGridApiContext();
        const page = useGridSelector(apiRef, gridPageSelector);
        const pageCount = useGridSelector(apiRef, gridPageCountSelector);

        return (
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                px: 2,
                py: 1,
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="body2" sx={{
                        color: 'text.secondary',
                        fontWeight: 500,
                        display: { xs: 'none', sm: 'block' }
                    }}>
                        {t('rows_per_page')}
                    </Typography>
                    <Select
                        value={paginationModel.pageSize}
                        onChange={(event) => {
                            setPaginationModel((prev) => ({
                                ...prev,
                                pageSize: parseInt(event.target.value, 10),
                                page: 0,
                            }));
                        }}
                        size="small"
                        variant="outlined"
                        MenuProps={{
                            anchorOrigin: { vertical: 'top', horizontal: 'left' },
                            transformOrigin: { vertical: 'bottom', horizontal: 'left' },
                        }}
                        sx={{
                            height: '32px',
                            minWidth: '64px',
                            borderRadius: '8px',
                            fontSize: '0.85rem',
                            fontWeight: 600,
                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#fff',
                            '& .MuiOutlinedInput-notchedOutline': {
                                borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0,0,0,0.1)',
                            },
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: theme.colors.primary,
                            },
                        }}
                    >
                        {[5, 10, 25, 50, 100].map((size) => (
                            <MenuItem key={size} value={size} sx={{ fontWeight: 500 }}>{size}</MenuItem>
                        ))}
                    </Select>
                </Box>

                <Pagination
                    color="primary"
                    shape="rounded"
                    count={pageCount}
                    page={page + 1}
                    onChange={(event, value) => apiRef.current.setPage(value - 1)}
                    renderItem={(item) => (
                        <PaginationItem
                            slots={{ previous: NavigateBeforeIcon, next: NavigateNextIcon }}
                            {...item}
                            sx={{
                                borderRadius: '8px',
                                fontWeight: 600,
                                '&.Mui-selected': {
                                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                    color: '#fff',
                                    boxShadow: `0 4px 12px ${theme.colors.primary}4D`,
                                    '&:hover': {
                                        background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                                    }
                                },
                            }}
                        />
                    )}
                />
            </Box>
        );
    };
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
    const [statisticsDialogOpen, setStatisticsDialogOpen] = useState(false);
    const [selectedDoctorForStats, setSelectedDoctorForStats] = useState(null);
    const [doctorReports, setDoctorReports] = useState([]);
    const [reportFormData, setReportFormData] = useState({
        summa: '',
        paidType: 'naqd',
        description: ''
    });
    const [reportDialogLoading, setReportDialogLoading] = useState(false);
    const [dateFilter, setDateFilter] = useState({
        startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days ago
        endDate: new Date().toISOString().split('T')[0] // today
    });
    const { t, i18n } = useTranslation();
    const isSuperAdmin = (userData?.userType || userData?.user_type)?.toLowerCase() === 'superadmin';
    const isAdmin = (userData?.userType || userData?.user_type)?.toLowerCase() === 'admin';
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
        birthDate: '',
        userType: 'doctor',
        speciality: '',
        smena: 'day',
        description: '',
        passwordOpen: '',
        experience: '',
        room: '',
        doctorType: 'hybrid',
    });
    const [selectedPhoto, setSelectedPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [validationErrors, setValidationErrors] = useState({});
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState(() => {
        const savedPageSize = localStorage.getItem('doctorsPageSize');
        return {
            page: 0,
            pageSize: savedPageSize ? parseInt(savedPageSize, 10) : 10,
        };
    });

    // Save pageSize to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('doctorsPageSize', paginationModel.pageSize);
    }, [paginationModel.pageSize]);
    const [servicesDialogOpen, setServicesDialogOpen] = useState(false);
    const [availableServices, setAvailableServices] = useState([]);
    const [selectedServices, setSelectedServices] = useState([]);
    const [serviceSearchText, setServiceSearchText] = useState('');
    const [draggedItem, setDraggedItem] = useState(null);
    const [servicesDialogPosition, setServicesDialogPosition] = useState('center'); // 'center' or 'right'
    const [selectedServiceTopCategory, setSelectedServiceTopCategory] = useState(null);
    const [selectedServiceCategory, setSelectedServiceCategory] = useState(null);
    const [categories, setCategories] = useState([]);
    const [topCategories, setTopCategories] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [imageLightboxOpen, setImageLightboxOpen] = useState(false);
    const [lightboxImageUrl, setLightboxImageUrl] = useState(null);
    const [doctorReportSummaries, setDoctorReportSummaries] = useState({}); // {doctorId: {total, cash, electronic}}
    const [allUsers, setAllUsers] = useState([]); // Barcha foydalanuvchilar (user_type bo'yicha filter qilish uchun)
    const [activeTab, setActiveTab] = useState('doctors'); // 'doctors' | 'nurses' | 'registrars'

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');

        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            setUserData(JSON.parse(storedUserData));
        }
        fetchDoctors();
        fetchDoctorTypes();
        fetchDoctorStatistics(); // Fetch real statistics from backend
        fetchRooms();
        fetchUsers();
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

    // Foydalanuvchilarni olish (doctor va admin sonini hisoblash uchun)
    const fetchUsers = async () => {
        try {
            const response = await api.post('/api/user/all', {});
            if (response.data.resultCode === 0) {
                setAllUsers(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching users for stats:', error);
        }
    };

    const fetchDoctors = async () => {
        try {
            setLoading(true);
            // Faqat shifokorlarni olish uchun maxsus endpoint
            const response = await api.post('/api/doctor/all', {});

            if (response.data.resultCode === 0) {
                // API allaqachon faqat doctorlarni qaytaradi
                const allData = response.data.data || [];
                // Shifokorlar va hamshiralarni ajratib olamiz
                const doctorsData = allData.filter(u => (u.userType || u.user_type)?.toLowerCase() === 'doctor');
                const nursesData = allData.filter(u => (u.userType || u.user_type)?.toLowerCase() === 'nurse');

                setDoctors(doctorsData);
                // Hamshiralarni alohida saqlashimiz kerak bo'lishi mumkin, 
                // lekin hozircha doctors state'ini filter orqali ishlatamiz yoki yangi state qoshish kerak
                // User so'roviga ko'ra Shifokorlardan keyin Hamshira tab qo'shiladi.
                // Shifokorlar ichidagi Hamshira olib tashlanadi.

                // Refresh statistics after fetching doctors
                fetchDoctorStatistics();
                // Superadmin uchun hisobot summalarini olish
                fetchAllDoctorReportSummaries(allData);
            } else {
                toast.error(response.data.resultNote || t('error_loading_doctors'));
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
            toast.error(t('error_loading_doctors'));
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
                toast.error(response.data.resultNote || t('error_loading_by_specialization'));
                setFilteredDoctors([]);
            }
        } catch (error) {
            console.error('Error fetching doctors by speciality:', error);
            toast.error(t('error_loading_by_specialization'));
            setFilteredDoctors([]);
        }
    };

    const fetchDoctorTypes = async () => {
        try {
            const response = await api.post('/api/doctortype/all', {});
            if (response.data.resultCode === 0) {
                const types = response.data.data;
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

    const fetchRooms = async () => {
        try {
            const response = await roomAPI.getAll();
            if (response.data.resultCode === 0) {
                setRooms(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching rooms:', error);
        }
    };

    const fetchDoctorStatistics = async () => {
        try {
            const response = await api.post('/api/doctortype/statistics', {});
            if (response.data.resultCode === 0) {
                const statsData = response.data.data
                    .filter(stat => stat.doctorCount > 0) // Hide specialities with 0 doctors
                    .filter(stat => stat.specialityNameUz?.toLowerCase() !== 'hamshira') // Hamshirani bu yerdan olib tashlaymiz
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

    // Superadmin uchun barcha shifokorlarning hisobot summasini olish
    const fetchAllDoctorReportSummaries = async (doctorsList) => {
        const storedUserData = localStorage.getItem('userData');
        if (!storedUserData) return;

        const user = JSON.parse(storedUserData);
        if (user.userType !== 'superadmin') return;

        // Son 30 kun uchun hisobotlarni olish
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const endDate = new Date().toISOString().split('T')[0];

        const summaries = {};

        // Har bir shifokor uchun hisobotlarni parallel olish
        const promises = doctorsList.map(async (doctor) => {
            try {
                const response = await api.post('/api/doctor-report/by-doctor', {
                    doctorId: String(doctor.id),
                    startDate: startDate,
                    endDate: endDate
                });

                if (response.data.resultCode === 0 && response.data.data) {
                    const reports = response.data.data;
                    const total = reports.reduce((sum, r) => sum + (r.summa || 0), 0);
                    const cash = reports.filter(r => r.paidType === 'naqd').reduce((sum, r) => sum + (r.summa || 0), 0);
                    const electronic = reports.filter(r => r.paidType === 'electron').reduce((sum, r) => sum + (r.summa || 0), 0);

                    summaries[doctor.id] = { total, cash, electronic };
                } else {
                    summaries[doctor.id] = { total: 0, cash: 0, electronic: 0 };
                }
            } catch (error) {
                console.error(`Error fetching reports for doctor ${doctor.id}:`, error);
                summaries[doctor.id] = { total: 0, cash: 0, electronic: 0 };
            }
        });

        await Promise.all(promises);
        setDoctorReportSummaries(summaries);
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
            .filter(stat => stat.specialityName?.toLowerCase() !== 'hamshira') // Hamshirani bu yerdan olib tashlaymiz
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

        // Normalize specialityId - handle null, undefined, empty string
        if (!specialityId || specialityId === '' || specialityId === 'null' || specialityId === 'undefined') {
            if (doctorTypes.length === 0) {
                return i18n.language === 'ru' ? 'Неизвестно' : 'Noma\'lum';
            }
            // If specialityId is empty but doctorTypes exist, return unknown
            return i18n.language === 'ru' ? 'Неизвестно' : 'Noma\'lum';
        }

        // If doctorTypes not loaded yet, return unknown
        if (doctorTypes.length === 0) {
            return i18n.language === 'ru' ? 'Неизвестно' : 'Noma\'lum';
        }

        // Try different comparison methods
        let doctorType = null;

        // Normalize specialityId to string and trim
        const specialityIdStr = String(specialityId).trim();

        // Method 1: String comparison (most reliable)
        doctorType = doctorTypes.find(dt => String(dt.id).trim() === specialityIdStr);

        // Method 2: Number comparison (convert string to number)
        if (!doctorType && !isNaN(specialityIdStr)) {
            const specialityIdNum = Number(specialityIdStr);
            doctorType = doctorTypes.find(dt => dt.id === specialityIdNum);
        }

        // Method 3: Direct ID comparison (number to number) - fallback
        if (!doctorType && typeof specialityId === 'number') {
            doctorType = doctorTypes.find(dt => dt.id === specialityId);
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
        // Login: required for all; format (Latin letters/numbers, not starting with number) only for new users
        if (!formData.login.trim()) {
            errors.login = t('login_required');
        } else if (dialogMode === 'create' && !/^[a-zA-Z][a-zA-Z0-9]*$/.test(formData.login.trim())) {
            errors.login = t('login_invalid_format');
        }
        if (!formData.firstname.trim()) {
            errors.firstname = t('firstname_required');
        }
        if (!formData.lastname.trim()) {
            errors.lastname = t('lastname_required');
        }
        if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = t('email_format_error');
        }

        // Telefon raqam validatsiyasi: +998 XX XXX XX XX (13 ta belgi)
        if (!formData.phone.trim()) {
            errors.phone = t('phone_required');
        } else {
            const phoneClean = formData.phone.replace(/\s/g, ''); // Bo'shliqlarni olib tashlash
            if (!/^\+998\d{9}$/.test(phoneClean)) {
                errors.phone = t('phone_format_error');
            }
        }

        if (!formData.gender) {
            errors.gender = t('gender_required');
        }
        // Mutaxassislik faqat shifokorlar va hamshiralar uchun majburiy
        if ((formData.userType === 'doctor' || formData.userType === 'nurse') && !formData.speciality) {
            errors.speciality = t('specialization_required');
        }

        // Pasport raqami validatsiyasi: 2 ta katta harf + 7 ta raqam (AA1234567)
        if (formData.passport_no && !/^[A-Z]{2}\d{7}$/.test(formData.passport_no.trim())) {
            errors.passport_no = t('passport_format_error');
        }

        // PINFL validatsiyasi: 14 ta raqam
        if (formData.pinfl && !/^\d{14}$/.test(formData.pinfl.trim())) {
            errors.pinfl = t('pinfl_format_error');
        }

        if (dialogMode === 'create' && !formData.passwordOpen.trim()) {
            errors.passwordOpen = t('password_required');
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handlePhotoChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                toast.error(t('photo_size_error'));
                return;
            }

            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            if (!allowedTypes.includes(file.type)) {
                toast.error(t('photo_format_error'));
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


    const handleOpenDialog = async (mode, doctor = null) => {
        setDialogMode(mode);
        setSelectedDoctor(doctor);

        // Ensure doctorTypes are loaded before opening dialog
        if (doctorTypes.length === 0) {
            await fetchDoctorTypes();
        }

        // Load available services, categories, and topCategories if not already loaded
        // This is needed to display selected services properly
        if (availableServices.length === 0 || categories.length === 0 || topCategories.length === 0) {
            try {
                await loadAvailableServices();
            } catch (error) {
                console.error('Error loading available services:', error);
                // Don't block dialog opening if services fail to load
            }
        }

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
                birthDate: '',
                userType: 'doctor',
                speciality: '',
                smena: 'day',
                description: '',
                passwordOpen: '',
                experience: '',
                room: '',
            });
            setSelectedPhoto(null);
            setPhotoPreview(null);
            setSelectedServices([]); // Clear selected services for create mode
        } else if (mode === 'edit' && doctor) {
            // For edit mode, fetch detailed doctor information using the API
            setDialogLoading(true);
            try {
                const response = await api.post('/api/user/userById', {
                    userId: doctor.id
                });

                if (response.data.resultCode === 0 && response.data.data) {
                    const doctorDetails = response.data.data;
                    // Convert speciality to string for Select component
                    const specialityValue = doctorDetails.speciality != null && doctorDetails.speciality !== ''
                        ? String(doctorDetails.speciality).trim()
                        : '';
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
                        birthDate: doctorDetails.birthDate || doctorDetails.birth_date || '',
                        userType: doctorDetails.userType || 'doctor',
                        speciality: specialityValue,
                        smena: doctorDetails.smena || 'day',
                        description: doctorDetails.description || '',
                        passwordOpen: '',
                        experience: doctorDetails.experience || '',
                        room: doctorDetails.room ? String(doctorDetails.room) : '',
                        doctorType: doctorDetails.doctorType || 'hybrid',
                    });
                    setSelectedPhoto(null);
                    setPhotoPreview(getPhotoUrl(doctorDetails.photo));
                    setSelectedDoctor(doctorDetails);
                } else {
                    // Show specific error message from API
                    const errorMessage = response.data.resultNote || t('error_loading_user');
                    toast.error(errorMessage);

                    // Fallback to using the data from the table
                    const fallbackSpeciality = doctor.speciality ? String(doctor.speciality).trim() : '';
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
                        birthDate: doctor.birthDate || doctor.birth_date || '',
                        userType: doctor.userType || 'doctor',
                        speciality: fallbackSpeciality,
                        smena: doctor.smena || 'day',
                        description: doctor.description || '',
                        passwordOpen: '',
                        experience: doctor.experience || '',
                        room: doctor.room ? String(doctor.room) : '',
                        doctorType: doctor.doctorType || 'hybrid',
                    });
                    setSelectedPhoto(null);
                    setPhotoPreview(getPhotoUrl(doctor.photo));
                    setSelectedDoctor(doctor);
                }

                // Load doctor services for edit mode
                const doctorId = (response.data.resultCode === 0 && response.data.data)
                    ? response.data.data.id
                    : (doctor?.id || selectedDoctor?.id);
                if (mode === 'edit' && doctorId) {
                    try {
                        await loadDoctorServices(doctorId);
                    } catch (serviceError) {
                        // Silently handle service loading errors - don't block dialog opening
                        console.error('Error loading doctor services:', serviceError);
                        setSelectedServices([]);
                    }
                } else {
                    // Clear selected services for create mode
                    setSelectedServices([]);
                }
            } catch (error) {
                console.error('Error fetching doctor details:', error);

                // Only show toast error for critical client errors (4xx status codes)
                // Don't show error for network issues, server errors (5xx), or if we can fallback to table data
                if (error.response && typeof error.response.status === 'number' &&
                    error.response.status >= 400 && error.response.status < 500) {
                    // Only show for client errors (4xx), not for server errors or network issues
                    let errorMessage = t('error_loading_user');
                    if (error.response.status === 403) {
                        errorMessage = t('error_loading_user_permission');
                    } else if (error.response.data?.resultNote) {
                        errorMessage = error.response.data.resultNote;
                    } else if (error.response.data?.message) {
                        errorMessage = error.response.data.message;
                    }
                    toast.error(errorMessage);
                }
                // If no real error response, network error, or server error, silently fallback to table data

                // Fallback to using the data from the table
                const fallbackSpeciality = doctor.speciality ? String(doctor.speciality).trim() : '';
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
                    birthDate: doctor.birthDate || doctor.birth_date || '',
                    userType: doctor.userType || 'doctor',
                    speciality: fallbackSpeciality,
                    smena: doctor.smena || 'day',
                    description: doctor.description || '',
                    passwordOpen: '',
                    experience: doctor.experience || '',
                    room: doctor.room ? String(doctor.room) : '',
                    doctorType: doctor.doctorType || 'hybrid',
                });
                setSelectedPhoto(null);
                setPhotoPreview(getPhotoUrl(doctor.photo));
                setSelectedDoctor(doctor);

                // Load doctor services even in catch block for edit mode
                if (mode === 'edit' && doctor?.id) {
                    try {
                        await loadDoctorServices(doctor.id);
                    } catch (serviceError) {
                        // Silently handle service loading errors
                        console.error('Error loading doctor services in catch block:', serviceError);
                        setSelectedServices([]);
                    }
                }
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
            birthDate: '',
            userType: 'doctor',
            speciality: '',
            smena: 'day',
            description: '',
            passwordOpen: '',
            experience: '',
        });
        setSelectedPhoto(null);
        setPhotoPreview(null);
        setValidationErrors({});
        setSelectedServices([]);
        setAvailableServices([]);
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
                toast.error(t('fill_all_required'));
                return;
            }

            // Trim all string data except password
            const trimmedData = {};
            Object.keys(formData).forEach(key => {
                if (typeof formData[key] === 'string' && key !== 'password' && key !== 'passwordOpen') {
                    trimmedData[key] = formData[key].trim();
                } else {
                    trimmedData[key] = formData[key];
                }
            });

            const userData = {
                ...trimmedData,
                id: dialogMode === 'edit' ? selectedDoctor.id : null,
                // Foydalanuvchi ro'liga qarab userType ni belgilaymiz - admin bo'lsa 'admin', aks holda o'z qiymati (doctor yoki nurse)
                userType: formData.userType === 'admin' ? 'admin' : formData.userType,
                // If passwordOpen is provided, also set it as password for backend processing
                password: formData.passwordOpen || formData.password || '',
                // Convert room to integer if provided
                room: formData.room ? parseInt(formData.room) : null,
                doctorType: formData.doctorType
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
                const savedUser = response.data.data;
                const userId = savedUser?.id || (dialogMode === 'edit' ? selectedDoctor.id : null);

                // Save doctor services if services are selected
                if (userId && selectedServices.length > 0) {
                    try {
                        const servicesToSave = selectedServices.map(lowCategoryId => {
                            const service = availableServices.find(s => s.id.toString() === lowCategoryId.toString());
                            return {
                                userId: userId,
                                lowCategoryId: lowCategoryId.toString(),
                                topCategoryId: service?.topCategoryId || null,
                                categoryId: service?.categoryId || null
                            };
                        });

                        await api.post('/api/doctorservices/save', {
                            userId: userId,
                            services: servicesToSave
                        });
                    } catch (error) {
                        console.error('Error saving doctor services:', error);
                        toast.error(t('error_saving_services'));
                    }
                }

                toast.success(response.data.resultNote || t('success_saved'));
                handleCloseDialog();
                // Ro'yxatlarni yangilash
                fetchDoctors(); // Refresh doctors list
                fetchDoctorStatistics(); // Refresh specialization statistics
                fetchUsers(); // Refresh users list for Shifokorlar/Registratorlar soni
            } else {
                toast.error(response.data.resultNote || t('error_saving'));
            }
        } catch (error) {
            console.error('Error saving doctor:', error);
            // Show specific error message from backend
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                t('error_saving');
            toast.error(errorMessage);
        }
    };

    const handleDeleteClick = (doctor) => {
        setDoctorToDelete(doctor);
        setDeleteDialogOpen(true);
    };

    const handleOpenStatisticsDialog = async (doctor) => {
        setSelectedDoctorForStats(doctor);
        setStatisticsDialogOpen(true);
        setReportDialogLoading(true);

        try {
            // Fetch doctor hisobotlar
            // Convert doctorId to string as backend expects String type
            const doctorIdStr = String(doctor.id);
            console.log('Fetching reports for doctor ID:', doctorIdStr);
            console.log('JWT Token:', localStorage.getItem('token'));
            const startDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            const endDate = new Date().toISOString().split('T')[0];
            console.log('API URL:', `/api/doctor-report/by-doctor`);
            const response = await api.post(`/api/doctor-report/by-doctor`, {
                doctorId: doctorIdStr,
                startDate: startDate,
                endDate: endDate
            });
            console.log('API Response:', response);
            if (response.data.resultCode === 0) {
                setDoctorReports(response.data.data || []);
            } else {
                setDoctorReports([]);
                toast.error(t('error_loading_reports') + ': ' + (response.data.resultNote || ''));
            }
        } catch (error) {
            console.error('Error fetching doctor hisobotlar:', error);
            console.error('Error response:', error.response);
            setDoctorReports([]);
            if (error.response?.status === 403) {
                toast.error('Ruxsat berilmagan! Tizimga qayta kiring.');
            } else {
                toast.error(t('error_loading_reports') + ': ' + (error.response?.data?.resultNote || error.message));
            }
        } finally {
            setReportDialogLoading(false);
        }
    };

    const handleCloseStatisticsDialog = () => {
        setStatisticsDialogOpen(false);
        setSelectedDoctorForStats(null);
        setDoctorReports([]);
        setReportFormData({
            summa: '',
            paidType: 'naqd',
            description: ''
        });
        setDateFilter({
            startDate: '',
            endDate: ''
        });
    };

    const handleReportFormChange = (event) => {
        const { name, value } = event.target;
        setReportFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDateFilterChange = async (event) => {
        const { name, value } = event.target;
        const newFilter = {
            ...dateFilter,
            [name]: value
        };
        setDateFilter(newFilter);

        // Refresh data when both dates are set
        if (selectedDoctorForStats && newFilter.startDate && newFilter.endDate) {
            setReportDialogLoading(true);
            try {
                // Convert doctorId to string as backend expects String type
                const doctorIdStr = String(selectedDoctorForStats.id);
                const response = await api.post(`/api/doctor-report/by-doctor`, {
                    doctorId: doctorIdStr,
                    startDate: newFilter.startDate,
                    endDate: newFilter.endDate
                });
                if (response.data.resultCode === 0) {
                    setDoctorReports(response.data.data || []);
                }
            } catch (error) {
                console.error('Error refreshing reports:', error);
            } finally {
                setReportDialogLoading(false);
            }
        }
    };

    // Backend dan allaqachon filtrlangan va sorted ma'lumot keladi
    // Sort by insTime descending (newest first)
    const filteredReports = [...doctorReports].sort((a, b) => {
        if (!a.insTime && !b.insTime) return 0;
        if (!a.insTime) return 1;
        if (!b.insTime) return -1;
        return new Date(b.insTime) - new Date(a.insTime);
    });

    const handleAddReport = async () => {
        if (!selectedDoctorForStats || !reportFormData.summa) {
            toast.error('Summa majburiy');
            return;
        }

        setReportDialogLoading(true);
        try {
            // Convert doctorId to string as backend expects String type
            const doctorIdStr = String(selectedDoctorForStats.id);
            const reportData = {
                doctorId: doctorIdStr,
                summa: parseFloat(reportFormData.summa),
                paidType: reportFormData.paidType,
                description: reportFormData.description || ''
            };

            const response = await api.post('/api/doctor-report/create', reportData);
            if (response.data.resultCode === 0) {
                toast.success(t('success_report_added'));

                // Determine date range for refresh - use current filter or default to last 10 days
                let startDate = dateFilter.startDate;
                let endDate = dateFilter.endDate;

                // If date filter is empty, use default 10 days range
                if (!startDate || !endDate) {
                    startDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                    endDate = new Date().toISOString().split('T')[0];
                    // Update dateFilter state to match
                    setDateFilter({ startDate, endDate });
                }

                // Refresh hisobotlar list with current date filter
                try {
                    const reportsResponse = await api.post(`/api/doctor-report/by-doctor`, {
                        doctorId: doctorIdStr,
                        startDate: startDate,
                        endDate: endDate
                    });
                    if (reportsResponse.data.resultCode === 0) {
                        setDoctorReports(reportsResponse.data.data || []);
                    }
                } catch (refreshError) {
                    console.error('Error refreshing reports after add:', refreshError);
                    // Even if refresh fails, try to add the new report optimistically
                    if (response.data.data) {
                        const newReport = response.data.data;
                        // Check if new report is within current date range
                        const reportDate = newReport.insTime ? new Date(newReport.insTime).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
                        if (reportDate >= startDate && reportDate <= endDate) {
                            setDoctorReports(prev => [newReport, ...prev]);
                        }
                    }
                }

                // Reset form
                setReportFormData({
                    summa: '',
                    paidType: 'naqd',
                    description: ''
                });

                // Jadvaldagi summalarni ham yangilash (superadmin uchun)
                if (userData?.userType === 'superadmin' && selectedDoctorForStats) {
                    // Faqat shu shifokor uchun summary'ni yangilash
                    const newSumma = parseFloat(reportFormData.summa) || 0;
                    const prevSummary = doctorReportSummaries[selectedDoctorForStats.id] || { total: 0, cash: 0, electronic: 0 };
                    const newSummary = {
                        total: prevSummary.total + newSumma,
                        cash: reportFormData.paidType === 'naqd' ? prevSummary.cash + newSumma : prevSummary.cash,
                        electronic: reportFormData.paidType === 'electron' ? prevSummary.electronic + newSumma : prevSummary.electronic
                    };
                    setDoctorReportSummaries(prev => ({
                        ...prev,
                        [selectedDoctorForStats.id]: newSummary
                    }));
                }
            } else {
                toast.error(response.data.resultNote || t('error_adding_report'));
            }
        } catch (error) {
            console.error('Error adding hisobot:', error);
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                t('error_adding_report');
            toast.error(errorMessage);
        } finally {
            setReportDialogLoading(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!doctorToDelete) return;

        try {
            const response = await api.post('/api/doctor/delete', { id: doctorToDelete.id });
            if (response.data.resultCode === 0) {
                toast.success(i18n.language === 'ru'
                    ? (activeTab === 'registrars' ? 'Регистратор успешно удален' : 'Врач успешно удален')
                    : (activeTab === 'registrars' ? 'Registrator muvaffaqiyatli o\'chirildi' : 'Shifokor muvaffaqiyatli o\'chirildi'));
                fetchDoctors(); // Refresh the list
                fetchDoctorStatistics(); // Refresh statistics
                setDeleteDialogOpen(false);
                setDoctorToDelete(null);
            } else {
                toast.error(response.data.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении' : 'O\'chirishda xatolik yuz berdi'));
            }
        } catch (error) {
            console.error('Error deleting doctor:', error);
            toast.error(error.response?.data?.resultNote || (i18n.language === 'ru'
                ? (activeTab === 'registrars' ? 'Ошибка при удалении регистратора' : 'Ошибка при удалении врача')
                : 'O\'chirishda xatolik yuz berdi'));
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setDoctorToDelete(null);
    };

    const getGenderText = (gender) => {
        if (gender === 'M' || gender === 'male') return t('male');
        if (gender === 'F' || gender === 'female') return t('female');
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

    const loadAvailableServices = async () => {
        try {
            const [lowRes, catRes, topRes] = await Promise.all([
                lowCategoryAPI.getAll(),
                categoryAPI.getAll(),
                topCategoryAPI.getAll()
            ]);

            if (lowRes.data.resultCode === 0) {
                const services = lowRes.data.data || [];
                setAvailableServices(services);
            }

            if (catRes.data.resultCode === 0) {
                setCategories(catRes.data.data || []);
            }

            if (topRes.data.resultCode === 0) {
                setTopCategories(topRes.data.data || []);
            }
        } catch (error) {
            console.error('Error loading services:', error);
            // Don't show toast error - silently fail to avoid blocking dialog opening
        }
    };

    const loadDoctorServices = async (userId) => {
        try {
            const response = await doctorServicesAPI.getByUserId(userId);
            if (response.data?.resultCode === 0) {
                const services = response.data.data || [];
                // Extract lowCategoryIds from services
                const lowCategoryIds = services.map(s => s.lowCategoryId).filter(Boolean);
                setSelectedServices(lowCategoryIds);
            } else {
                console.warn('Doctor services response error:', response.data?.resultNote);
                setSelectedServices([]);
            }
        } catch (error) {
            console.error('Error loading doctor services:', error);
            setSelectedServices([]);
        }
    };

    const getServiceName = (service) => {
        if (!service) return '';
        const currentLang = i18n.language || 'uz';
        return currentLang === 'ru' ? (service.nameRu || service.nameUz) : (service.nameUz || service.nameRu);
    };

    const getCategoryName = (categoryId) => {
        if (!categoryId) return '';
        const category = categories.find(cat => cat.id.toString() === categoryId.toString());
        if (!category) return '';
        const currentLang = i18n.language || 'uz';
        return currentLang === 'ru' ? (category.nameRu || category.nameUz) : (category.nameUz || category.nameRu);
    };

    const getTopCategoryName = (topCategoryId) => {
        if (!topCategoryId) return '';
        const topCategory = topCategories.find(tc => tc.id.toString() === topCategoryId.toString());
        if (!topCategory) return '';
        const currentLang = i18n.language || 'uz';
        return currentLang === 'ru' ? (topCategory.nameRu || topCategory.nameUz) : (topCategory.nameUz || topCategory.nameRu);
    };

    const getFullServicePath = (service) => {
        if (!service) return '';
        const parts = [];

        if (service.topCategoryId) {
            const topCatName = getTopCategoryName(service.topCategoryId);
            if (topCatName) parts.push(topCatName);
        }

        if (service.categoryId) {
            const catName = getCategoryName(service.categoryId);
            if (catName) parts.push(catName);
        }

        const serviceName = getServiceName(service);
        if (serviceName) parts.push(serviceName);

        return parts.join(' > ');
    };

    const normalizeSearchText = (text) => (text || '')
        .toString()
        .toLowerCase()
        .replace(/[’`ʻ]/g, "'");

    const latinToCyrillic = (text) => {
        let result = normalizeSearchText(text);
        const multiMap = [
            ["o'", 'ў'],
            ["g'", 'ғ'],
            ['sh', 'ш'],
            ['ch', 'ч'],
            ['ya', 'я'],
            ['yo', 'ё'],
            ['yu', 'ю'],
            ['ts', 'ц'],
        ];
        multiMap.forEach(([latin, cyr]) => {
            result = result.replace(new RegExp(latin, 'g'), cyr);
        });
        const singleMap = {
            a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и',
            j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ',
            r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з',
        };
        result = result.split('').map((ch) => singleMap[ch] || ch).join('');
        return result;
    };

    const cyrillicToLatin = (text) => {
        let result = normalizeSearchText(text);
        const multiMap = [
            ['ў', "o'"],
            ['ғ', "g'"],
            ['ш', 'sh'],
            ['ч', 'ch'],
            ['я', 'ya'],
            ['ё', 'yo'],
            ['ю', 'yu'],
            ['ц', 'ts'],
        ];
        multiMap.forEach(([cyr, latin]) => {
            result = result.replace(new RegExp(cyr, 'g'), latin);
        });
        const singleMap = {
            а: 'a', б: 'b', д: 'd', е: 'e', ф: 'f', г: 'g', х: 'h', и: 'i',
            ж: 'j', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', қ: 'q',
            р: 'r', с: 's', т: 't', у: 'u', в: 'v', й: 'y', з: 'z',
            ъ: '', ь: '', э: 'e',
        };
        result = result.split('').map((ch) => singleMap[ch] || ch).join('');
        return result;
    };

    const createSearchVariants = (text) => {
        const normalized = normalizeSearchText(text);
        return [normalized, latinToCyrillic(normalized), cyrillicToLatin(normalized)].filter(Boolean);
    };

    const matchesServiceSearch = (value, query) => {
        if (!query) return true;
        const valueVariants = createSearchVariants(value);
        const queryVariants = createSearchVariants(query);
        return queryVariants.some((q) => valueVariants.some((v) => v.includes(q)));
    };

    const filteredServices = useMemo(() => {
        if (!serviceSearchText) return availableServices;
        return availableServices.filter((service) => {
            const serviceName = getServiceName(service);
            const categoryName = getCategoryName(service.categoryId);
            const topCategoryName = getTopCategoryName(service.topCategoryId);
            return (
                matchesServiceSearch(serviceName, serviceSearchText) ||
                matchesServiceSearch(categoryName, serviceSearchText) ||
                matchesServiceSearch(topCategoryName, serviceSearchText)
            );
        });
    }, [availableServices, serviceSearchText, i18n.language, categories, topCategories]);

    const filteredTopCategories = useMemo(() => {
        if (!serviceSearchText) return topCategories;
        return topCategories.filter((topCat) => {
            const topName = getTopCategoryName(topCat.id);
            return (
                matchesServiceSearch(topName, serviceSearchText) ||
                filteredServices.some((service) => String(service.topCategoryId) === String(topCat.id))
            );
        });
    }, [topCategories, filteredServices, serviceSearchText, i18n.language]);

    const filteredCategories = useMemo(() => {
        if (!serviceSearchText) return categories;
        return categories.filter((cat) => {
            const catName = getCategoryName(cat.id);
            return (
                matchesServiceSearch(catName, serviceSearchText) ||
                filteredServices.some((service) => String(service.categoryId) === String(cat.id))
            );
        });
    }, [categories, filteredServices, serviceSearchText, i18n.language]);

    useEffect(() => {
        if (!serviceSearchText) return;
        if (!filteredTopCategories.length) {
            setSelectedServiceTopCategory(null);
            setSelectedServiceCategory(null);
            return;
        }
        if (!filteredTopCategories.some((tc) => String(tc.id) === String(selectedServiceTopCategory))) {
            setSelectedServiceTopCategory(filteredTopCategories[0].id);
            setSelectedServiceCategory(null);
        }
    }, [serviceSearchText, filteredTopCategories, selectedServiceTopCategory]);

    useEffect(() => {
        if (!serviceSearchText || !selectedServiceTopCategory) return;
        const allowedCategoryIds = filteredCategories
            .filter((cat) =>
                filteredServices.some(
                    (service) =>
                        String(service.categoryId) === String(cat.id) &&
                        String(service.topCategoryId) === String(selectedServiceTopCategory)
                )
            )
            .map((cat) => String(cat.id));

        if (selectedServiceCategory && !allowedCategoryIds.includes(String(selectedServiceCategory))) {
            setSelectedServiceCategory(allowedCategoryIds[0] || null);
        }
    }, [serviceSearchText, filteredCategories, filteredServices, selectedServiceTopCategory, selectedServiceCategory]);

    const handleOpenServicesDialog = async () => {
        await loadAvailableServices();
        if (dialogMode === 'edit' && selectedDoctor?.id) {
            await loadDoctorServices(selectedDoctor.id);
        }
        setServicesDialogOpen(true);
    };

    const handleCloseServicesDialog = () => {
        setServicesDialogOpen(false);
        setServicesDialogPosition('center');
    };

    useEffect(() => {
        if (!servicesDialogOpen) return;
        if (topCategories.length > 0 && !selectedServiceTopCategory) {
            setSelectedServiceTopCategory(topCategories[0]?.id || null);
        }
        if (selectedServiceTopCategory && categories.length > 0 && !selectedServiceCategory) {
            const firstCategory = categories.find((cat) =>
                availableServices.some(
                    (service) =>
                        String(service.topCategoryId) === String(selectedServiceTopCategory) &&
                        String(service.categoryId) === String(cat.id)
                )
            );
            if (firstCategory) {
                setSelectedServiceCategory(firstCategory.id);
            }
        }
    }, [servicesDialogOpen, topCategories, categories, availableServices, selectedServiceTopCategory, selectedServiceCategory]);

    const handleSaveServices = () => {
        // Close dialog
        setServicesDialogOpen(false);
        setServicesDialogPosition('center');
    };

    const handleDragStart = (e, item, source) => {
        setDraggedItem({ item, source });
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e, target) => {
        e.preventDefault();
        if (!draggedItem) return;

        const { item, source } = draggedItem;

        if (source === 'available' && target === 'selected') {
            // Move from available to selected
            const itemId = typeof item === 'object' ? item.id.toString() : item.toString();
            if (!selectedServices.includes(itemId)) {
                setSelectedServices([...selectedServices, itemId]);
            }
        } else if (source === 'selected' && target === 'available') {
            // Move from selected to available
            const itemId = typeof item === 'object' ? item.id.toString() : item.toString();
            setSelectedServices(selectedServices.filter(id => id !== itemId));
        }

        setDraggedItem(null);
    };

    const toggleServicesSelection = (serviceIds, shouldSelect) => {
        setSelectedServices((prev) => {
            const next = new Set(prev);
            if (shouldSelect) {
                serviceIds.forEach((id) => next.add(id));
            } else {
                serviceIds.forEach((id) => next.delete(id));
            }
            return Array.from(next);
        });
    };

    const getServiceIdsByTopCategory = (topCategoryId) =>
        availableServices
            .filter((service) => String(service.topCategoryId) === String(topCategoryId))
            .map((service) => service.id.toString());

    const getServiceIdsByCategory = (categoryId) =>
        availableServices
            .filter((service) => String(service.categoryId) === String(categoryId))
            .map((service) => service.id.toString());

    const handleServiceClick = (serviceId, isSelected) => {
        const idStr = serviceId.toString();
        if (isSelected) {
            setSelectedServices(selectedServices.filter(id => id !== idStr));
        } else {
            if (!selectedServices.includes(idStr)) {
                setSelectedServices([...selectedServices, idStr]);
            }
        }
    };

    const handleImageClick = (photoPath) => {
        const photoUrl = getPhotoUrl(photoPath);
        if (photoUrl) {
            setLightboxImageUrl(photoUrl);
            setImageLightboxOpen(true);
        }
    };

    const handleCloseLightbox = () => {
        setImageLightboxOpen(false);
        setLightboxImageUrl(null);
    };

    // DataGrid columns definition - base columns for all users
    const baseColumns = [
        {
            field: 'id',
            headerName: '№',
            width: 70,
            flex: 0,
            renderCell: (params) => {
                const rowIndex = filteredDoctorsWithSearch.findIndex(row => row.id === params.row.id);
                return rowIndex + 1 + (paginationModel.page * paginationModel.pageSize);
            },
            sortable: false,
            filterable: false,
        },
        {
            field: 'photo',
            headerName: t('photo'),
            width: 100,
            flex: 0,
            renderCell: (params) => {
                const photoUrl = getPhotoUrl(params.row.photo);
                return (
                    <Avatar
                        src={photoUrl}
                        sx={{
                            bgcolor: 'primary.main',
                            width: 40,
                            height: 40,
                            cursor: photoUrl ? 'pointer' : 'default',
                            '&:hover': photoUrl ? {
                                opacity: 0.8,
                                transform: 'scale(1.1)',
                                transition: 'all 0.2s ease'
                            } : {}
                        }}
                        onClick={() => photoUrl && handleImageClick(params.row.photo)}
                    >
                        {params.row.firstname?.[0]?.toUpperCase() || 'D'}
                    </Avatar>
                );
            },
            sortable: false,
            filterable: false,
        },
        {
            field: 'fullName',
            headerName: t('full_name_header'),
            flex: 1.5,
            minWidth: 200,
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
    ];

    // Oddiy foydalanuvchilar uchun ustunlar (Login, Telefon, Jinsi)
    const regularUserColumns = [
        {
            field: 'login',
            headerName: t('login_label'),
            flex: 0.8,
            minWidth: 120,
        },
        {
            field: 'phone',
            headerName: t('phone_label'),
            flex: 1,
            minWidth: 130,
            renderCell: (params) => params.value || '-',
        },
        {
            field: 'gender',
            headerName: t('gender_label'),
            flex: 0.6,
            minWidth: 80,
            renderCell: (params) => {
                if (params.value === 'M' || params.value === 'male') return t('male');
                if (params.value === 'F' || params.value === 'female') return t('female');
                return params.value || '-';
            },
        },
    ];

    // Superadmin uchun ustunlar (Jami summa, Naqd, Elektron)
    const superadminColumns = [
        {
            field: 'totalPayment',
            headerName: t('total_amount_label'),
            flex: 1,
            minWidth: 140,
            renderCell: (params) => {
                const summary = doctorReportSummaries[params.row.id];
                if (!summary) {
                    return (
                        <Typography variant="body2" color="text.secondary">
                            -
                        </Typography>
                    );
                }
                return (
                    <Typography
                        variant="body2"
                        fontWeight="bold"
                        sx={{
                            color: summary.total > 0 ? 'primary.main' : 'text.secondary'
                        }}
                    >
                        {summary.total.toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')} {t('currency_sum')}
                    </Typography>
                );
            },
        },
        {
            field: 'cashPayment',
            headerName: t('cash_label'),
            flex: 1,
            minWidth: 140,
            renderCell: (params) => {
                const summary = doctorReportSummaries[params.row.id];
                if (!summary) {
                    return (
                        <Typography variant="body2" color="text.secondary">
                            -
                        </Typography>
                    );
                }
                return (
                    <Chip
                        label={`${summary.cash.toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')} ${t('currency_sum')}`}
                        size="small"
                        sx={{
                            backgroundColor: summary.cash > 0
                                ? (isDark ? 'rgba(72, 187, 120, 0.2)' : '#e8f5e9')
                                : (isDark ? 'rgba(45, 45, 45, 0.4)' : '#f5f5f5'),
                            color: summary.cash > 0 ? '#2e7d32' : 'text.secondary',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                        }}
                    />
                );
            },
        },
        {
            field: 'electronicPayment',
            headerName: t('electronic_label'),
            flex: 1,
            minWidth: 140,
            renderCell: (params) => {
                const summary = doctorReportSummaries[params.row.id];
                if (!summary) {
                    return (
                        <Typography variant="body2" color="text.secondary">
                            -
                        </Typography>
                    );
                }
                return (
                    <Chip
                        label={`${summary.electronic.toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')} ${t('currency_sum')}`}
                        size="small"
                        sx={{
                            backgroundColor: summary.electronic > 0
                                ? (isDark ? 'rgba(66, 153, 225, 0.2)' : '#e3f2fd')
                                : (isDark ? 'rgba(45, 45, 45, 0.4)' : '#f5f5f5'),
                            color: summary.electronic > 0 ? '#1565c0' : 'text.secondary',
                            fontWeight: 'bold',
                            fontSize: '0.75rem',
                        }}
                    />
                );
            },
        },
    ];

    // Registratorlar uchun ustunlar
    const registrarColumns = [
        ...baseColumns,
        {
            field: 'login',
            headerName: t('login_label') || 'Login',
            flex: 1,
            minWidth: 150,
            renderCell: (params) => (
                <Typography variant="body2" sx={{ fontWeight: 500, color: 'primary.main' }}>
                    {params.value}
                </Typography>
            ),
        },
        ...regularUserColumns.filter(col => col.field === 'phone'), // Faqat telefon raqam
        {
            field: 'description',
            headerName: t('description') || 'Tavsif',
            flex: 1.5,
            minWidth: 200,
            renderCell: (params) => (
                <Typography variant="body2" color="text.secondary">
                    {params.value || '-'}
                </Typography>
            ),
        },
        {
            field: 'actions',
            headerName: t('actions'),
            width: 180,
            flex: 0,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {isSuperAdmin && (
                        <IconButton
                            size="small"
                            onClick={() => handleOpenStatisticsDialog(params.row)}
                            sx={{ color: 'success.main' }}
                            title={t('statistics')}
                        >
                            <StatisticsIcon fontSize="small" />
                        </IconButton>
                    )}
                    {(isSuperAdmin || isAdmin) && (
                        <IconButton
                            size="small"
                            onClick={() => handleOpenDialog('edit', params.row)}
                            sx={{ color: 'warning.main' }}
                        >
                            <EditIcon fontSize="small" />
                        </IconButton>
                    )}
                    {isSuperAdmin && (
                        <IconButton
                            size="small"
                            onClick={() => handleDeleteClick(params.row)}
                            sx={{ color: 'error.main' }}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    )}
                </Box>
            ),
            sortable: false,
            filterable: false,
        },
    ];

    // Umumiy qolgan ustunlar (Mutaxassislik, Tajriba, Amallar)
    const commonEndColumns = [
        {
            field: 'doctorType',
            headerName: t('doctor_type_label') || 'Doktor turi',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => {
                const type = params.value || 'hybrid';
                const colors = {
                    online: { bg: hexToRgba('#00bcd4', 0.1), color: '#00bcd4', label: 'Online' },
                    offline: { bg: hexToRgba('#ff9800', 0.1), color: '#ff9800', label: 'Offline' },
                    hybrid: { bg: hexToRgba('#4caf50', 0.1), color: '#4caf50', label: i18n.language === 'ru' ? 'Смешанный' : 'Аралаш' }
                };
                const config = colors[type] || colors.hybrid;
                return (
                    <Chip
                        label={config.label}
                        size="small"
                        sx={{
                            backgroundColor: config.bg,
                            color: config.color,
                            fontWeight: 600,
                            borderRadius: '6px',
                        }}
                    />
                );
            }
        },
        {
            field: 'speciality',
            headerName: t('specialization_label_short'),
            flex: 1,
            minWidth: 150,
            renderCell: (params) => (
                <Chip
                    label={getDoctorTypeName(params.value, params.row.description)}
                    color="primary"
                    size="small"
                />
            ),
        },
        {
            field: 'experience',
            headerName: t('experience'),
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => {
                const experience = params.value;
                if (!experience || experience.trim() === '') return '-';

                // Agar yil kiritilgan bo'lsa, hozirgi yildan ayirib hisoblash
                const yearStarted = parseInt(experience);
                if (!isNaN(yearStarted) && yearStarted > 1900 && yearStarted <= new Date().getFullYear()) {
                    const currentYear = new Date().getFullYear();
                    const yearsOfExperience = currentYear - yearStarted;
                    return t('work_experience_years', { years: yearsOfExperience });
                }

                return experience;
            },
        },
        {
            field: 'actions',
            headerName: t('actions'),
            width: 180,
            flex: 0,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    {isSuperAdmin && (
                        <IconButton
                            size="small"
                            onClick={() => handleOpenStatisticsDialog(params.row)}
                            sx={{ color: 'success.main' }}
                            title={t('statistics')}
                        >
                            <StatisticsIcon fontSize="small" />
                        </IconButton>
                    )}
                    <IconButton
                        size="small"
                        onClick={() => handleOpenDialog('edit', params.row)}
                        sx={{ color: 'warning.main' }}
                    >
                        <EditIcon fontSize="small" />
                    </IconButton>
                    {isSuperAdmin && (
                        <IconButton
                            size="small"
                            onClick={() => handleDeleteClick(params.row)}
                            sx={{ color: 'error.main' }}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    )}
                </Box>
            ),
            sortable: false,
            filterable: false,
        },
    ];

    // Foydalanuvchi turiga qarab ustunlarni birlashtirish
    const columns = userData?.userType === 'superadmin'
        ? [...baseColumns, ...superadminColumns, ...commonEndColumns]
        : [...baseColumns, ...regularUserColumns, ...commonEndColumns];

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

    // Registratorlar bo'yicha filter

    const doctorUsers = useMemo(
        () => (allUsers || []).filter((u) => {
            const type = (u.userType || u.user_type || '').toLowerCase();
            const isDeleted = u.isDeleted === 1 || u.is_deleted === 1;
            return type === 'doctor' && !isDeleted;
        }),
        [allUsers]
    );

    // Foydalanuvchilar bo'yicha statistika (doctor va registratorlar soni)
    const nurseUsers = useMemo(
        () => (allUsers || []).filter((u) => {
            const type = (u.userType || u.user_type || '').toLowerCase();
            const isDeleted = u.isDeleted === 1 || u.is_deleted === 1;
            return type === 'nurse' && !isDeleted;
        }),
        [allUsers]
    );

    const registrarUsers = useMemo(
        () => (allUsers || []).filter((u) => {
            const type = (u.userType || u.user_type || '').toLowerCase();
            const isDeleted = u.isDeleted === 1 || u.is_deleted === 1;
            // Registratorlar odatda 'registrar' yoki 'admin' roli bilan bo'lishi mumkin
            return (type === 'registrar' || type === 'admin') && !isDeleted;
        }),
        [allUsers]
    );

    const doctorCount = doctorUsers.length;
    const nurseCount = nurseUsers.length;
    const registrarCount = registrarUsers.length;

    const filteredNursesWithSearch = useMemo(() => {
        return nurseUsers.filter((nurse) => {
            if (!searchText) return true;
            const searchLower = searchText.toLowerCase();
            const fullName = [nurse.lastname, nurse.firstname, nurse.middlename].filter(Boolean).join(' ').toLowerCase();
            return (
                fullName.includes(searchLower) ||
                (nurse.login || '').toLowerCase().includes(searchLower) ||
                (nurse.phone || '').toLowerCase().includes(searchLower) ||
                (nurse.email || '').toLowerCase().includes(searchLower)
            );
        });
    }, [nurseUsers, searchText]);

    const filteredRegistrarsWithSearch = useMemo(() => {
        return registrarUsers.filter((registrar) => {
            if (!searchText) return true;
            const searchLower = searchText.toLowerCase();
            const fullName = [registrar.lastname, registrar.firstname, registrar.middlename].filter(Boolean).join(' ').toLowerCase();
            return (
                fullName.includes(searchLower) ||
                (registrar.login || '').toLowerCase().includes(searchLower) ||
                (registrar.phone || '').toLowerCase().includes(searchLower) ||
                (registrar.email || '').toLowerCase().includes(searchLower)
            );
        });
    }, [registrarUsers, searchText]);


    if (loading) {
        return (
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
                title={t('doctors') || 'Shifokorlar'}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '400px',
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
                title={t('users') || 'Foydalanuvchilar'}
            >
                {/* Tabs: Shifokorlar / Registratorlar */}
                <Box sx={{ px: 3, pt: 2, pb: 1 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            gap: 1,
                            p: 1,
                            borderRadius: '12px',
                            backgroundColor: isDark
                                ? 'rgba(255, 255, 255, 0.05)'
                                : '#ffffff',
                            width: 'fit-content',
                        }}
                    >
                        {/* Shifokorlar tab */}
                        <Button
                            onClick={() => setActiveTab('doctors')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: activeTab === 'doctors' ? 600 : 500,
                                fontSize: '0.875rem',
                                minHeight: '36px',
                                px: 2,
                                py: 0.75,
                                borderRadius: '10px',
                                whiteSpace: 'nowrap',
                                color: activeTab === 'doctors'
                                    ? theme.colors.primary
                                    : 'text.primary',
                                backgroundColor: activeTab === 'doctors'
                                    ? `${theme.colors.primary}15`
                                    : 'transparent',
                            }}
                        >
                            {t('doctors') || 'Shifokorlar'}
                            <Box
                                sx={{
                                    ml: 1,
                                    minWidth: 24,
                                    height: 24,
                                    borderRadius: '999px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    backgroundColor: activeTab === 'doctors'
                                        ? theme.colors.primary
                                        : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)'),
                                    color: activeTab === 'doctors' ? '#ffffff' : 'text.secondary',
                                }}
                            >
                                {doctorCount}
                            </Box>
                        </Button>

                        {/* Hamshiralar tab */}
                        <Button
                            onClick={() => setActiveTab('nurses')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: activeTab === 'nurses' ? 600 : 500,
                                fontSize: '0.875rem',
                                minHeight: '36px',
                                px: 2,
                                py: 0.75,
                                borderRadius: '10px',
                                whiteSpace: 'nowrap',
                                color: activeTab === 'nurses'
                                    ? theme.colors.primary
                                    : 'text.primary',
                                backgroundColor: activeTab === 'nurses'
                                    ? `${theme.colors.primary}15`
                                    : 'transparent',
                            }}
                        >
                            {i18n.language === 'ru' ? 'Медсестры' : 'Ҳамширалар'}
                            <Box
                                sx={{
                                    ml: 1,
                                    minWidth: 24,
                                    height: 24,
                                    borderRadius: '999px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    backgroundColor: activeTab === 'nurses'
                                        ? theme.colors.primary
                                        : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)'),
                                    color: activeTab === 'nurses' ? '#ffffff' : 'text.secondary',
                                }}
                            >
                                {nurseCount}
                            </Box>
                        </Button>

                        {/* Registratorlar tab */}
                        <Button
                            onClick={() => setActiveTab('registrars')}
                            sx={{
                                textTransform: 'none',
                                fontWeight: activeTab === 'registrars' ? 600 : 500,
                                fontSize: '0.875rem',
                                minHeight: '36px',
                                px: 2,
                                py: 0.75,
                                borderRadius: '10px',
                                whiteSpace: 'nowrap',
                                color: activeTab === 'registrars'
                                    ? theme.colors.primary
                                    : 'text.primary',
                                backgroundColor: activeTab === 'registrars'
                                    ? `${theme.colors.primary}15`
                                    : 'transparent',
                            }}
                        >
                            {t('registrars') || 'Registratorlar'}
                            <Box
                                sx={{
                                    ml: 1,
                                    minWidth: 24,
                                    height: 24,
                                    borderRadius: '999px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    backgroundColor: activeTab === 'registrars'
                                        ? theme.colors.primary
                                        : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)'),
                                    color: activeTab === 'registrars' ? '#ffffff' : 'text.secondary',
                                }}
                            >
                                {registrarCount}
                            </Box>
                        </Button>
                    </Box>
                </Box>

                {/* Content */}
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    overflow: 'visible',
                    minHeight: 0,
                }}>
                    {/* Specialization filter tabs (simple tabs with count badge) - Only for Doctors */}
                    {activeTab === 'doctors' && (
                        <Box sx={{ px: 3, pt: 1, pb: 1 }}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 1,
                                    p: 1,
                                    borderRadius: '12px',
                                    backgroundColor: isDark
                                        ? 'rgba(255, 255, 255, 0.04)'
                                        : '#ffffff',
                                    width: 'fit-content',
                                }}
                            >
                                {/* Barchasi tab */}
                                <Button
                                    onClick={() => handleSpecialityFilter('all')}
                                    sx={{
                                        textTransform: 'none',
                                        fontWeight: selectedSpeciality === 'all' ? 600 : 500,
                                        fontSize: '0.8rem',
                                        minHeight: '32px',
                                        px: 1.75,
                                        py: 0.5,
                                        borderRadius: '10px',
                                        whiteSpace: 'nowrap',
                                        color: selectedSpeciality === 'all'
                                            ? theme.colors.primary
                                            : 'text.primary',
                                        backgroundColor: selectedSpeciality === 'all'
                                            ? `${theme.colors.primary}15`
                                            : 'transparent',
                                    }}
                                >
                                    {t('all')}
                                    <Box
                                        sx={{
                                            ml: 1,
                                            minWidth: 22,
                                            height: 22,
                                            borderRadius: '999px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            backgroundColor: selectedSpeciality === 'all'
                                                ? theme.colors.primary
                                                : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)'),
                                            color: selectedSpeciality === 'all' ? '#ffffff' : 'text.secondary',
                                        }}
                                    >
                                        {doctors.length}
                                    </Box>
                                </Button>

                                {/* Specialization tabs */}
                                {doctorStats.length > 0 && doctorStats.map((stat) => {
                                    const isActive = String(selectedSpeciality) === String(stat.specialityId);
                                    return (
                                        <Button
                                            key={stat.specialityId}
                                            onClick={() => handleSpecialityFilter(stat.specialityId)}
                                            sx={{
                                                textTransform: 'none',
                                                fontWeight: isActive ? 600 : 500,
                                                fontSize: '0.8rem',
                                                minHeight: '32px',
                                                px: 1.75,
                                                py: 0.5,
                                                borderRadius: '10px',
                                                whiteSpace: 'nowrap',
                                                color: isActive
                                                    ? theme.colors.primary
                                                    : 'text.primary',
                                                backgroundColor: isActive
                                                    ? `${theme.colors.primary}15`
                                                    : 'transparent',
                                            }}
                                        >
                                            {stat.specialityName}
                                            <Box
                                                sx={{
                                                    ml: 1,
                                                    minWidth: 22,
                                                    height: 22,
                                                    borderRadius: '999px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '0.7rem',
                                                    fontWeight: 700,
                                                    backgroundColor: isActive
                                                        ? theme.colors.primary
                                                        : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)'),
                                                    color: isActive ? '#ffffff' : 'text.secondary',
                                                }}
                                            >
                                                {stat.count}
                                            </Box>
                                        </Button>
                                    );
                                })}
                            </Box>
                        </Box>

                    )}

                    {/* Search and DataGrid */}
                    <Paper elevation={0} sx={{
                        borderRadius: 3,
                        overflow: 'visible',
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : '0px 4px 16px rgba(76, 91, 167, 0.06)',
                    }}>
                        {/* Header + Search in one row */}
                        <Box sx={{
                            px: 3,
                            py: 2,
                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                            backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                        }}>
                            <Typography variant="h6" fontWeight="600" color="text.primary">
                                {activeTab === 'doctors' ? (t('doctors_list') || 'Shifokorlar ro\'yxati') : activeTab === 'nurses' ? (i18n.language === 'ru' ? 'Список медсестер' : 'Ҳамширалар рўйхати') : (t('registrars_list') || 'Registratorlar ro\'yxati')}
                            </Typography>
                            <Box sx={{ width: { xs: '45%', md: '35%', lg: '30%' } }}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    placeholder={activeTab === 'doctors' ? t('search_doctors') : (t('search_registrars') || 'Registrator qidirish...')}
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
                                            borderRadius: 2.5,
                                            backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                                            border: '2px solid transparent',
                                            '&:hover': {
                                                backgroundColor: isDark ? 'rgba(45, 45, 45, 0.6)' : hexToRgba(theme.colors.primary, 0.06),
                                                border: isDark ? `2px solid ${hexToRgba(theme.colors.primary, 0.3)}` : `2px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? 'rgba(45, 45, 45, 0.8)' : '#fff',
                                                border: `2px solid ${theme.colors.primary}`,
                                                boxShadow: isDark ? `0 4px 12px ${theme.colors.primary}4D` : `0 4px 12px ${theme.colors.primary}26`,
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </Box>

                        {/* DataGrid */}
                        <Box sx={{
                            width: '100%',
                            minHeight: 400,
                        }}>
                            <DataGrid
                                rows={activeTab === 'doctors' ? filteredDoctorsWithSearch : activeTab === 'nurses' ? filteredNursesWithSearch : filteredRegistrarsWithSearch}
                                columns={activeTab === 'doctors' ? columns : registrarColumns}
                                paginationModel={paginationModel}
                                onPaginationModelChange={setPaginationModel}
                                pageSizeOptions={[5, 10, 25, 50]}
                                checkboxSelection={false}
                                disableRowSelectionOnClick
                                autoHeight
                                sx={{
                                    border: 'none',
                                    '& .MuiDataGrid-main': {
                                        borderRadius: 0,
                                    },
                                    '& .MuiDataGrid-cell': {
                                        borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        py: 1.5,
                                        px: 2,
                                    },
                                    '& .MuiDataGrid-columnHeaders': {
                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                        fontWeight: 'bold',
                                        fontSize: '14px',
                                        color: 'text.primary',
                                        '& .MuiDataGrid-columnHeader': {
                                            px: 2,
                                        },
                                    },
                                    '& .MuiDataGrid-row': {
                                        '&:hover': {
                                            backgroundColor: isDark ? `${theme.colors.primary}1A` : `${theme.colors.primary}0A`,
                                        },
                                        '&:nth-of-type(even)': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.02),
                                        },
                                    },
                                    '& .MuiDataGrid-footerContainer': {
                                        borderTop: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                                        minHeight: '52px',
                                        px: 2,
                                        '& .MuiTablePagination-root': {
                                            overflow: 'visible',
                                        },
                                        '& .MuiTablePagination-toolbar': {
                                            minHeight: '48px',
                                        },
                                    },
                                    '& .MuiDataGrid-virtualScroller': {
                                        '&::-webkit-scrollbar': {
                                            width: '8px',
                                            height: '8px',
                                        },
                                        '&::-webkit-scrollbar-track': {
                                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : hexToRgba(theme.colors.primary, 0.05),
                                            borderRadius: '4px',
                                        },
                                        '&::-webkit-scrollbar-thumb': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.3) : hexToRgba(theme.colors.primary, 0.2),
                                            borderRadius: '4px',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.5) : hexToRgba(theme.colors.primary, 0.4),
                                            },
                                        },
                                    },
                                }}
                                localeText={{
                                    // Pagination
                                    footerRowSelected: (count) => t('datagrid_rows_selected', { count }),
                                    footerTotalRows: t('datagrid_total_rows'),
                                    // No results
                                    noRowsLabel: activeTab === 'doctors'
                                        ? (selectedSpeciality === 'all' ? t('no_doctors_empty') : t('no_doctors_filtered'))
                                        : t('no_registrars_empty'),
                                    // Error
                                    errorOverlayDefaultLabel: t('error_occurred'),
                                    // Pagination
                                    MuiTablePagination: {
                                        labelRowsPerPage: t('datagrid_rows_per_page'),
                                        labelDisplayedRows: ({ from, to, count }) =>
                                            `${from}–${to} / ${count !== -1 ? count : `${to} +`}`,
                                    },
                                }}
                                slots={{
                                    pagination: CustomPagination,
                                }}
                            />
                        </Box>
                    </Paper>
                </Box>

                {/* Floating Action Button */}
                <DraggableFab
                    color="primary"
                    aria-label="add"
                    sx={{
                        background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                        boxShadow: `0 8px 24px ${theme.colors.primary}66`,
                        '&:hover': {
                            background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                            boxShadow: `0 12px 32px ${hexToRgba(theme.colors.primary, 0.6)}`,
                            transform: 'scale(1.1)',
                        },
                        transition: 'all 0.3s ease'
                    }}
                    onClick={() => {
                        if (activeTab === 'registrars') {
                            setFormData(prev => ({ ...prev, userType: 'admin' }));
                            handleOpenDialog('create');
                        } else {
                            handleOpenDialog('create');
                        }
                    }}
                >
                    <AddIcon sx={{ fontSize: 20 }} />
                </DraggableFab>
            </ModernLayout >

            {/* Dialog */}
            < Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                maxWidth={formData.userType === 'admin' ? 'lg' : 'xl'}
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        maxWidth: formData.userType === 'admin' ? '1200px' : '90vw',
                        width: formData.userType === 'admin' ? '1200px' : 'auto',
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                        background: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                    }
                }
                }
            >
                <DialogTitle sx={{
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                    borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    {dialogMode === 'create' ? (activeTab === 'registrars' ? t('add_registrar') : t('add_doctor')) : (activeTab === 'registrars' ? t('edit_registrar') : t('edit_doctor'))}
                </DialogTitle>

                <DialogContent sx={{
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    {dialogLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress />
                            <Typography sx={{ ml: 2 }}>{t('loading_data')}</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            {/* Left Column - Form Fields */}
                            <Grid item xs={12} md={formData.userType === 'admin' ? 12 : 8}>
                                <Grid container spacing={2}>
                                    {/* Photo Upload and User Role Section - Same Row */}
                                    <Grid item xs={12}>
                                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, mb: 2 }}>
                                            {/* Left: Photo Upload */}
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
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

                                                    />
                                                    <label htmlFor="photo-upload">
                                                        <Button
                                                            variant="outlined"
                                                            component="span"

                                                            size="small"
                                                        >
                                                            {t('select_photo')}
                                                        </Button>
                                                    </label>
                                                    <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
                                                        {t('photo_formats')}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                            {/* Right: User Role Select */}
                                            <Box sx={{ minWidth: 250, flexShrink: 0 }}>
                                                <FormControl
                                                    fullWidth
                                                    disabled={dialogMode === 'view' || dialogMode === 'edit'}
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
                                                >
                                                    <InputLabel>{t('select_user_role')}</InputLabel>
                                                    <Select
                                                        name="userType"
                                                        value={formData.userType}
                                                        onChange={handleInputChange}
                                                        label={t('user_role') || 'Foydalanuvchi ro‘lini tanlang'}
                                                    >
                                                        <MenuItem value="doctor">{t('role_doctor')}</MenuItem>
                                                        <MenuItem value="nurse">{t('role_nurse')}</MenuItem>
                                                        <MenuItem value="registrar">{t('role_registrar')}</MenuItem>
                                                        <MenuItem value="admin">{t('role_admin')}</MenuItem>
                                                    </Select>
                                                </FormControl>
                                            </Box>
                                        </Box>
                                    </Grid>

                                    {/* Login */}
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label={`${t('login_label')} *`}
                                            name="login"
                                            value={formData.login}
                                            onChange={handleInputChange}
                                            disabled={dialogMode === 'view' || dialogMode === 'edit'}
                                            required
                                            error={!!validationErrors.login}
                                            helperText={validationErrors.login || (dialogMode === 'edit' ? t('login_cannot_change') : '')}
                                            placeholder={dialogMode === 'view' && !formData.login ? t('data_not_entered') : ''}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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

                                    {/* Mutaxassislik va Doktor turi - faqat shifokorlar va hamshiralar uchun */}
                                    {(formData.userType === 'doctor' || formData.userType === 'nurse') && (
                                        <>
                                            <Grid item xs={12} sm={6}>
                                                {dialogMode === 'view' ? (
                                                    <TextField
                                                        fullWidth
                                                        label={`${t('specialization_label')} *`}
                                                        value={(() => {
                                                            const specialityId = formData.speciality || selectedDoctor?.speciality;
                                                            const description = selectedDoctor?.description || formData.description;
                                                            return getDoctorTypeName(specialityId, description);
                                                        })()}
                                                        disabled={true}
                                                        placeholder={!formData.speciality && !selectedDoctor?.speciality ? t('data_not_entered') : ''}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                backgroundColor: '#f5f5f5',
                                                                borderRadius: '12px',
                                                                '&.Mui-disabled': {
                                                                    backgroundColor: '#fafafa',
                                                                },
                                                            },
                                                        }}
                                                    />
                                                ) : (
                                                    <Autocomplete
                                                        fullWidth
                                                        options={doctorTypes}
                                                        getOptionLabel={(option) => {
                                                            if (!option) return "";
                                                            return i18n.language === 'ru' ? (option.nameRu || option.nameUz) : (option.nameUz || option.nameRu);
                                                        }}
                                                        value={doctorTypes.find(dt => String(dt.id) === String(formData.speciality).trim()) || null}
                                                        onChange={(event, newValue) => {
                                                            handleInputChange({
                                                                target: {
                                                                    name: 'speciality',
                                                                    value: newValue ? String(newValue.id) : ''
                                                                }
                                                            });
                                                        }}
                                                        renderInput={(params) => (
                                                            <TextField
                                                                {...params}
                                                                label={`${t('specialization_label')} *`}
                                                                required
                                                                error={!!validationErrors.speciality}
                                                                helperText={validationErrors.speciality}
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
                                                        )}
                                                        noOptionsText={t('no_options')}
                                                        sx={{
                                                            '& .MuiAutocomplete-popupIndicator': {
                                                                color: theme.colors.primary,
                                                            },
                                                            '& .MuiAutocomplete-clearIndicator': {
                                                                color: theme.colors.primary,
                                                            }
                                                        }}
                                                    />
                                                )}
                                            </Grid>

                                            {/* Doktor turi */}
                                            <Grid item xs={12} sm={6}>
                                                {dialogMode === 'view' ? (
                                                    <TextField
                                                        fullWidth
                                                        label={t('doctor_type_label') || 'Doktor turi'}
                                                        value={formData.doctorType === 'online' ? 'Online' : (formData.doctorType === 'offline' ? 'Offline' : (i18n.language === 'ru' ? 'Смешанный' : 'Aralash'))}
                                                        disabled={true}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                backgroundColor: '#f5f5f5',
                                                                borderRadius: '12px',
                                                                '&.Mui-disabled': {
                                                                    backgroundColor: '#fafafa',
                                                                },
                                                            },
                                                        }}
                                                    />
                                                ) : (
                                                    <FormControl fullWidth sx={{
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
                                                    }}>
                                                        <InputLabel>{t('doctor_type_label') || 'Doktor turi'}</InputLabel>
                                                        <Select
                                                            name="doctorType"
                                                            value={formData.doctorType || 'hybrid'}
                                                            onChange={handleInputChange}
                                                            label={t('doctor_type_label') || 'Doktor turi'}
                                                        >
                                                            <MenuItem value="online">Online</MenuItem>
                                                            <MenuItem value="offline">Offline</MenuItem>
                                                            <MenuItem value="hybrid">{t('doctor_type_mixed')}</MenuItem>
                                                        </Select>
                                                    </FormControl>
                                                )}
                                            </Grid>
                                        </>
                                    )}
                                    {/* Ish boshlangan yil - faqat shifokorlar va hamshiralar uchun */}
                                    {(formData.userType === 'doctor' || formData.userType === 'nurse') && (
                                        <Grid item xs={12} sm={6}>
                                            {dialogMode === 'view' ? (
                                                <TextField
                                                    fullWidth
                                                    size="small"
                                                    label={t('work_experience')}
                                                    value={(() => {
                                                        const experience = formData.experience;
                                                        if (!experience || experience.trim() === '') return t('data_not_entered');

                                                        // Agar yil kiritilgan bo'lsa, hozirgi yildan ayirib hisoblash
                                                        const yearStarted = parseInt(experience);
                                                        if (!isNaN(yearStarted) && yearStarted > 1900 && yearStarted <= new Date().getFullYear()) {
                                                            const currentYear = new Date().getFullYear();
                                                            const yearsOfExperience = currentYear - yearStarted;
                                                            return t('work_experience_format', { years: yearsOfExperience, start: yearStarted });
                                                        }

                                                        return experience;
                                                    })()}
                                                    disabled={true}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: '#f5f5f5',
                                                            borderRadius: '12px',
                                                            '&.Mui-disabled': {
                                                                backgroundColor: '#fafafa',
                                                            },
                                                        },
                                                    }}
                                                />
                                            ) : (
                                                <TextField
                                                    fullWidth
                                                    label={t('work_start_year')}
                                                    name="experience"
                                                    value={formData.experience}
                                                    onChange={handleInputChange}

                                                    placeholder={t('example_year')}
                                                    type="number"
                                                    inputProps={{ min: 1950, max: new Date().getFullYear() }}
                                                    helperText={formData.experience && !isNaN(parseInt(formData.experience)) && parseInt(formData.experience) > 1900 && parseInt(formData.experience) <= new Date().getFullYear()
                                                        ? t('work_experience_years', { years: new Date().getFullYear() - parseInt(formData.experience) })
                                                        : ''}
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
                                                            '&.Mui-disabled': {
                                                                backgroundColor: '#fafafa',
                                                            },
                                                        },
                                                        '& .MuiInputLabel-root': {
                                                            '&.Mui-focused': {
                                                                color: theme.colors.primary,
                                                            },
                                                        },
                                                    }}
                                                />
                                            )}
                                        </Grid>
                                    )}
                                    <Grid item xs={12} sm={6}>
                                        <FormControl fullWidth sx={{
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
                                        }}>
                                            <InputLabel>{t('shift')}</InputLabel>
                                            <Select
                                                name="smena"
                                                value={formData.smena || 'day'}
                                                onChange={handleInputChange}

                                                label={t('shift')}
                                            >
                                                <MenuItem value="day">{t('smena_day')}</MenuItem>
                                                <MenuItem value="night">{t('smena_night')}</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Grid>

                                    {/* Xonani tanlang - faqat shifokorlar va hamshiralar uchun */}
                                    {(formData.userType === 'doctor' || formData.userType === 'nurse') && (
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth sx={{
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
                                                    },
                                                },
                                                '& .MuiInputLabel-root': {
                                                    '&.Mui-focused': {
                                                        color: theme.colors.primary,
                                                    },
                                                },
                                            }}>
                                                <InputLabel>{t('select_room')}</InputLabel>
                                                <Select
                                                    name="room"
                                                    value={formData.room || ''}
                                                    onChange={handleInputChange}

                                                    label={t('select_room')}
                                                >
                                                    {rooms.map((room) => (
                                                        <MenuItem key={room.id} value={room.roomNumber}>
                                                            {room.roomNumber} - {room.description || ''}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    )}
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label={`${t('lastname_label')} *`}
                                            name="lastname"
                                            value={formData.lastname}
                                            onChange={(e) => {
                                                let value = e.target.value;
                                                // Birinchi harfni katta, qolganlarini kichik qilish
                                                if (value.length > 0) {
                                                    value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                                                }
                                                setFormData({ ...formData, lastname: value });
                                                if (validationErrors.lastname) {
                                                    setValidationErrors({ ...validationErrors, lastname: '' });
                                                }
                                            }}

                                            required
                                            error={!!validationErrors.lastname}
                                            helperText={validationErrors.lastname}
                                            placeholder={dialogMode === 'view' && !formData.lastname ? t('data_not_entered') : ''}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                            label={`${t('firstname_label')} *`}
                                            name="firstname"
                                            value={formData.firstname}
                                            onChange={(e) => {
                                                let value = e.target.value;
                                                // Birinchi harfni katta, qolganlarini kichik qilish
                                                if (value.length > 0) {
                                                    value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                                                }
                                                setFormData({ ...formData, firstname: value });
                                                if (validationErrors.firstname) {
                                                    setValidationErrors({ ...validationErrors, firstname: '' });
                                                }
                                            }}

                                            required
                                            error={!!validationErrors.firstname}
                                            helperText={validationErrors.firstname}
                                            placeholder={dialogMode === 'view' && !formData.firstname ? t('data_not_entered') : ''}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                            label={t('middlename_label')}
                                            name="middlename"
                                            value={formData.middlename}
                                            onChange={(e) => {
                                                let value = e.target.value;
                                                // Birinchi harfni katta, qolganlarini kichik qilish
                                                if (value.length > 0) {
                                                    value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                                                }
                                                setFormData({ ...formData, middlename: value });
                                            }}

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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                            label={t('email_label')}
                                            name="email"
                                            type="email"
                                            value={formData.email}
                                            onChange={handleInputChange}

                                            error={!!validationErrors.email}
                                            helperText={validationErrors.email}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                            label={`${t('phone_label')} *`}
                                            name="phone"
                                            value={formData.phone}
                                            onChange={(e) => {
                                                let value = e.target.value;
                                                // Faqat +, raqam qoldirish (bo'shliqlarni olib tashlash)
                                                value = value.replace(/[^\d+]/g, '');

                                                // Agar bo'sh bo'lsa, +998 qo'yish
                                                if (value === '') {
                                                    value = '+998';
                                                }
                                                // Agar + bilan boshlanmasa, avtomatik qo'shish
                                                else if (!value.startsWith('+')) {
                                                    value = '+' + value;
                                                }

                                                // +998 dan keyin faqat 9 ta raqam (jami 13 ta belgi)
                                                if (value.startsWith('+998')) {
                                                    const numbers = value.substring(4).replace(/\D/g, '');
                                                    if (numbers.length <= 9) {
                                                        value = '+998' + numbers;
                                                    } else {
                                                        value = '+998' + numbers.substring(0, 9);
                                                    }
                                                } else if (value.startsWith('+') && !value.startsWith('+998')) {
                                                    // Agar + dan keyin 998 bo'lmasa, avtomatik +998 qo'yish
                                                    const allNumbers = value.substring(1).replace(/\D/g, '');
                                                    if (allNumbers.startsWith('998')) {
                                                        const phoneNumbers = allNumbers.substring(3, 12); // 9 ta raqam
                                                        value = '+998' + phoneNumbers;
                                                    } else {
                                                        value = '+998' + allNumbers.substring(0, 9);
                                                    }
                                                }

                                                // Maksimal uzunlik: 13 ta belgi (+998XXXXXXXXX)
                                                if (value.length > 13) {
                                                    value = value.substring(0, 13);
                                                }

                                                setFormData({ ...formData, phone: value });
                                                if (validationErrors.phone) {
                                                    setValidationErrors({ ...validationErrors, phone: '' });
                                                }
                                            }}

                                            required
                                            error={!!validationErrors.phone}
                                            helperText={validationErrors.phone || ''}
                                            placeholder="+998XXXXXXXXX"
                                            inputProps={{ maxLength: 13 }}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                        <FormControl fullWidth error={!!validationErrors.gender} sx={{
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
                                        }}>
                                            <InputLabel>{t('gender_label')} *</InputLabel>
                                            <Select
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleInputChange}

                                                label={`${t('gender_label')} *`}
                                                required
                                                displayEmpty
                                                renderValue={(selected) => {
                                                    if (selected === 'M') return t('male');
                                                    if (selected === 'F') return t('female');
                                                    return selected;
                                                }}
                                            >
                                                <MenuItem value="M">{t('male')}</MenuItem>
                                                <MenuItem value="F">{t('female')}</MenuItem>
                                            </Select>
                                            {validationErrors.gender && (
                                                <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                                    {validationErrors.gender}
                                                </Typography>
                                            )}
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} sm={6} sx={{ display: dialogMode === 'create' ? 'none' : undefined }}>
                                        <TextField
                                            fullWidth
                                            label={t('passport_label')}
                                            name="passport_no"
                                            value={formData.passport_no}
                                            onChange={(e) => {
                                                let value = e.target.value.toUpperCase();
                                                // Faqat harflar va raqamlarni qoldirish
                                                value = value.replace(/[^A-Z0-9]/g, '');

                                                // 2 ta harf + 7 ta raqam (jami 9 ta belgi)
                                                if (value.length <= 2) {
                                                    // Faqat harflar
                                                    value = value.replace(/[^A-Z]/g, '');
                                                } else {
                                                    // 2 ta harf + faqat raqamlar
                                                    const letters = value.substring(0, 2).replace(/[^A-Z]/g, '');
                                                    const numbers = value.substring(2).replace(/\D/g, '').substring(0, 7);
                                                    value = letters + numbers;
                                                }

                                                setFormData({ ...formData, passport_no: value });
                                                if (validationErrors.passport_no) {
                                                    setValidationErrors({ ...validationErrors, passport_no: '' });
                                                }
                                            }}

                                            error={!!validationErrors.passport_no}
                                            helperText={validationErrors.passport_no || ''}
                                            placeholder="AA1234567"
                                            inputProps={{ maxLength: 9 }}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                    <Grid item xs={12} sm={6} sx={{ display: dialogMode === 'create' ? 'none' : undefined }}>
                                        <TextField
                                            fullWidth
                                            label={t('pinfl_label')}
                                            name="pinfl"
                                            value={formData.pinfl}
                                            onChange={(e) => {
                                                let value = e.target.value;
                                                // Faqat raqamlar
                                                value = value.replace(/\D/g, '');
                                                // Maksimal 14 ta raqam
                                                if (value.length > 14) {
                                                    value = value.substring(0, 14);
                                                }

                                                setFormData({ ...formData, pinfl: value });
                                                if (validationErrors.pinfl) {
                                                    setValidationErrors({ ...validationErrors, pinfl: '' });
                                                }
                                            }}

                                            error={!!validationErrors.pinfl}
                                            helperText={validationErrors.pinfl || ''}
                                            placeholder="12345678901234"
                                            inputProps={{ maxLength: 14 }}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                    {/* Tug'ilgan kun - barcha user typelar uchun */}
                                    <Grid item xs={12} sm={6}>
                                        <TextField
                                            fullWidth
                                            label={t('birth_date_label') || "Tug'ilgan kun"}
                                            name="birthDate"
                                            type="date"
                                            value={formData.birthDate || ''}
                                            onChange={handleInputChange}
                                            InputLabelProps={{ shrink: true }}
                                            placeholder={dialogMode === 'view' && !formData.birthDate ? t('data_not_entered') : ''}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                    {(dialogMode === 'create' || dialogMode === 'edit') && (
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label={dialogMode === 'create' ? `${t('password_label')} *` : t('password_optional')}
                                                name="passwordOpen"
                                                type="password"
                                                value={formData.passwordOpen}
                                                onChange={handleInputChange}
                                                required={dialogMode === 'create'}
                                                error={!!validationErrors.passwordOpen}
                                                helperText={validationErrors.passwordOpen || (dialogMode === 'edit' ? t('password_change_hint') : '')}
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
                                                        '&.Mui-disabled': {
                                                            backgroundColor: '#fafafa',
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
                                    )}
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label={t('address_label')}
                                            name="address"
                                            value={formData.address}
                                            onChange={handleInputChange}

                                            multiline
                                            rows={2}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                    <Grid item xs={12}>
                                        <TextField
                                            fullWidth
                                            label={t('description_label')}
                                            name="description"
                                            value={formData.description && formData.description.includes('||SPECIALITY:')
                                                ? formData.description.split('||SPECIALITY:')[0]
                                                : formData.description}
                                            onChange={handleInputChange}

                                            multiline
                                            rows={3}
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
                                                    '&.Mui-disabled': {
                                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.2)' : '#fafafa',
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
                                </Grid>
                            </Grid>
                            {/* Right Column - Services Button (faqat shifokorlar va hamshiralar uchun) */}
                            {(formData.userType === 'doctor' || formData.userType === 'nurse') && (
                                <Grid item xs={12} md={4}>
                                    <Box sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'flex-start',
                                        gap: 2,
                                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                                        borderRadius: 2,
                                        p: 2,
                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : '#fafafa',
                                        height: '100%',
                                        boxSizing: 'border-box',
                                        overflow: 'hidden'
                                    }}>
                                        <Button
                                            variant="contained"
                                            onClick={handleOpenServicesDialog}

                                            sx={{
                                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                                px: 4,
                                                py: 1.5,
                                                fontSize: '16px',
                                                fontWeight: 'bold',
                                                width: '100%',
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #3A4480 0%, #2D3566 100%)',
                                                },
                                            }}
                                        >
                                            {t('services')}
                                        </Button>
                                        {selectedServices.length > 0 && (
                                            <Box sx={{
                                                width: '100%',
                                                p: 2,
                                                maxHeight: 'calc(100vh - 400px)',
                                                overflowY: 'auto',
                                                overflowX: 'hidden',
                                                boxSizing: 'border-box',
                                                flex: 1,
                                                minHeight: 0
                                            }}>
                                                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold' }}>
                                                    {t('selected_services')} ({selectedServices.length}):
                                                </Typography>
                                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                    {selectedServices.map((serviceId) => {
                                                        const service = availableServices.find(s => s.id.toString() === serviceId);
                                                        if (!service) return null;
                                                        return (
                                                            <Box
                                                                key={serviceId}
                                                                sx={{
                                                                    p: 1,
                                                                    border: '1px solid #667eea',
                                                                    borderRadius: '6px',
                                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : `${theme.colors.primary}08`,
                                                                    wordBreak: 'break-word',
                                                                    overflow: 'hidden',
                                                                    display: 'flex',
                                                                    alignItems: 'flex-start',
                                                                    justifyContent: 'space-between',
                                                                    gap: 1,
                                                                    position: 'relative'
                                                                }}
                                                            >
                                                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                                                    <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.secondary', display: 'block', mb: 0.3 }}>
                                                                        {getFullServicePath(service)}
                                                                    </Typography>
                                                                    <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
                                                                        {getServiceName(service)}
                                                                    </Typography>
                                                                </Box>
                                                                {dialogMode !== 'view' && (
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleServiceClick(service.id, true);
                                                                        }}
                                                                        sx={{
                                                                            flexShrink: 0,
                                                                            color: 'error.main',
                                                                            '&:hover': {
                                                                                backgroundColor: 'error.light',
                                                                                color: 'error.dark'
                                                                            }
                                                                        }}
                                                                    >
                                                                        <CloseIcon fontSize="small" />
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                        );
                                                    })}
                                                </Box>
                                            </Box>
                                        )}
                                    </Box>
                                </Grid>
                            )}
                        </Grid>
                    )}
                </DialogContent>

                <DialogActions sx={{
                    p: 3,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button onClick={handleCloseDialog}>
                        {t('cancel')}
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSave}
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                            },
                        }}
                    >
                        {t('save')}
                    </Button>
                </DialogActions>
            </Dialog >

            {/* Delete Confirmation Dialog */}
            < Dialog
                open={deleteDialogOpen}
                onClose={handleDeleteCancel}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                    }
                }
                }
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
                            {t('confirm_delete_title')}
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ pt: 3, pb: 2 }}>
                    <Typography variant="body1" sx={{ mb: 2, color: 'text.primary' }}>
                        {activeTab === 'registrars' ? t('delete_registrar_confirm') : t('delete_doctor_confirm')}
                    </Typography>
                    {doctorToDelete && (
                        <Box sx={{
                            bgcolor: 'rgba(255, 107, 107, 0.1)',
                            borderRadius: '8px',
                            p: 2,
                            border: '1px solid rgba(255, 107, 107, 0.2)'
                        }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1, color: 'error.main' }}>
                                {activeTab === 'registrars' ? t('label_registrar') : t('label_doctor')}:
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'text.primary' }}>
                                {[doctorToDelete.lastname, doctorToDelete.firstname, doctorToDelete.middlename]
                                    .filter(Boolean)
                                    .join(' ') || doctorToDelete.login}
                            </Typography>
                            {doctorToDelete.speciality && (
                                <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                                    {t('specialization_label_short')}: {getDoctorTypeName(doctorToDelete.speciality, doctorToDelete.description)}
                                </Typography>
                            )}
                        </Box>
                    )}
                    <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary', fontStyle: 'italic' }}>
                        {t('action_cannot_be_undone')}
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
                        {t('cancel')}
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
                        {t('delete')}
                    </Button>
                </DialogActions>
            </Dialog >

            {/* Services Selection Dialog */}
            < Dialog
                open={servicesDialogOpen}
                onClose={handleCloseServicesDialog}
                maxWidth="xl"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                        position: servicesDialogPosition === 'right' ? 'fixed' : 'relative',
                        right: servicesDialogPosition === 'right' ? 0 : 'auto',
                        top: servicesDialogPosition === 'right' ? 0 : 'auto',
                        margin: servicesDialogPosition === 'right' ? 0 : 'auto',
                        transition: 'all 0.3s ease',
                        maxWidth: '95vw',
                    }
                }}
            >
                <DialogTitle sx={{ pb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Typography variant="h6">{t('services')}</Typography>
                        <TextField
                            size="small"
                            placeholder={t('search_placeholder')}
                            value={serviceSearchText}
                            onChange={(e) => setServiceSearchText(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon fontSize="small" />
                                    </InputAdornment>
                                ),
                                endAdornment: serviceSearchText ? (
                                    <InputAdornment position="end">
                                        <IconButton
                                            size="small"
                                            onClick={() => setServiceSearchText('')}
                                        >
                                            <CloseIcon fontSize="small" />
                                        </IconButton>
                                    </InputAdornment>
                                ) : null,
                            }}
                            sx={{ maxWidth: 520 }}
                        />
                    </Box>
                </DialogTitle>
                <DialogContent sx={{
                    minHeight: 'calc(100vh - 220px)',
                    maxHeight: 'calc(100vh - 180px)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                {t('top_categories')}
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {filteredTopCategories.map((topCat) => {
                                    const isActive = String(selectedServiceTopCategory) === String(topCat.id);
                                    const topCategoryServiceIds = getServiceIdsByTopCategory(topCat.id);
                                    const isTopChecked = topCategoryServiceIds.length > 0 &&
                                        topCategoryServiceIds.every((id) => selectedServices.includes(id));
                                    const isTopIndeterminate = topCategoryServiceIds.some((id) => selectedServices.includes(id)) && !isTopChecked;
                                    return (
                                        <Button
                                            key={topCat.id}
                                            variant={isActive ? 'contained' : 'outlined'}
                                            onClick={() => {
                                                setSelectedServiceTopCategory(topCat.id);
                                                setSelectedServiceCategory(null);
                                            }}
                                            sx={{ textTransform: 'none', fontWeight: 600 }}
                                        >
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Checkbox
                                                    size="small"
                                                    checked={isTopChecked}
                                                    indeterminate={isTopIndeterminate}
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        toggleServicesSelection(topCategoryServiceIds, !isTopChecked);
                                                        setSelectedServiceTopCategory(topCat.id);
                                                    }}
                                                    sx={{
                                                        p: 0,
                                                        '& svg': { fontSize: 16 },
                                                        color: isActive ? '#fff' : theme.colors.primary,
                                                        '&.Mui-checked': { color: isActive ? '#fff' : theme.colors.primary },
                                                        '&.MuiCheckbox-indeterminate': { color: isActive ? '#fff' : theme.colors.primary },
                                                    }}
                                                />
                                                <span>
                                                    {i18n.language === 'ru' ? (topCat.nameRu || topCat.nameUz) : (topCat.nameUz || topCat.nameRu)}
                                                </span>
                                            </Box>
                                        </Button>
                                    );
                                })}
                            </Box>
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                {t('categories')}
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {filteredCategories
                                    .filter((cat) =>
                                        filteredServices.some(
                                            (service) =>
                                                String(service.topCategoryId) === String(selectedServiceTopCategory) &&
                                                String(service.categoryId) === String(cat.id)
                                        )
                                    )
                                    .map((cat) => {
                                        const isActive = String(selectedServiceCategory) === String(cat.id);
                                        const categoryServiceIds = getServiceIdsByCategory(cat.id);
                                        const isCategoryChecked = categoryServiceIds.length > 0 &&
                                            categoryServiceIds.every((id) => selectedServices.includes(id));
                                        const isCategoryIndeterminate = categoryServiceIds.some((id) => selectedServices.includes(id)) && !isCategoryChecked;
                                        return (
                                            <Button
                                                key={cat.id}
                                                variant={isActive ? 'contained' : 'outlined'}
                                                onClick={() => setSelectedServiceCategory(cat.id)}
                                                sx={{ textTransform: 'none', fontWeight: 600 }}
                                            >
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <Checkbox
                                                        size="small"
                                                        checked={isCategoryChecked}
                                                        indeterminate={isCategoryIndeterminate}
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            toggleServicesSelection(categoryServiceIds, !isCategoryChecked);
                                                            setSelectedServiceCategory(cat.id);
                                                        }}
                                                        sx={{
                                                            p: 0,
                                                            '& svg': { fontSize: 16 },
                                                            color: isActive ? '#fff' : theme.colors.primary,
                                                            '&.Mui-checked': { color: isActive ? '#fff' : theme.colors.primary },
                                                            '&.MuiCheckbox-indeterminate': { color: isActive ? '#fff' : theme.colors.primary },
                                                        }}
                                                    />
                                                    <span>
                                                        {i18n.language === 'ru' ? (cat.nameRu || cat.nameUz) : (cat.nameUz || cat.nameRu)}
                                                    </span>
                                                </Box>
                                            </Button>
                                        );
                                    })}
                            </Box>
                        </Box>
                    </Box>
                    <Grid container spacing={2} sx={{ flex: 1, minHeight: 0 }}>
                        <Grid item xs={12} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                {t('low_categories')}
                            </Typography>
                            <Box sx={{
                                flex: 1,
                                minHeight: 0,
                                overflowY: 'auto',
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                                gridAutoRows: 'max-content',
                                alignContent: 'flex-start',
                                alignItems: 'flex-start',
                                justifyItems: 'start',
                                gap: 0.3,
                                p: 0.2,
                                border: '1px solid',
                                borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0,0,0,0.08)',
                                borderRadius: 2,
                                backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : '#f9f9f9',
                            }}>
                                {filteredServices
                                    .filter((service) =>
                                        String(service.topCategoryId) === String(selectedServiceTopCategory) &&
                                        (selectedServiceCategory
                                            ? String(service.categoryId) === String(selectedServiceCategory)
                                            : true)
                                    )
                                    .map((service) => {
                                        const isActive = selectedServices.includes(service.id.toString());
                                        return (
                                            <Box
                                                key={service.id}
                                                onClick={() => handleServiceClick(service.id, isActive)}
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.75,
                                                    p: 0.2,
                                                    minHeight: 26,
                                                    border: 'none',
                                                    borderRadius: 0,
                                                    backgroundColor: 'transparent',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease',
                                                    '&:hover': {
                                                        backgroundColor: 'transparent',
                                                    },
                                                }}
                                            >
                                                <Box
                                                    component="input"
                                                    type="checkbox"
                                                    checked={isActive}
                                                    readOnly
                                                    sx={{ mt: '1px', width: 12, height: 12 }}
                                                />
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            fontSize: '0.72rem',
                                                            fontWeight: 500,
                                                        }}
                                                    >
                                                        {getServiceName(service)}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        );
                                    })}
                            </Box>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={handleSaveServices} variant="contained" sx={{
                        background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                        px: 4,
                        '&:hover': {
                            background: 'linear-gradient(135deg, #3A4480 0%, #2D3566 100%)',
                        },
                    }}>
                        {t('ok')}
                    </Button>
                </DialogActions>
            </Dialog >

            {/* Image Lightbox Dialog */}
            < Dialog
                open={imageLightboxOpen}
                onClose={handleCloseLightbox}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '16px',
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        boxShadow: 'none'
                    }
                }}
                sx={{
                    '& .MuiBackdrop-root': {
                        backgroundColor: 'rgba(0, 0, 0, 0.9)'
                    }
                }}
            >
                <DialogContent sx={{
                    p: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '80vh',
                    position: 'relative'
                }}>
                    <IconButton
                        onClick={handleCloseLightbox}
                        sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            color: 'white',
                            bgcolor: 'rgba(255, 255, 255, 0.2)',
                            '&:hover': {
                                bgcolor: 'rgba(255, 255, 255, 0.3)',
                            },
                            zIndex: 1
                        }}
                    >
                        <CloseIcon />
                    </IconButton>
                    {lightboxImageUrl && (
                        <Box
                            component="img"
                            src={lightboxImageUrl}
                            alt="Doctor photo"
                            sx={{
                                maxWidth: '100%',
                                maxHeight: '90vh',
                                objectFit: 'contain',
                                borderRadius: '8px'
                            }}
                            onClick={handleCloseLightbox}
                        />
                    )}
                </DialogContent>
            </Dialog >

            {/* Statistics Dialog */}
            < Dialog
                open={statisticsDialogOpen}
                onClose={handleCloseStatisticsDialog}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: 3,
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                    }
                }}
            >
                <DialogTitle sx={{
                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <StatisticsIcon />
                        <Typography variant="h6">
                            {selectedDoctorForStats ?
                                `${selectedDoctorForStats.firstname} ${selectedDoctorForStats.lastname} - ${t('hisobot')}`
                                : t('hisobotlar')
                            }
                        </Typography>
                    </Box>
                    <IconButton
                        onClick={handleCloseStatisticsDialog}
                        sx={{ color: 'white' }}
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 3 }}>
                    {/* Add Hisobot Form */}
                    <Box sx={{ mb: 3, mt: 2 }}>
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={3}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label={t('summa')}
                                    name="summa"
                                    type="number"
                                    value={reportFormData.summa}
                                    onChange={handleReportFormChange}
                                    disabled={reportDialogLoading}
                                    InputProps={{
                                        endAdornment: <InputAdornment position="end">{t('currency_sum')}</InputAdornment>,
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label={t('tavsif')}
                                    name="description"
                                    value={reportFormData.description}
                                    onChange={handleReportFormChange}
                                    disabled={reportDialogLoading}
                                    multiline
                                    rows={1}
                                />
                            </Grid>
                            <Grid item xs={12} sm={3}>
                                <RadioGroup
                                    row
                                    name="paidType"
                                    value={reportFormData.paidType}
                                    onChange={handleReportFormChange}
                                    sx={{ mt: 1 }}
                                >
                                    <FormControlLabel
                                        value="naqd"
                                        control={<Radio size="small" />}
                                        label={t('naqd')}
                                        disabled={reportDialogLoading}
                                    />
                                    <FormControlLabel
                                        value="electron"
                                        control={<Radio size="small" />}
                                        label={t('elektron')}
                                        disabled={reportDialogLoading}
                                    />
                                </RadioGroup>
                            </Grid>
                            <Grid item xs={12} sm={2}>
                                <Button
                                    fullWidth
                                    size="small"
                                    variant="outlined"
                                    onClick={handleAddReport}
                                    disabled={reportDialogLoading || !reportFormData.summa}
                                    sx={{
                                        height: '40px',
                                        borderColor: '#1976d2',
                                        color: '#1976d2',
                                        '&:hover': {
                                            borderColor: '#115293',
                                            backgroundColor: 'rgba(25, 118, 210, 0.04)'
                                        }
                                    }}
                                >
                                    {reportDialogLoading ? <CircularProgress size={20} color="inherit" /> : t('qoshish')}
                                </Button>
                            </Grid>
                        </Grid>
                    </Box>

                    {/* Hisobotlar Table */}
                    <Paper sx={{
                        p: 2,
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.4)' : 'rgba(255, 255, 255, 0.6)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : '0px 4px 16px rgba(76, 91, 167, 0.06)',
                    }}>
                        {reportDialogLoading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                                <CircularProgress />
                            </Box>
                        ) : (
                            <>
                                {/* Date Filter */}
                                <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                                    <TextField
                                        size="small"
                                        label={t('from_date_label')}
                                        type="date"
                                        name="startDate"
                                        value={dateFilter.startDate}
                                        onChange={handleDateFilterChange}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{ width: 150 }}
                                    />
                                    <TextField
                                        size="small"
                                        label={t('to_date_label')}
                                        type="date"
                                        name="endDate"
                                        value={dateFilter.endDate}
                                        onChange={handleDateFilterChange}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{ width: 150 }}
                                    />
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        onClick={async () => {
                                            const startDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
                                            const endDate = new Date().toISOString().split('T')[0];
                                            setDateFilter({ startDate, endDate });

                                            if (selectedDoctorForStats) {
                                                setReportDialogLoading(true);
                                                try {
                                                    // Convert doctorId to string as backend expects String type
                                                    const doctorIdStr = String(selectedDoctorForStats.id);
                                                    const response = await api.post(`/api/doctor-report/by-doctor`, {
                                                        doctorId: doctorIdStr,
                                                        startDate: startDate,
                                                        endDate: endDate
                                                    });
                                                    if (response.data.resultCode === 0) {
                                                        setDoctorReports(response.data.data || []);
                                                    }
                                                } catch (error) {
                                                    console.error('Error refreshing reports:', error);
                                                } finally {
                                                    setReportDialogLoading(false);
                                                }
                                            }
                                        }}
                                        sx={{ height: '40px' }}
                                    >
                                        {t('clear')}
                                    </Button>
                                </Box>
                                <Box sx={{ height: 400, width: '100%' }}>
                                    <DataGrid
                                        rows={filteredReports}
                                        columns={[
                                            {
                                                field: 'summa',
                                                headerName: t('summa'),
                                                width: 150,
                                                renderCell: (params) => (
                                                    <Typography>
                                                        {params.value ? `${params.value.toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')} ${t('currency_sum')}` : `0 ${t('currency_sum')}`}
                                                    </Typography>
                                                ),
                                            },
                                            {
                                                field: 'paidType',
                                                headerName: t('tolov_turi'),
                                                width: 120,
                                                renderCell: (params) => (
                                                    <Chip
                                                        label={params.value === 'naqd' ? t('naqd') : t('elektron')}
                                                        color={params.value === 'naqd' ? 'success' : 'primary'}
                                                        size="small"
                                                    />
                                                ),
                                            },
                                            {
                                                field: 'insTime',
                                                headerName: t('yaratilgan_sana'),
                                                width: 200,
                                                renderCell: (params) => {
                                                    if (!params.value) return '-';
                                                    const date = new Date(params.value);
                                                    const day = date.getDate().toString().padStart(2, '0');
                                                    const month = (date.getMonth() + 1).toString().padStart(2, '0');
                                                    const year = date.getFullYear();
                                                    const hours = date.getHours().toString().padStart(2, '0');
                                                    const minutes = date.getMinutes().toString().padStart(2, '0');
                                                    const seconds = date.getSeconds().toString().padStart(2, '0');
                                                    return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
                                                },
                                            },
                                            {
                                                field: 'description',
                                                headerName: t('tavsif'),
                                                width: 250,
                                                renderCell: (params) => (
                                                    <Typography sx={{
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap'
                                                    }}>
                                                        {params.value || '-'}
                                                    </Typography>
                                                ),
                                            },
                                        ]}
                                        pageSize={5}
                                        rowsPerPageOptions={[5, 10, 20]}
                                        disableSelectionOnClick
                                        localeText={{
                                            noRowsLabel: t('no_rows'),
                                            footerRowSelected: (count) => t('datagrid_rows_selected', { count }),
                                            footerTotalRows: t('datagrid_total_rows'),
                                            footerPaginationRowsPerPage: t('datagrid_rows_per_page'),
                                            columnMenuLabel: t('datagrid_menu_label'),
                                            columnMenuShowColumns: t('datagrid_show_columns'),
                                            columnMenuFilter: t('datagrid_filter'),
                                            columnMenuHideColumn: t('datagrid_hide_column'),
                                            columnMenuUnsort: t('datagrid_unsort'),
                                            columnMenuSortAsc: t('datagrid_sort_asc'),
                                            columnMenuSortDesc: t('datagrid_sort_desc'),
                                            filterPanelAddFilter: t('datagrid_add_filter'),
                                            filterPanelDeleteIconLabel: t('datagrid_delete_filter'),
                                            filterPanelOperators: t('datagrid_operators'),
                                            filterOperatorContains: t('datagrid_operator_contains'),
                                            filterOperatorEquals: t('datagrid_operator_equals'),
                                            filterOperatorStartsWith: t('datagrid_operator_startsWith'),
                                            filterOperatorEndsWith: t('datagrid_operator_endsWith'),
                                            filterOperatorIsEmpty: t('datagrid_operator_isEmpty'),
                                            filterOperatorIsNotEmpty: t('datagrid_operator_isNotEmpty'),
                                            filterValuePlaceholder: t('datagrid_filter_value'),
                                            toolbarDensity: t('datagrid_density'),
                                            toolbarDensityLabel: t('datagrid_density_label'),
                                            toolbarDensityCompact: t('datagrid_density_compact'),
                                            toolbarDensityStandard: t('datagrid_density_standard'),
                                            toolbarDensityComfortable: t('datagrid_density_comfortable'),
                                            toolbarColumns: t('datagrid_columns'),
                                            toolbarColumnsLabel: t('datagrid_columns_label'),
                                            toolbarFilters: t('datagrid_filters'),
                                            toolbarFiltersLabel: t('datagrid_filters_label'),
                                            toolbarFiltersTooltipHide: t('datagrid_filters_hide'),
                                            toolbarFiltersTooltipShow: t('datagrid_filters_show'),
                                            toolbarExport: t('datagrid_export'),
                                            toolbarExportLabel: t('datagrid_export_label'),
                                            toolbarExportCSV: t('datagrid_export_csv'),
                                            toolbarExportPrint: t('datagrid_export_print')
                                        }}
                                        sx={{
                                            '& .MuiDataGrid-cell': {
                                                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                            },
                                            '& .MuiDataGrid-columnHeaders': {
                                                backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : '#f5f5f5',
                                                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                            },
                                        }}
                                    />
                                </Box>
                            </>
                        )}

                        {/* Statistics Summary */}
                        {filteredReports.length > 0 && (
                            <Box sx={{
                                mt: 2,
                                p: 2,
                                backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : '#f8f9fa',
                                borderRadius: 1,
                                border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : 'none',
                            }}>
                                <Typography variant="h6" sx={{ mb: 1 }}>
                                    {t('total_statistics')}
                                </Typography>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={4}>
                                        <Paper sx={{ p: 2, textAlign: 'center', background: 'linear-gradient(135deg, #4C5BA7 0%, #3A4480 100%)', color: 'white' }}>
                                            <Typography variant="body2">{t('total_amount')}</Typography>
                                            <Typography variant="h6">
                                                {filteredReports.reduce((sum, report) => sum + (report.summa || 0), 0).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')} {t('currency_sum')}
                                            </Typography>
                                        </Paper>
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <Paper sx={{ p: 2, textAlign: 'center', background: 'linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%)', color: 'white' }}>
                                            <Typography variant="body2">{t('cash_payments')}</Typography>
                                            <Typography variant="h6">
                                                {filteredReports.filter(r => r.paidType === 'naqd').reduce((sum, report) => sum + (report.summa || 0), 0).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')} {t('currency_sum')}
                                            </Typography>
                                        </Paper>
                                    </Grid>
                                    <Grid item xs={12} sm={4}>
                                        <Paper sx={{ p: 2, textAlign: 'center', background: 'linear-gradient(135deg, #3498db 0%, #85c1e9 100%)', color: 'white' }}>
                                            <Typography variant="body2">{t('electronic_payments')}</Typography>
                                            <Typography variant="h6">
                                                {filteredReports.filter(r => r.paidType === 'electron').reduce((sum, report) => sum + (report.summa || 0), 0).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ')} {t('currency_sum')}
                                            </Typography>
                                        </Paper>
                                    </Grid>
                                </Grid>
                            </Box>
                        )}
                    </Paper>
                </DialogContent>
            </Dialog >

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}
