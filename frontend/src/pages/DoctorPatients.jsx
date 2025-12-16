// src/pages/DoctorPatients.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    CircularProgress,
    Chip,
    TextField,
    InputAdornment,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Switch,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Search as SearchIcon,
    People as PeopleIcon,
    CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';

export default function DoctorPatients() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('doctor_patients');
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [paymentFilter, setPaymentFilter] = useState('all');
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const { t, i18n } = useTranslation();

    useEffect(() => {
        setFavicon('/logo.png');
        
        // Get user data from localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                const user = JSON.parse(storedUserData);
                setUserData(user);
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, []);

    useEffect(() => {
        if (userData?.id) {
            fetchBookings();
        }
    }, [userData]);

    useEffect(() => {
        filterBookings();
    }, [bookings, searchText, statusFilter, paymentFilter]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await api.post('/api/booking/getAllByDoctorIdEnhanced', {
                doctorId: userData.id,
            });

            if (response.data.resultCode === 0) {
                const bookingsData = response.data.data || [];
                setBookings(bookingsData);
            } else {
                console.error('Error fetching bookings:', response.data.resultNote);
                setBookings([]);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    const filterBookings = () => {
        let filtered = [...bookings];

        // Search filter
        if (searchText) {
            const searchLower = searchText.toLowerCase();
            filtered = filtered.filter(booking => {
                const patient = booking.patient || {};
                const patientName = [
                    patient.lastname || '',
                    patient.firstname || '',
                    patient.middlename || ''
                ].filter(Boolean).join(' ').toLowerCase();
                const patientPhone = (patient.phone || patient.phone1 || '').toLowerCase();
                const patientId = (booking.patientId || '').toLowerCase();
                
                return patientName.includes(searchLower) ||
                       patientPhone.includes(searchLower) ||
                       patientId.includes(searchLower);
            });
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(booking => booking.status === parseInt(statusFilter));
        }

        // Payment filter
        if (paymentFilter !== 'all') {
            filtered = filtered.filter(booking => booking.statusPayment === parseInt(paymentFilter));
        }

        setFilteredBookings(filtered);
    };

    const getPatientFullName = (booking) => {
        const patient = booking.patient;
        if (!patient) return 'Noma\'lum';
        const parts = [
            patient.lastname || '',
            patient.firstname || '',
            patient.middlename || ''
        ].filter(Boolean);
        return parts.join(' ') || 'Noma\'lum';
    };

    const getStatusText = (status) => {
        switch (status) {
            case 0: return t('booking_status_created');
            case 1: return t('booking_status_completed');
            case 2: return t('booking_status_cancelled');
            case 3: return t('booking_status_arrived');
            default: return 'Noma\'lum';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 0: return 'warning';
            case 1: return 'success';
            case 2: return 'error';
            case 3: return 'info';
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

    const getLowCategoryName = (booking) => {
        const lowCategory = booking.categories?.lowCategory;
        if (!lowCategory) return 'Noma\'lum';
        const isRu = i18n.language === 'ru';
        return isRu ? (lowCategory.nameRu || lowCategory.nameUz || 'Noma\'lum') : (lowCategory.nameUz || lowCategory.nameRu || 'Noma\'lum');
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('uz-UZ', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (e) {
            return '-';
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('uz-UZ', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return '-';
        }
    };

    const columns = [
        {
            field: 'patientName',
            headerName: t('patient') || 'Bemor',
            width: 250,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {getPatientFullName(params.row)}
                    </Typography>
                );
            }
        },
        {
            field: 'patientPhone',
            headerName: t('phone') || 'Telefon',
            width: 150,
            renderCell: (params) => {
                const patient = params.row.patient || {};
                return (
                    <Typography variant="body2">
                        {patient.phone || patient.phone1 || '-'}
                    </Typography>
                );
            }
        },
        {
            field: 'service',
            headerName: t('service') || 'Xizmat',
            width: 200,
            renderCell: (params) => {
                return (
                    <Typography variant="body2">
                        {getLowCategoryName(params.row)}
                    </Typography>
                );
            }
        },
        {
            field: 'startTime',
            headerName: t('visit_date') || 'Tashrif sanasi',
            width: 150,
            renderCell: (params) => {
                return (
                    <Typography variant="body2">
                        {formatDate(params.row.startTime)}
                    </Typography>
                );
            }
        },
        {
            field: 'startTimeFull',
            headerName: t('visit_time') || 'Tashrif vaqti',
            width: 150,
            renderCell: (params) => {
                if (!params.row.startTime) return '-';
                try {
                    const date = new Date(params.row.startTime);
                    return date.toLocaleTimeString('uz-UZ', {
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                } catch (e) {
                    return '-';
                }
            }
        },
        {
            field: 'statusPayment',
            headerName: t('payment_status') || 'To\'lov holati',
            width: 150,
            renderCell: (params) => {
                return (
                    <Chip
                        label={getPaymentStatusText(params.row.statusPayment)}
                        color={getPaymentStatusColor(params.row.statusPayment)}
                        size="small"
                    />
                );
            }
        },
        {
            field: 'status',
            headerName: t('status') || 'Holat',
            width: 150,
            renderCell: (params) => {
                return (
                    <Chip
                        label={getStatusText(params.row.status)}
                        color={getStatusColor(params.row.status)}
                        size="small"
                    />
                );
            }
        },
        {
            field: 'price',
            headerName: t('price') || 'Narx',
            width: 120,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {params.row.price ? params.row.price.toLocaleString() : '0'} {t('sum') || 'sum'}
                    </Typography>
                );
            }
        },
        {
            field: 'insTime',
            headerName: t('created_date') || 'Yaratilgan sana',
            width: 150,
            renderCell: (params) => {
                return (
                    <Typography variant="body2">
                        {formatDate(params.row.insTime)}
                    </Typography>
                );
            }
        },
        {
            field: 'actions',
            headerName: t('actions') || 'Amallar',
            width: 150,
            sortable: false,
            renderCell: (params) => {
                const isArrived = params.row.status === 3;
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CheckCircleIcon 
                            sx={{ 
                                color: isArrived ? 'success.main' : 'text.secondary',
                                fontSize: 20 
                            }} 
                        />
                        <Switch
                            checked={isArrived}
                            onChange={() => handleToggleArrival(params.row)}
                            size="small"
                            disabled={updatingStatus}
                        />
                    </Box>
                );
            }
        },
    ];

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleToggleArrival = (booking) => {
        // If status is 3 (arrived), toggle to 0 without confirmation
        if (booking.status === 3) {
            toggleArrivalStatus(booking.id, false);
        } else {
            // If status is 0, show confirmation dialog
            setSelectedBooking(booking);
            setConfirmDialogOpen(true);
        }
    };

    const handleConfirmArrival = () => {
        if (selectedBooking) {
            toggleArrivalStatus(selectedBooking.id, true);
            setConfirmDialogOpen(false);
            setSelectedBooking(null);
        }
    };

    const handleCancelConfirm = () => {
        setConfirmDialogOpen(false);
        setSelectedBooking(null);
    };

    const toggleArrivalStatus = async (bookingId, showSuccessMessage = true) => {
        try {
            setUpdatingStatus(true);
            const response = await api.post('/api/booking/toggleArrivalStatus', {
                id: bookingId
            });

            if (response.data.resultCode === 0) {
                // Refresh bookings list
                await fetchBookings();
                
                if (showSuccessMessage) {
                    toast.success(t('patient_arrival_confirmed') || 'Bemor yetib kelganligi tasdiqlandi', {
                        position: 'top-right',
                        autoClose: 3000,
                    });
                }
            } else {
                toast.error(response.data.resultNote || t('error_occurred') || 'Xatolik yuz berdi', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        } catch (error) {
            console.error('Error toggling arrival status:', error);
            const errorMessage = error.response?.data?.resultNote || error.message || t('error_occurred') || 'Xatolik yuz berdi';
            toast.error(errorMessage, {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

    const getPatientFullNameForDialog = (booking) => {
        const patient = booking?.patient;
        if (!patient) return 'Noma\'lum';
        const parts = [
            patient.lastname || '',
            patient.firstname || '',
            patient.middlename || ''
        ].filter(Boolean);
        return parts.join(' ') || 'Noma\'lum';
    };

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
                    p: { xs: 2, md: 3 },
                    transition: 'all 0.3s',
                    width: '100%',
                    maxWidth: '100%',
                    overflow: { xs: 'auto', md: 'auto' },
                    overflowX: 'hidden',
                }}
            >
                <DashboardHeader user={userData} title={t('patients') || 'Bemorlar'} />
                
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        borderRadius: '12px',
                        border: '1px solid #e0e0e0',
                        backgroundColor: '#fff',
                    }}
                >

                    {/* Filters */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
                        <TextField
                            placeholder={t('search') || 'Qidirish...'}
                            variant="outlined"
                            size="small"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            sx={{ flexGrow: 1, minWidth: 200 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>{t('status') || 'Holat'}</InputLabel>
                            <Select
                                value={statusFilter}
                                label={t('status') || 'Holat'}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                <MenuItem value="0">{t('booking_status_created')}</MenuItem>
                                <MenuItem value="1">{t('booking_status_completed')}</MenuItem>
                                <MenuItem value="2">{t('booking_status_cancelled')}</MenuItem>
                                <MenuItem value="3">{t('booking_status_arrived')}</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>{t('payment_status') || 'To\'lov holati'}</InputLabel>
                            <Select
                                value={paymentFilter}
                                label={t('payment_status') || 'To\'lov holati'}
                                onChange={(e) => setPaymentFilter(e.target.value)}
                            >
                                <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                <MenuItem value="0">{t('booking_payment_pending')}</MenuItem>
                                <MenuItem value="1">{t('booking_payment_paid')}</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Data Grid */}
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress size={40} />
                        </Box>
                    ) : filteredBookings.length === 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {t('booking_no_data') || 'Ma\'lumot topilmadi'}
                            </Typography>
                        </Box>
                    ) : (
                        <Box sx={{ height: 600, width: '100%' }}>
                            <DataGrid
                                rows={filteredBookings}
                                columns={columns}
                                pageSize={10}
                                rowsPerPageOptions={[10, 25, 50]}
                                disableSelectionOnClick
                                sx={{
                                    '& .MuiDataGrid-cell': {
                                        borderBottom: '1px solid #e0e0e0',
                                    },
                                    '& .MuiDataGrid-columnHeaders': {
                                        backgroundColor: '#f5f5f5',
                                        fontWeight: 'bold',
                                    },
                                    '& .MuiDataGrid-row:hover': {
                                        backgroundColor: '#f5f5f5',
                                    },
                                }}
                            />
                        </Box>
                    )}
                </Paper>

                {/* Confirmation Dialog */}
                <Dialog
                    open={confirmDialogOpen}
                    onClose={handleCancelConfirm}
                    PaperProps={{
                        sx: { borderRadius: '12px' }
                    }}
                >
                    <DialogTitle sx={{ fontWeight: 'bold' }}>
                        {t('confirm_arrival') || 'Tasdiqlash'}
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText>
                            {selectedBooking && (
                                <>
                                    <strong>{getPatientFullNameForDialog(selectedBooking)}</strong> {t('patient_arrival_confirm_text') || 'bemor yetib kelganligini tasdiqlaysizmi?'}
                                </>
                            )}
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={{ p: 3, gap: 2 }}>
                        <Button
                            onClick={handleCancelConfirm}
                            variant="outlined"
                            sx={{
                                borderRadius: '8px',
                                textTransform: 'none',
                                fontWeight: 'bold',
                                px: 3,
                            }}
                        >
                            {t('cancel') || 'Bekor qilish'}
                        </Button>
                        <Button
                            onClick={handleConfirmArrival}
                            variant="contained"
                            color="primary"
                            disabled={updatingStatus}
                            sx={{
                                borderRadius: '8px',
                                textTransform: 'none',
                                fontWeight: 'bold',
                                px: 3,
                            }}
                        >
                            {t('yes') || 'Ha'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Box>
    );
}

