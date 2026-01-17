// src/pages/DoctorPatients.jsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
    Drawer,
    IconButton,
    Stepper,
    Step,
    StepLabel,
    StepButton,
    Divider,
    Grid,
    useTheme as useMuiTheme,
    Autocomplete,
    Tooltip,
    Checkbox,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Search as SearchIcon,
    People as PeopleIcon,
    Description as ReportIcon,
    Close as CloseIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import QRCodeLib from 'qrcode';
import { QRCodeSVG } from 'qrcode.react';
import logoImage from '../assets/logo_main.png';
import ModernLayout from '../components/ModernLayout';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';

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

export default function DoctorPatients() {
    const { theme, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const [activeItem, setActiveItem] = useState('doctor_patients');
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [paymentFilter, setPaymentFilter] = useState('all');
    const [doctorFilter, setDoctorFilter] = useState(null); // For admin/superadmin doctor filter
    const [doctors, setDoctors] = useState([]); // List of all doctors for admin/superadmin
    const [dateFrom, setDateFrom] = useState(''); // Yaratilgan sana "dan"
    const [dateTo, setDateTo] = useState(''); // Yaratilgan sana "gacha"
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [reportDrawerOpen, setReportDrawerOpen] = useState(false);
    const [reportBooking, setReportBooking] = useState(null);
    const [activeStep, setActiveStep] = useState(0);
    const [questionnaireData, setQuestionnaireData] = useState({
        complaints: '',
        anamnesisMorbi: '',
        anamnesisVitae: ''
    });
    const [examinationData, setExaminationData] = useState({
        statusPraesensObjectivus: '',
        statusLocalls: '',
        examination: ''
    });
    const [diagnosisData, setDiagnosisData] = useState('');
    const [recommendationData, setRecommendationData] = useState('');
    const [medicalReportId, setMedicalReportId] = useState(null);
    const [savingReport, setSavingReport] = useState(false);
    const [isReadOnly, setIsReadOnly] = useState(false); // Admin va superadmin uchun faqat ko'rish rejimi
    const { t, i18n } = useTranslation();
    const qrCanvasRef = useRef(null);

    // QR kod generatsiya qilish - medicalReportId va activeStep o'zgarganda
    useEffect(() => {
        console.log('=== QR CODE EFFECT TRIGGERED ===');
        console.log('Medical Report ID:', medicalReportId);
        console.log('Active Step:', activeStep);
        console.log('Canvas Ref Current:', qrCanvasRef.current);
        
        // Faqat 5-qadamda (Generation) va medicalReportId mavjud bo'lsa
        if (activeStep === 4 && medicalReportId) {
            // Canvas element DOM'ga qo'shilguncha kutish
            const generateQRWithDelay = () => {
                const canvas = qrCanvasRef.current;
                
                if (!canvas) {
                    console.log('Canvas not ready yet, retrying...');
                    // Canvas element hali tayyor emas, 100ms dan keyin qayta urinish
                    setTimeout(generateQRWithDelay, 100);
                    return;
                }
                
                const qrCodeUrl = `https://mctac.uz/xulosa/${medicalReportId}`;
                
                console.log('=== GENERATING QR CODE ===');
                console.log('QR Code URL:', qrCodeUrl);
                
                // Canvas o'lchamini to'g'rilash
                canvas.width = 100;
                canvas.height = 100;
                
                QRCodeLib.toCanvas(
                    canvas,
                    qrCodeUrl,
                    {
                        width: 100,
                        margin: 0,
                        color: {
                            dark: '#195569',
                            light: '#ffffff'  // Oq fon
                        },
                        errorCorrectionLevel: 'H'
                    },
                    (error) => {
                        if (error) {
                            console.error('QR Code generation error:', error);
                            return;
                        }
                        
                        console.log('QR Code generated successfully');
                        
                        // Logo qo'shish
                        const ctx = canvas.getContext('2d');
                        const img = new Image();
                        img.crossOrigin = 'anonymous';
                        img.src = logoImage;
                        img.onload = () => {
                            const logoSize = 32;
                            const x = (canvas.width - logoSize) / 2;
                            const y = (canvas.height - logoSize) / 2;
                            
                            // Oq fon qo'shish (logo orqa foni)
                            ctx.fillStyle = '#ffffff';
                            ctx.fillRect(x - 2, y - 2, logoSize + 4, logoSize + 4);
                            
                            // Logo chizish
                            ctx.drawImage(img, x, y, logoSize, logoSize);
                            console.log('Logo added to QR code successfully');
                        };
                        img.onerror = (err) => {
                            console.error('Logo loading error:', err);
                            console.log('QR code without logo is still visible');
                        };
                    }
                );
            };
            
            // Canvas element tayyor bo'lishi uchun biroz kutish
            setTimeout(generateQRWithDelay, 50);
        }
    }, [medicalReportId, activeStep]);

    // 5-qadamga o'tilganda, avtomatik yakunlash va saqlash
    useEffect(() => {
        const ensureMedicalReportCompleted = async () => {
            if (activeStep === 4 && reportBooking) {
                console.log('=== 5-QADAM: Finalizing medical report ===');
                console.log('Medical Report ID:', medicalReportId);
                // Har doim isCompleted = true bilan saqlash
                await saveMedicalReport(4, true);
            }
        };
        ensureMedicalReportCompleted();
    }, [activeStep]);

    useEffect(() => {
        setFavicon('/logo_main.png');
        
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
            const userType = userData?.userType || userData?.user_type;
            // Admin va superadmin uchun doctorlar ro'yxatini yuklash
            if (userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin') {
                fetchDoctors();
            }
            fetchBookings();
        }
    }, [userData]);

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

    const fetchBookings = useCallback(async () => {
        try {
            setLoading(true);
            const userType = userData?.userType || userData?.user_type;
            let response;

            // Admin va superadmin uchun barcha bookinglarni olish (filtrlar bilan)
            if (userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin') {
                const requestData = {
                    doctorId: doctorFilter?.id || null,
                    status: statusFilter !== 'all' ? parseInt(statusFilter) : null,
                    statusPayment: paymentFilter !== 'all' ? parseInt(paymentFilter) : null,
                    dateFrom: (dateFrom && dateFrom.trim() !== '') ? dateFrom : null,
                    dateTo: (dateTo && dateTo.trim() !== '') ? dateTo : null,
                    searchText: (searchText && searchText.trim() !== '') ? searchText : null,
                };
                console.log('Fetching bookings with filters:', requestData);
                response = await api.post('/api/booking/getAll', requestData);
            } else {
                // Doctor uchun faqat o'zining bookinglarini olish
                response = await api.post('/api/booking/getAllByDoctorIdEnhanced', {
                    doctorId: userData.id,
                });
            }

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
    }, [userData, doctorFilter, statusFilter, paymentFilter, dateFrom, dateTo, searchText]);

    // Debounce function for API calls
    const debounce = (func, delay) => {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func.apply(null, args), delay);
        };
    };

    // Debounced fetch function
    const debouncedFetchBookings = useMemo(
        () => debounce(() => {
            fetchBookings();
        }, 500),
        [fetchBookings]
    );

    // Fetch bookings when filters change (for admin/superadmin)
    useEffect(() => {
        const userType = userData?.userType || userData?.user_type;
        if (userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin') {
            debouncedFetchBookings();
        }
    }, [statusFilter, paymentFilter, doctorFilter, dateFrom, dateTo, searchText, debouncedFetchBookings]);

    useEffect(() => {
        filterBookings();
    }, [bookings, searchText, statusFilter, paymentFilter, doctorFilter, dateFrom, dateTo]);

    const filterBookings = () => {
        let filtered = [...bookings];
        const userType = userData?.userType || userData?.user_type;

        // Admin/superadmin uchun backend'da filtr qilingan, shuning uchun faqat frontend'da qo'shimcha filtrlar
        // Doctor uchun frontend'da filtr qilish
        if (userType?.toLowerCase() !== 'admin' && userType?.toLowerCase() !== 'superadmin') {
            // Doctor filter (for admin/superadmin) - frontend'da faqat doctor uchun
            if (doctorFilter) {
                filtered = filtered.filter(booking => {
                    const bookingDoctorId = booking.doctorId || booking.doctor?.id;
                    return bookingDoctorId === doctorFilter.id;
                });
            }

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

            // Date filter (Yaratilgan sana bo'yicha)
            if (dateFrom || dateTo) {
                filtered = filtered.filter(booking => {
                    if (!booking.insTime) return false;
                    const bookingDate = new Date(booking.insTime).toISOString().split('T')[0];
                    if (dateFrom && dateTo) {
                        return bookingDate >= dateFrom && bookingDate <= dateTo;
                    } else if (dateFrom) {
                        return bookingDate >= dateFrom;
                    } else if (dateTo) {
                        return bookingDate <= dateTo;
                    }
                    return true;
                });
            }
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
        if (!booking) return 'Konsultatsiya';
        const lowCategory = booking.categories?.lowCategory;
        if (!lowCategory) return 'Konsultatsiya';
        const isRu = i18n.language === 'ru';
        return isRu ? (lowCategory.nameRu || lowCategory.nameUz || 'Konsultatsiya') : (lowCategory.nameUz || lowCategory.nameRu || 'Konsultatsiya');
    };

    const getDoctorTypeName = (specialityId) => {
        // Simple mapping for common specialities
        const specialityMap = {
            '1': 'Уролог-Андролог',
            '2': 'Терапевт',
            '3': 'Кардиолог',
            '4': 'Невролог',
            '5': 'Педиатр',
            '6': 'Гинеколог',
            '7': 'Стоматолог',
            '8': 'Хирург',
            '9': 'Офтальмолог',
            '10': 'Дерматолог'
        };
        
        if (!specialityId) return 'Shifokor';
        const id = String(specialityId);
        return specialityMap[id] || 'Shifokor';
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            return `${day}.${month}.${year}`;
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

    const getDoctorName = (doctorId) => {
        if (!doctorId) return 'Noma\'lum';
        const doctor = doctors.find(d => d.id === doctorId);
        if (doctor) {
            return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || 'Noma\'lum';
        }
        return 'Noma\'lum';
    };

    const columns = [
        {
            field: 'patientName',
            headerName: t('patient') || 'Bemor',
            width: 180,
            minWidth: 150,
            flex: 1,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
                        {getPatientFullName(params.row)}
                    </Typography>
                );
            }
        },
        {
            field: 'patientPhone',
            headerName: t('phone') || 'Telefon',
            width: 120,
            minWidth: 100,
            flex: 0.8,
            renderCell: (params) => {
                const patient = params.row.patient || {};
                return (
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {patient.phone || patient.phone1 || '-'}
                    </Typography>
                );
            }
        },
        {
            field: 'doctorName',
            headerName: t('doctor') || 'Shifokor',
            width: 160,
            minWidth: 140,
            flex: 1,
            renderCell: (params) => {
                const userType = userData?.userType || userData?.user_type;
                // Admin va superadmin uchun doctor nomini ko'rsatish
                if (userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin') {
                    return (
                        <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                            {getDoctorName(params.row.doctorId || params.row.doctor?.id)}
                        </Typography>
                    );
                }
                return null;
            },
            hide: () => {
                const userType = userData?.userType || userData?.user_type;
                // Doctor uchun bu ustunni yashirish
                return userType?.toLowerCase() !== 'admin' && userType?.toLowerCase() !== 'superadmin';
            }
        },
        {
            field: 'service',
            headerName: t('service') || 'Xizmat',
            width: 150,
            minWidth: 120,
            flex: 1,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {getLowCategoryName(params.row)}
                    </Typography>
                );
            }
        },
        {
            field: 'startTime',
            headerName: t('visit_date') || 'Tashrif sanasi',
            width: 120,
            minWidth: 110,
            flex: 0.8,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {formatDate(params.row.startTime)}
                    </Typography>
                );
            }
        },
        {
            field: 'startTimeFull',
            headerName: t('visit_time') || 'Tashrif vaqti',
            width: 100,
            minWidth: 90,
            flex: 0.7,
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
            width: 130,
            minWidth: 120,
            flex: 0.9,
            renderCell: (params) => {
                return (
                    <Chip
                        label={getPaymentStatusText(params.row.statusPayment)}
                        color={getPaymentStatusColor(params.row.statusPayment)}
                        size="small"
                        sx={{ fontSize: '0.75rem' }}
                    />
                );
            }
        },
        {
            field: 'status',
            headerName: t('status') || 'Holat',
            width: 130,
            minWidth: 120,
            flex: 0.9,
            renderCell: (params) => {
                return (
                    <Chip
                        label={getStatusText(params.row.status)}
                        color={getStatusColor(params.row.status)}
                        size="small"
                        sx={{ fontSize: '0.75rem' }}
                    />
                );
            }
        },
        {
            field: 'actions',
            headerName: t('actions') || 'Amallar',
            width: 110,
            minWidth: 100,
            flex: 0.8,
            sortable: false,
            renderCell: (params) => {
                const isArrived = params.row.status === 3;
                const canEdit = params.row.status === 0 || params.row.status === 3;
                const userType = userData?.userType || userData?.user_type;
                const isAdmin = userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin';
                
                // Admin va superadmin uchun xulosa icon va readonly checkbox
                if (isAdmin) {
                    return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <IconButton
                                size="small"
                                onClick={() => handleOpenReport(params.row)}
                                sx={{ 
                                    color: theme.colors.primary,
                                    padding: '4px',
                                    '&:hover': { 
                                        backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                        color: theme.colors.primary,
                                    }
                                }}
                            >
                                <ReportIcon fontSize="small" />
                            </IconButton>
                            <Tooltip 
                                title={t('arrival_status_readonly_tooltip') || 'Admin va superadmin uchun etib kelganlik holatini o\'zgartirish imkoniyati yo\'q'}
                                arrow
                            >
                                <span>
                                    <Checkbox
                                        checked={isArrived}
                                        size="small"
                                        disabled={true}
                                        sx={{
                                            padding: '4px',
                                            color: isArrived ? theme.colors.success : (isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)'),
                                            '&.Mui-checked': {
                                                color: theme.colors.success,
                                            },
                                            '&.Mui-disabled': {
                                                color: isArrived ? theme.colors.success : (isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)'),
                                            },
                                        }}
                                    />
                                </span>
                            </Tooltip>
                        </Box>
                    );
                }
                
                // Doctor uchun xulosa icon va switch
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <IconButton
                            size="small"
                            onClick={() => handleOpenReport(params.row)}
                            sx={{ 
                                color: theme.colors.primary,
                                padding: '4px',
                                '&:hover': { 
                                    backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                    color: theme.colors.primary,
                                }
                            }}
                        >
                            <ReportIcon fontSize="small" />
                        </IconButton>
                        <Switch
                            checked={isArrived}
                            onChange={() => handleToggleArrival(params.row)}
                            size="small"
                            disabled={updatingStatus || !canEdit}
                            sx={{
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                    color: theme.colors.primary,
                                },
                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                    backgroundColor: theme.colors.primary,
                                },
                            }}
                        />
                    </Box>
                );
            },
            hide: () => {
                // Amallar ustuni barcha rollar uchun ko'rinadi
                return false;
            }
        },
        {
            field: 'price',
            headerName: t('price') || 'Narx',
            width: 120,
            minWidth: 100,
            flex: 0.9,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
                        {params.row.price ? params.row.price.toLocaleString() : '0'} {t('sum') || 'sum'}
                    </Typography>
                );
            }
        },
        {
            field: 'insTime',
            headerName: t('created_date') || 'Yaratilgan sana',
            width: 120,
            minWidth: 110,
            flex: 0.8,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                        {formatDate(params.row.insTime)}
                    </Typography>
                );
            }
        },
    ];

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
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

    // Date validation function
    const validateDateRange = (fromDate, toDate, showError = true) => {
        if (!fromDate || !toDate) {
            return true; // If one is empty, validation passes
        }

        const from = new Date(fromDate);
        const to = new Date(toDate);

        // Check if dates are valid
        if (isNaN(from.getTime()) || isNaN(to.getTime())) {
            if (showError) {
                toast.error(t('date_validation_error') || 'Sana xato kiritildi', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
            return false;
        }

        // Check if "to" date is greater than or equal to "from" date
        if (to < from) {
            if (showError) {
                toast.error(t('date_range_validation_error') || '"Gacha" sanasi "Dan" sanasidan kichik bo\'lmasligi kerak', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
            return false;
        }

        return true;
    };

    const handleDateFromChange = (e) => {
        const newDateFrom = e.target.value;
        
        // If dateTo is set, validate the range
        if (dateTo && newDateFrom) {
            if (!validateDateRange(newDateFrom, dateTo)) {
                // If validation fails, don't update dateFrom
                return;
            }
        }
        
        setDateFrom(newDateFrom);
    };

    const handleDateToChange = (e) => {
        const newDateTo = e.target.value;
        
        // If dateFrom is set, validate the range
        if (dateFrom && newDateTo) {
            if (!validateDateRange(dateFrom, newDateTo)) {
                // If validation fails, don't update dateTo
                return;
            }
        }
        
        setDateTo(newDateTo);
    };

    const handleOpenReport = async (booking) => {
        console.log('=== OPENING REPORT ===');
        console.log('Booking:', booking);
        console.log('Booking Status:', booking.status);
        
        const userType = userData?.userType || userData?.user_type;
        const isAdmin = userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin';
        
        // Admin va superadmin uchun status tekshiruvini o'tkazib yuborish (faqat ko'rish uchun)
        // Doctor uchun status = 3 bo'lishi kerak
        if (!isAdmin && booking.status !== 3) {
            const patientName = getPatientFullNameForDialog(booking);
            const message = `${patientName} ${t('patient_arrival_not_confirmed') || 'yetib kelganligi tasdiqlanmagan'}`;
            toast.error(message, {
                position: 'top-right',
                autoClose: 3000,
            });
            return;
        }
        
        // Admin va superadmin uchun faqat ko'rish rejimi
        setIsReadOnly(isAdmin);
        
        // Status is 3 (arrived) yoki admin/superadmin, open the report drawer
        setReportBooking(booking);
        setActiveStep(0);
        setMedicalReportId(null);
        
        // Mavjud xulosa ni tekshirish
        try {
            console.log('Checking for existing report for booking:', booking.id);
            const response = await api.get(`/api/medical-report/by-booking/${booking.id}`);
            console.log('Existing report API response:', response);
            console.log('Response data:', response.data);
            
            if (response.data.resultCode === 0 && response.data.data) {
                const existingReport = response.data.data;
                console.log('Found existing report:', existingReport);
                
                setMedicalReportId(existingReport.id);
                setQuestionnaireData({
                    complaints: existingReport.complaints || '',
                    anamnesisMorbi: existingReport.anamnesisMorbi || '',
                    anamnesisVitae: existingReport.anamnesisVitae || ''
                });
                setExaminationData({
                    statusPraesensObjectivus: existingReport.statusPraesensObjectivus || '',
                    statusLocalls: existingReport.statusLocalis || '',
                    examination: existingReport.examination || ''
                });
                setDiagnosisData(existingReport.diagnosis || '');
                setRecommendationData(existingReport.recommendation || '');
                setActiveStep(existingReport.currentStep || 0);
                
                console.log('Report data loaded successfully');
            } else {
                console.log('No existing report found or resultCode not 0');
            }
        } catch (error) {
            console.error('=== ERROR LOADING EXISTING REPORT ===');
            console.error('Error:', error);
            console.error('Error response:', error.response);
            console.error('Error response data:', error.response?.data);
            console.error('Error response status:', error.response?.status);
            console.error('Error message:', error.message);
            
            // 500 error bo'lsa, foydalanuvchiga xabar berish
            if (error.response?.status === 500) {
                toast.error('Server xatosi. Iltimos qaytadan urinib ko\'ring.', {
                    position: 'top-right',
                    autoClose: 3000,
                });
                // 500 error bo'lganda oynani ochmaslik
                return;
            }
            
            console.log('No existing medical report found, starting fresh');
        }
        
        setReportDrawerOpen(true);
    };

    const handleCloseReport = async () => {
        // Oynani yopishdan oldin joriy qadamdagi ma'lumotlarni saqlash
        if (medicalReportId) {
            console.log('=== CLOSING REPORT - SAVING CURRENT STEP ===');
            // 5-qadamda yopilsa, yakunlangan deb belgilash
            const shouldMarkCompleted = (activeStep === 4);
            await saveMedicalReport(activeStep, shouldMarkCompleted);
        }
        
        setReportDrawerOpen(false);
        setReportBooking(null);
        setActiveStep(0);
        setMedicalReportId(null);
        // Reset form data
        setQuestionnaireData({
            complaints: '',
            anamnesisMorbi: '',
            anamnesisVitae: ''
        });
        setExaminationData({
            statusPraesensObjectivus: '',
            statusLocalls: '',
            examination: ''
        });
        setDiagnosisData('');
        setRecommendationData('');
    };

    const saveMedicalReport = async (nextStep, isCompleted = false) => {
        if (!reportBooking) return;
        
        setSavingReport(true);
        try {
            const requestData = {
                id: medicalReportId,
                patientId: reportBooking.patient?.id || reportBooking.patientId,
                doctorId: userData?.id,
                bookingId: reportBooking.id,
                complaints: questionnaireData.complaints || '',
                anamnesisMorbi: questionnaireData.anamnesisMorbi || '',
                anamnesisVitae: questionnaireData.anamnesisVitae || '',
                statusPraesensObjectivus: examinationData.statusPraesensObjectivus || '',
                statusLocalis: examinationData.statusLocalls || '',
                examination: examinationData.examination || '',
                diagnosis: diagnosisData || '',
                recommendation: recommendationData || '',
                currentStep: nextStep,
                isCompleted: isCompleted
            };

            console.log('=== SAVING MEDICAL REPORT ===');
            console.log('Medical Report ID:', medicalReportId);
            console.log('Request Data:', JSON.stringify(requestData, null, 2));
            console.log('Questionnaire Data:', questionnaireData);
            console.log('Examination Data:', examinationData);
            console.log('Diagnosis Data:', diagnosisData);
            console.log('Recommendation Data:', recommendationData);

            const response = await api.post('/api/medical-report/save', requestData);
            
            console.log('=== SAVE RESPONSE ===');
            console.log('Response:', response.data);
            
            if (response.data.resultCode === 0) {
                const savedData = response.data.data;
                if (savedData?.id) {
                    setMedicalReportId(savedData.id);
                    console.log('Medical Report ID updated to:', savedData.id);
                }
                toast.success('Ma\'lumotlar saqlandi', {
                    position: 'top-right',
                    autoClose: 2000,
                });
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        } catch (error) {
            console.error('=== ERROR SAVING MEDICAL REPORT ===');
            console.error('Error:', error);
            console.error('Error response:', error.response?.data);
            toast.error('Xulosa saqlashda xatolik', {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setSavingReport(false);
        }
    };

    const handleNextStep = async () => {
        const nextStep = activeStep + 1;
        console.log('Moving to next step:', nextStep);
        console.log('Current questionnaire data:', questionnaireData);
        console.log('Current examination data:', examinationData);
        console.log('Current diagnosis data:', diagnosisData);
        console.log('Current recommendation data:', recommendationData);
        
        // 5-qadamga o'tishda (Generatsiya) - isCompleted = true qilamiz
        const isLastStep = nextStep === 4;
        await saveMedicalReport(nextStep, isLastStep);
        setActiveStep(nextStep);
    };

    const handleBackStep = () => {
        setActiveStep((prevStep) => prevStep - 1);
    };

    const generatePDF = async () => {
        try {
            const element = document.getElementById('report-content');
            if (!element) {
                toast.error('Xulosa topilmadi', { position: 'top-right', autoClose: 3000 });
                return;
            }

            // Capture the element as canvas with high quality
            const canvas = await html2canvas(element, {
                scale: 2, // Higher resolution
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
            });

            const imgData = canvas.toDataURL('image/png');
            
            // Create PDF
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            
            // Calculate dimensions to fit A4
            const imgWidth = pageWidth;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            // Add image to PDF, handle multi-page if content is longer
            let position = 0;
            let heightLeft = imgHeight;

            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;

            while (heightLeft > 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            // Get patient name for filename
            const patient = reportBooking?.patient || {};
            const patientName = [
                patient.lastname || '',
                patient.firstname || '',
                patient.middlename || ''
            ].filter(Boolean).join(' ') || 'Bemor';

            // Save PDF
            const fileName = `Xulosa_${patientName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
            pdf.save(fileName);

            toast.success(t('pdf_generated_success') || 'PDF muvaffaqiyatli yaratildi', {
                position: 'top-right',
                autoClose: 3000,
            });
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast.error(t('pdf_generation_error') || 'PDF yaratishda xatolik', {
                position: 'top-right',
                autoClose: 3000,
            });
        }
    };

    const steps = [
        t('wizard_step_questionnaire') || 'So\'rovnoma',
        t('examination') || 'Ko\'rik',
        t('wizard_step_diagnosis') || 'Tashxis',
        t('wizard_step_recommendation') || 'Recommendation',
        t('wizard_step_generation') || 'Generatsiya'
    ];

    return (
        <ModernLayout
            user={userData}
            activeItem={activeItem}
            onMenuItemClick={handleMenuItemClick}
            title={t('patients') || 'Bemorlar'}
        >
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 3,
                    border: isDark 
                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                        : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                    background: isDark 
                        ? hexToRgba(theme.colors.primary, 0.05) 
                        : 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    boxShadow: isDark 
                        ? `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.1)}` 
                        : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.08)}`,
                    p: 3,
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    position: 'relative',
                }}
            >

                    {/* Filters */}
                    <Box sx={{ display: 'flex', gap: 2.5, mb: 3, flexWrap: 'wrap', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                        {/* Left side - 3 Select inputs and date filters */}
                        <Box sx={{ display: 'flex', gap: 2, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                            <FormControl size="small" sx={{ minWidth: 180, flexShrink: 0 }}>
                                <InputLabel sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}>
                                    {t('status') || 'Holat'}
                                </InputLabel>
                                <Select
                                    value={statusFilter}
                                    label={t('status') || 'Holat'}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    sx={{
                                        backgroundColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.05) 
                                            : 'rgba(255, 255, 255, 0.9)',
                                        border: isDark 
                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.2) 
                                                : hexToRgba(theme.colors.primary, 0.15),
                                        },
                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                        },
                                    }}
                                >
                                    <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                    <MenuItem value="0">{t('booking_status_created')}</MenuItem>
                                    <MenuItem value="1">{t('booking_status_completed')}</MenuItem>
                                    <MenuItem value="2">{t('booking_status_cancelled')}</MenuItem>
                                    <MenuItem value="3">{t('booking_status_arrived')}</MenuItem>
                                </Select>
                            </FormControl>
                            <FormControl size="small" sx={{ minWidth: 180, flexShrink: 0 }}>
                                <InputLabel sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}>
                                    {t('payment_status') || 'To\'lov holati'}
                                </InputLabel>
                                <Select
                                    value={paymentFilter}
                                    label={t('payment_status') || 'To\'lov holati'}
                                    onChange={(e) => setPaymentFilter(e.target.value)}
                                    sx={{
                                        backgroundColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.05) 
                                            : 'rgba(255, 255, 255, 0.9)',
                                        border: isDark 
                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.2) 
                                                : hexToRgba(theme.colors.primary, 0.15),
                                        },
                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                        },
                                    }}
                                >
                                    <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                    <MenuItem value="0">{t('booking_payment_pending')}</MenuItem>
                                    <MenuItem value="1">{t('booking_payment_paid')}</MenuItem>
                                </Select>
                            </FormControl>
                            {/* Doctor Filter - Only for admin and superadmin */}
                            {(userData?.userType?.toLowerCase() === 'admin' || userData?.user_type?.toLowerCase() === 'admin' ||
                              userData?.userType?.toLowerCase() === 'superadmin' || userData?.user_type?.toLowerCase() === 'superadmin') && (
                                <Autocomplete
                                    options={doctors}
                                    getOptionLabel={(option) => {
                                        const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ');
                                        return name || 'Noma\'lum';
                                    }}
                                    value={doctorFilter}
                                    onChange={(event, newValue) => {
                                        setDoctorFilter(newValue);
                                    }}
                                    size="small"
                                    sx={{
                                        minWidth: 220,
                                        flexShrink: 0,
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.05) 
                                                : 'rgba(255, 255, 255, 0.9)',
                                            border: isDark 
                                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                            '&:hover': {
                                                borderColor: theme.colors.primary,
                                            },
                                            '&.Mui-focused': {
                                                borderColor: theme.colors.primary,
                                            },
                                        },
                                        '& .MuiInputBase-input': {
                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                        },
                                        '& .MuiInputLabel-root': {
                                            color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                        },
                                    }}
                                    renderInput={(params) => (
                                        <TextField
                                            {...params}
                                            label={t('doctor') || 'Shifokor'}
                                            placeholder={t('select_doctor') || 'Shifokorni tanlang'}
                                        />
                                    )}
                                    renderOption={(props, option) => (
                                        <Box component="li" {...props}>
                                            <Typography variant="body2">
                                                {[option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || 'Noma\'lum'}
                                            </Typography>
                                        </Box>
                                    )}
                                    isOptionEqualToValue={(option, value) => option.id === value?.id}
                                    noOptionsText={t('no_doctors_found') || 'Shifokorlar topilmadi'}
                                />
                            )}
                            {/* Date Filters - Only for admin and superadmin */}
                            {(userData?.userType?.toLowerCase() === 'admin' || userData?.user_type?.toLowerCase() === 'admin' ||
                              userData?.userType?.toLowerCase() === 'superadmin' || userData?.user_type?.toLowerCase() === 'superadmin') && (
                                <>
                                    <TextField
                                        type="date"
                                        label={t('from_date') || 'Dan'}
                                        size="small"
                                        value={dateFrom}
                                        onChange={handleDateFromChange}
                                        InputLabelProps={{
                                            shrink: true,
                                        }}
                                        sx={{
                                            minWidth: 160,
                                            flexShrink: 0,
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : 'rgba(255, 255, 255, 0.9)',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                                '&:hover': {
                                                    borderColor: theme.colors.primary,
                                                },
                                                '&.Mui-focused': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '& .MuiInputBase-input': {
                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                            },
                                            '& .MuiInputLabel-root': {
                                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                            },
                                        }}
                                    />
                                    <TextField
                                        type="date"
                                        label={t('to_date') || 'Gacha'}
                                        size="small"
                                        value={dateTo}
                                        onChange={handleDateToChange}
                                        inputProps={{
                                            min: dateFrom || undefined, // Set minimum date to dateFrom
                                        }}
                                        InputLabelProps={{
                                            shrink: true,
                                        }}
                                        sx={{
                                            minWidth: 160,
                                            flexShrink: 0,
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : 'rgba(255, 255, 255, 0.9)',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                                '&:hover': {
                                                    borderColor: theme.colors.primary,
                                                },
                                                '&.Mui-focused': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            },
                                            '& .MuiInputBase-input': {
                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                            },
                                            '& .MuiInputLabel-root': {
                                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                            },
                                        }}
                                    />
                                </>
                            )}
                        </Box>
                        
                        {/* Right side - Search */}
                        <TextField
                            placeholder={t('search') || 'Qidirish...'}
                            variant="outlined"
                            size="small"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            sx={{ 
                                minWidth: 250,
                                flexShrink: 0,
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDark 
                                        ? hexToRgba(theme.colors.primary, 0.05) 
                                        : 'rgba(255, 255, 255, 0.9)',
                                    border: isDark 
                                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                        : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                    '&:hover': {
                                        borderColor: theme.colors.primary,
                                    },
                                    '&.Mui-focused': {
                                        borderColor: theme.colors.primary,
                                    },
                                },
                                '& .MuiInputBase-input': {
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                },
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }} />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Box>

                    {/* Data Grid */}
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress size={40} sx={{ color: theme.colors.primary }} />
                        </Box>
                    ) : filteredBookings.length === 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Typography 
                                variant="body2" 
                                sx={{ 
                                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                }}
                            >
                                {t('booking_no_data') || 'Ma\'lumot topilmadi'}
                            </Typography>
                        </Box>
                    ) : (
                        <Box sx={{ 
                            height: 600, 
                            width: '100%', 
                            maxWidth: '100%', 
                            boxSizing: 'border-box',
                            overflow: 'hidden',
                        }}>
                            <DataGrid
                                rows={filteredBookings}
                                columns={columns.filter(col => {
                                    // Hide column if hide function returns true
                                    if (col.hide && typeof col.hide === 'function') {
                                        return !col.hide();
                                    }
                                    return true;
                                })}
                                pageSize={10}
                                rowsPerPageOptions={[10, 25, 50]}
                                disableSelectionOnClick
                                autoHeight={false}
                                sx={{
                                    border: 'none',
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                    overflowX: 'auto',
                                    '& .MuiDataGrid-root': {
                                        width: '100%',
                                        maxWidth: '100%',
                                    },
                                    '& .MuiDataGrid-main': {
                                        width: '100%',
                                        maxWidth: '100%',
                                        overflowX: 'auto',
                                    },
                                    '& .MuiDataGrid-virtualScroller': {
                                        width: '100% !important',
                                        maxWidth: '100% !important',
                                    },
                                    '& .MuiDataGrid-cell': {
                                        borderBottom: isDark 
                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.1)}` 
                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        fontSize: '0.875rem',
                                    },
                                    '& .MuiDataGrid-columnHeaders': {
                                        backgroundColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.1) 
                                            : hexToRgba(theme.colors.primary, 0.05),
                                        fontWeight: 700,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        borderBottom: isDark 
                                            ? `2px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                            : `2px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                        fontSize: '0.875rem',
                                    },
                                    '& .MuiDataGrid-row:hover': {
                                        backgroundColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.08) 
                                            : hexToRgba(theme.colors.primary, 0.04),
                                    },
                                    '& .MuiDataGrid-footerContainer': {
                                        borderTop: isDark 
                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.1)}` 
                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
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
                        sx: { 
                            borderRadius: '12px',
                            background: isDark 
                                ? theme.colors.surface 
                                : '#ffffff',
                            border: isDark 
                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                        }
                    }}
                >
                    <DialogTitle sx={{ 
                        fontWeight: 700,
                        color: isDark ? '#ffffff' : '#1a1a1a',
                    }}>
                        {t('confirm_arrival') || 'Tasdiqlash'}
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText sx={{ 
                            color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                        }}>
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
                                fontWeight: 600,
                                px: 3,
                                borderColor: isDark 
                                    ? hexToRgba(theme.colors.primary, 0.3) 
                                    : hexToRgba(theme.colors.primary, 0.2),
                                color: isDark ? '#ffffff' : theme.colors.primary,
                                '&:hover': {
                                    borderColor: theme.colors.primary,
                                    backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.1 : 0.05),
                                },
                            }}
                        >
                            {t('cancel') || 'Bekor qilish'}
                        </Button>
                        <Button
                            onClick={handleConfirmArrival}
                            variant="contained"
                            disabled={updatingStatus}
                            sx={{
                                borderRadius: '8px',
                                textTransform: 'none',
                                fontWeight: 600,
                                px: 3,
                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                '&:hover': {
                                    background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primaryDark} 100%)`,
                                },
                            }}
                        >
                            {t('yes') || 'Ha'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Report OffCanvas Drawer */}
                <Drawer
                    anchor="right"
                    open={reportDrawerOpen}
                    onClose={handleCloseReport}
                    sx={{
                        '& .MuiDrawer-paper': {
                            width: '90%',
                            maxWidth: '1600px',
                            background: isDark 
                                ? theme.colors.surface 
                                : '#ffffff',
                            borderLeft: isDark 
                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                        },
                    }}
                >
                    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        {/* Header */}
                        <Box
                            sx={{
                                p: 3,
                                borderBottom: isDark 
                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                backgroundColor: isDark 
                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                    : hexToRgba(theme.colors.primary, 0.03),
                            }}
                        >
                            <Typography 
                                variant="h6" 
                                fontWeight={700}
                                sx={{ color: isDark ? '#ffffff' : '#1a1a1a' }}
                            >
                                {reportBooking ? getPatientFullNameForDialog(reportBooking) : t('patient') || 'Bemor'}
                            </Typography>
                            <IconButton 
                                onClick={handleCloseReport} 
                                size="small"
                                sx={{
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                    '&:hover': {
                                        backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                    },
                                }}
                            >
                                <CloseIcon />
                            </IconButton>
                        </Box>

                        {/* Stepper */}
                        <Box sx={{ 
                            p: 2, 
                            borderBottom: isDark 
                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                            backgroundColor: isDark 
                                ? hexToRgba(theme.colors.primary, 0.02) 
                                : 'transparent',
                        }}>
                            <Stepper activeStep={activeStep} alternativeLabel>
                                {steps.map((label, index) => {
                                    const isCompleted = index < activeStep;
                                    const isNextStep = index === activeStep + 1; // Faqat keyingi qadamga bosish mumkin
                                    const isPreviousStep = index < activeStep; // Orqaga qaytish uchun
                                    
                                    return (
                                        <Step key={label} completed={isCompleted}>
                                            <StepButton
                                                onClick={async () => {
                                                    // Oldinga: faqat bitta keyingi qadamga o'tish mumkin
                                                    // Orqaga: har qanday o'tilgan qadamga qaytish mumkin
                                                    if (isNextStep || isPreviousStep) {
                                                        // Oldinga ketayotganda ma'lumotlarni saqlash
                                                        if (isNextStep && activeStep < steps.length - 1) {
                                                            // Agar 5-qadamga (index=4) o'tilsa, isCompleted=true
                                                            const isGoingToLastStep = index === 4;
                                                            await saveMedicalReport(index, isGoingToLastStep);
                                                        }
                                                        setActiveStep(index);
                                                    }
                                                }}
                                                disabled={!isNextStep && !isPreviousStep}
                                                sx={{
                                                    '& .MuiStepLabel-root': {
                                                        fontSize: '1.2rem',
                                                    },
                                                }}
                                            >
                                                <StepLabel
                                                    StepIconComponent={({ active, completed }) => {
                                                        if (completed) {
                                                            return (
                                                                <Box
                                                                    sx={{
                                                                        width: 32,
                                                                        height: 32,
                                                                        borderRadius: '50%',
                                                                        backgroundColor: '#388e3c',
                                                                        color: 'white',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        fontSize: '1rem',
                                                                        fontWeight: 'bold',
                                                                    }}
                                                                >
                                                                    ✓
                                                                </Box>
                                                            );
                                                        }
                                                        return (
                                                            <Box
                                                                sx={{
                                                                    width: 32,
                                                                    height: 32,
                                                                    borderRadius: '50%',
                                                                    backgroundColor: active 
                                                                        ? theme.colors.primary 
                                                                        : (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'),
                                                                    color: active 
                                                                        ? 'white' 
                                                                        : (isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)'),
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontSize: '1rem',
                                                                    fontWeight: 'bold',
                                                                }}
                                                            >
                                                                {index + 1}
                                                            </Box>
                                                        );
                                                    }}
                                                    sx={{
                                                        '& .MuiStepLabel-label': {
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                            fontWeight: 500,
                                                        },
                                                        '& .MuiStepLabel-label.Mui-active': {
                                                            color: theme.colors.primary,
                                                            fontWeight: 600,
                                                        },
                                                        '& .MuiStepLabel-label.Mui-completed': {
                                                            color: isDark ? '#a5d6a7' : '#388e3c',
                                                        },
                                                    }}
                                                >
                                                    {label}
                                                </StepLabel>
                                            </StepButton>
                                        </Step>
                                    );
                                })}
                            </Stepper>
                        </Box>

                        {/* Content */}
                        <Box sx={{ 
                            flex: 1, 
                            p: 3, 
                            overflow: 'auto',
                            overflowX: activeStep === 4 ? 'hidden' : 'auto'  // 5-qadamda horizontal scroll o'chiriladi
                        }}>
                            {activeStep === 0 && (
                                <Box>
                                    <Typography 
                                        variant="h6" 
                                        gutterBottom 
                                        sx={{ 
                                            mb: 3, 
                                            fontWeight: 700,
                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                        }}
                                    >
                                        {t('wizard_step_questionnaire') || 'So\'rovnoma'}
                                    </Typography>
                                    
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        {/* Shikoyalar */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : hexToRgba(theme.colors.primary, 0.03),
                                                borderRadius: '8px',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        }}
                                                    >
                                                        {t('complaints') || 'Shikoyalar'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={questionnaireData.complaints}
                                                        onChange={(e) => setQuestionnaireData({
                                                            ...questionnaireData,
                                                            complaints: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                                    : '#ffffff',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                                '&:hover': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.2) 
                                                                        : hexToRgba(theme.colors.primary, 0.15),
                                                                },
                                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                            },
                                                            '& .MuiInputLabel-root': {
                                                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Anamnesis Morbi */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : hexToRgba(theme.colors.primary, 0.03),
                                                borderRadius: '8px',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        }}
                                                    >
                                                        Anamnesis Morbi
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={questionnaireData.anamnesisMorbi}
                                                        onChange={(e) => setQuestionnaireData({
                                                            ...questionnaireData,
                                                            anamnesisMorbi: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                                    : '#ffffff',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                                '&:hover': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.2) 
                                                                        : hexToRgba(theme.colors.primary, 0.15),
                                                                },
                                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                            },
                                                            '& .MuiInputLabel-root': {
                                                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Anamnesis Vitae */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : hexToRgba(theme.colors.primary, 0.03),
                                                borderRadius: '8px',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        }}
                                                    >
                                                        Anamnesis Vitae
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={questionnaireData.anamnesisVitae}
                                                        onChange={(e) => setQuestionnaireData({
                                                            ...questionnaireData,
                                                            anamnesisVitae: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                                    : '#ffffff',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                                '&:hover': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.2) 
                                                                        : hexToRgba(theme.colors.primary, 0.15),
                                                                },
                                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                            },
                                                            '& .MuiInputLabel-root': {
                                                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                    </Box>
                                </Box>
                            )}
                            {activeStep === 1 && (
                                <Box>
                                    <Typography 
                                        variant="h6" 
                                        gutterBottom 
                                        sx={{ 
                                            mb: 3, 
                                            fontWeight: 700,
                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                        }}
                                    >
                                        {t('examination') || 'Ko\'rik'}
                                    </Typography>
                                    
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        {/* Status praesens objectivus */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : hexToRgba(theme.colors.primary, 0.03),
                                                borderRadius: '8px',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        }}
                                                    >
                                                        {t('status_praesens_objectivus') || 'Status praesens objectivus'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={examinationData.statusPraesensObjectivus}
                                                        onChange={(e) => setExaminationData({
                                                            ...examinationData,
                                                            statusPraesensObjectivus: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                                    : '#ffffff',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                                '&:hover': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.2) 
                                                                        : hexToRgba(theme.colors.primary, 0.15),
                                                                },
                                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                            },
                                                            '& .MuiInputLabel-root': {
                                                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Status localls */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : hexToRgba(theme.colors.primary, 0.03),
                                                borderRadius: '8px',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        }}
                                                    >
                                                        {t('status_localls') || 'Status localls'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={examinationData.statusLocalls}
                                                        onChange={(e) => setExaminationData({
                                                            ...examinationData,
                                                            statusLocalls: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                                    : '#ffffff',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                                '&:hover': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.08) 
                                                                        : '#ffffff',
                                                                },
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: isDark 
                                                                        ? hexToRgba(theme.colors.primary, 0.2) 
                                                                        : hexToRgba(theme.colors.primary, 0.15),
                                                                },
                                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                                color: isDark ? '#ffffff' : '#1a1a1a',
                                                            },
                                                            '& .MuiInputLabel-root': {
                                                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Ko'rik - Rich Text Editor */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.05) 
                                                    : hexToRgba(theme.colors.primary, 0.03),
                                                borderRadius: '8px',
                                                border: isDark 
                                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        }}
                                                    >
                                                        {t('examination') || 'Ko\'rik'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <Box sx={{ 
                                                        backgroundColor: isDark 
                                                            ? hexToRgba(theme.colors.primary, 0.05) 
                                                            : '#ffffff', 
                                                        borderRadius: '8px',
                                                        minHeight: '400px',
                                                        border: isDark 
                                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                                        '& .ql-container': {
                                                            minHeight: '400px',
                                                            fontSize: '14px',
                                                            backgroundColor: isDark 
                                                                ? hexToRgba(theme.colors.primary, 0.05) 
                                                                : '#ffffff',
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        },
                                                        '& .ql-editor': {
                                                            minHeight: '400px',
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        },
                                                        '& .ql-toolbar': {
                                                            backgroundColor: isDark 
                                                                ? hexToRgba(theme.colors.primary, 0.08) 
                                                                : '#f5f5f5',
                                                            borderColor: isDark 
                                                                ? hexToRgba(theme.colors.primary, 0.2) 
                                                                : hexToRgba(theme.colors.primary, 0.15),
                                                        },
                                                        '& .ql-stroke': {
                                                            stroke: isDark ? '#ffffff' : '#1a1a1a',
                                                        },
                                                        '& .ql-fill': {
                                                            fill: isDark ? '#ffffff' : '#1a1a1a',
                                                        },
                                                    }}>
                                                        <ReactQuill
                                                            theme="snow"
                                                            value={examinationData.examination}
                                                            onChange={(value) => setExaminationData({
                                                                ...examinationData,
                                                                examination: value
                                                            })}
                                                            modules={{
                                                                toolbar: [
                                                                    [{ 'header': [1, 2, 3, false] }],
                                                                    ['bold', 'italic', 'underline', 'strike'],
                                                                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                                                                    [{ 'script': 'sub'}, { 'script': 'super' }],
                                                                    [{ 'indent': '-1'}, { 'indent': '+1' }],
                                                                    [{ 'color': [] }, { 'background': [] }],
                                                                    [{ 'align': [] }],
                                                                    ['link', 'image'],
                                                                    ['clean']
                                                                ],
                                                            }}
                                                            formats={[
                                                                'header',
                                                                'bold', 'italic', 'underline', 'strike',
                                                                'list', 'bullet',
                                                                'script',
                                                                'indent',
                                                                'color', 'background',
                                                                'align',
                                                                'link', 'image'
                                                            ]}
                                                        />
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                    </Box>
                                </Box>
                            )}
                            {activeStep === 2 && (
                                <Box>
                                    <Typography 
                                        variant="h6" 
                                        gutterBottom 
                                        sx={{ 
                                            mb: 3, 
                                            fontWeight: 700,
                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                        }}
                                    >
                                        {t('wizard_step_diagnosis') || 'Tashxis'}
                                    </Typography>
                                    
                                    <Paper 
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            backgroundColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.05) 
                                                : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '8px',
                                            border: isDark 
                                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                        }}
                                    >
                                        <Grid container spacing={2} alignItems="flex-start">
                                            <Grid item xs={12} sm={3}>
                                                <Typography 
                                                    variant="body1" 
                                                    sx={{ 
                                                        fontWeight: 500,
                                                        pt: 1.5,
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    }}
                                                >
                                                    {t('wizard_step_diagnosis') || 'Tashxis'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12} sm={9}>
                                                <TextField
                                                    multiline
                                                    rows={4}
                                                    variant="outlined"
                                                    fullWidth
                                                    value={diagnosisData}
                                                    onChange={(e) => setDiagnosisData(e.target.value)}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '8px',
                                                            backgroundColor: isDark 
                                                                ? hexToRgba(theme.colors.primary, 0.05) 
                                                                : '#ffffff',
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                            '&:hover': {
                                                                backgroundColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.08) 
                                                                    : '#ffffff',
                                                            },
                                                            '&.Mui-focused': {
                                                                backgroundColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.08) 
                                                                    : '#ffffff',
                                                            },
                                                            '& .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: isDark 
                                                                    ? hexToRgba(theme.colors.primary, 0.2) 
                                                                    : hexToRgba(theme.colors.primary, 0.15),
                                                            },
                                                            '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: theme.colors.primary,
                                                            },
                                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                borderColor: theme.colors.primary,
                                                            },
                                                        },
                                                        '& .MuiOutlinedInput-input': {
                                                            padding: '12px 14px',
                                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                                        },
                                                        '& .MuiInputLabel-root': {
                                                            color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                                        },
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </Box>
                            )}
                            {activeStep === 3 && (
                                <Box>
                                    <Typography 
                                        variant="h6" 
                                        gutterBottom 
                                        sx={{ 
                                            mb: 3, 
                                            fontWeight: 700,
                                            color: isDark ? '#ffffff' : '#1a1a1a',
                                        }}
                                    >
                                        {t('wizard_step_recommendation') || 'Tavsiya'}
                                    </Typography>
                                    
                                    <Paper 
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            backgroundColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.05) 
                                                : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '8px',
                                            border: isDark 
                                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                        }}
                                    >
                                        <Grid container spacing={2} alignItems="flex-start">
                                            <Grid item xs={12} sm={3}>
                                                <Typography 
                                                    variant="body1" 
                                                    sx={{ 
                                                        fontWeight: 500,
                                                        pt: 1.5,
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    }}
                                                >
                                                    {t('wizard_step_recommendation') || 'Tavsiya'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12} sm={9}>
                                                <Box sx={{ 
                                                    backgroundColor: isDark 
                                                        ? hexToRgba(theme.colors.primary, 0.05) 
                                                        : '#ffffff', 
                                                    borderRadius: '8px',
                                                    minHeight: '500px',
                                                    border: isDark 
                                                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                        : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                                    '& .ql-container': {
                                                        minHeight: '500px',
                                                        fontSize: '14px',
                                                        backgroundColor: isDark 
                                                            ? hexToRgba(theme.colors.primary, 0.05) 
                                                            : '#ffffff',
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    },
                                                    '& .ql-editor': {
                                                        minHeight: '500px',
                                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                                    },
                                                    '& .ql-toolbar': {
                                                        backgroundColor: isDark 
                                                            ? hexToRgba(theme.colors.primary, 0.08) 
                                                            : '#f5f5f5',
                                                        borderColor: isDark 
                                                            ? hexToRgba(theme.colors.primary, 0.2) 
                                                            : hexToRgba(theme.colors.primary, 0.15),
                                                    },
                                                    '& .ql-stroke': {
                                                        stroke: isDark ? '#ffffff' : '#1a1a1a',
                                                    },
                                                    '& .ql-fill': {
                                                        fill: isDark ? '#ffffff' : '#1a1a1a',
                                                    },
                                                }}>
                                                    <ReactQuill
                                                        theme="snow"
                                                        value={recommendationData}
                                                        onChange={setRecommendationData}
                                                        modules={{
                                                            toolbar: [
                                                                [{ 'header': [1, 2, 3, false] }],
                                                                ['bold', 'italic', 'underline', 'strike'],
                                                                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                                                                [{ 'script': 'sub'}, { 'script': 'super' }],
                                                                [{ 'indent': '-1'}, { 'indent': '+1' }],
                                                                [{ 'color': [] }, { 'background': [] }],
                                                                [{ 'align': [] }],
                                                                ['link', 'image'],
                                                                ['clean']
                                                            ],
                                                        }}
                                                        formats={[
                                                            'header',
                                                            'bold', 'italic', 'underline', 'strike',
                                                            'list', 'bullet',
                                                            'script',
                                                            'indent',
                                                            'color', 'background',
                                                            'align',
                                                            'link', 'image'
                                                        ]}
                                                    />
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </Box>
                            )}
                            {activeStep === 4 && (
                                <Box sx={{ 
                                    display: 'flex', 
                                    gap: 2, 
                                    alignItems: 'flex-start',
                                    justifyContent: 'center',
                                    width: '100%',
                                    pl: 4,  // Chapdan 32px padding
                                    pr: 3.75,  // O'ngdan 30px padding
                                    overflowX: 'hidden'  // Horizontal scrollni o'chirish
                                }}>
                                    {/* Xulosa Fayli - A4 format */}
                                    <Paper 
                                        elevation={3}
                                        id="report-content"
                                        sx={{
                                            p: 5,
                                            backgroundColor: '#fff',
                                            borderRadius: '8px',
                                            width: '210mm',
                                            maxWidth: '100%',  // Overflow oldini olish
                                            minHeight: '297mm',
                                            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                                            fontFamily: 'Times New Roman, serif',
                                        }}
                                    >
                                        {/* Header Section - Modern Design like SBJ Medical */}
                                        <Box sx={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center',
                                            mb: 2,
                                            pb: 2,
                                            borderBottom: '1px solid #e0e0e0',
                                        }}>
                                            {/* Left - Address and Phone */}
                                            <Box sx={{ 
                                                flex: 1, 
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'center',
                                            }}>
                                                <Typography sx={{ 
                                                    fontSize: '13px', 
                                                    fontStyle: 'italic',
                                                    color: '#195569',
                                                    fontWeight: 700,
                                                    lineHeight: 1.6
                                                }}>
                                                    Адрес: г.Ташкент
                                                </Typography>
                                                <Typography sx={{ 
                                                    fontSize: '13px', 
                                                    fontStyle: 'italic',
                                                    color: '#195569',
                                                    fontWeight: 700,
                                                    lineHeight: 1.6
                                                }}>
                                                    Учтепинский район,
                                                </Typography>
                                                <Typography sx={{ 
                                                    fontSize: '13px', 
                                                    fontStyle: 'italic',
                                                    color: '#195569',
                                                    fontWeight: 700,
                                                    lineHeight: 1.6
                                                }}>
                                                    ул.Ковунчи, 31 квартал.
                                                </Typography>
                                                <Typography sx={{ 
                                                    fontSize: '13px', 
                                                    fontStyle: 'italic',
                                                    color: '#195569',
                                                    fontWeight: 700,
                                                    lineHeight: 1.6,
                                                    mt: 0.5
                                                }}>
                                                    Телефоны : (55)506 03 03
                                                </Typography>
                                                <Typography sx={{ 
                                                    fontSize: '13px', 
                                                    fontStyle: 'italic',
                                                    color: '#195569',
                                                    fontWeight: 700,
                                                    lineHeight: 1.6
                                                }}>
                                                    (99)050 03 03 (55)510 03 03
                                                </Typography>
                                            </Box>

                                            {/* Center - Logo (bigger) */}
                                            <Box sx={{ 
                                                display: 'flex', 
                                                flexDirection: 'column', 
                                                alignItems: 'center',
                                                flex: 1,
                                                px: 2
                                            }}>
                                                <Box
                                                    component="img"
                                                    src={logoImage}
                                                    alt="Hadicha Medical Logo"
                                                    sx={{
                                                        width: 140,
                                                        height: 140,
                                                        objectFit: 'contain',
                                                    }}
                                                />
                                            </Box>

                                            {/* Right - QR Code (modern style with logo inside) */}
                                            <Box sx={{ 
                                                flex: 1,
                                                display: 'flex',
                                                justifyContent: 'flex-end',
                                                alignItems: 'center'
                                            }}>
                                                <Box 
                                                    id="qr-code-container"
                                                    sx={{
                                                        p: 1.5,
                                                        borderRadius: '16px',
                                                        background: 'linear-gradient(145deg, #e6f4f7 0%, #d0eef3 50%, #b8e8ef 100%)',
                                                        boxShadow: '0 4px 16px rgba(25, 85, 105, 0.2)',
                                                        border: '2px solid #5ec5d4',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                <Box
                                                    component="canvas"
                                                    id="qr-code-canvas"
                                                    ref={qrCanvasRef}
                                                    sx={{ 
                                                        width: 100, 
                                                        height: 100,
                                                        display: 'block'
                                                    }}
                                                />
                                                </Box>
                                            </Box>
                                        </Box>

                                        {/* Mutaxassislik va sana */}
                                        <Box sx={{ textAlign: 'center', mb: 2 }}>
                                            <Typography sx={{ 
                                                fontSize: '14px', 
                                                fontWeight: 'bold',
                                                color: '#1a5f7a'
                                            }}>
                                                {userData?.speciality ? getDoctorTypeName(userData.speciality) : 'Shifokor'}
                                            </Typography>
                                            <Typography sx={{ fontSize: '12px', color: '#333' }}>
                                                {new Date().toLocaleDateString('ru-RU', {
                                                    year: 'numeric',
                                                    month: '2-digit',
                                                    day: '2-digit'
                                                })} {new Date().toLocaleTimeString('ru-RU', {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                    second: '2-digit'
                                                })}. {getLowCategoryName(reportBooking)}
                                            </Typography>
                                        </Box>

                                        <Divider sx={{ mb: 2 }} />

                                        {/* Patient Information */}
                                        <Box sx={{ mb: 2 }}>
                                            <Typography sx={{ fontSize: '12px', mb: 1 }}>
                                                Код пациента {reportBooking?.id?.substring(0, 8) || 'N/A'}
                                            </Typography>
                                            
                                            <Typography sx={{ fontSize: '12px', mb: 0.5 }}>
                                                1. Ф.И.О {reportBooking?.patient ? [
                                                    reportBooking.patient.lastname || '',
                                                    reportBooking.patient.firstname || '',
                                                    reportBooking.patient.middlename || ''
                                                ].filter(Boolean).join(' ') : 'Noma\'lum'}
                                            </Typography>
                                            
                                            <Typography sx={{ fontSize: '12px' }}>
                                                2. Дата рождения {reportBooking?.patient?.birthDate ? 
                                                    new Date(reportBooking.patient.birthDate).toLocaleDateString('ru-RU', {
                                                        day: '2-digit',
                                                        month: '2-digit',
                                                        year: 'numeric'
                                                    }) : 'N/A'
                                                } &nbsp;&nbsp; 3. Телефон {reportBooking?.patient?.phone || reportBooking?.patient?.phone1 || 'N/A'};
                                            </Typography>
                                        </Box>

                                        <Box sx={{ textAlign: 'center', mb: 2 }}>
                                            <Typography sx={{ fontSize: '12px', fontWeight: 'bold' }}>-</Typography>
                                        </Box>

                                        {/* Жалобы (Shikoyatlar) */}
                                        {questionnaireData.complaints && (
                                            <Box sx={{ mb: 2 }}>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Жалобы:</strong> {questionnaireData.complaints}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Диагнозы (Tashxis) */}
                                        {diagnosisData && (
                                            <Box sx={{ mb: 2 }}>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Диагнозы :</strong> {diagnosisData}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Anamnesis Morbi */}
                                        {questionnaireData.anamnesisMorbi && (
                                            <Box sx={{ mb: 2 }}>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Anamnesis Morbi:</strong> {questionnaireData.anamnesisMorbi}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Anamnesis Vitae */}
                                        {questionnaireData.anamnesisVitae && (
                                            <Box sx={{ mb: 2 }}>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Anamnesis Vitae:</strong> {questionnaireData.anamnesisVitae}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Status Praesens Objectivus */}
                                        {examinationData.statusPraesensObjectivus && (
                                            <Box sx={{ mb: 2 }}>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Status Praesens Objectivus:</strong> {examinationData.statusPraesensObjectivus}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Status Localis */}
                                        {examinationData.statusLocalls && (
                                            <Box sx={{ mb: 2 }}>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Status Localis:</strong> {examinationData.statusLocalls}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Ko'rik (Examination) */}
                                        {examinationData.examination && (
                                            <Box sx={{ mb: 2 }}>
                                                <Typography sx={{ fontSize: '12px', fontWeight: 'bold', mb: 0.5 }}>
                                                    Ko'rik:
                                                </Typography>
                                                <Box 
                                                    sx={{ 
                                                        fontSize: '12px',
                                                        lineHeight: 1.6,
                                                        '& p': { margin: 0, marginBottom: '4px' },
                                                        '& ul, & ol': { marginLeft: '20px', marginBottom: '4px' }
                                                    }}
                                                    dangerouslySetInnerHTML={{ __html: examinationData.examination }}
                                                />
                                            </Box>
                                        )}

                                        {/* Рекомендации (Tavsiyalar) */}
                                        {recommendationData && (
                                            <Box sx={{ mb: 3 }}>
                                                <Typography sx={{ fontSize: '12px', fontWeight: 'bold', mb: 1 }}>
                                                    Рекомендации
                                                </Typography>
                                                <Box 
                                                    sx={{ 
                                                        fontSize: '12px',
                                                        lineHeight: 1.8,
                                                        '& p': { margin: 0, marginBottom: '4px' },
                                                        '& ul, & ol': { marginLeft: '20px', marginBottom: '4px' },
                                                        '& li': { marginBottom: '4px' }
                                                    }}
                                                    dangerouslySetInnerHTML={{ __html: recommendationData }}
                                                />
                                            </Box>
                                        )}

                                        {/* Bo'sh joy - agar ma'lumotlar kam bo'lsa */}
                                        <Box sx={{ flexGrow: 1, minHeight: '100px' }} />

                                        {/* Footer - Date and Signature */}
                                        <Box sx={{ 
                                            mt: 'auto',
                                            pt: 3,
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-end'
                                        }}>
                                            <Box>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Дата:</strong> {new Date().toLocaleDateString('ru-RU', {
                                                        day: '2-digit',
                                                        month: '2-digit',
                                                        year: 'numeric'
                                                    })} {new Date().toLocaleTimeString('ru-RU', {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </Typography>
                                            </Box>
                                            <Box sx={{ textAlign: 'right' }}>
                                                <Typography sx={{ fontSize: '12px' }}>
                                                    <strong>Врач:</strong> _________________ {userData ? [
                                                        userData.lastname || '',
                                                        userData.firstname || '',
                                                        userData.middlename || ''
                                                    ].filter(Boolean).join(' ') : ''}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Paper>

                                    {/* PDF yuklab olish tugmasi - A4 qog'oz yonida */}
                                    <Box sx={{ 
                                        display: 'flex', 
                                        flexDirection: 'column',
                                        gap: 2,
                                        position: 'sticky',
                                        top: 20,
                                        ml: 2  // PDF tugmasini o'ngga surish
                                    }}>
                                        <Button
                                            variant="contained"
                                            onClick={generatePDF}
                                            sx={{
                                                borderRadius: '12px',
                                                textTransform: 'none',
                                                fontWeight: 'bold',
                                                px: 4,
                                                py: 1.5,
                                                fontSize: '15px',
                                                whiteSpace: 'nowrap',
                                                background: 'linear-gradient(135deg, #195569 0%, #0891b2 100%)',
                                                boxShadow: '0 4px 16px rgba(25, 85, 105, 0.35)',
                                                '&:hover': {
                                                    background: 'linear-gradient(135deg, #0f3d4d 0%, #0e7490 100%)',
                                                    boxShadow: '0 6px 20px rgba(25, 85, 105, 0.45)',
                                                    transform: 'translateY(-2px)',
                                                },
                                                transition: 'all 0.3s ease'
                                            }}
                                        >
                                            📄 {t('download_pdf') || 'PDF yuklab olish'}
                                        </Button>

                                        {/* Agar hech qanday ma'lumot kiritilmagan bo'lsa - ogohlantirish */}
                                        {!questionnaireData.complaints && !questionnaireData.anamnesisMorbi && 
                                         !questionnaireData.anamnesisVitae && !examinationData.statusPraesensObjectivus && 
                                         !examinationData.statusLocalls && !examinationData.examination && 
                                         !diagnosisData && !recommendationData && (
                                            <Box sx={{ 
                                                p: 2, 
                                                backgroundColor: '#fff3cd', 
                                                borderRadius: '8px',
                                                border: '1px solid #ffc107',
                                                textAlign: 'center',
                                                maxWidth: '200px'
                                            }}>
                                                <Typography variant="body2" sx={{ color: '#856404', fontSize: '12px' }}>
                                                    ⚠️ Ma'lumot kiritilmagan
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </Box>
                            )}
                        </Box>

                        {/* Footer Actions - Faqat 1-4 qadamlarda ko'rinadi */}
                        {activeStep < 4 && (
                            <Box
                                sx={{
                                    p: 3,
                                    borderTop: isDark 
                                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                        : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    backgroundColor: isDark 
                                        ? hexToRgba(theme.colors.primary, 0.05) 
                                        : hexToRgba(theme.colors.primary, 0.03),
                                }}
                            >
                                <Button
                                    onClick={handleBackStep}
                                    disabled={activeStep === 0}
                                    variant="outlined"
                                    sx={{
                                        borderRadius: '8px',
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        px: 3,
                                        borderColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.3) 
                                            : hexToRgba(theme.colors.primary, 0.2),
                                        color: isDark ? '#ffffff' : theme.colors.primary,
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                            backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.1 : 0.05),
                                        },
                                        '&:disabled': {
                                            borderColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.1) 
                                                : hexToRgba(theme.colors.primary, 0.08),
                                            color: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                                        },
                                    }}
                                >
                                    {t('back') || 'Orqaga'}
                                </Button>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <Button
                                        onClick={handleNextStep}
                                        variant="contained"
                                        disabled={savingReport}
                                        sx={{
                                            borderRadius: '8px',
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            px: 3,
                                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                            '&:hover': {
                                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primaryDark} 100%)`,
                                            },
                                        }}
                                    >
                                        {savingReport ? '...' : (t('next') || 'Keyingi')}
                                    </Button>
                                </Box>
                            </Box>
                        )}
                    </Box>
                </Drawer>
            </ModernLayout>
    );
}

