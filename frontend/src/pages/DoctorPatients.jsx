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
    Divider,
    Grid,
    useTheme as useMuiTheme,
    Autocomplete,
    Tooltip,
    Skeleton,
    Tabs,
    Tab,
} from '@mui/material';
import {
    DataGrid,
    gridPageCountSelector,
    gridPageSelector,
    useGridApiContext,
    useGridSelector,
    useGridApiRef
} from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import {
    Search as SearchIcon,
    People as PeopleIcon,
    Description as ReportIcon,
    Close as CloseIcon,
    Save as SaveIcon,
    Print as PrintIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
    Download as DownloadIcon,
} from '@mui/icons-material';
import ExcelJS from 'exceljs';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import JoditEditor from 'jodit-react';
// ReactQuill styles removed
import { QRCodeSVG } from 'qrcode.react';
import { Pagination, PaginationItem } from '@mui/material';
import logoImage from '../assets/logo_main.png';
import * as mammoth from 'mammoth/mammoth.browser';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import ModernLayout from '../components/ModernLayout';
import ActivePatientBox from '../components/ActivePatientBox';
import OnlyOfficeEditor from '../components/OnlyOfficeEditor';
import api from '../api/axios';
import { companyDetailsAPI } from '../api/companyDetails';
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

const ONLYOFFICE_DOCS_SERVER_URL = (process.env.REACT_APP_ONLYOFFICE_DOCS_URL || '').replace(/\/+$/, '');

// Custom Pagination Component for a more modern look
const CustomPagination = () => {
    const apiRef = useGridApiContext();
    const page = useGridSelector(apiRef, gridPageSelector);
    const pageCount = useGridSelector(apiRef, gridPageCountSelector);
    const { theme } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { t } = useTranslation();

    // Get current page size from state or localStorage
    const paginationModel = useGridSelector(apiRef, (state) => state.pagination.paginationModel);
    const pageSize = paginationModel?.pageSize || 10;
    const totalRows = useGridSelector(apiRef, (state) => state.rows.totalRowCount);

    // Helper function to safely convert hex to rgba in this scope
    const hexToRgbaLocal = (hex, alpha) => {
        if (!hex || typeof hex !== 'string') return `rgba(102, 126, 234, ${alpha || 1})`;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            p: 1.5,
            gap: 2,
            flexWrap: 'wrap',
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgbaLocal(theme.colors.primary, 0.1)}`,
        }}>
            {/* Rows per page selector */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {t('rows_per_page') || 'Р С™РЎС›РЎР‚РЎРѓР В°РЎвЂљР С‘РЎв‚¬:'}
                </Typography>
                <Select
                    value={pageSize}
                    onChange={(e) => apiRef.current.setPageSize(Number(e.target.value))}
                    size="small"
                    variant="outlined"
                    MenuProps={{
                        anchorOrigin: { vertical: 'top', horizontal: 'left' },
                        transformOrigin: { vertical: 'bottom', horizontal: 'left' },
                    }}
                    sx={{
                        borderRadius: '10px',
                        height: '34px',
                        minWidth: '75px',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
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
                <Typography variant="body2" sx={{ color: 'text.secondary', ml: 1, fontWeight: 500 }}>
                    {t('total') || 'Р вЂ“Р В°Р СР С‘'}: <Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{totalRows}</Box>
                </Typography>
            </Box>

            {/* Pagination controls */}
            <Pagination
                color="primary"
                shape="rounded"
                variant="outlined"
                page={page + 1}
                count={pageCount}
                onChange={(event, value) => apiRef.current.setPage(value - 1)}
                renderItem={(item) => (
                    <PaginationItem
                        slots={{ previous: NavigateBeforeIcon, next: NavigateNextIcon }}
                        {...item}
                        sx={{
                            borderRadius: '10px',
                            fontWeight: 700,
                            minWidth: '36px',
                            height: '36px',
                            fontSize: '0.875rem',
                            border: '1px solid',
                            borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&.Mui-selected': {
                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%) !important`,
                                color: 'white',
                                border: 'none',
                                boxShadow: `0 4px 12px ${hexToRgbaLocal(theme.colors.primary, 0.4)}`,
                                '&:hover': {
                                    transform: 'translateY(-1px) scale(1.05)',
                                    boxShadow: `0 6px 16px ${hexToRgbaLocal(theme.colors.primary, 0.5)}`,
                                }
                            },
                            '&:hover': {
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)',
                                transform: 'translateY(-1px)',
                                borderColor: theme.colors.primary,
                            }
                        }}
                    />
                )}
            />
        </Box>
    );
};

