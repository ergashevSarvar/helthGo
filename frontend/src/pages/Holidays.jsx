// src/pages/Holidays.jsx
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
    InputAdornment,
    useTheme as useMuiTheme,
} from '@mui/material';
import {
    DataGrid,
    useGridApiRef,
    gridPageCountSelector,
    gridPageSelector,
    useGridApiContext,
    useGridSelector
} from '@mui/x-data-grid';
import { Pagination, PaginationItem } from '@mui/material';
import {
    Add as AddIcon,
    Visibility as ViewIcon,
    Delete as DeleteIcon,
    Search as SearchIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import DraggableFab from '../components/DraggableFab';
import { holidayAPI } from '../api/categories';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';

// Custom Pagination Component for a more modern look
const CustomPagination = () => {
    const apiRef = useGridApiContext();
    const page = useGridSelector(apiRef, gridPageSelector);
    const pageCount = useGridSelector(apiRef, gridPageCountSelector);
    const { theme } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { t } = useTranslation();

    // Get current page size from state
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
                    {t('rows_per_page') || 'Ko\'rsatish:'}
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
                    {t('total') || 'Jami'}: <Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{totalRows}</Box>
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

export default function Holidays() {
    const [activeItem, setActiveItem] = useState('holidays');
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
    const [holidays, setHolidays] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, view
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [holidayToDelete, setHolidayToDelete] = useState(null);
    const { t, i18n } = useTranslation();
    const isSuperAdmin = (userData?.userType || userData?.user_type)?.toLowerCase() === 'superadmin';
    const [formData, setFormData] = useState({
        userId: '',
        type: 0,
        description: '',
        startDateTime: '',
        endDateTime: '',
    });
    const [validationErrors, setValidationErrors] = useState({});
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState(() => {
        const savedPageSize = localStorage.getItem('holidaysPageSize');
        return {
            page: 0,
            pageSize: savedPageSize ? parseInt(savedPageSize, 10) : 10,
        };
    });

    // Save pageSize to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('holidaysPageSize', paginationModel.pageSize);
    }, [paginationModel.pageSize]);
    const apiRef = useGridApiRef();

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');

        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            setUserData(JSON.parse(storedUserData));
        }
        fetchHolidays();
        fetchDoctors();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchHolidays = async () => {
        try {
            setLoading(true);
            const response = await holidayAPI.getAll();

            if (response.data.resultCode === 0) {
                setHolidays(response.data.data || []);
            } else {
                toast.error(response.data.resultNote || t('holiday_load_error'));
            }
        } catch (error) {
            console.error('Error fetching holidays:', error);
            toast.error(t('holiday_load_error'));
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

    const validateForm = () => {
        const errors = {};
        const now = new Date();

        if (!formData.userId) {
            errors.userId = t('holiday_user_required');
        }
        if (!formData.startDateTime) {
            errors.startDateTime = t('holiday_start_date_required');
        } else {
            const start = new Date(formData.startDateTime);
            if (start < now) {
                errors.startDateTime = i18n.language === 'ru'
                    ? 'Бошланиш вақти бўлган вақтдан олдин бўлиши мумкин эмас'
                    : 'Boshlanish vaqti o\'tgan vaqtdan oldin bo\'lishi mumkin emas';
            }
        }
        if (!formData.endDateTime) {
            errors.endDateTime = t('holiday_end_date_required');
        }
        if (formData.startDateTime && formData.endDateTime) {
            const start = new Date(formData.startDateTime);
            const end = new Date(formData.endDateTime);
            if (end < start) {
                errors.endDateTime = t('holiday_end_before_start');
            }
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleOpenDialog = async (mode, holiday = null) => {
        setDialogMode(mode);

        if (mode === 'create') {
            setFormData({
                userId: '',
                type: 0,
                description: '',
                startDateTime: '',
                endDateTime: '',
            });
        } else if (mode === 'view' && holiday) {
            setDialogLoading(true);
            try {
                // Format dates for datetime-local input
                const startDate = holiday.startDateTime
                    ? new Date(holiday.startDateTime).toISOString().slice(0, 16)
                    : '';
                const endDate = holiday.endDateTime
                    ? new Date(holiday.endDateTime).toISOString().slice(0, 16)
                    : '';

                setFormData({
                    userId: holiday.userId || '',
                    type: holiday.type || 0,
                    description: holiday.description || '',
                    startDateTime: startDate,
                    endDateTime: endDate,
                });
            } catch (error) {
                console.error('Error loading holiday:', error);
                toast.error(t('holiday_load_error'));
            } finally {
                setDialogLoading(false);
            }
        }
        setValidationErrors({});
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setFormData({
            userId: '',
            type: 0,
            description: '',
            startDateTime: '',
            endDateTime: '',
        });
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
            if (!validateForm()) {
                toast.error(t('holiday_validation_error'));
                return;
            }

            // Check if user has active (not finished) holiday
            try {
                const userHolidaysResponse = await holidayAPI.getByUserId(formData.userId);
                if (userHolidaysResponse.data.resultCode === 0) {
                    const userHolidays = userHolidaysResponse.data.data || [];
                    const now = new Date();

                    // Check if there's an active holiday (end date hasn't passed)
                    const activeHoliday = userHolidays.find(holiday => {
                        const endDate = new Date(holiday.endDateTime);
                        return endDate >= now;
                    });

                    if (activeHoliday) {
                        const errorMessage = i18n.language === 'ru'
                            ? `У этого сотрудника есть незавершенный отпуск до ${formatDateTime(activeHoliday.endDateTime)}. Пожалуйста, дождитесь окончания текущего отпуска.`
                            : `Ushbu xodimda tugallanmagan ta'til mavjud. Ta'til tugash sanasi: ${formatDateTime(activeHoliday.endDateTime)}. Iltimos, joriy ta'til tugaguniga qadar kuting.`;
                        toast.error(errorMessage);
                        return;
                    }
                }
            } catch (error) {
                console.error('Error checking user holidays:', error);
                // Continue with creation if check fails
            }

            // Convert datetime-local format to ISO string for backend
            const holidayData = {
                ...formData,
                startDateTime: formData.startDateTime ? new Date(formData.startDateTime).toISOString() : null,
                endDateTime: formData.endDateTime ? new Date(formData.endDateTime).toISOString() : null,
                type: parseInt(formData.type) || 0,
            };

            const response = await holidayAPI.create(holidayData);

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote || t('holiday_save_success'));
                handleCloseDialog();
                fetchHolidays();
            } else {
                toast.error(response.data.resultNote || t('holiday_save_error'));
            }
        } catch (error) {
            console.error('Error saving holiday:', error);
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                t('holiday_save_error');
            toast.error(errorMessage);
        }
    };

    const handleDeleteClick = (holiday) => {
        setHolidayToDelete(holiday);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!holidayToDelete) return;

        try {
            const response = await holidayAPI.delete(holidayToDelete.id);
            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote || (i18n.language === 'ru' ? 'Отпуск успешно удален' : 'Ta\'til muvaffaqiyatli o\'chirildi'));
                fetchHolidays();
            } else {
                toast.error(response.data.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении' : 'O\'chirishda xatolik'));
            }
        } catch (error) {
            console.error('Error deleting holiday:', error);
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                (i18n.language === 'ru' ? 'Ошибка при удалении' : 'O\'chirishda xatolik');
            toast.error(errorMessage);
        } finally {
            handleDeleteCancel();
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setHolidayToDelete(null);
    };

    const getDoctorName = (userId) => {
        const doctor = doctors.find(d => d.id === userId);
        if (doctor) {
            return [doctor.lastname, doctor.firstname, doctor.middlename]
                .filter(Boolean)
                .join(' ') || doctor.login;
        }
        return userId || '-';
    };

    const getTypeName = (type) => {
        const types = {
            0: i18n.language === 'ru' ? 'Обычный' : 'Oddiy',
            1: i18n.language === 'ru' ? 'Больничный' : 'Kasallik',
            2: i18n.language === 'ru' ? 'Отпуск' : 'Dam olish',
        };
        return types[type] || '-';
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            return `${day}.${month}.${year} ${hours}:${minutes}`;
        } catch {
            return '-';
        }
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
                try {
                    const relativeIndex = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                    const page = paginationModel.page;
                    const pageSize = paginationModel.pageSize;
                    const rowNumber = page * pageSize + relativeIndex + 1;
                    return (
                        <Typography variant="body2" fontWeight="600" color="text.secondary">
                            {rowNumber}
                        </Typography>
                    );
                } catch (error) {
                    // Fallback to simple index if API is not available
                    const index = filteredHolidays.findIndex(row => row.id === params.row.id);
                    return (
                        <Typography variant="body2" fontWeight="600" color="text.secondary">
                            {index !== -1 ? index + 1 : '-'}
                        </Typography>
                    );
                }
            },
        },
        {
            field: 'doctorName',
            headerName: t('holiday_doctor'),
            flex: 1.5,
            minWidth: 200,
            valueGetter: (params) => getDoctorName(params.row.userId),
        },
        {
            field: 'type',
            headerName: t('holiday_type'),
            flex: 1,
            minWidth: 120,
            renderCell: (params) => (
                <Chip
                    label={getTypeName(params.value)}
                    color="primary"
                    size="small"
                />
            ),
        },
        {
            field: 'description',
            headerName: t('holiday_description'),
            flex: 1.5,
            minWidth: 200,
            renderCell: (params) => params.value || '-',
        },
        {
            field: 'startDateTime',
            headerName: t('holiday_start_date'),
            flex: 1.2,
            minWidth: 160,
            renderCell: (params) => formatDateTime(params.value),
        },
        {
            field: 'endDateTime',
            headerName: t('holiday_end_date'),
            flex: 1.2,
            minWidth: 160,
            renderCell: (params) => formatDateTime(params.value),
        },
        {
            field: 'actions',
            headerName: t('actions'),
            width: 120,
            flex: 0,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton
                        size="small"
                        onClick={() => handleOpenDialog('view', params.row)}
                        sx={{ color: 'info.main' }}
                    >
                        <ViewIcon fontSize="small" />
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

    // Filter holidays based on search text
    const filteredHolidays = holidays.filter((holiday) => {
        if (!searchText) return true;

        const searchLower = searchText.toLowerCase();
        const doctorName = getDoctorName(holiday.userId).toLowerCase();
        const description = (holiday.description || '').toLowerCase();

        return (
            doctorName.includes(searchLower) ||
            description.includes(searchLower) ||
            getTypeName(holiday.type).toLowerCase().includes(searchLower)
        );
    });

    if (loading) {
        return (
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
                title={t('page_holidays') || 'Ta\'tillar'}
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
                title={t('page_holidays') || 'Ta\'tillar'}
            >
                {/* Content */}
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                }}>
                    {/* Search and DataGrid */}
                    <Paper elevation={0} sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                    }}>
                        <Box sx={{
                            px: 3,
                            py: 2,
                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                            backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <Typography variant="h6" fontWeight="600" color="text.primary">
                                {t('holidays_list')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {t('holidays_total', { count: filteredHolidays.length })}
                            </Typography>
                        </Box>

                        {/* Search Field */}
                        <Box sx={{ px: 3, py: 2, borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}` }}>
                            <TextField
                                fullWidth
                                variant="outlined"
                                placeholder={t('holiday_search_placeholder')}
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
                                            boxShadow: isDark ? `0 4px 12px ${hexToRgba(theme.colors.primary, 0.3)}` : `0 4px 12px ${hexToRgba(theme.colors.primary, 0.15)}`,
                                        },
                                    },
                                }}
                            />
                        </Box>

                        {/* DataGrid */}
                        <Box sx={{
                            height: 'auto',
                            minHeight: 400,
                            maxHeight: 'calc(100vh - 400px)',
                            width: '100%'
                        }}>
                            <DataGrid
                                apiRef={apiRef}
                                rows={filteredHolidays}
                                columns={columns}
                                pagination
                                slots={{
                                    pagination: CustomPagination,
                                }}
                                paginationModel={paginationModel}
                                onPaginationModelChange={setPaginationModel}
                                pageSizeOptions={[5, 10, 25, 50, 100]}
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
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.1) : hexToRgba(theme.colors.primary, 0.05),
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
                                    },
                                }}
                                localeText={{
                                    footerRowSelected: (count) => `${count} ta tanlangan`,
                                    footerTotalRows: 'Jami qatorlar:',
                                    noRowsLabel: t('holidays_no_data'),
                                    errorOverlayDefaultLabel: t('holiday_error'),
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

                {/* Floating Action Button */}
                <DraggableFab
                    color="primary"
                    aria-label="add"
                    sx={{
                        background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                        boxShadow: `0 8px 24px ${hexToRgba(theme.colors.primary, 0.4)}`,
                        '&:hover': {
                            background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                            boxShadow: `0 12px 32px ${hexToRgba(theme.colors.primary, 0.6)}`,
                            transform: 'scale(1.1)',
                        },
                        transition: 'all 0.3s ease'
                    }}
                    onClick={() => handleOpenDialog('create')}
                >
                    <AddIcon sx={{ fontSize: 20 }} />
                </DraggableFab>
            </ModernLayout>

            {/* Dialog */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
                maxWidth="md"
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
                <DialogTitle>
                    {dialogMode === 'create' && t('holiday_create_title')}
                    {dialogMode === 'view' && t('holiday_view_title')}
                </DialogTitle>

                <DialogContent>
                    {dialogLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress />
                            <Typography sx={{ ml: 2 }}>{t('loading')}</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <FormControl fullWidth error={!!validationErrors.userId}>
                                    <InputLabel>{t('holiday_doctor')} *</InputLabel>
                                    <Select
                                        name="userId"
                                        value={formData.userId}
                                        onChange={handleInputChange}
                                        label={`${t('holiday_doctor')} *`}
                                        disabled={dialogMode === 'view'}
                                        required
                                    >
                                        {doctors.map((doctor) => (
                                            <MenuItem key={doctor.id} value={doctor.id}>
                                                {[doctor.lastname, doctor.firstname, doctor.middlename]
                                                    .filter(Boolean)
                                                    .join(' ') || doctor.login}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                    {validationErrors.userId && (
                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                            {validationErrors.userId}
                                        </Typography>
                                    )}
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <FormControl fullWidth>
                                    <InputLabel>{t('holiday_type')}</InputLabel>
                                    <Select
                                        name="type"
                                        value={formData.type}
                                        onChange={handleInputChange}
                                        label={t('holiday_type')}
                                        disabled={dialogMode === 'view'}
                                    >
                                        <MenuItem value={0}>{i18n.language === 'ru' ? 'Обычный' : 'Oddiy'}</MenuItem>
                                        <MenuItem value={1}>{i18n.language === 'ru' ? 'Больничный' : 'Kasallik'}</MenuItem>
                                        <MenuItem value={2}>{i18n.language === 'ru' ? 'Отпуск' : 'Dam olish'}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={t('holiday_description')}
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    multiline
                                    rows={2}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={`${t('holiday_start_date')} *`}
                                    name="startDateTime"
                                    type="datetime-local"
                                    value={formData.startDateTime}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    required
                                    error={!!validationErrors.startDateTime}
                                    helperText={validationErrors.startDateTime}
                                    inputProps={{
                                        min: new Date().toISOString().slice(0, 16),
                                    }}
                                    InputLabelProps={{
                                        shrink: true,
                                    }}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label={`${t('holiday_end_date')} *`}
                                    name="endDateTime"
                                    type="datetime-local"
                                    value={formData.endDateTime}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    required
                                    error={!!validationErrors.endDateTime}
                                    helperText={validationErrors.endDateTime}
                                    InputLabelProps={{
                                        shrink: true,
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
                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                '&:hover': {
                                    background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                                },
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
                        borderRadius: 3,
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                    }
                }}
            >
                <DialogContent sx={{ p: 4, textAlign: 'center' }}>
                    <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 2
                    }}>
                        <Box sx={{
                            width: 64,
                            height: 64,
                            borderRadius: '50%',
                            backgroundColor: 'error.light',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            mb: 1
                        }}>
                            <DeleteIcon sx={{ fontSize: 28, color: 'error.main' }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            {i18n.language === 'ru' ? 'Подтверждение удаления' : 'O\'chirishni tasdiqlash'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            {holidayToDelete && (
                                <>
                                    {i18n.language === 'ru'
                                        ? `Вы уверены, что хотите удалить отпуск для ${getDoctorName(holidayToDelete.userId)}?`
                                        : `Siz ${getDoctorName(holidayToDelete.userId)} uchun ta'tilni o'chirishni xohlaysizmi?`}
                                    <br />
                                    <Typography component="span" variant="body2" sx={{ mt: 1, display: 'block', fontWeight: 'bold' }}>
                                        {i18n.language === 'ru'
                                            ? `Тип: ${getTypeName(holidayToDelete.type)}`
                                            : `Tur: ${getTypeName(holidayToDelete.type)}`}
                                    </Typography>
                                    <Typography component="span" variant="body2" sx={{ mt: 0.5, display: 'block' }}>
                                        {i18n.language === 'ru'
                                            ? `Период: ${formatDateTime(holidayToDelete.startDateTime)} - ${formatDateTime(holidayToDelete.endDateTime)}`
                                            : `Davr: ${formatDateTime(holidayToDelete.startDateTime)} - ${formatDateTime(holidayToDelete.endDateTime)}`}
                                    </Typography>
                                </>
                            )}
                        </Typography>
                        <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                            {i18n.language === 'ru'
                                ? 'Это действие нельзя отменить'
                                : 'Bu amalni bekor qilib bo\'lmaydi'}
                        </Typography>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ p: 3, justifyContent: 'center', gap: 2 }}>
                    <Button
                        onClick={handleDeleteCancel}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            py: 1,
                            minWidth: 120,
                            borderColor: 'grey.300',
                            color: 'text.primary',
                            '&:hover': {
                                borderColor: 'grey.400',
                                backgroundColor: 'grey.50',
                            },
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
                            py: 1,
                            minWidth: 120,
                            boxShadow: '0 4px 12px rgba(211, 47, 47, 0.3)',
                            '&:hover': {
                                boxShadow: '0 6px 16px rgba(211, 47, 47, 0.4)',
                            },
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

