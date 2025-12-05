// src/pages/Bookings.jsx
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
    Chip,
    CircularProgress,
    Grid,
    Fab,
    InputAdornment,
} from '@mui/material';
import { DataGrid, useGridApiRef } from '@mui/x-data-grid';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Search as SearchIcon,
    FilterList as FilterIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { topCategoryAPI, categoryAPI, lowCategoryAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';

export default function Bookings() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('bookings');
    const [loading, setLoading] = useState(true);
    const [dialogLoading, setDialogLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [patients, setPatients] = useState([]);
    const [topCategories, setTopCategories] = useState([]);
    const [categories, setCategories] = useState([]);
    const [lowCategories, setLowCategories] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, edit, view
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [bookingToDelete, setBookingToDelete] = useState(null);
    const { t, i18n } = useTranslation();
    
    // Get current date in YYYY-MM-DD format
    const getCurrentDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };
    
    const [formData, setFormData] = useState({
        patientId: '',
        doctorId: '',
        lowCategoryId: null,
        topCategoryId: null,
        categoryId: null,
        status: 0,
        statusPayment: 0,
        description: '',
        price: 0,
        notes: '',
        startTime: '',
        finishedTime: '',
    });
    
    const [filters, setFilters] = useState({
        status: 'all',
        statusPayment: 'all',
        dateFrom: getCurrentDate(),
        dateTo: getCurrentDate(),
    });
    
    const [validationErrors, setValidationErrors] = useState({});
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState({
        page: 0,
        pageSize: 10,
    });
    const apiRef = useGridApiRef();

    useEffect(() => {
        // Set favicon
        setFavicon('/logo.png');
        
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            setUserData(JSON.parse(storedUserData));
        }
        fetchBookings();
        fetchDoctors();
        fetchPatients();
        fetchCategories();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [bookings, filters, searchText]);

    // Refetch bookings when date filters change (for doctors)
    useEffect(() => {
        const userType = userData?.userType || userData?.user_type;
        if (userType?.toLowerCase() === 'doctor') {
            fetchBookings();
        }
    }, [filters.dateFrom, filters.dateTo]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const userType = userData?.userType || userData?.user_type;
            let response;
            
            // If user is a doctor, fetch only their bookings
            if (userType?.toLowerCase() === 'doctor' && userData?.id) {
                response = await api.post('/api/booking/getAllByDoctorId', {
                    doctorId: userData.id,
                });
            } else {
                // For admin/superadmin, fetch all bookings with date filter
                response = await api.post('/api/booking/getAll', {
                    startDate: filters.dateFrom,
                    endDate: filters.dateTo,
                });
            }
            
            if (response.data.resultCode === 0) {
                let bookingsData = response.data.data || [];
                
                // For doctors, also filter by date range if provided
                if (userType?.toLowerCase() === 'doctor' && filters.dateFrom && filters.dateTo) {
                    bookingsData = bookingsData.filter(booking => {
                        if (!booking.startTime && !booking.finishedTime) return false;
                        
                        const startDate = booking.startTime ? new Date(booking.startTime).toISOString().split('T')[0] : null;
                        const finishedDate = booking.finishedTime ? new Date(booking.finishedTime).toISOString().split('T')[0] : null;
                        
                        if (startDate && finishedDate) {
                            return (startDate >= filters.dateFrom && startDate <= filters.dateTo) ||
                                   (finishedDate >= filters.dateFrom && finishedDate <= filters.dateTo) ||
                                   (startDate <= filters.dateFrom && finishedDate >= filters.dateTo);
                        } else if (startDate) {
                            return startDate >= filters.dateFrom && startDate <= filters.dateTo;
                        } else if (finishedDate) {
                            return finishedDate >= filters.dateFrom && finishedDate <= filters.dateTo;
                        }
                        return false;
                    });
                }
                
                setBookings(bookingsData);
            } else {
                toast.error(response.data.resultNote || t('booking_load_error'));
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
            toast.error(t('booking_load_error'));
        } finally {
            setLoading(false);
        }
    };

    const fetchDoctors = async () => {
        try {
            const response = await api.post('/api/doctor/all', {});
            if (response.data.resultCode === 0) {
                setDoctors(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
        }
    };

    const fetchPatients = async () => {
        try {
            // Assuming there's a patient API endpoint
            const response = await api.post('/api/user/all', {});
            if (response.data.resultCode === 0) {
                // Filter only patients (userType === 'user' or 'patient')
                const patientList = (response.data.data || []).filter(
                    user => user.userType === 'user' || user.userType === 'patient'
                );
                setPatients(patientList);
            }
        } catch (error) {
            console.error('Error fetching patients:', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const [topRes, catRes, lowRes] = await Promise.all([
                topCategoryAPI.getAll(),
                categoryAPI.getAll(),
                lowCategoryAPI.getAll(),
            ]);

            if (topRes.data?.resultCode === 0) {
                setTopCategories(topRes.data.data || []);
            }
            if (catRes.data?.resultCode === 0) {
                setCategories(catRes.data.data || []);
            }
            if (lowRes.data?.resultCode === 0) {
                setLowCategories(lowRes.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const applyFilters = () => {
        let filtered = [...bookings];

        // Filter by status
        if (filters.status !== 'all') {
            filtered = filtered.filter(booking => booking.status === parseInt(filters.status));
        }

        // Filter by payment status
        if (filters.statusPayment !== 'all') {
            filtered = filtered.filter(booking => booking.statusPayment === parseInt(filters.statusPayment));
        }

        // Filter by date range (based on start_time and finished_time)
        if (filters.dateFrom && filters.dateTo) {
            filtered = filtered.filter(booking => {
                if (!booking.startTime && !booking.finishedTime) return false;
                
                // Check if booking overlaps with date range
                const startDate = booking.startTime ? new Date(booking.startTime).toISOString().split('T')[0] : null;
                const finishedDate = booking.finishedTime ? new Date(booking.finishedTime).toISOString().split('T')[0] : null;
                
                // Booking is included if:
                // - start_time is within range, OR
                // - finished_time is within range, OR
                // - booking spans the entire range
                if (startDate && finishedDate) {
                    return (startDate >= filters.dateFrom && startDate <= filters.dateTo) ||
                           (finishedDate >= filters.dateFrom && finishedDate <= filters.dateTo) ||
                           (startDate <= filters.dateFrom && finishedDate >= filters.dateTo);
                } else if (startDate) {
                    return startDate >= filters.dateFrom && startDate <= filters.dateTo;
                } else if (finishedDate) {
                    return finishedDate >= filters.dateFrom && finishedDate <= filters.dateTo;
                }
                return false;
            });
        }

        // Filter by search text
        if (searchText) {
            const searchLower = searchText.toLowerCase();
            filtered = filtered.filter(booking => {
                const patientName = getPatientName(booking.patientId).toLowerCase();
                const doctorName = getDoctorName(booking.doctorId).toLowerCase();
                const bookingId = (booking.id || '').toLowerCase();
                return (
                    patientName.includes(searchLower) ||
                    doctorName.includes(searchLower) ||
                    bookingId.includes(searchLower)
                );
            });
        }

        setFilteredBookings(filtered);
    };

    const getPatientName = (patientId) => {
        const patient = patients.find(p => p.id === patientId);
        return patient ? `${patient.firstname || ''} ${patient.lastname || ''}`.trim() : 'Noma\'lum';
    };

    const getDoctorName = (doctorId) => {
        const doctor = doctors.find(d => d.id === doctorId);
        return doctor ? `${doctor.firstname || ''} ${doctor.lastname || ''}`.trim() : 'Noma\'lum';
    };

    const getStatusText = (status) => {
        switch (status) {
            case 0: return t('booking_status_pending');
            case 1: return t('booking_status_confirmed');
            case 2: return t('booking_status_completed');
            case 3: return t('booking_status_cancelled');
            default: return 'Noma\'lum';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 0: return 'warning';
            case 1: return 'info';
            case 2: return 'success';
            case 3: return 'error';
            default: return 'default';
        }
    };

    const getPaymentStatusText = (statusPayment) => {
        switch (statusPayment) {
            case 0: return t('booking_payment_pending');
            case 1: return t('booking_payment_paid');
            default: return 'Noma\'lum';
        }
    };

    const getPaymentStatusColor = (statusPayment) => {
        return statusPayment === 1 ? 'success' : 'warning';
    };

    const validateForm = () => {
        const errors = {};
        
        if (!formData.patientId.trim()) {
            errors.patientId = t('booking_validation_error');
        }
        if (!formData.doctorId.trim()) {
            errors.doctorId = t('booking_validation_error');
        }
        if (formData.lowCategoryId === null) {
            errors.lowCategoryId = t('booking_validation_error');
        }
        if (formData.topCategoryId === null) {
            errors.topCategoryId = t('booking_validation_error');
        }
        if (formData.categoryId === null) {
            errors.categoryId = t('booking_validation_error');
        }
        if (!formData.startTime) {
            errors.startTime = t('booking_validation_error');
        }
        if (!formData.finishedTime) {
            errors.finishedTime = t('booking_validation_error');
        }
        if (formData.startTime && formData.finishedTime) {
            const start = new Date(formData.startTime);
            const end = new Date(formData.finishedTime);
            if (end <= start) {
                errors.finishedTime = 'Tugash vaqti boshlanish vaqtidan keyin bo\'lishi kerak';
            }
        }
        
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleOpenDialog = async (mode, booking = null) => {
        setDialogMode(mode);
        setSelectedBooking(booking);
        
        if (mode === 'create') {
            setFormData({
                patientId: '',
                doctorId: '',
                lowCategoryId: null,
                topCategoryId: null,
                categoryId: null,
                status: 0,
                statusPayment: 0,
                description: '',
                price: 0,
                notes: '',
                startTime: '',
                finishedTime: '',
            });
        } else if ((mode === 'edit' || mode === 'view') && booking) {
            setDialogLoading(true);
            try {
                const response = await api.post('/api/booking/getById', { id: booking.id });
                
                if (response.data.resultCode === 0 && response.data.data) {
                    const bookingData = response.data.data;
                    const startTime = bookingData.startTime 
                        ? new Date(bookingData.startTime).toISOString().slice(0, 16)
                        : '';
                    const finishedTime = bookingData.finishedTime 
                        ? new Date(bookingData.finishedTime).toISOString().slice(0, 16)
                        : '';
                    
                    setFormData({
                        patientId: bookingData.patientId || '',
                        doctorId: bookingData.doctorId || '',
                        lowCategoryId: bookingData.lowCategoryId || null,
                        topCategoryId: bookingData.topCategoryId || null,
                        categoryId: bookingData.categoryId || null,
                        status: bookingData.status !== undefined ? bookingData.status : 0,
                        statusPayment: bookingData.statusPayment !== undefined ? bookingData.statusPayment : 0,
                        description: bookingData.description || '',
                        price: bookingData.price || 0,
                        notes: bookingData.notes || '',
                        startTime: startTime,
                        finishedTime: finishedTime,
                    });
                    setSelectedBooking(bookingData);
                } else {
                    // Fallback to using the data from the table
                    const startTime = booking.startTime 
                        ? new Date(booking.startTime).toISOString().slice(0, 16)
                        : '';
                    const finishedTime = booking.finishedTime 
                        ? new Date(booking.finishedTime).toISOString().slice(0, 16)
                        : '';
                    
                    setFormData({
                        patientId: booking.patientId || '',
                        doctorId: booking.doctorId || '',
                        lowCategoryId: booking.lowCategoryId || null,
                        topCategoryId: booking.topCategoryId || null,
                        categoryId: booking.categoryId || null,
                        status: booking.status !== undefined ? booking.status : 0,
                        statusPayment: booking.statusPayment !== undefined ? booking.statusPayment : 0,
                        description: booking.description || '',
                        price: booking.price || 0,
                        notes: booking.notes || '',
                        startTime: startTime,
                        finishedTime: finishedTime,
                    });
                }
            } catch (error) {
                console.error('Error fetching booking details:', error);
                toast.error(t('booking_load_error'));
                
                // Fallback to using the data from the table
                const startTime = booking.startTime 
                    ? new Date(booking.startTime).toISOString().slice(0, 16)
                    : '';
                const finishedTime = booking.finishedTime 
                    ? new Date(booking.finishedTime).toISOString().slice(0, 16)
                    : '';
                
                setFormData({
                    patientId: booking.patientId || '',
                    doctorId: booking.doctorId || '',
                    lowCategoryId: booking.lowCategoryId || null,
                    topCategoryId: booking.topCategoryId || null,
                    categoryId: booking.categoryId || null,
                    status: booking.status !== undefined ? booking.status : 0,
                    statusPayment: booking.statusPayment !== undefined ? booking.statusPayment : 0,
                    description: booking.description || '',
                    price: booking.price || 0,
                    notes: booking.notes || '',
                    startTime: startTime,
                    finishedTime: finishedTime,
                });
            } finally {
                setDialogLoading(false);
            }
        }
        setValidationErrors({});
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedBooking(null);
        setFormData({
            patientId: '',
            doctorId: '',
            lowCategoryId: null,
            topCategoryId: null,
            categoryId: null,
            status: 0,
            statusPayment: 0,
            description: '',
            price: 0,
            notes: '',
            startTime: '',
            finishedTime: '',
        });
        setValidationErrors({});
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = {
                ...prev,
                [name]: name === 'lowCategoryId' || name === 'topCategoryId' || name === 'categoryId' || name === 'status' || name === 'statusPayment' || name === 'price'
                    ? (value === '' ? null : (isNaN(value) ? value : parseInt(value)))
                    : value
            };
            
            // Reset dependent categories when parent changes
            if (name === 'topCategoryId') {
                newData.categoryId = null;
                newData.lowCategoryId = null;
            } else if (name === 'categoryId') {
                newData.lowCategoryId = null;
            }
            
            return newData;
        });
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleDateFilterChange = () => {
        fetchBookings();
    };

    const handleSave = async () => {
        try {
            if (!validateForm()) {
                toast.error(t('booking_validation_error'));
                return;
            }

            const bookingData = {
                ...formData,
                id: dialogMode === 'edit' ? selectedBooking.id : null,
            };

            const response = await api.post('/api/booking/save', bookingData);

            if (response.data.resultCode === 0) {
                toast.success(t('booking_save_success'));
                handleCloseDialog();
                fetchBookings();
            } else {
                toast.error(response.data.resultNote || t('booking_save_error'));
            }
        } catch (error) {
            console.error('Error saving booking:', error);
            const errorMessage = error.response?.data?.resultNote || 
                               error.response?.data?.message || 
                               error.message || 
                               t('booking_save_error');
            toast.error(errorMessage);
        }
    };

    const handleDeleteClick = (booking) => {
        setBookingToDelete(booking);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!bookingToDelete) return;
        
        try {
            const response = await api.post('/api/booking/delete', {
                id: bookingToDelete.id,
            });
            
            if (response.data.resultCode === 0) {
                toast.success(t('booking_delete_success'));
                fetchBookings();
                setDeleteDialogOpen(false);
                setBookingToDelete(null);
            } else {
                toast.error(response.data.resultNote || t('booking_delete_error'));
            }
        } catch (error) {
            console.error('Error deleting booking:', error);
            toast.error(error.response?.data?.resultNote || t('booking_delete_error'));
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setBookingToDelete(null);
    };

    // DataGrid columns definition
    const columns = [
        {
            field: 'id',
            headerName: '№',
            width: 70,
            flex: 0,
            align: 'center',
            headerAlign: 'center',
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                // Find index in filteredBookings array
                const index = filteredBookings.findIndex(row => {
                    // Compare IDs (handle both string and number types)
                    return row.id === params.row.id || 
                           String(row.id) === String(params.row.id) ||
                           (row.id && params.row.id && String(row.id).trim() === String(params.row.id).trim());
                });
                
                if (index === -1) {
                    // If not found, try using API
                    try {
                        const relativeIndex = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                        if (relativeIndex !== undefined && relativeIndex !== null && !isNaN(relativeIndex)) {
                            const page = paginationModel.page;
                            const pageSize = paginationModel.pageSize;
                            const rowNumber = page * pageSize + relativeIndex + 1;
                            return (
                                <Typography variant="body2" fontWeight="600" color="text.secondary">
                                    {rowNumber}
                                </Typography>
                            );
                        }
                    } catch (error) {
                        // Ignore error
                    }
                    return (
                        <Typography variant="body2" fontWeight="600" color="text.secondary">
                            -
                        </Typography>
                    );
                }
                
                // Calculate row number with pagination
                const page = paginationModel.page;
                const pageSize = paginationModel.pageSize;
                const rowNumber = page * pageSize + index + 1;
                
                return (
                    <Typography variant="body2" fontWeight="600" color="text.secondary">
                        {rowNumber}
                    </Typography>
                );
            },
        },
        {
            field: 'patientName',
            headerName: t('booking_patient'),
            flex: 1.2,
            minWidth: 150,
            valueGetter: (params) => getPatientName(params.row.patientId),
        },
        {
            field: 'doctorName',
            headerName: t('booking_doctor'),
            flex: 1.2,
            minWidth: 150,
            valueGetter: (params) => getDoctorName(params.row.doctorId),
        },
        {
            field: 'startTime',
            headerName: t('booking_start_time'),
            flex: 1,
            minWidth: 150,
            renderCell: (params) => (
                <Typography variant="body2">
                    {params.value ? new Date(params.value).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ') : '-'}
                </Typography>
            ),
        },
        {
            field: 'finishedTime',
            headerName: t('booking_finished_time'),
            flex: 1,
            minWidth: 150,
            renderCell: (params) => (
                <Typography variant="body2">
                    {params.value ? new Date(params.value).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ') : '-'}
                </Typography>
            ),
        },
        {
            field: 'status',
            headerName: t('booking_status'),
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => (
                <Chip
                    label={getStatusText(params.value)}
                    color={getStatusColor(params.value)}
                    size="small"
                    sx={{ fontWeight: 'bold' }}
                />
            ),
        },
        {
            field: 'statusPayment',
            headerName: t('booking_status_payment'),
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => (
                <Chip
                    label={getPaymentStatusText(params.value)}
                    color={getPaymentStatusColor(params.value)}
                    size="small"
                    sx={{ fontWeight: 'bold' }}
                />
            ),
        },
        {
            field: 'price',
            headerName: t('booking_price'),
            flex: 0.7,
            minWidth: 100,
            renderCell: (params) => (
                <Typography variant="body2" fontWeight="600">
                    {params.value ? params.value.toLocaleString() : '0'} {i18n.language === 'ru' ? 'сум' : 'so\'m'}
                </Typography>
            ),
        },
        {
            field: 'actions',
            headerName: t('actions'),
            width: 140,
            flex: 0,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton
                        size="small"
                        onClick={() => handleOpenDialog('view', params.row)}
                        sx={{ 
                            color: 'info.main',
                            bgcolor: 'rgba(33, 150, 243, 0.1)',
                            '&:hover': {
                                bgcolor: 'rgba(33, 150, 243, 0.2)',
                            },
                        }}
                    >
                        <ViewIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => handleOpenDialog('edit', params.row)}
                        sx={{ 
                            color: 'warning.main',
                            bgcolor: 'rgba(255, 152, 0, 0.1)',
                            '&:hover': {
                                bgcolor: 'rgba(255, 152, 0, 0.2)',
                            },
                        }}
                    >
                        <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        onClick={() => handleDeleteClick(params.row)}
                        sx={{ 
                            color: 'error.main',
                            bgcolor: 'rgba(244, 67, 54, 0.1)',
                            '&:hover': {
                                bgcolor: 'rgba(244, 67, 54, 0.2)',
                            },
                        }}
                    >
                        <DeleteIcon fontSize="small" />
                    </IconButton>
                </Box>
            ),
            sortable: false,
            filterable: false,
        },
    ];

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
                        overflow: 'auto',
                        backgroundColor: '#f8f9fa',
                        minHeight: '100vh',
                        display: 'flex',
                        flexDirection: 'column',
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
                            {t('page_bookings')}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                            {t('page_bookings_subtitle')}
                        </Typography>
                    </Box>

                    {/* Content */}
                    <Box sx={{ 
                        p: 3, 
                        pt: 2, 
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3
                    }}>
                        {/* Filters */}
                        <Paper elevation={0} sx={{ 
                            p: 3,
                            borderRadius: '16px',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            border: '1px solid rgba(0,0,0,0.05)'
                        }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                <FilterIcon sx={{ mr: 1, color: 'primary.main' }} />
                                <Typography variant="h6" fontWeight="600">
                                    {t('booking_date_range')}
                                </Typography>
                            </Box>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <TextField
                                        fullWidth
                                        label={t('booking_date_from')}
                                        type="date"
                                        name="dateFrom"
                                        value={filters.dateFrom}
                                        onChange={handleFilterChange}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '12px',
                                                '&:hover': {
                                                    backgroundColor: '#eeeeee',
                                                },
                                                '&.Mui-focused': {
                                                    backgroundColor: '#ffffff',
                                                },
                                            },
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <TextField
                                        fullWidth
                                        label={t('booking_date_to')}
                                        type="date"
                                        name="dateTo"
                                        value={filters.dateTo}
                                        onChange={handleFilterChange}
                                        InputLabelProps={{ shrink: true }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '12px',
                                                '&:hover': {
                                                    backgroundColor: '#eeeeee',
                                                },
                                                '&.Mui-focused': {
                                                    backgroundColor: '#ffffff',
                                                },
                                            },
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={handleDateFilterChange}
                                        sx={{
                                            height: '56px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            borderRadius: '12px',
                                        }}
                                    >
                                        {t('search')}
                                    </Button>
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <FormControl fullWidth>
                                        <InputLabel>{t('booking_filter_status')}</InputLabel>
                                        <Select
                                            name="status"
                                            value={filters.status}
                                            onChange={handleFilterChange}
                                            label={t('booking_filter_status')}
                                            sx={{
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '12px',
                                                '&:hover': {
                                                    backgroundColor: '#eeeeee',
                                                },
                                                '&.Mui-focused': {
                                                    backgroundColor: '#ffffff',
                                                },
                                            }}
                                        >
                                            <MenuItem value="all">{t('booking_all_status')}</MenuItem>
                                            <MenuItem value="0">{t('booking_status_pending')}</MenuItem>
                                            <MenuItem value="1">{t('booking_status_confirmed')}</MenuItem>
                                            <MenuItem value="2">{t('booking_status_completed')}</MenuItem>
                                            <MenuItem value="3">{t('booking_status_cancelled')}</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} sm={6} md={2}>
                                    <FormControl fullWidth>
                                        <InputLabel>{t('booking_filter_payment')}</InputLabel>
                                        <Select
                                            name="statusPayment"
                                            value={filters.statusPayment}
                                            onChange={handleFilterChange}
                                            label={t('booking_filter_payment')}
                                            sx={{
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '12px',
                                                '&:hover': {
                                                    backgroundColor: '#eeeeee',
                                                },
                                                '&.Mui-focused': {
                                                    backgroundColor: '#ffffff',
                                                },
                                            }}
                                        >
                                            <MenuItem value="all">{t('booking_all_payment')}</MenuItem>
                                            <MenuItem value="0">{t('booking_payment_pending')}</MenuItem>
                                            <MenuItem value="1">{t('booking_payment_paid')}</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        </Paper>

                        {/* Bookings DataGrid */}
                        <Paper elevation={0} sx={{ 
                            borderRadius: '20px', 
                            overflow: 'hidden',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                            border: '1px solid rgba(0,0,0,0.05)'
                        }}>
                            <Box sx={{ 
                                px: 3, 
                                py: 2,
                                borderBottom: '1px solid rgba(0,0,0,0.06)',
                                backgroundColor: '#f8f9fa',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}>
                                <Typography variant="h6" fontWeight="600" color="text.primary">
                                    {t('booking_list')}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('booking_total', { count: filteredBookings.length })}
                                </Typography>
                            </Box>

                            {/* Search Field */}
                            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                                <TextField
                                    fullWidth
                                    variant="outlined"
                                    placeholder={t('booking_search_placeholder')}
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
                                            borderRadius: '16px',
                                            backgroundColor: '#f8f9fa',
                                            border: '2px solid transparent',
                                            '&:hover': {
                                                backgroundColor: '#f0f0f0',
                                                border: '2px solid rgba(102, 126, 234, 0.2)',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#fff',
                                                border: '2px solid #667eea',
                                                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                            
                            {/* DataGrid */}
                            <Box sx={{ 
                                height: 'auto',
                                minHeight: 400,
                                maxHeight: 'calc(100vh - 500px)',
                                width: '100%'
                            }}>
                                <DataGrid
                                    apiRef={apiRef}
                                    rows={filteredBookings}
                                    columns={columns}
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
                                            borderBottom: '1px solid rgba(0,0,0,0.06)',
                                            py: 1.5,
                                            px: 2,
                                        },
                                        '& .MuiDataGrid-columnHeaders': {
                                            backgroundColor: '#f8f9fa',
                                            borderBottom: '2px solid #e9ecef',
                                            fontWeight: 'bold',
                                            fontSize: '14px',
                                            color: 'text.primary',
                                            '& .MuiDataGrid-columnHeader': {
                                                px: 2,
                                            },
                                        },
                                        '& .MuiDataGrid-row': {
                                            '&:hover': {
                                                backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                transform: 'scale(1.001)',
                                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                            },
                                            '&:nth-of-type(even)': {
                                                backgroundColor: 'rgba(0,0,0,0.02)',
                                            },
                                            transition: 'all 0.2s ease',
                                        },
                                        '& .MuiDataGrid-footerContainer': {
                                            borderTop: '2px solid #e9ecef',
                                            backgroundColor: '#f8f9fa',
                                            minHeight: '52px',
                                            px: 2,
                                        },
                                    }}
                                    localeText={{
                                        footerRowSelected: (count) => `${count} ta tanlangan`,
                                        footerTotalRows: 'Jami qatorlar:',
                                        noRowsLabel: t('booking_no_data'),
                                        errorOverlayDefaultLabel: 'Xatolik yuz berdi',
                                        MuiTablePagination: {
                                            labelRowsPerPage: 'Sahifada:',
                                            labelDisplayedRows: ({ from, to, count }) => 
                                                `${from}–${to} / ${count !== -1 ? count : `${to} dan ko'p`}`,
                                        },
                                    }}
                                />
                            </Box>
                        </Paper>
                    </Box>

                    {/* Floating Action Button - Only show for admin/superadmin */}
                    {(userData?.userType?.toLowerCase() === 'admin' || userData?.userType?.toLowerCase() === 'superadmin' || userData?.user_type?.toLowerCase() === 'admin' || userData?.user_type?.toLowerCase() === 'superadmin') && (
                        <Fab
                            color="primary"
                            aria-label="add"
                            sx={{
                                position: 'fixed',
                                bottom: 24,
                                right: 24,
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
                                width: 64,
                                height: 64,
                                zIndex: 1000,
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
                    )}
                </Box>
            </Box>

            {/* Dialog */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: '16px' }
                }}
            >
                <DialogTitle>
                    {dialogMode === 'create' && t('booking_create_title')}
                    {dialogMode === 'edit' && t('booking_edit_title')}
                    {dialogMode === 'view' && t('booking_view_title')}
                </DialogTitle>
                
                <DialogContent>
                    {dialogLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress />
                            <Typography sx={{ ml: 2 }}>{t('loading')}</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth error={!!validationErrors.patientId}>
                                    <InputLabel>{t('booking_patient')} *</InputLabel>
                                    <Select
                                        name="patientId"
                                        value={formData.patientId}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={`${t('booking_patient')} *`}
                                        required
                                        sx={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                    >
                                        {patients.map((patient) => (
                                            <MenuItem key={patient.id} value={patient.id}>
                                                {patient.firstname} {patient.lastname}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {validationErrors.patientId && (
                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                            {validationErrors.patientId}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth error={!!validationErrors.doctorId}>
                                    <InputLabel>{t('booking_doctor')} *</InputLabel>
                                    <Select
                                        name="doctorId"
                                        value={formData.doctorId}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={`${t('booking_doctor')} *`}
                                        required
                                        sx={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                    >
                                        {doctors.map((doctor) => (
                                            <MenuItem key={doctor.id} value={doctor.id}>
                                                {doctor.firstname} {doctor.lastname}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {validationErrors.doctorId && (
                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                            {validationErrors.doctorId}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControl fullWidth error={!!validationErrors.topCategoryId}>
                                    <InputLabel>{t('top_categories')} *</InputLabel>
                                    <Select
                                        name="topCategoryId"
                                        value={formData.topCategoryId || ''}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={`${t('top_categories')} *`}
                                        required
                                        sx={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                    >
                                        {topCategories.map((cat) => (
                                            <MenuItem key={cat.id} value={cat.id}>
                                                {i18n.language === 'ru' ? (cat.nameRu || cat.nameUz) : (cat.nameUz || cat.nameRu)}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {validationErrors.topCategoryId && (
                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                            {validationErrors.topCategoryId}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControl fullWidth error={!!validationErrors.categoryId}>
                                    <InputLabel>{t('categories')} *</InputLabel>
                                    <Select
                                        name="categoryId"
                                        value={formData.categoryId || ''}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={`${t('categories')} *`}
                                        required
                                        sx={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                    >
                                        {categories
                                            .filter(cat => !formData.topCategoryId || cat.topCategoryId === formData.topCategoryId)
                                            .map((cat) => (
                                                <MenuItem key={cat.id} value={cat.id}>
                                                    {i18n.language === 'ru' ? (cat.nameRu || cat.nameUz) : (cat.nameUz || cat.nameRu)}
                                                </MenuItem>
                                            ))}
                                    </Select>
                                    {validationErrors.categoryId && (
                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                            {validationErrors.categoryId}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControl fullWidth error={!!validationErrors.lowCategoryId}>
                                    <InputLabel>{t('low_categories')} *</InputLabel>
                                    <Select
                                        name="lowCategoryId"
                                        value={formData.lowCategoryId || ''}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={`${t('low_categories')} *`}
                                        required
                                        sx={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                    >
                                        {lowCategories
                                            .filter(lowCat => !formData.categoryId || lowCat.categoryId === formData.categoryId)
                                            .map((lowCat) => (
                                                <MenuItem key={lowCat.id} value={lowCat.id}>
                                                    {i18n.language === 'ru' ? (lowCat.nameRu || lowCat.nameUz) : (lowCat.nameUz || lowCat.nameRu)}
                                                </MenuItem>
                                            ))}
                                    </Select>
                                    {validationErrors.lowCategoryId && (
                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                            {validationErrors.lowCategoryId}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={`${t('booking_start_time')} *`}
                                    type="datetime-local"
                                    name="startTime"
                                    value={formData.startTime}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    required
                                    error={!!validationErrors.startTime}
                                    helperText={validationErrors.startTime}
                                    InputLabelProps={{ shrink: true }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={`${t('booking_finished_time')} *`}
                                    type="datetime-local"
                                    name="finishedTime"
                                    value={formData.finishedTime}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    required
                                    error={!!validationErrors.finishedTime}
                                    helperText={validationErrors.finishedTime}
                                    InputLabelProps={{ shrink: true }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControl fullWidth>
                                    <InputLabel>{t('booking_status')}</InputLabel>
                                    <Select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={t('booking_status')}
                                        sx={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                    >
                                        <MenuItem value={0}>{t('booking_status_pending')}</MenuItem>
                                        <MenuItem value={1}>{t('booking_status_confirmed')}</MenuItem>
                                        <MenuItem value={2}>{t('booking_status_completed')}</MenuItem>
                                        <MenuItem value={3}>{t('booking_status_cancelled')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <FormControl fullWidth>
                                    <InputLabel>{t('booking_status_payment')}</InputLabel>
                                    <Select
                                        name="statusPayment"
                                        value={formData.statusPayment}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={t('booking_status_payment')}
                                        sx={{
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                    >
                                        <MenuItem value={0}>{t('booking_payment_pending')}</MenuItem>
                                        <MenuItem value={1}>{t('booking_payment_paid')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    fullWidth
                                    label={t('booking_price')}
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label={t('booking_description')}
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    multiline
                                    rows={3}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label={t('booking_notes')}
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    multiline
                                    rows={2}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#eeeeee',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: '#ffffff',
                                            },
                                        },
                                    }}
                                />
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={handleCloseDialog}>
                        {dialogMode === 'view' ? t('close') : t('cancel')}
                    </Button>
                    {dialogMode !== 'view' && (
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            sx={{
                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            }}
                        >
                            {t('save')}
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
                            ? 'Вы уверены, что хотите удалить бронирование?'
                            : 'Bronni o\'chirishni xohlaysizmi?'
                        }
                    </Typography>
                    {bookingToDelete && (
                        <Box sx={{ 
                            bgcolor: 'rgba(255, 107, 107, 0.1)', 
                            borderRadius: '8px', 
                            p: 2,
                            border: '1px solid rgba(255, 107, 107, 0.2)'
                        }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1, color: 'error.main' }}>
                                {t('booking_patient')}: {getPatientName(bookingToDelete.patientId)}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                {t('booking_doctor')}: {getDoctorName(bookingToDelete.doctorId)}
                            </Typography>
                        </Box>
                    )}
                </DialogContent>
                
                <DialogActions sx={{ p: 3, pt: 2, gap: 2 }}>
                    <Button
                        onClick={handleDeleteCancel}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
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
                        }}
                        startIcon={<DeleteIcon />}
                    >
                        {t('delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