const PriceTooltip = ({ row, children }) => {
    const { theme, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const { t } = useTranslation();
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleOpen = async () => {
        // Only fetch if it involves Payme/Electron (amount > 0)
        const hasElectron = row.priceElectron && row.priceElectron > 0;

        // Fetch only if not already fetched and if it involves Payme
        if (hasElectron && status === null && !loading) {
            setLoading(true);
            try {
                const res = await api.get(`/api/booking/payme-status/${row.id}`);
                if (res.data.resultCode === 0) {
                    setStatus(res.data.data.status);
                }
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
    };

    // Show tooltip if mixed payment or composed of parts
    const hasParts = (row.priceCash > 0 || row.priceCard > 0 || row.priceElectron > 0);

    if (!hasParts && row.paymentType !== 'mixed') return children;

    const isPaymePaid = status === 'PAID';
    // If status is not fetched yet (loading or initial), don't show text. Or show 'tekshirilmoqda...'
    // But requirement says: "show word inside like Р В­Р В»Р ВµР С”РЎвЂљРЎР‚Р С•Р Р… (Payme - Р СћРЎС›Р В»Р В°Р Р…Р С–Р В°Р Р…/Р СћРЎС›Р В»Р В°Р Р…Р СР В°Р С–Р В°Р Р…)"
    // We only show status text if we have it
    const paymeStatusText = status ? (isPaymePaid ? "Р СћРЎС›Р В»Р В°Р Р…Р С–Р В°Р Р…" : "Р СћРЎС›Р В»Р В°Р Р…Р СР В°Р С–Р В°Р Р…") : "";
    const paymeStatusColor = isPaymePaid ? "#4caf50" : "#f44336";

    // Format numbers
    const fmt = (n) => (n || 0).toLocaleString();

    const title = (
        <Box sx={{ p: 1, minWidth: 200 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'inherit' }}>Р СњР В°РўвЂєР Т‘:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{fmt(row.priceCash)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'inherit' }}>{t('dp_terminal') || t('price_card') || 'Р СћР ВµРЎР‚Р СР С‘Р Р…Р В°Р В»'}:</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{fmt(row.priceCard)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                <Typography variant="body2" sx={{ color: 'inherit' }}>{t('dp_payme') || 'Payme'}:</Typography>
                <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{fmt(row.priceElectron)}</Typography>
                    {(row.priceElectron > 0) && status && (
                        <Typography variant="caption" sx={{ color: paymeStatusColor, display: 'block', fontWeight: 'bold', lineHeight: 1 }}>
                            {paymeStatusText}
                        </Typography>
                    )}
                </Box>
            </Box>
            <Divider sx={{ my: 1, borderColor: 'rgba(255,255,255,0.2)' }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>{t('total') || 'Р вЂ“Р В°Р СР С‘'}:</Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>{fmt(row.price)}</Typography>
            </Box>
        </Box>
    );

    return (
        <Tooltip title={title} onOpen={handleOpen} arrow placement="top">
            <Box component="span" sx={{ cursor: 'help', borderBottom: hasParts ? '1px dotted' : 'none' }}>
                {children}
            </Box>
        </Tooltip>
    );
};

export default function DoctorPatients() {
    const { theme, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const [paginationModel, setPaginationModel] = useState(() => {
        const savedPageSize = localStorage.getItem('doctorPatientsPageSize');
        return {
            page: 0,
            pageSize: savedPageSize ? parseInt(savedPageSize, 10) : 25,
        };
    });

    // Save pageSize to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('doctorPatientsPageSize', paginationModel.pageSize);
    }, [paginationModel.pageSize]);
    const apiRef = useGridApiRef();
    const [activeItem, setActiveItem] = useState('doctor_patients');
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState(() => localStorage.getItem('doctorPatients_statusFilter') || 'all');
    const [paymentFilter, setPaymentFilter] = useState(() => localStorage.getItem('doctorPatients_paymentFilter') || 'all');
    const [doctorFilter, setDoctorFilter] = useState(null); // For admin/superadmin doctor filter
    const [doctors, setDoctors] = useState([]); // List of all doctors for admin/superadmin
    const [dateFrom, setDateFrom] = useState(() => {
        const saved = localStorage.getItem('doctorPatients_dateFrom');
        if (saved !== null) return saved;
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [dateTo, setDateTo] = useState(() => {
        // Force default to current date on refresh
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [reportDrawerOpen, setReportDrawerOpen] = useState(false);
    const [reportBooking, setReportBooking] = useState(null);
    const [medicalReportId, setMedicalReportId] = useState(null);
    const [savingReport, setSavingReport] = useState(false);
    const [isReadOnly, setIsReadOnly] = useState(false); // Admin va superadmin uchun faqat ko'rish rejimi
    const [reportContent, setReportContent] = useState('');
    const [leftEditorMode, setLeftEditorMode] = useState(
        ONLYOFFICE_DOCS_SERVER_URL ? 'onlyoffice' : 'jodit'
    );
    const [onlyOfficeDoc, setOnlyOfficeDoc] = useState(null);
    const [onlyOfficeUploading, setOnlyOfficeUploading] = useState(false);
    const [onlyOfficeSyncing, setOnlyOfficeSyncing] = useState(false);
    const [onlyOfficeDirty, setOnlyOfficeDirty] = useState(false);
    const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
    const [templateName, setTemplateName] = useState('');
    const [savingTemplate, setSavingTemplate] = useState(false);
    const [templateNameError, setTemplateNameError] = useState('');
    const [templates, setTemplates] = useState([]);
    const [templatesLoading, setTemplatesLoading] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [templatePreviewOpenId, setTemplatePreviewOpenId] = useState(null);
    const [templatePreviewLoadingId, setTemplatePreviewLoadingId] = useState(null);
    const [templatePreviewCache, setTemplatePreviewCache] = useState({});
    const [qrLogoData, setQrLogoData] = useState('');
    const [companyDetails, setCompanyDetails] = useState(null);
    const [activeTab, setActiveTab] = useState(0); // 0: Barchasi, 1: Xizmat ko'rsatilayotganlar
    const { t, i18n } = useTranslation();
    const wordInputRef = useRef(null);
    const previewPageRefs = useRef([]);
    const [previewPages, setPreviewPages] = useState([]);
    const [isPdfLoading, setIsPdfLoading] = useState(false);
    const editorRef = useRef(null);

    // Template deletion states
    const [templateDeleteDialogOpen, setTemplateDeleteDialogOpen] = useState(false);
    const [templateToDelete, setTemplateToDelete] = useState(null);
    const [deletingTemplate, setDeletingTemplate] = useState(false);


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
        fetchCompanyDetails();
    }, []);

    const fetchCompanyDetails = async () => {
        try {
            const response = await companyDetailsAPI.get();
            if (response.data.resultCode === 0) {
                setCompanyDetails(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching company details:', error);
        }
    };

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
                    dateFrom: (dateFrom && dateFrom.trim() !== '') ? dateFrom : null,
                    dateTo: (dateTo && dateTo.trim() !== '') ? dateTo : null,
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

    useEffect(() => {
        const loadQrLogo = async () => {
            try {
                const response = await fetch(logoImage);
                const blob = await response.blob();
                const reader = new FileReader();
                reader.onloadend = () => {
                    if (typeof reader.result === 'string') {
                        setQrLogoData(reader.result);
                    }
                };
                reader.readAsDataURL(blob);
            } catch (error) {
                console.error('Error loading QR logo:', error);
            }
        };
        loadQrLogo();
    }, []);

    // Debounced fetch function
    const debouncedFetchBookings = useMemo(
        () => debounce(() => {
            fetchBookings();
        }, 500),
        [fetchBookings]
    );

    // Fetch bookings when filters change
    useEffect(() => {
        if (userData?.id) {
            debouncedFetchBookings();
        }
    }, [statusFilter, paymentFilter, doctorFilter, dateFrom, dateTo, searchText, debouncedFetchBookings]);

    useEffect(() => {
        filterBookings();
    }, [bookings, searchText, statusFilter, paymentFilter, doctorFilter, dateFrom, dateTo, activeTab]);

    // Persist filters to localStorage
    useEffect(() => {
        localStorage.setItem('doctorPatients_statusFilter', statusFilter);
    }, [statusFilter]);

    useEffect(() => {
        localStorage.setItem('doctorPatients_paymentFilter', paymentFilter);
    }, [paymentFilter]);

    useEffect(() => {
        if (dateFrom) localStorage.setItem('doctorPatients_dateFrom', dateFrom);
    }, [dateFrom]);

    useEffect(() => {
        if (dateTo) localStorage.setItem('doctorPatients_dateTo', dateTo);
    }, [dateTo]);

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

            // Date filter (Qabul sanasi bo'yicha)
            if (dateFrom || dateTo) {
                filtered = filtered.filter(booking => {
                    const bookingTime = booking.startTime || booking.start_time;
                    if (!bookingTime) return false;
                    const bookingDate = new Date(bookingTime).toISOString().split('T')[0];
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
            // Date filter (Qabul sanasi bo'yicha)
            if (dateFrom || dateTo) {
                filtered = filtered.filter(booking => {
                    const bookingTime = booking.startTime || booking.start_time;
                    if (!bookingTime) return false;
                    const bookingDate = new Date(bookingTime).toISOString().split('T')[0];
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
        } else {
            // Admin/Superadmin logic update for tabs
            if (activeTab === 1) {
                // Xizmat ko'rsatilayotganlar (status = 3 yoki 4)
                filtered = filtered.filter(booking => booking.status === 3 || booking.status === 4);
            }
        }

        setFilteredBookings(filtered);
    };

    const getPatientFullName = (booking) => {
        const patient = booking.patient;
        if (!patient) return (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С');
        const parts = [
            patient.lastname || '',
            patient.firstname || '',
            patient.middlename || ''
        ].filter(Boolean);
        return parts.join(' ') || (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С');
    };

    const getStatusText = (status) => {
        switch (status) {
            case 0: return t('booking_status_created');
            case 1: return t('booking_status_completed');
            case 2: return t('booking_status_cancelled');
            case 3: return t('booking_status_arrived');
            case 4: return 'Р С™Р В»Р С‘Р Р…Р С‘Р С”Р В°Р Т‘Р В°';
            default: return (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 0: return 'warning';
            case 1: return 'success';
            case 2: return 'error';
            case 3: return 'info';
            case 4: return 'secondary';
            default: return 'default';
        }
    };

    const getPaymentStatusText = (statusPayment) => {
        switch (statusPayment) {
            case 0: return t('booking_payment_pending');
            case 1: return t('booking_payment_paid');
            default: return (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С');
        }
    };

    const getPaymentStatusColor = (statusPayment) => {
        return statusPayment === 1 ? 'success' : 'warning';
    };

    const getLowCategoryName = (booking) => {
        const consultationLabel = t('dp_consultation') || 'Р С™Р С•Р Р…РЎРѓРЎС“Р В»РЎРЉРЎвЂљР В°РЎвЂ Р С‘РЎРЏ';
        if (!booking) return consultationLabel;
        const lowCategory = booking.categories?.lowCategory;
        if (!lowCategory) return consultationLabel;
        const isRu = i18n.language === 'ru';
        return isRu ? (lowCategory.nameRu || lowCategory.nameUz || consultationLabel) : (lowCategory.nameUz || lowCategory.nameRu || consultationLabel);
    };

    const getDoctorTypeName = (specialityId) => {
        // Simple mapping for common specialities
        const specialityMap = {
            '1': 'Р В Р в‚¬Р РЋР вЂљР В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“-Р В РЎвЂ™Р В Р вЂ¦Р В РўвЂР РЋР вЂљР В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“',
            '2': 'Р В РЎС›Р В Р’ВµР РЋР вЂљР В Р’В°Р В РЎвЂ”Р В Р’ВµР В Р вЂ Р РЋРІР‚С™',
            '3': 'Р В РЎв„ўР В Р’В°Р РЋР вЂљР В РўвЂР В РЎвЂР В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“',
            '4': 'Р В РЎСљР В Р’ВµР В Р вЂ Р РЋР вЂљР В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“',
            '5': 'Р В РЎСџР В Р’ВµР В РўвЂР В РЎвЂР В Р’В°Р РЋРІР‚С™Р РЋР вЂљ',
            '6': 'Р В РІР‚СљР В РЎвЂР В Р вЂ¦Р В Р’ВµР В РЎвЂќР В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“',
            '7': 'Р В Р Р‹Р РЋРІР‚С™Р В РЎвЂўР В РЎВР В Р’В°Р РЋРІР‚С™Р В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“',
            '8': 'Р В РўС’Р В РЎвЂР РЋР вЂљР РЋРЎвЂњР РЋР вЂљР В РЎвЂ“',
            '9': 'Р В РЎвЂєР РЋРІР‚С›Р РЋРІР‚С™Р В Р’В°Р В Р’В»Р РЋР Р‰Р В РЎВР В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“',
            '10': 'Р В РІР‚СњР В Р’ВµР РЋР вЂљР В РЎВР В Р’В°Р РЋРІР‚С™Р В РЎвЂўР В Р’В»Р В РЎвЂўР В РЎвЂ“'
        };

        const doctorLabel = t('doctor') || 'Р РЃР С‘РЎвЂћР С•Р С”Р С•РЎР‚';
        if (!specialityId) return doctorLabel;
        const id = String(specialityId);
        return specialityMap[id] || doctorLabel;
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
        const unknownLabel = t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С';
        if (!doctorId) return unknownLabel;
        const doctor = doctors.find(d => d.id === doctorId);
        if (doctor) {
            return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || unknownLabel;
        }
        return unknownLabel;
    };

    const columns = [
        {
            field: 'patientName',
            headerName: t('patient') || 'Р вЂР ВµР СР С•РЎР‚',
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
            headerName: t('phone') || 'Р СћР ВµР В»Р ВµРЎвЂћР С•Р Р…',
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
            headerName: t('doctor') || 'Р РЃР С‘РЎвЂћР С•Р С”Р С•РЎР‚',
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
            headerName: t('service') || 'Р ТђР С‘Р В·Р СР В°РЎвЂљ',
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
            headerName: t('visit_date') || 'Р СћР В°РЎв‚¬РЎР‚Р С‘РЎвЂћ РЎРѓР В°Р Р…Р В°РЎРѓР С‘',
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
            headerName: t('visit_time') || 'Р СћР В°РЎв‚¬РЎР‚Р С‘РЎвЂћ Р Р†Р В°РўвЂєРЎвЂљР С‘',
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
            headerName: t('payment_status') || 'Р СћРЎС›Р В»Р С•Р Р† РўС–Р С•Р В»Р В°РЎвЂљР С‘',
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
            headerName: t('status') || 'РўР†Р С•Р В»Р В°РЎвЂљ',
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
            headerName: t('actions') || 'Р С’Р СР В°Р В»Р В»Р В°РЎР‚',
            width: 110,
            minWidth: 100,
            flex: 0.8,
            sortable: false,
            renderCell: (params) => {
                const isArrived = params.row.status === 3;
                const canEdit = params.row.status === 0 || params.row.status === 4;
                const userType = userData?.userType || userData?.user_type;
                const isAdmin = userType?.toLowerCase() === 'admin' || userType?.toLowerCase() === 'superadmin';

                // Admin va superadmin uchun faqat xulosa icon
                if (isAdmin) {
                    return (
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
            headerName: t('price') || 'Р СњР В°РЎР‚РЎвЂ¦',
            width: 120,
            minWidth: 100,
            flex: 0.9,
            renderCell: (params) => {
                return (
                    <PriceTooltip row={params.row}>
                        <Typography variant="body2" sx={{ fontWeight: 500, fontSize: '0.875rem' }}>
                            {params.row.price ? params.row.price.toLocaleString() : '0'} {t('sum') || t('currency_sum') || 'РЎРѓРЎС›Р С'}
                        </Typography>
                    </PriceTooltip>
                );
            }
        },
        {
            field: 'insTime',
            headerName: t('created_date') || 'Р Р‡РЎР‚Р В°РЎвЂљР С‘Р В»Р С–Р В°Р Р… РЎРѓР В°Р Р…Р В°',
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
        // If status is 0 or 4, show confirmation dialog
        if (booking.status === 0 || booking.status === 4) {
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

    // Filter active bookings (status === 3 || status === 4)
    const activeBookings = useMemo(() => {
        return bookings.filter(b => b.status === 3 || b.status === 4);
    }, [bookings]);

    const handleFinishTreatment = async (booking) => {
        try {
            setUpdatingStatus(true);
            const response = await api.post('/api/booking/finishTreatment', {
                id: booking.id
            });

            if (response.data.resultCode === 0) {
                // Refresh bookings list
                await fetchBookings();

                toast.success(t('treatment_finished_success') || 'РўС™Р В°Р В±РЎС“Р В» РЎРЏР С”РЎС“Р Р…Р В»Р В°Р Р…Р Т‘Р С‘', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            } else {
                toast.error(response.data.resultNote || t('error_occurred') || 'Р ТђР В°РЎвЂљР С•Р В»Р С‘Р С” РЎР‹Р В· Р В±Р ВµРЎР‚Р Т‘Р С‘', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        } catch (error) {
            console.error('Error finishing treatment:', error);
            const errorMessage = error.response?.data?.resultNote || error.message || t('error_occurred') || 'Р ТђР В°РЎвЂљР С•Р В»Р С‘Р С” РЎР‹Р В· Р В±Р ВµРЎР‚Р Т‘Р С‘';
            toast.error(errorMessage, {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setUpdatingStatus(false);
        }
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
                    toast.success(t('patient_arrival_confirmed') || 'Р вЂР ВµР СР С•РЎР‚ Р ВµРЎвЂљР С‘Р В± Р С”Р ВµР В»Р С–Р В°Р Р…Р В»Р С‘Р С–Р С‘ РЎвЂљР В°РЎРѓР Т‘Р С‘РўвЂєР В»Р В°Р Р…Р Т‘Р С‘', {
                        position: 'top-right',
                        autoClose: 3000,
                    });
                }
            } else {
                toast.error(response.data.resultNote || t('error_occurred') || 'Р ТђР В°РЎвЂљР С•Р В»Р С‘Р С” РЎР‹Р В· Р В±Р ВµРЎР‚Р Т‘Р С‘', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        } catch (error) {
            console.error('Error toggling arrival status:', error);
            const errorMessage = error.response?.data?.resultNote || error.message || t('error_occurred') || 'Р ТђР В°РЎвЂљР С•Р В»Р С‘Р С” РЎР‹Р В· Р В±Р ВµРЎР‚Р Т‘Р С‘';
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
        if (!patient) return (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С');
        const parts = [
            patient.lastname || '',
            patient.firstname || '',
            patient.middlename || ''
        ].filter(Boolean);
        return parts.join(' ') || (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С');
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
                toast.error(t('date_validation_error') || 'Р РЋР В°Р Р…Р В° РЎвЂ¦Р В°РЎвЂљР С• Р С”Р С‘РЎР‚Р С‘РЎвЂљР С‘Р В»Р Т‘Р С‘', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
            return false;
        }

        // Check if "to" date is greater than or equal to "from" date
        if (to < from) {
            if (showError) {
                toast.error(t('date_range_validation_error') || '"Р вЂњР В°РЎвЂЎР В°" РЎРѓР В°Р Р…Р В°РЎРѓР С‘ "Р вЂќР В°Р Р…" РЎРѓР В°Р Р…Р В°РЎРѓР С‘Р Т‘Р В°Р Р… Р С”Р С‘РЎвЂЎР С‘Р С” Р В±РЎС›Р В»Р СР В°РЎРѓР В»Р С‘Р С–Р С‘ Р С”Р ВµРЎР‚Р В°Р С”', {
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

        // Admin va superadmin uchun faqat ko'rish rejimi
        setIsReadOnly(isAdmin);

        // Status is 3 (arrived) yoki admin/superadmin, open the report drawer
        setReportBooking(booking);
        setMedicalReportId(null);
        setReportContent('');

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
                setReportContent(existingReport.content || '');
                console.log('Report data loaded successfully');
            } else {
                console.log('No existing report found or resultCode not 0');
                setReportContent('');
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
                toast.error(t('server_error_retry') || 'Р РЋР ВµРЎР‚Р Р†Р ВµРЎР‚ РЎвЂ¦Р В°РЎвЂљР С•РЎРѓР С‘. Р ВР В»РЎвЂљР С‘Р СР С•РЎРѓ РўвЂєР В°Р в„–РЎвЂљР В°Р Т‘Р В°Р Р… РЎС“РЎР‚Р С‘Р Р…Р С‘Р В± Р С”РЎС›РЎР‚Р С‘Р Р…Р С–.', {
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

    const handleCloseReport = () => {
        setReportDrawerOpen(false);
        setReportBooking(null);
        setMedicalReportId(null);
        setReportContent('');
        setOnlyOfficeDoc(null);
        setOnlyOfficeDirty(false);
        setOnlyOfficeUploading(false);
        setOnlyOfficeSyncing(false);
        setLeftEditorMode(ONLYOFFICE_DOCS_SERVER_URL ? 'onlyoffice' : 'jodit');
        setTemplateDialogOpen(false);
        setTemplateName('');
        setTemplateNameError('');
        setSelectedTemplate(null);
    };

    const fetchTemplates = useCallback(async (doctorId) => {
        if (!doctorId) return;
        try {
            setTemplatesLoading(true);
            const response = await api.get(`/api/medical-report-template/by-doctor/${doctorId}`);
            if (response.data?.resultCode === 0) {
                setTemplates(response.data.data || []);
                setTemplatePreviewCache({});
            } else {
                setTemplates([]);
            }
        } catch (error) {
            console.error('Error fetching templates:', error);
            setTemplates([]);
        } finally {
            setTemplatesLoading(false);
        }
    }, []);

    const fetchTemplatePreview = useCallback(async (templateId) => {
        if (!templateId) return;
        if (templatePreviewCache[templateId]) return;
        try {
            setTemplatePreviewLoadingId(templateId);
            const response = await api.get(`/api/medical-report-template/${templateId}`);
            if (response.data?.resultCode === 0 && response.data?.data) {
                setTemplatePreviewCache((prev) => ({
                    ...prev,
                    [templateId]: response.data.data?.content || '',
                }));
            }
        } catch (error) {
            console.error('Error fetching template preview:', error);
        } finally {
            setTemplatePreviewLoadingId((prev) => (prev === templateId ? null : prev));
        }
    }, [templatePreviewCache]);

    useEffect(() => {
        if (!reportDrawerOpen) return;
        const doctorId = reportBooking?.doctorId || reportBooking?.doctor?.id || userData?.id;
        if (doctorId) {
            fetchTemplates(doctorId);
        }
    }, [reportDrawerOpen, reportBooking, userData, fetchTemplates]);

    const handleOpenTemplateDialog = () => {
        setTemplateName('');
        setTemplateNameError('');
        setTemplateDialogOpen(true);
    };

    const handleCloseTemplateDialog = () => {
        if (savingTemplate) return;
        setTemplateDialogOpen(false);
        setTemplateNameError('');
    };

    const handleSaveTemplate = async () => {
        const name = (templateName || '').trim();
        if (!name) {
            setTemplateNameError(t('template_name_required') || 'Р РЃР В°Р В±Р В»Р С•Р Р… Р Р…Р С•Р СР С‘Р Р…Р С‘ Р С”Р С‘РЎР‚Р С‘РЎвЂљР С‘Р Р…Р С–');
            return;
        }
        const doctorId = reportBooking?.doctorId || reportBooking?.doctor?.id || userData?.id;
        if (!doctorId) {
            toast.error(t('doctor_not_found') || 'Р РЃР С‘РЎвЂћР С•Р С”Р С•РЎР‚ РЎвЂљР С•Р С—Р С‘Р В»Р СР В°Р Т‘Р С‘', {
                position: 'top-center',
                autoClose: 2000,
            });
            return;
        }
        try {
            setSavingTemplate(true);
            const response = await api.post('/api/medical-report-template/save', {
                doctorId,
                templateName: name,
                content: reportContent || '',
            });
            if (response.data?.resultCode === 0) {
                toast.success(t('template_saved') || 'Р РЃР В°Р В±Р В»Р С•Р Р… РЎРѓР В°РўвЂєР В»Р В°Р Р…Р Т‘Р С‘', {
                    position: 'top-center',
                    autoClose: 2000,
                });
                setTemplateDialogOpen(false);
                setTemplateNameError('');
                if (doctorId) {
                    fetchTemplates(doctorId);
                }
            } else {
                toast.error(response.data?.resultNote || t('template_save_error') || 'Shablon saqlashda xatolik', {
                    position: 'top-center',
                    autoClose: 2000,
                });
            }
        } catch (error) {
            console.error('Error saving template:', error);
            toast.error(t('template_save_error') || 'Р РЃР В°Р В±Р В»Р С•Р Р… РЎРѓР В°РўвЂєР В»Р В°РЎв‚¬Р Т‘Р В° РЎвЂ¦Р В°РЎвЂљР С•Р В»Р С‘Р С”', {
                position: 'top-center',
                autoClose: 2000,
            });
        } finally {
            setSavingTemplate(false);
        }
    };

    const handleConfirmDeleteTemplate = async () => {
        if (!templateToDelete) return;
        try {
            setDeletingTemplate(true);
            const response = await api.delete(`/api/medical-report-template/${templateToDelete.id}`);
            if (response.data?.resultCode === 0) {
                toast.success(t('template_deleted_success') || 'Р РЃР В°Р В±Р В»Р С•Р Р… РЎС›РЎвЂЎР С‘РЎР‚Р С‘Р В»Р Т‘Р С‘', {
                    position: 'top-center',
                    autoClose: 2000,
                });
                setTemplateDeleteDialogOpen(false);
                setTemplateToDelete(null);
                // Refresh template list
                const doctorId = reportBooking?.doctorId || reportBooking?.doctor?.id || userData?.id;
                if (doctorId) {
                    fetchTemplates(doctorId);
                }
                // Clear active template if it was the deleted one
                if (selectedTemplate?.id === templateToDelete.id) {
                    setSelectedTemplate(null);
                }
            } else {
                toast.error(response.data?.resultNote || t('error_occurred') || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error deleting template:', error);
            toast.error(t('error_occurred') || 'Р ТђР В°РЎвЂљР С•Р В»Р С‘Р С” РЎР‹Р В· Р В±Р ВµРЎР‚Р Т‘Р С‘');
        } finally {
            setDeletingTemplate(false);
        }
    };

    const handleOpenDeleteConfirm = (event, template) => {
        event.stopPropagation();
        setTemplateToDelete(template);
        setTemplateDeleteDialogOpen(true);
    };

    const handleCloseDeleteTemplateDialog = () => {
        if (deletingTemplate) return;
        setTemplateDeleteDialogOpen(false);
        setTemplateToDelete(null);
    };

    const joditConfig = useMemo(() => ({
        readonly: isReadOnly,
        placeholder: t('start_typing') || 'Yozishni boshlang...',
        height: '100%',
        minHeight: '70vh',
        toolbarAdaptive: false,
        buttons: [
            'source', '|',
            'bold', 'italic', 'underline', 'strikethrough', '|',
            'ul', 'ol', '|',
            'outdent', 'indent', '|',
            'font', 'fontsize', 'brush', 'paragraph', '|',
            'image', 'table', 'link', '|',
            'align', 'undo', 'redo', '|',
            'hr', 'eraser', 'fullsize',
        ],
        uploader: {
            insertImageAsBase64URI: true
        },
        theme: isDark ? 'dark' : 'default',
    }), [isReadOnly, t, isDark]);

    const escapeHtml = (value) => {
        return value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    };

    const plainTextToHtml = (text) => {
        if (!text) return '';
        return text
            .split(/\n{2,}/)
            .map((paragraph) => {
                const safe = escapeHtml(paragraph).replace(/\n/g, '<br/>');
                return `<p>${safe}</p>`;
            })
            .join('');
    };

    // A4 sahifaga sig'adigan hajm: paragraf chegarasida bo'linadi, matn kesilmasin (Word kabi)
    // Footer dan 30Р Р†Р вЂљРІР‚Сљ40px qolganda keyingi sahifa Р Р†Р вЂљРІР‚Сњ maxBlocks/maxChars shunga mos (footerga yopishmasin)


    const handleSaveReport = async () => {
        if (!reportBooking) return;
        if (isReadOnly) {
            toast.info(t('read_only') || 'Faqat korish rejimi');
            return;
        }
        if (leftEditorMode === 'onlyoffice' && onlyOfficeDirty) {
            toast.warning('Avval ONLYOFFICE dan yangilash ni bosing', {
                position: 'top-right',
                autoClose: 2500,
            });
            return;
        }

        setSavingReport(true);
        try {
            const requestData = {
                id: medicalReportId,
                patientId: reportBooking.patient?.id || reportBooking.patientId,
                doctorId: userData?.id,
                bookingId: reportBooking.id,
                content: reportContent || '',
                isCompleted: true,
            };

            const response = await api.post('/api/medical-report/save', requestData);
            if (response.data.resultCode === 0) {
                const savedData = response.data.data;
                if (savedData?.id) {
                    setMedicalReportId(savedData.id);
                }
                toast.success(t('saved') || t('save_success') || 'Malumotlar saqlandi', {
                    position: 'top-right',
                    autoClose: 2000,
                });
            } else {
                toast.error(response.data.resultNote || t('error_occurred') || 'Xatolik yuz berdi', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        } catch (error) {
            console.error('Error saving medical report:', error);
            toast.error(t('error_occurred') || 'Xulosa saqlashda xatolik', {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setSavingReport(false);
        }
    };

    const handleWordUploadClick = () => {
        if (wordInputRef.current) {
            wordInputRef.current.value = '';
            wordInputRef.current.click();
        }
    };

    const uploadToOnlyOffice = useCallback(async (file) => {
        if (!ONLYOFFICE_DOCS_SERVER_URL) return null;
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post('/api/onlyoffice/upload', formData);
        if (response?.data?.resultCode !== 0) {
            throw new Error(response?.data?.resultNote || 'ONLYOFFICE upload error');
        }

        return response.data?.data || null;
    }, []);

    const syncOnlyOfficeToPreview = useCallback(async () => {
        if (!onlyOfficeDoc?.docId) {
            toast.info('Avval .docx fayl yuklang', {
                position: 'top-right',
                autoClose: 2000,
            });
            return;
        }

        setOnlyOfficeSyncing(true);
        try {
            const response = await api.get(`/api/onlyoffice/file/${onlyOfficeDoc.docId}`, {
                responseType: 'arraybuffer',
            });
            const result = await mammoth.convertToHtml({ arrayBuffer: response.data });
            setReportContent(result?.value || '');
            setSelectedTemplate(null);
            setOnlyOfficeDirty(false);
            toast.success('ONLYOFFICE matni previewga yangilandi', {
                position: 'top-right',
                autoClose: 2000,
            });
        } catch (error) {
            console.error('Error syncing ONLYOFFICE content:', error);
            toast.error('ONLYOFFICE dan matn olishda xatolik', {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setOnlyOfficeSyncing(false);
        }
    }, [onlyOfficeDoc?.docId]);

    const handleWordFileChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!file.name.toLowerCase().endsWith('.docx')) {
            toast.error('Faqat .docx fayllar qoР Р†Р вЂљР’Вllab-quvvatlanadi', {
                position: 'top-right',
                autoClose: 3000,
            });
            return;
        }
        try {
            if (ONLYOFFICE_DOCS_SERVER_URL) {
                setOnlyOfficeUploading(true);
                try {
                    const onlyOfficeData = await uploadToOnlyOffice(file);
                    if (onlyOfficeData) {
                        setOnlyOfficeDoc(onlyOfficeData);
                        setOnlyOfficeDirty(false);
                        setLeftEditorMode('onlyoffice');
                    }
                } catch (uploadError) {
                    console.error('Error uploading file to ONLYOFFICE:', uploadError);
                    toast.error('ONLYOFFICE serverga yuklashda xatolik', {
                        position: 'top-right',
                        autoClose: 3000,
                    });
                } finally {
                    setOnlyOfficeUploading(false);
                }
            }

            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.convertToHtml({ arrayBuffer });
            const htmlContent = result.value || '';
            setReportContent(htmlContent);
            setSelectedTemplate(null);
            toast.success(t('word_text_loaded') || 'Word Р СР В°РЎвЂљР Р…Р С‘ РЎР‹Р С”Р В»Р В°Р Р…Р Т‘Р С‘', {
                position: 'top-right',
                autoClose: 2000,
            });
        } catch (error) {
            console.error('Error importing word file:', error);
            toast.error(t('word_file_load_error') || 'Word РЎвЂћР В°Р в„–Р В»Р С‘Р Р…Р С‘ РЎР‹Р С”Р В»Р В°РЎв‚¬Р Т‘Р В° РЎвЂ¦Р В°РЎвЂљР С•Р В»Р С‘Р С”', {
                position: 'top-right',
                autoClose: 3000,
            });
        }
    };

    // PDF sahifalarini bo'lish logikasi
    useEffect(() => {
        if (!reportContent) {
            setPreviewPages([]);
            return;
        }

        const splitContent = async () => {
            // Vaqtinchalik o'lchov konteyneri yaratish
            const measureContainer = document.createElement('div');
            measureContainer.style.width = '210mm'; // A4 width
            measureContainer.style.visibility = 'hidden';
            measureContainer.style.position = 'absolute';
            measureContainer.style.left = '-9999px';
            measureContainer.style.top = '0';
            measureContainer.style.background = 'white';
            measureContainer.style.fontFamily = 'Times New Roman, serif';
            measureContainer.style.fontSize = '12px';
            measureContainer.style.lineHeight = '1.5';
            measureContainer.style.padding = '20mm'; // Page padding
            measureContainer.style.boxSizing = 'border-box';

            // Quill content style larni qo'llash
            const style = document.createElement('style');
            style.textContent = `
                .measure-content p { margin: 0 0 1.5mm 0; }
                .measure-content table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
                .measure-content td, .measure-content th { border: 1px solid #000; padding: 4px 8px; }
                .measure-content img { max-width: 100%; height: auto; }
                .measure-content .ql-align-center { text-align: center; }
                .measure-content .ql-align-right { text-align: right; }
                .measure-content .ql-align-justify { text-align: justify; }
            `;
            measureContainer.appendChild(style);

            // Contentni parse qilish
            const contentWrapper = document.createElement('div');
            contentWrapper.className = 'measure-content';
            contentWrapper.innerHTML = reportContent;
            measureContainer.appendChild(contentWrapper);

            document.body.appendChild(measureContainer);

            // Images yuklanishini kutish
            const images = measureContainer.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            }));

            const pages = [];
            let currentPageContent = document.createElement('div');
            // A4 balandligi 297mm. Padding 20mm tepa/past, footer ~40px. 
            // Pixels: 297mm * 3.78 ~= 1122px. 
            // Header height logic handled separately in render, but for splitting we need only content space.
            // Page 1 space: 1122 - 75(top) - 75(bottom) - 150(header) = ~820px
            // Page N space: 1122 - 75(top) - 75(bottom) = ~970px

            const MAX_HEIGHT_PAGE_1 = 800; // pixels safe limit
            const MAX_HEIGHT_PAGE_N = 950; // pixels safe limit

            let currentMaxHeight = MAX_HEIGHT_PAGE_1;

            // Child node larni aylanib chiqamiz
            const childNodes = Array.from(contentWrapper.childNodes);

            for (let i = 0; i < childNodes.length; i++) {
                const node = childNodes[i];
                const nodeClone = node.cloneNode(true);

                // Elementni vaqtincha qo'shib balandligini o'lchash
                currentPageContent.appendChild(nodeClone);

                // Measure current page height
                const pageWrapper = document.createElement('div');
                pageWrapper.className = 'measure-content';
                pageWrapper.appendChild(currentPageContent.cloneNode(true));
                measureContainer.innerHTML = ''; // Clear container
                measureContainer.appendChild(style.cloneNode(true));
                measureContainer.appendChild(pageWrapper);

                const height = pageWrapper.offsetHeight;

                if (height > currentMaxHeight && currentPageContent.childNodes.length > 1) {
                    // Agar sig'masa, oxirgi elementni olib tashlaymiz
                    currentPageContent.removeChild(currentPageContent.lastChild);
                    pages.push(currentPageContent.innerHTML);

                    // Yangi sahifa
                    currentMaxHeight = MAX_HEIGHT_PAGE_N;
                    currentPageContent = document.createElement('div');
                    currentPageContent.appendChild(node.cloneNode(true));
                } else if (height > currentMaxHeight && currentPageContent.childNodes.length === 1) {
                    // Agar bitta elementning o'zi sig'masa, baribir qo'shamiz (overflow bo'lsa ham)
                    pages.push(currentPageContent.innerHTML);
                    currentMaxHeight = MAX_HEIGHT_PAGE_N;
                    currentPageContent = document.createElement('div');
                }
            }

            if (currentPageContent.childNodes.length > 0) {
                pages.push(currentPageContent.innerHTML);
            }

            setPreviewPages(pages);

            if (measureContainer.parentNode) {
                measureContainer.parentNode.removeChild(measureContainer);
            }
        };

        const timeoutId = setTimeout(splitContent, 100);
        return () => clearTimeout(timeoutId);
    }, [reportContent]);

    const handleExportExcel = async () => {
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet(t('patients') || 'Р вЂР ВµР СР С•РЎР‚Р В»Р В°РЎР‚');

            // Columns definition
            worksheet.columns = [
                { header: t('patient') || 'Р вЂР ВµР СР С•РЎР‚', key: 'patientName', width: 30 },
                { header: t('phone') || 'Р СћР ВµР В»Р ВµРЎвЂћР С•Р Р…', key: 'patientPhone', width: 20 },
                { header: t('doctor') || 'Р РЃР С‘РЎвЂћР С•Р С”Р С•РЎР‚', key: 'doctorName', width: 30 },
                { header: t('service') || 'Р ТђР С‘Р В·Р СР В°РЎвЂљ', key: 'service', width: 25 },
                { header: t('visit_date') || 'Р СћР В°РЎв‚¬РЎР‚Р С‘РЎвЂћ РЎРѓР В°Р Р…Р В°РЎРѓР С‘', key: 'visitDate', width: 15 },
                { header: t('visit_time') || 'Р СћР В°РЎв‚¬РЎР‚Р С‘РЎвЂћ Р Р†Р В°РўвЂєРЎвЂљР С‘', key: 'visitTime', width: 15 },
                { header: t('payment_status') || 'Р СћРЎС›Р В»Р С•Р Р† РўС–Р С•Р В»Р В°РЎвЂљР С‘', key: 'paymentStatus', width: 20 },
                { header: t('status') || 'РўР†Р С•Р В»Р В°РЎвЂљ', key: 'status', width: 20 },
            ];

            // Style header
            const headerRow = worksheet.getRow(1);
            headerRow.font = { bold: true };
            headerRow.eachCell((cell) => {
                cell.alignment = { vertical: 'middle', horizontal: 'center' };
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFE0E0E0' }
                };
            });

            // Add data
            filteredBookings.forEach(booking => {
                const patient = booking.patient || {};
                const bookingDoctorId = booking.doctorId || booking.doctor?.id;
                const doctorName = getDoctorName(bookingDoctorId);

                worksheet.addRow({
                    patientName: getPatientFullName(booking),
                    patientPhone: patient.phone || patient.phone1 || '-',
                    doctorName: doctorName,
                    service: getLowCategoryName(booking),
                    visitDate: formatDate(booking.startTime),
                    visitTime: booking.startTime ? new Date(booking.startTime).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }) : '-',
                    paymentStatus: getPaymentStatusText(booking.statusPayment),
                    status: getStatusText(booking.status),
                });
            });

            // Generate buffer
            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

            // Trigger download
            const url = window.URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = `${t('patients') || 'Р вЂР ВµР СР С•РЎР‚Р В»Р В°РЎР‚'}_${t('booking_list') || 'РЎР‚РЎС›Р в„–РЎвЂ¦Р В°РЎвЂљР С‘'}_${new Date().toISOString().slice(0, 10)}.xlsx`;
            anchor.click();
            window.URL.revokeObjectURL(url);

            toast.success(t('excel_file_success') || 'Excel РЎвЂћР В°Р в„–Р В» Р СРЎС“Р Р†Р В°РЎвЂћРЎвЂћР В°РўвЂєР С‘РЎРЏРЎвЂљР В»Р С‘ РЎР‹Р С”Р В»Р В°Р Р…Р Т‘Р С‘');
        } catch (error) {
            console.error('Excel export error:', error);
            toast.error(t('excel_file_error') || 'Excel РЎвЂћР В°Р в„–Р В» РЎР‹Р С”Р В»Р В°РЎв‚¬Р Т‘Р В° РЎвЂ¦Р В°РЎвЂљР С•Р В»Р С‘Р С” РЎР‹Р В· Р В±Р ВµРЎР‚Р Т‘Р С‘');
        }
    };

    const handleExportPdf = async () => {
        setIsPdfLoading(true);
        const pageCount = previewPages.length;
        if (pageCount === 0) {
            toast.error(t('pdf_page_not_found') || 'PDF РЎвЂљР В°Р в„–РЎвЂРЎР‚Р В»Р В°РЎв‚¬ РЎС“РЎвЂЎРЎС“Р Р… РЎРѓР В°РўС–Р С‘РЎвЂћР В° РЎвЂљР С•Р С—Р С‘Р В»Р СР В°Р Т‘Р С‘', {
                position: 'top-right',
                autoClose: 3000,
            });
            setIsPdfLoading(false);
            return;
        }
        try {
            const patient = reportBooking?.patient || {};
            const lastName = (patient.lastname || '').trim();
            const firstName = (patient.firstname || '').trim();
            const middleName = (patient.middlename || '').trim();
            const initials = [];
            if (firstName) initials.push(firstName[0].toUpperCase());
            if (middleName) initials.push(middleName[0].toUpperCase());
            let fileBase = lastName ? lastName.replace(/\s+/g, '_') : (t('dp_report_default_name') || 'Р ТђРЎС“Р В»Р С•РЎРѓР В°');
            if (initials.length) {
                fileBase = `${fileBase}_${initials.join('_')}`;
            }
            const safeFileBase = fileBase.replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, '_');

            // Ko'rinadigan vaqtinchalik konteyner Р Р†Р вЂљРІР‚Сњ previewdagidek alignment va yuqori sifat
            const tempContainer = document.createElement('div');
            tempContainer.id = 'pdf-export-temp';
            tempContainer.style.cssText = 'position:absolute;left:-9999px;top:0;z-index:99999;background:#fff;visibility:visible;width:210mm;pointer-events:none;';
            const styleEl = document.createElement('style');
            styleEl.textContent = `
                #pdf-export-temp .ql-align-center { text-align: center !important; }
                #pdf-export-temp .ql-align-right { text-align: right !important; }
                #pdf-export-temp .ql-align-justify { text-align: justify !important; }
                #pdf-export-temp [data-content-block] { width: 100%; box-sizing: border-box; }
                #pdf-export-temp figure.table { width: 100% !important; margin: 0 !important; }
                #pdf-export-temp table { width: 100% !important; border-collapse: collapse !important; border: 1px solid #000 !important; }
                #pdf-export-temp td, #pdf-export-temp th { border: 1px solid #000 !important; padding: 4px 8px !important; }
            `;
            tempContainer.appendChild(styleEl);
            for (let i = 0; i < pageCount; i += 1) {
                const pageEl = previewPageRefs.current[i];
                let pageNode;
                if (pageEl) {
                    pageNode = pageEl.cloneNode(true);
                    pageNode.style.boxShadow = 'none';
                    pageNode.style.margin = '0';
                } else {
                    pageNode = document.createElement('div');
                    pageNode.style.cssText = 'width:210mm;min-height:297mm;margin:0 auto;padding:20mm;padding-bottom:calc(20mm + 40px);box-sizing:border-box;background:white;font-family:Times New Roman,serif;font-size:12px;line-height:1.5;';
                    pageNode.innerHTML = previewPages[i] || '';
                }
                tempContainer.appendChild(pageNode);
            }
            document.body.appendChild(tempContainer);

            // Ensure all images (logo, QR, etc.) are loaded before capturing
            const images = tempContainer.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            }));

            const pdf = new jsPDF({
                orientation: 'p',
                unit: 'mm',
                format: 'a4',
                compress: true
            });

            // 4 bet ~7Р Р†Р вЂљРІР‚Сљ8 MB: scale 2 + JPEG 0.92 Р Р†Р вЂљРІР‚Сњ yaxshi sifat, maqbul hajm
            const scale = 2;
            const jpegQuality = 0.92;
            let pageIndex = 0;
            for (let i = 0; i < tempContainer.children.length; i += 1) {
                if (tempContainer.children[i].tagName === 'STYLE') continue;
                const pageNode = tempContainer.children[i];
                const canvas = await html2canvas(pageNode, {
                    scale,
                    useCORS: true,
                    allowTaint: true,
                    backgroundColor: '#ffffff',
                    display: 'block', // Ensure visible for capturing
                    logging: false,
                    imageTimeout: 0,
                });
                const imgData = canvas.toDataURL('image/jpeg', jpegQuality);
                // Calculate height to maintain aspect ratio (prevent stretching)
                const imgWidth = canvas.width;
                const imgHeight = canvas.height;
                const pdfHeight = (imgHeight * 210) / imgWidth;

                if (pageIndex > 0) {
                    pdf.addPage();
                }
                pdf.addImage(imgData, 'JPEG', 0, 0, 210, pdfHeight, undefined, 'FAST');
                pageIndex += 1;
            }

            if (tempContainer.parentNode) {
                tempContainer.parentNode.removeChild(tempContainer);
            }
            pdf.save(`${safeFileBase}.pdf`);
        } catch (error) {
            console.error('Error exporting PDF:', error);
            toast.error(t('pdf_generation_error') || 'PDF РЎРЏРЎР‚Р В°РЎвЂљР С‘РЎв‚¬Р Т‘Р В° РЎвЂ¦Р В°РЎвЂљР С•Р В»Р С‘Р С”', {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setIsPdfLoading(false);
        }
    };

    const handlePrint = async () => {
        const pageCount = previewPages.length;
        if (pageCount === 0) {
            toast.error(t('print_page_not_found') || 'Р В§Р С•Р С— РЎРЊРЎвЂљР С‘РЎв‚¬ РЎС“РЎвЂЎРЎС“Р Р… РЎРѓР В°РўС–Р С‘РЎвЂћР В° РЎвЂљР С•Р С—Р С‘Р В»Р СР В°Р Т‘Р С‘', {
                position: 'top-right',
                autoClose: 3000,
            });
            return;
        }

        const doPrint = async () => {
            const printContainer = document.createElement('div');
            printContainer.id = 'print-container';
            printContainer.style.position = 'absolute';
            printContainer.style.left = '-9999px';
            printContainer.style.top = '0';
            printContainer.style.width = '210mm';
            printContainer.style.visibility = 'hidden';

            // Barcha sahifalarni ref yoki fallback orqali qo'shish Р Р†Р вЂљРІР‚Сњ previewdagi barcha sahifalar chop etiladi
            for (let i = 0; i < pageCount; i += 1) {
                const pageEl = previewPageRefs.current[i];
                let pageNode;
                if (pageEl) {
                    pageNode = pageEl.cloneNode(true);
                    pageNode.style.boxShadow = 'none';
                    pageNode.style.margin = '0';
                    pageNode.style.marginBottom = '0';
                    const contentBox = pageNode.querySelector('[data-content-block]');
                    if (contentBox) contentBox.style.paddingBottom = '40px';
                } else {
                    pageNode = document.createElement('div');
                    pageNode.className = 'print-page-fallback';
                    pageNode.style.cssText = 'width:210mm;min-height:297mm;margin:0 auto;padding:20mm;padding-bottom:calc(20mm + 40px);box-sizing:border-box;background:white;font-family:Times New Roman,serif;font-size:12px;line-height:1.5;';
                    pageNode.innerHTML = previewPages[i] || '';
                }
                printContainer.appendChild(pageNode);
            }

            document.body.appendChild(printContainer);

            // Ensure all images are loaded before printing
            const images = printContainer.getElementsByTagName('img');
            await Promise.all(Array.from(images).map(img => {
                if (img.complete) return Promise.resolve();
                return new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
            }));

            const printStyle = document.createElement('style');
            printStyle.id = 'print-styles-doctor-patients';
            printStyle.textContent = `
                @media print {
                    @page { size: A4 portrait; margin: 10mm 0; }
                    html, body {
                        height: auto !important;
                        overflow: visible !important;
                        width: 100% !important;
                        background: #fff !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    #root, .MuiDrawer-root, .MuiDialog-root, .MuiBackdrop-root { display: none !important; }
                    #print-container {
                        display: block !important; position: static !important; width: 100% !important;
                        height: auto !important; margin: 0 !important; padding: 0 !important; visibility: visible !important;
                        left: 0 !important; top: 0 !important;
                    }
                    #print-container * { visibility: visible !important; }
                    #print-container > * {
                        width: 210mm !important; min-height: 297mm !important; margin: 0 auto !important;
                        padding: 20mm !important; padding-bottom: 45mm !important;
                        box-shadow: none !important; display: block !important;
                        page-break-after: always !important; background: white !important; box-sizing: border-box !important;
                    }
                    #print-container > *:last-child { page-break-after: auto !important; }
                    #print-container p { margin: 0 0 1.5mm 0 !important; line-height: 1.5 !important; }
                    #print-container [data-content-block] { padding-bottom: 40px !important; }
                    #print-container figure.table { width: 100% !important; margin: 0 !important; }
                    #print-container table { width: 100% !important; border-collapse: collapse !important; border: 1px solid #000 !important; margin-bottom: 10px !important; }
                    #print-container th, #print-container td { border: 1px solid #000 !important; padding: 4px 8px !important; }
                    .print-page-fallback { page-break-after: always !important; }
                    .print-page-fallback p { margin: 0 0 1.5mm 0 !important; line-height: 1.5 !important; }
                    .print-page-fallback:last-child { page-break-after: auto !important; }
                }
            `;
            document.head.appendChild(printStyle);

            window.print();

            const cleanup = () => {
                if (printContainer?.parentNode) printContainer.parentNode.removeChild(printContainer);
                const style = document.getElementById('print-styles-doctor-patients');
                if (style?.parentNode) style.parentNode.removeChild(style);
            };
            setTimeout(cleanup, 1000);
            window.addEventListener('afterprint', cleanup, { once: true });
        };

        // Ref'lar yangilanishi uchun qisqa kechikish, keyin barcha sahifalarni chop etish
        requestAnimationFrame(() => { requestAnimationFrame(doPrint); });
    };

    return (
        <ModernLayout
            user={userData}
            activeItem={activeItem}
            onMenuItemClick={handleMenuItemClick}
            title={t('patients') || 'Р вЂР ВµР СР С•РЎР‚Р В»Р В°РЎР‚'}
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
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    position: 'relative',
                }}
            >
                {/* Tabs for Admin/Superadmin - Only show if user is admin/superadmin */}
                {(userData?.userType?.toLowerCase() === 'admin' || userData?.userType?.toLowerCase() === 'superadmin' ||
                    userData?.user_type?.toLowerCase() === 'admin' || userData?.user_type?.toLowerCase() === 'superadmin') && (
                        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                            <Tabs value={activeTab} onChange={(e, val) => setActiveTab(val)} aria-label="patient tabs">
                                <Tab label={t('all') || 'Р вЂР В°РЎР‚РЎвЂЎР В°РЎРѓР С‘'} />
                                <Tab label={t('dp_tab_services_in_progress') || 'Р ТђР С‘Р В·Р СР В°РЎвЂљ Р С”РЎС›РЎР‚РЎРѓР В°РЎвЂљР С‘Р В»Р В°РЎвЂРЎвЂљР С–Р В°Р Р…Р В»Р В°РЎР‚'} />
                            </Tabs>
                        </Box>
                    )}

                {/* Filters */}
                <Box sx={{ display: 'flex', gap: 2.5, mb: 3, flexWrap: 'wrap', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                    {/* Left side - 3 Select inputs and date filters */}
                    <Box sx={{ display: 'flex', gap: 2, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                        {/* Date Filters - Visible to all */}
                        <TextField
                            type="date"
                            label={t('from_date') || 'Р вЂќР В°Р Р…'}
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
                            label={t('to_date') || 'Р вЂњР В°РЎвЂЎР В°'}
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

                        <FormControl size="small" sx={{ minWidth: 150, flexShrink: 0 }}>
                            <InputLabel sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}>
                                {t('status') || 'РўР†Р С•Р В»Р В°РЎвЂљ'}
                            </InputLabel>
                            <Select
                                value={statusFilter}
                                label={t('status') || 'РўР†Р С•Р В»Р В°РЎвЂљ'}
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
                                <MenuItem value="all">{t('all') || 'Р вЂР В°РЎР‚РЎвЂЎР В°РЎРѓР С‘'}</MenuItem>
                                <MenuItem value="0">{t('booking_status_created')}</MenuItem>
                                <MenuItem value="1">{t('booking_status_completed')}</MenuItem>
                                <MenuItem value="2">{t('booking_status_cancelled')}</MenuItem>
                                <MenuItem value="3">{t('booking_status_arrived')}</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl size="small" sx={{ minWidth: 180, flexShrink: 0 }}>
                            <InputLabel sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}>
                                {t('payment_status') || 'Р СћРЎС›Р В»Р С•Р Р† РўС–Р С•Р В»Р В°РЎвЂљР С‘'}
                            </InputLabel>
                            <Select
                                value={paymentFilter}
                                label={t('payment_status') || 'Р СћРЎС›Р В»Р С•Р Р† РўС–Р С•Р В»Р В°РЎвЂљР С‘'}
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
                                <MenuItem value="all">{t('all') || 'Р вЂР В°РЎР‚РЎвЂЎР В°РЎРѓР С‘'}</MenuItem>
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
                                        return name || (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С');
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
                                            label={t('doctor') || 'Р РЃР С‘РЎвЂћР С•Р С”Р С•РЎР‚'}
                                            placeholder={t('select_doctor') || 'Р РЃР С‘РЎвЂћР С•Р С”Р С•РЎР‚Р Р…Р С‘ РЎвЂљР В°Р Р…Р В»Р В°Р Р…Р С–'}
                                        />
                                    )}
                                    renderOption={(props, option) => (
                                        <Box component="li" {...props}>
                                            <Typography variant="body2">
                                                {[option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || (t('dp_unknown') || t('unknown') || 'Р СњР С•Р СР В°РЎР‰Р В»РЎС“Р С')}
                                            </Typography>
                                        </Box>
                                    )}
                                    isOptionEqualToValue={(option, value) => option.id === value?.id}
                                    noOptionsText={t('no_doctors_found') || 'Р РЃР С‘РЎвЂћР С•Р С”Р С•РЎР‚Р В»Р В°РЎР‚ РЎвЂљР С•Р С—Р С‘Р В»Р СР В°Р Т‘Р С‘'}
                                />
                            )}
                    </Box>

                    {/* Right side - Search and Export */}
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Button
                            variant="outlined"
                            startIcon={<DownloadIcon />}
                            onClick={handleExportExcel}
                            sx={{
                                height: 40,
                                whiteSpace: 'nowrap',
                                backgroundColor: isDark
                                    ? hexToRgba(theme.colors.primary, 0.05)
                                    : 'rgba(255, 255, 255, 0.9)',
                                border: isDark
                                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                    : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                color: isDark ? '#ffffff' : theme.colors.primary,
                                '&:hover': {
                                    borderColor: theme.colors.primary,
                                    backgroundColor: hexToRgba(theme.colors.primary, 0.1),
                                }
                            }}
                        >
                            {t('export_excel') || 'Excel'}
                        </Button>
                        <TextField
                            placeholder={t('search') || 'РўС™Р С‘Р Т‘Р С‘РЎР‚Р С‘РЎв‚¬...'}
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
                            {t('booking_no_data') || 'Р СљР В°РЎР‰Р В»РЎС“Р СР С•РЎвЂљ РЎвЂљР С•Р С—Р С‘Р В»Р СР В°Р Т‘Р С‘'}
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
                            apiRef={apiRef}
                            rows={filteredBookings}
                            columns={columns.filter(col => {
                                // Hide column if hide function returns true
                                if (col.hide && typeof col.hide === 'function') {
                                    return !col.hide();
                                }
                                return true;
                            })}
                            pagination
                            slots={{
                                pagination: CustomPagination,
                            }}
                            paginationModel={paginationModel}
                            onPaginationModelChange={setPaginationModel}
                            pageSizeOptions={[5, 10, 25, 50, 100]}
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
                    {t('confirm_arrival') || 'Р СћР В°РЎРѓР Т‘Р С‘РўвЂєР В»Р В°РЎв‚¬'}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{
                        color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                    }}>
                        {selectedBooking && (
                            <>
                                <strong>{getPatientFullNameForDialog(selectedBooking)}</strong> {t('patient_arrival_confirm_text') || 'Р В±Р ВµР СР С•РЎР‚ Р ВµРЎвЂљР С‘Р В± Р С”Р ВµР В»Р С–Р В°Р Р…Р В»Р С‘Р С–Р С‘ РЎвЂљР В°РЎРѓР Т‘Р С‘РўвЂєР В»Р В°Р в„–РЎРѓР С‘Р В·Р СР С‘?'}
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
                        {t('cancel') || 'Р вЂР ВµР С”Р С•РЎР‚ РўвЂєР С‘Р В»Р С‘РЎв‚¬'}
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
                        {t('yes') || 'РўР†Р В°'}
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
                        width: '90vw',
                        maxWidth: '90vw',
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
                            p: 2,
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
                            {reportBooking ? getPatientFullNameForDialog(reportBooking) : t('patient') || 'Р вЂР ВµР СР С•РЎР‚'}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                            {((userData?.userType || userData?.user_type)?.toLowerCase() === 'doctor') && (
                                <>
                                    <Autocomplete
                                        value={selectedTemplate}
                                        onChange={(event, newValue) => {
                                            setSelectedTemplate(newValue);
                                            if (newValue?.content) {
                                                setReportContent(newValue.content);
                                            }
                                        }}
                                        options={templates}
                                        loading={templatesLoading}
                                        getOptionLabel={(option) => option?.templateName || ''}
                                        isOptionEqualToValue={(option, value) => option?.id === value?.id}
                                        sx={{
                                            minWidth: 440,
                                            '& .MuiInputBase-root': {
                                                backgroundColor: '#ffffff',
                                            },
                                        }}
                                        renderOption={(props, option) => {
                                            const { key, ...otherProps } = props;
                                            return (
                                                <li
                                                    {...otherProps}
                                                    key={option.id}
                                                    onMouseEnter={() => {
                                                        setTemplatePreviewOpenId(option.id);
                                                        fetchTemplatePreview(option.id);
                                                    }}
                                                    onMouseLeave={() => {
                                                        setTemplatePreviewOpenId((prev) => (prev === option.id ? null : prev));
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                                                        <Tooltip
                                                            placement="right"
                                                            open={templatePreviewOpenId === option.id}
                                                            disableHoverListener
                                                            disableFocusListener
                                                            disableTouchListener
                                                            title={
                                                                <Paper
                                                                    sx={{
                                                                        p: 2,
                                                                        maxHeight: 640,
                                                                        width: 720,
                                                                        overflowY: 'auto',
                                                                        backgroundColor: '#ffffff',
                                                                        color: '#1a1a1a',
                                                                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                                                        borderRadius: 2,
                                                                    }}
                                                                >
                                                                    <Typography
                                                                        variant="subtitle2"
                                                                        sx={{ mb: 1, fontWeight: 600 }}
                                                                    >
                                                                        {option.templateName}
                                                                    </Typography>
                                                                    {templatePreviewLoadingId === option.id && !templatePreviewCache[option.id] ? (
                                                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                                            <Skeleton variant="text" height={28} width="80%" />
                                                                            <Skeleton variant="text" height={20} width="100%" />
                                                                            <Skeleton variant="text" height={20} width="92%" />
                                                                            <Skeleton variant="text" height={20} width="95%" />
                                                                            <Skeleton variant="text" height={20} width="90%" />
                                                                            <Skeleton variant="text" height={20} width="85%" />
                                                                            <Skeleton variant="text" height={20} width="88%" />
                                                                            <Skeleton variant="text" height={20} width="75%" />
                                                                        </Box>
                                                                    ) : (
                                                                        <Box
                                                                            sx={{
                                                                                fontSize: '0.875rem',
                                                                                lineHeight: 1.5,
                                                                            }}
                                                                            dangerouslySetInnerHTML={{
                                                                                __html: templatePreviewCache[option.id]
                                                                                    || option.content
                                                                                    || (t('template_no_content') || 'Matn yoР Р†Р вЂљР’Вq'),
                                                                            }}
                                                                        />
                                                                    )}
                                                                </Paper>
                                                            }
                                                            componentsProps={{
                                                                tooltip: {
                                                                    sx: {
                                                                        backgroundColor: 'transparent',
                                                                        padding: 0,
                                                                        maxWidth: 'none',
                                                                    },
                                                                },
                                                            }}
                                                            slotProps={{
                                                                popper: {
                                                                    modifiers: [
                                                                        {
                                                                            name: 'offset',
                                                                            options: {
                                                                                offset: [0, 20],
                                                                            },
                                                                        },
                                                                    ],
                                                                },
                                                            }}
                                                        >
                                                            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
                                                                <Typography variant="body2">
                                                                    {option.templateName}
                                                                </Typography>
                                                            </Box>
                                                        </Tooltip>
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={(e) => handleOpenDeleteConfirm(e, option)}
                                                            sx={{
                                                                ml: 1,
                                                                padding: '2px',
                                                                '&:hover': {
                                                                    backgroundColor: 'rgba(211, 47, 47, 0.1)',
                                                                }
                                                            }}
                                                        >
                                                            <CloseIcon fontSize="small" sx={{ fontSize: '1.1rem' }} />
                                                        </IconButton>
                                                    </Box>
                                                </li>
                                            );
                                        }}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label={t('template_examples') || 'Р СњР В°Р СРЎС“Р Р…Р В°Р В»Р В°РЎР‚'}
                                                placeholder={t('template_examples_placeholder') || 'Р СњР В°Р СРЎС“Р Р…Р В°Р В»Р В°РЎР‚ РЎР‚РЎС›Р в„–РЎвЂ¦Р В°РЎвЂљР С‘'}
                                                size="small"
                                            />
                                        )}
                                    />
                                    <Button
                                        variant="outlined"
                                        onClick={handleOpenTemplateDialog}
                                        disabled={isReadOnly || savingReport}
                                        sx={{
                                            borderRadius: '8px',
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            px: 2,
                                        }}
                                    >
                                        {t('save_as_template') || 'Р РЃР В°Р В±Р В»Р С•Р Р… РЎРѓР С‘РЎвЂћР В°РЎвЂљР С‘Р Т‘Р В° РЎРѓР В°РўвЂєР В»Р В°РЎв‚¬'}
                                    </Button>
                                    <Button
                                        variant="contained"
                                        startIcon={<SaveIcon />}
                                        onClick={handleSaveReport}
                                        disabled={savingReport || isReadOnly}
                                        sx={{
                                            borderRadius: '8px',
                                            textTransform: 'none',
                                            fontWeight: 600,
                                            px: 2,
                                            color: '#ffffff',
                                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                            '&:hover': {
                                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primaryDark} 100%)`,
                                            },
                                        }}
                                    >
                                        {savingReport ? '...' : (t('save') || 'Р РЋР В°РўвЂєР В»Р В°РЎв‚¬')}
                                    </Button>
                                </>
                            )}
                            <Button
                                variant="outlined"
                                onClick={handleExportPdf}
                                disabled={isPdfLoading}
                                startIcon={isPdfLoading ? <CircularProgress size={20} color="inherit" /> : null}
                                sx={{
                                    borderRadius: '8px',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    px: 2,
                                }}
                            >
                                {isPdfLoading ? (t('pdf_loading') || t('loading_data') || 'Р В®Р С”Р В»Р В°Р Р…Р СР С•РўвЂєР Т‘Р В°...') : (t('report_pdf_download') || 'PDF РЎР‹Р С”Р В»Р В°Р В± Р С•Р В»Р С‘РЎв‚¬')}
                            </Button>
                            <Button
                                variant="outlined"
                                onClick={handlePrint}
                                startIcon={<PrintIcon />}
                                sx={{
                                    borderRadius: '8px',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    px: 2,
                                }}
                            >
                                {t('print')}
                            </Button>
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
                    </Box>

                    {/* Editor + Preview */}
                    <Box
                        sx={{
                            flex: 1,
                            display: 'flex',
                            gap: 2,
                            p: 2,
                            overflow: 'hidden',
                        }}
                    >
                        {/* Left - Editor */}
                        <Box sx={{ flex: '0 0 45%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                                <input
                                    ref={wordInputRef}
                                    type='file'
                                    accept='.docx'
                                    style={{ display: 'none' }}
                                    onChange={handleWordFileChange}
                                />
                                <Button
                                    variant='outlined'
                                    onClick={handleWordUploadClick}
                                    disabled={isReadOnly || onlyOfficeUploading}
                                    sx={{ textTransform: 'none', borderRadius: 2 }}
                                >
                                    {onlyOfficeUploading ? 'Yuklanmoqda...' : (t('report_word_upload') || 'Word yuklash (.docx)')}
                                </Button>
                                {!!ONLYOFFICE_DOCS_SERVER_URL && (
                                    <>
                                        <Button
                                            variant={leftEditorMode === 'onlyoffice' ? 'contained' : 'outlined'}
                                            onClick={() => setLeftEditorMode('onlyoffice')}
                                            sx={{ textTransform: 'none', borderRadius: 2 }}
                                        >
                                            ONLYOFFICE
                                        </Button>
                                        <Button
                                            variant={leftEditorMode === 'jodit' ? 'contained' : 'outlined'}
                                            onClick={() => setLeftEditorMode('jodit')}
                                            sx={{ textTransform: 'none', borderRadius: 2 }}
                                        >
                                            Classic
                                        </Button>
                                        <Button
                                            variant='outlined'
                                            onClick={syncOnlyOfficeToPreview}
                                            disabled={!onlyOfficeDoc?.docId || onlyOfficeSyncing}
                                            sx={{ textTransform: 'none', borderRadius: 2 }}
                                        >
                                            {onlyOfficeSyncing ? 'Yangilanmoqda...' : 'ONLYOFFICE dan yangilash'}
                                        </Button>
                                    </>
                                )}
                            </Box>
                            <Paper
                                sx={{
                                    p: 2,
                                    borderRadius: 2,
                                    border: isDark
                                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                        : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                    overflow: 'hidden',
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    height: '100%',
                                    boxShadow: isDark
                                        ? '0 10px 40px rgba(0, 0, 0, 0.4)'
                                        : '0 10px 40px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
                                    transition: 'box-shadow 0.3s ease',
                                    '&:hover': {
                                        boxShadow: isDark
                                            ? '0 15px 50px rgba(0, 0, 0, 0.5)'
                                            : '0 15px 50px rgba(0, 0, 0, 0.12), 0 1px 5px rgba(0, 0, 0, 0.06)',
                                    },
                                    '& .jodit-container': {
                                        height: '100% !important',
                                        width: '100% !important',
                                        border: 'none !important',
                                        display: 'flex',
                                        flexDirection: 'column',
                                    },
                                    '& .jodit-workplace': {
                                        flex: '1 1 auto !important',
                                        height: 'auto !important',
                                        overflow: 'auto !important',
                                    },
                                    '& .jodit-wysiwyg': {
                                        minHeight: '100% !important',
                                    },
                                }}
                                onDragOver={(event) => {
                                    event.preventDefault();
                                }}
                                onDrop={(event) => {
                                    event.preventDefault();
                                    const file = event.dataTransfer?.files?.[0];
                                    if (!file) return;
                                    handleWordFileChange({ target: { files: [file] } });
                                }}
                            >
                                {leftEditorMode === 'onlyoffice' && ONLYOFFICE_DOCS_SERVER_URL ? (
                                    onlyOfficeDoc?.docId ? (
                                        <OnlyOfficeEditor
                                            documentServerUrl={ONLYOFFICE_DOCS_SERVER_URL}
                                            documentUrl={onlyOfficeDoc.documentUrl}
                                            callbackUrl={onlyOfficeDoc.callbackUrl}
                                            documentKey={onlyOfficeDoc.key}
                                            documentTitle={onlyOfficeDoc.title}
                                            fileType={onlyOfficeDoc.fileType || 'docx'}
                                            readOnly={isReadOnly}
                                            language={i18n.language}
                                            onDocumentStateChange={(hasChanges) => setOnlyOfficeDirty(Boolean(hasChanges))}
                                            onError={(error) => {
                                                console.error('ONLYOFFICE editor error:', error);
                                                toast.error('ONLYOFFICE da xatolik yuz berdi');
                                            }}
                                        />
                                    ) : (
                                        <Box sx={{ p: 2, color: 'text.secondary', fontSize: 14 }}>
                                            ONLYOFFICE uchun avval .docx fayl yuklang.
                                        </Box>
                                    )
                                ) : (
                                    <JoditEditor
                                        ref={editorRef}
                                        value={reportContent || ''}
                                        config={joditConfig}
                                        tabIndex={1}
                                        onBlur={newContent => {
                                            if (newContent !== reportContent) {
                                                setReportContent(newContent);
                                                setSelectedTemplate(null);
                                            }
                                        }}
                                        onChange={newContent => {
                                            if (newContent !== reportContent) {
                                                setReportContent(newContent);
                                                if (selectedTemplate) {
                                                    setSelectedTemplate(null);
                                                }
                                            }
                                        }}
                                        style={{ height: '100%' }}
                                    />
                                )}
                            </Paper>
                        </Box>

                        {/* Right Р Р†Р вЂљРІР‚Сњ uzun uzluksiz preview (A4 bloklarga ajratilmaydi, mctac.uz/xulosa koР Р†Р вЂљР’Вrinishi) */}
                        <Box sx={{ flex: '1 1 55%', overflow: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', pb: 2 }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 4,
                                    backgroundColor: '#fff',
                                    width: '100%',
                                    maxWidth: '800px',
                                    fontFamily: 'Times New Roman, serif',
                                    boxSizing: 'border-box',
                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08), 0 1px 3px rgba(0, 0, 0, 0.04)',
                                    borderRadius: 3,
                                    transition: 'box-shadow 0.3s ease',
                                    '&:hover': {
                                        boxShadow: '0 15px 50px rgba(0, 0, 0, 0.12), 0 1px 5px rgba(0, 0, 0, 0.06)',
                                    }
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography sx={{ fontSize: '13px', color: '#195569', fontWeight: 700, lineHeight: 1.6 }}>{companyDetails?.address || 'Toshkent shahri'}</Typography>
                                        {(companyDetails?.phone1 || companyDetails?.phone2) && (
                                            <Typography sx={{ fontSize: '13px', color: '#195569', fontWeight: 700, lineHeight: 1.6, mt: 0.5 }}>Tel: {[companyDetails.phone1, companyDetails.phone2].filter(Boolean).join(', ')}</Typography>
                                        )}
                                    </Box>
                                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', px: 2 }}>
                                        <Box component="img" src={logoImage} alt="Hadicha Medical Logo" sx={{ width: 140, height: 140, objectFit: 'contain' }} />
                                    </Box>
                                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                                        <Box sx={{ p: 1.5, borderRadius: '16px', background: 'linear-gradient(145deg, #e6f4f7 0%, #d0eef3 50%, #b8e8ef 100%)', boxShadow: '0 4px 16px rgba(25, 85, 105, 0.2)', border: '2px solid #5ec5d4' }}>
                                            <QRCodeSVG value={medicalReportId ? `${window.location.origin}/xulosa/${medicalReportId}` : window.location.origin} size={100} bgColor="transparent" fgColor="#195569" level="H" imageSettings={{ src: qrLogoData || logoImage, height: 30, width: 30, excavate: true }} />
                                        </Box>
                                    </Box>
                                </Box>
                                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', gap: 4, maxWidth: '520px', mx: 'auto' }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_patient') || 'Bemor'}:</strong> {reportBooking ? getPatientFullNameForDialog(reportBooking) : '-'}</Typography>
                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_service') || 'Xizmat'}:</strong> {reportBooking ? getLowCategoryName(reportBooking) : '-'}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_phone') || 'Telefon'}:</strong> {reportBooking?.patient?.phone || reportBooking?.patient?.phone1 || '-'}</Typography>
                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_birth_date') || 'Tugilgan sana'}:</strong> {(reportBooking?.patient?.birthDate || reportBooking?.patient?.birth_date || reportBooking?.patient?.birthdate) ? formatDate(reportBooking?.patient?.birthDate || reportBooking?.patient?.birth_date || reportBooking?.patient?.birthdate) : '-'}</Typography>
                                    </Box>
                                </Box>
                                <Divider sx={{ mb: 2 }} />
                                <Box
                                    sx={{
                                        fontSize: '12px',
                                        lineHeight: 1.5,
                                        textAlign: 'justify',
                                        '& .ql-align-center': { textAlign: 'center' },
                                        '& .ql-align-right': { textAlign: 'right' },
                                        '& .ql-align-justify': { textAlign: 'justify' },
                                        '& p': { margin: '0 0 1.5mm 0' },
                                        '& p + p': { marginTop: 0 },
                                        '& figure.table': { width: '100%', margin: '1em 0' },
                                        '& table': { width: '100%', borderCollapse: 'collapse', border: '1px solid #000', marginLeft: '0', marginRight: '0' },
                                        '& td, & th': { border: '1px solid #000', padding: '4px' },
                                    }}
                                    dangerouslySetInnerHTML={{ __html: reportContent || '' }}
                                />
                                <Box sx={{ mt: 3, pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #e0e0e0', minHeight: '44px' }}>
                                    <Typography sx={{ fontSize: '12px' }}><strong>{t('report_time') || 'Vaqt'}:</strong> {reportBooking?.startTime ? new Date(reportBooking.startTime).toLocaleString('uz-UZ') : new Date().toLocaleString('uz-UZ')}</Typography>
                                    <Typography sx={{ fontSize: '12px' }}><strong>{t('report_doctor') || 'Doktor'}:</strong> {reportBooking?.doctor ? [reportBooking.doctor.lastname, reportBooking.doctor.firstname, reportBooking.doctor.middlename].filter(Boolean).join(' ') : (reportBooking?.doctorId ? getDoctorName(reportBooking.doctorId) : '-')}</Typography>
                                </Box>
                            </Paper>

                            {/* PDF va Print uchun A4 sahifalar Р Р†Р вЂљРІР‚Сњ yashirin, ref orqali clone qilinadi */}
                            <Box aria-hidden="true" sx={{ position: 'absolute', left: '-9999px', top: 0, visibility: 'hidden', pointerEvents: 'none', width: '210mm' }}>
                                {previewPages.map((pageContent, index) => (
                                    <Paper
                                        key={`print-page-${index}`}
                                        elevation={0}
                                        sx={{ pt: '20mm', pr: '20mm', pl: '20mm', pb: '45mm', backgroundColor: '#fff', width: '210mm', minHeight: '297mm', fontFamily: 'Times New Roman, serif', boxSizing: 'border-box' }}
                                        ref={(el) => { previewPageRefs.current[index] = el; }}
                                    >
                                        {index === 0 && (
                                            <>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, pb: 2, borderBottom: '1px solid #e0e0e0' }}>
                                                    <Box sx={{ flex: 1 }}>
                                                        <Typography sx={{ fontSize: '13px', color: '#195569', fontWeight: 700, lineHeight: 1.6 }}>{companyDetails?.address || 'Toshkent shahri'}</Typography>
                                                        {(companyDetails?.phone1 || companyDetails?.phone2) && (
                                                            <Typography sx={{ fontSize: '13px', color: '#195569', fontWeight: 700, lineHeight: 1.6, mt: 0.5 }}>Tel: {[companyDetails.phone1, companyDetails.phone2].filter(Boolean).join(', ')}</Typography>
                                                        )}
                                                    </Box>
                                                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', px: 2 }}>
                                                        <Box component="img" src={logoImage} alt="Logo" sx={{ width: 140, height: 140, objectFit: 'contain' }} />
                                                    </Box>
                                                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                                                        <Box sx={{ p: 1.5, borderRadius: '16px', background: 'linear-gradient(145deg, #e6f4f7 0%, #d0eef3 50%, #b8e8ef 100%)', border: '2px solid #5ec5d4' }}>
                                                            <QRCodeSVG value={medicalReportId ? `${window.location.origin}/xulosa/${medicalReportId}` : window.location.origin} size={100} bgColor="transparent" fgColor="#195569" level="H" imageSettings={{ src: qrLogoData || logoImage, height: 30, width: 30, excavate: true }} />
                                                        </Box>
                                                    </Box>
                                                </Box>
                                                <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', gap: 4, maxWidth: '520px', mx: 'auto' }}>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_patient') || 'Bemor'}:</strong> {reportBooking ? getPatientFullNameForDialog(reportBooking) : '-'}</Typography>
                                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_service') || 'Xizmat'}:</strong> {reportBooking ? getLowCategoryName(reportBooking) : '-'}</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_phone') || 'Telefon'}:</strong> {reportBooking?.patient?.phone || reportBooking?.patient?.phone1 || '-'}</Typography>
                                                        <Typography sx={{ fontSize: '12px' }}><strong>{t('report_birth_date') || 'Tugilgan sana'}:</strong> {(reportBooking?.patient?.birthDate || reportBooking?.patient?.birth_date || reportBooking?.patient?.birthdate) ? formatDate(reportBooking?.patient?.birthDate || reportBooking?.patient?.birth_date || reportBooking?.patient?.birthdate) : '-'}</Typography>
                                                    </Box>
                                                </Box>
                                                <Divider sx={{ mb: 2 }} />
                                            </>
                                        )}
                                        <Box data-content-block sx={{ fontSize: '12px', lineHeight: 1.5, minHeight: index === 0 ? '145mm' : '190mm', paddingBottom: '40px', textAlign: 'justify', '& .ql-align-center': { textAlign: 'center' }, '& .ql-align-right': { textAlign: 'right' }, '& .ql-align-justify': { textAlign: 'justify' }, '& p': { margin: '0 0 1.5mm 0' }, '& p + p': { marginTop: 0 } }} dangerouslySetInnerHTML={{ __html: pageContent }} />
                                        {index === previewPages.length - 1 && (
                                            <Box sx={{ mt: 0, pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #e0e0e0', minHeight: '44px' }}>
                                                <Typography sx={{ fontSize: '12px' }}><strong>{t('report_time') || 'Vaqt'}:</strong> {reportBooking?.startTime ? new Date(reportBooking.startTime).toLocaleString('uz-UZ') : new Date().toLocaleString('uz-UZ')}</Typography>
                                                <Typography sx={{ fontSize: '12px' }}><strong>{t('report_doctor') || 'Doktor'}:</strong> {reportBooking?.doctor ? [reportBooking.doctor.lastname, reportBooking.doctor.firstname, reportBooking.doctor.middlename].filter(Boolean).join(' ') : (reportBooking?.doctorId ? getDoctorName(reportBooking.doctorId) : '-')}</Typography>
                                            </Box>
                                        )}
                                    </Paper>
                                ))}
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Drawer>

            <Dialog
                open={templateDialogOpen}
                onClose={handleCloseTemplateDialog}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>
                    {t('save_as_template') || 'Р РЃР В°Р В±Р В»Р С•Р Р… РЎРѓР С‘РЎвЂћР В°РЎвЂљР С‘Р Т‘Р В° РЎРѓР В°РўвЂєР В»Р В°РЎв‚¬'}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        fullWidth
                        label={t('template_name') || 'Р РЃР В°Р В±Р В»Р С•Р Р… Р Р…Р С•Р СР С‘'}
                        placeholder={t('template_name_placeholder') || 'Р СљР В°РЎРѓР В°Р В»Р В°Р Р…: Р РЋРЎвЂљР В°Р Р…Р Т‘Р В°РЎР‚РЎвЂљ РЎвЂ¦РЎС“Р В»Р С•РЎРѓР В°'}
                        value={templateName}
                        onChange={(e) => {
                            setTemplateName(e.target.value);
                            if (templateNameError) {
                                setTemplateNameError('');
                            }
                        }}
                        error={!!templateNameError}
                        helperText={templateNameError}
                        sx={{ mt: 1 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseTemplateDialog} disabled={savingTemplate}>
                        {t('cancel') || 'Р вЂР ВµР С”Р С•РЎР‚ РўвЂєР С‘Р В»Р С‘РЎв‚¬'}
                    </Button>
                    <Button
                        onClick={handleSaveTemplate}
                        variant="contained"
                        disabled={savingTemplate}
                    >
                        {savingTemplate ? '...' : (t('save') || 'Р РЋР В°РўвЂєР В»Р В°РЎв‚¬')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Template Delete Confirmation Dialog */}
            <Dialog
                open={templateDeleteDialogOpen}
                onClose={handleCloseDeleteTemplateDialog}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>
                    {t('confirm_delete_template') || 'Р РЃР В°Р В±Р В»Р С•Р Р…Р Р…Р С‘ РЎС›РЎвЂЎР С‘РЎР‚Р С‘РЎв‚¬'}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        {t('delete_template_confirm_text') || 'РўР†Р В°РўвЂєР С‘РўвЂєР В°РЎвЂљР В°Р Р… РўС–Р В°Р С РЎС“РЎв‚¬Р В±РЎС“ РЎв‚¬Р В°Р В±Р В»Р С•Р Р…Р Р…Р С‘ РЎС›РЎвЂЎР С‘РЎР‚Р С‘РЎв‚¬Р Р…Р С‘ РЎвЂ¦Р С•РўС–Р В»Р В°Р в„–РЎРѓР С‘Р В·Р СР С‘?'}
                        {templateToDelete && (
                            <Typography variant="subtitle2" sx={{ mt: 1, fontWeight: 700 }}>
                                "{templateToDelete.templateName}"
                            </Typography>
                        )}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDeleteTemplateDialog} disabled={deletingTemplate}>
                        {t("cancel") || "Bekor qilish"}
                    </Button>
                    <Button
                        onClick={handleConfirmDeleteTemplate}
                        variant="contained"
                        color="error"
                        disabled={deletingTemplate}
                    >
                        {deletingTemplate ? '...' : (t('delete') || 'Р Р‹РЎвЂЎР С‘РЎР‚Р С‘РЎв‚¬')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Active Patient Box - Hide for Superadmin */}
            {!(userData?.userType?.toLowerCase() === 'superadmin' || userData?.user_type?.toLowerCase() === 'superadmin') && (
                <ActivePatientBox
                    activeBookings={activeBookings}
                    onFinishTreatment={handleFinishTreatment}
                />
            )}
            <style>{`
                .jodit-container table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 10px;
                }
                .jodit-container th, .jodit-container td {
                    border: 1px solid #ccc;
                    padding: 4px 8px;
                }
            `}</style>
        </ModernLayout>
    );
}
