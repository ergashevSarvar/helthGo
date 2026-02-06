// src/pages/DoctorWorkingHours.jsx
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
    Switch,
    FormControlLabel,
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
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Schedule as ScheduleIcon,
    Search as SearchIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import DraggableFab from '../components/DraggableFab';
import api from '../api/axios';
import i18n from '../i18n';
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

export default function DoctorWorkingHours() {
    const [activeItem, setActiveItem] = useState('doctor_schedules');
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

    const [workingHours, setWorkingHours] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState(() => {
        const savedPageSize = localStorage.getItem('doctorWorkingHoursPageSize');
        return {
            page: 0,
            pageSize: savedPageSize ? parseInt(savedPageSize, 10) : 10,
        };
    });

    // Save pageSize to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('doctorWorkingHoursPageSize', paginationModel.pageSize);
    }, [paginationModel.pageSize]);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, edit, view
    const [selectedWorkingHour, setSelectedWorkingHour] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [workingHourToDelete, setWorkingHourToDelete] = useState(null);
    const { t } = useTranslation();
    const isSuperAdmin = (userData?.userType || userData?.user_type)?.toLowerCase() === 'superadmin';
    const apiRef = useGridApiRef();
    const [formData, setFormData] = useState({
        userId: '',
        dinnerStartTime: '12:30',
        dinnerEndTime: '13:00',
        monday: 0,
        mondayStartTime: '09:00',
        mondayEndTime: '18:00',
        tuesday: 0,
        tuesdayStartTime: '09:00',
        tuesdayEndTime: '18:00',
        wednesday: 0,
        wednesdayStartTime: '09:00',
        wednesdayEndTime: '18:00',
        thursday: 0,
        thursdayStartTime: '09:00',
        thursdayEndTime: '18:00',
        friday: 0,
        fridayStartTime: '09:00',
        fridayEndTime: '18:00',
        saturday: 0,
        saturdayStartTime: '09:00',
        saturdayEndTime: '18:00',
        sunday: 0,
        sundayStartTime: '09:00',
        sundayEndTime: '18:00',
    });
    const [validationErrors, setValidationErrors] = useState({});

    const daysOfWeek = [
        { key: 'monday', label: 'Dushanba', startTime: 'mondayStartTime', endTime: 'mondayEndTime' },
        { key: 'tuesday', label: 'Seshanba', startTime: 'tuesdayStartTime', endTime: 'tuesdayEndTime' },
        { key: 'wednesday', label: 'Chorshanba', startTime: 'wednesdayStartTime', endTime: 'wednesdayEndTime' },
        { key: 'thursday', label: 'Payshanba', startTime: 'thursdayStartTime', endTime: 'thursdayEndTime' },
        { key: 'friday', label: 'Juma', startTime: 'fridayStartTime', endTime: 'fridayEndTime' },
        { key: 'saturday', label: 'Shanba', startTime: 'saturdayStartTime', endTime: 'saturdayEndTime' },
        { key: 'sunday', label: 'Yakshanba', startTime: 'sundayStartTime', endTime: 'sundayEndTime' },
    ];

    const renderDayChip = (workingHour, day) => {
        const startTimeKey = `${day}StartTime`;
        const endTimeKey = `${day}EndTime`;

        if (workingHour[day] === 1) {
            const startTime = workingHour[startTimeKey]?.substring(0, 5) || '09:00';
            const endTime = workingHour[endTimeKey]?.substring(0, 5) || '18:00';
            return (
                <Chip
                    label={`${startTime} - ${endTime}`}
                    size="small"
                    sx={{
                        fontWeight: 'bold',
                        borderRadius: '8px',
                        backgroundColor: isDark ? 'rgba(129, 199, 132, 0.3)' : 'rgba(129, 199, 132, 0.25)',
                        color: isDark ? '#a5d6a7' : '#2e7d32',
                        border: isDark ? '1px solid rgba(129, 199, 132, 0.4)' : '1px solid rgba(76, 175, 80, 0.3)',
                        '&:hover': {
                            backgroundColor: isDark ? 'rgba(129, 199, 132, 0.4)' : 'rgba(129, 199, 132, 0.35)',
                        }
                    }}
                />
            );
        } else {
            return (
                <Chip
                    label="Dam"
                    size="small"
                    sx={{
                        fontWeight: 'bold',
                        borderRadius: '8px',
                        backgroundColor: isDark ? 'rgba(158, 158, 158, 0.2)' : 'rgba(158, 158, 158, 0.15)',
                        color: isDark ? '#bdbdbd' : '#616161',
                        border: isDark ? '1px solid rgba(158, 158, 158, 0.3)' : '1px solid rgba(158, 158, 158, 0.25)',
                    }}
                />
            );
        }
    };

    const getWorkingDays = (workingHour) => {
        const days = [];
        daysOfWeek.forEach(day => {
            if (workingHour[day.key] === 1) {
                days.push(day.label.substring(0, 3)); // First 3 letters
            }
        });
        return days.join(', ') || 'Dam kunlari';
    };

    const getDoctorName = (userId) => {
        const doctor = doctors.find(d => d.id === userId);
        return doctor ? `${doctor.firstname} ${doctor.lastname}` : 'Noma\'lum';
    };

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');

        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            setUserData(JSON.parse(storedUserData));
        }
        fetchWorkingHours();
        fetchDoctors();
    }, []);

    const fetchWorkingHours = async () => {
        try {
            setLoading(true);
            const response = await api.post('/api/wh/getAll', {});

            if (response.data.resultCode === 0) {
                setWorkingHours(response.data.data);
            } else {
                toast.error(response.data.resultNote || 'Ish vaqtlari ma\'lumotlarini yuklashda xatolik');
            }
        } catch (error) {
            console.error('Error fetching working hours:', error);
            toast.error('Ish vaqtlari ma\'lumotlarini yuklashda xatolik');
            // Mock data for development
            setWorkingHours([
                {
                    id: '1',
                    userId: '1',
                    doctorName: 'Alisher Valiyev',
                    doctorPhone: '+998901234567',
                    doctorEmail: 'alisher@example.com',
                    monday: 1,
                    mondayStartTime: '09:00:00',
                    mondayEndTime: '18:00:00',
                    tuesday: 1,
                    tuesdayStartTime: '09:00:00',
                    tuesdayEndTime: '18:00:00',
                    wednesday: 1,
                    wednesdayStartTime: '09:00:00',
                    wednesdayEndTime: '18:00:00',
                    thursday: 1,
                    thursdayStartTime: '09:00:00',
                    thursdayEndTime: '18:00:00',
                    friday: 1,
                    fridayStartTime: '09:00:00',
                    fridayEndTime: '17:00:00',
                    saturday: 0,
                    sunday: 0,
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDoctors = async () => {
        try {
            const response = await api.post('/api/doctor/all', {});
            if (response.data.resultCode === 0) {
                setDoctors(response.data.data);
            } else {
                // Mock doctors data for development
                setDoctors([
                    { id: '1', firstname: 'Alisher', lastname: 'Valiyev', userType: 'doctor' },
                    { id: '2', firstname: 'Malika', lastname: 'Tosheva', userType: 'doctor' },
                ]);
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
            // Mock doctors data for development
            setDoctors([
                { id: '1', firstname: 'Alisher', lastname: 'Valiyev', userType: 'doctor' },
                { id: '2', firstname: 'Malika', lastname: 'Tosheva', userType: 'doctor' },
            ]);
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
                    const index = filteredWorkingHoursWithSearch.findIndex(row => row.id === params.row.id);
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
            headerName: 'Shifokor',
            flex: 1.5,
            minWidth: 200,
            renderCell: (params) => (
                <Box>
                    <Typography variant="body2" fontWeight="600">
                        {params.value || getDoctorName(params.row.userId)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {params.row.doctorEmail || '-'}
                    </Typography>
                </Box>
            ),
        },
        {
            field: 'monday',
            headerName: 'Dushanba',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'monday'),
        },
        {
            field: 'tuesday',
            headerName: 'Seshanba',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'tuesday'),
        },
        {
            field: 'wednesday',
            headerName: 'Chorshanba',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'wednesday'),
        },
        {
            field: 'thursday',
            headerName: 'Payshanba',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'thursday'),
        },
        {
            field: 'friday',
            headerName: 'Juma',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'friday'),
        },
        {
            field: 'saturday',
            headerName: 'Shanba',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'saturday'),
        },
        {
            field: 'sunday',
            headerName: 'Yakshanba',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'sunday'),
        },
        {
            field: 'actions',
            headerName: 'Amallar',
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
                                transform: 'scale(1.1)'
                            },
                            transition: 'all 0.2s ease'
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
                                transform: 'scale(1.1)'
                            },
                            transition: 'all 0.2s ease'
                        }}
                    >
                        <EditIcon fontSize="small" />
                    </IconButton>
                    {isSuperAdmin && (
                        <IconButton
                            size="small"
                            onClick={() => handleDeleteClick(params.row)}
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
                    )}
                </Box>
            ),
            sortable: false,
            filterable: false,
        },
    ];

    // Filter working hours based on search text
    const filteredWorkingHoursWithSearch = workingHours.filter((workingHour) => {
        if (!searchText) return true;

        const searchLower = searchText.toLowerCase();
        const doctorName = (workingHour.doctorName || getDoctorName(workingHour.userId)).toLowerCase();
        const workingDays = getWorkingDays(workingHour).toLowerCase();

        return (
            doctorName.includes(searchLower) ||
            (workingHour.doctorEmail || '').toLowerCase().includes(searchLower) ||
            (workingHour.doctorPhone || '').toLowerCase().includes(searchLower) ||
            workingDays.includes(searchLower)
        );
    });

    const validateForm = () => {
        const errors = {};

        if (!formData.userId.trim()) {
            errors.userId = 'Shifokorni tanlash shart';
        }

        // Check if at least one day is selected
        const hasWorkingDay = daysOfWeek.some(day => formData[day.key] === 1);
        if (!hasWorkingDay) {
            errors.general = 'Kamida bitta ish kunini tanlash shart';
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleOpenDialog = async (mode, workingHour = null) => {
        setDialogMode(mode);
        setSelectedWorkingHour(workingHour);

        if (mode === 'create') {
            setFormData({
                userId: '',
                dinnerStartTime: '12:30',
                dinnerEndTime: '13:00',
                monday: 0,
                mondayStartTime: '09:00',
                mondayEndTime: '18:00',
                tuesday: 0,
                tuesdayStartTime: '09:00',
                tuesdayEndTime: '18:00',
                wednesday: 0,
                wednesdayStartTime: '09:00',
                wednesdayEndTime: '18:00',
                thursday: 0,
                thursdayStartTime: '09:00',
                thursdayEndTime: '18:00',
                friday: 0,
                fridayStartTime: '09:00',
                fridayEndTime: '18:00',
                saturday: 0,
                saturdayStartTime: '09:00',
                saturdayEndTime: '18:00',
                sunday: 0,
                sundayStartTime: '09:00',
                sundayEndTime: '18:00',
            });
        } else if ((mode === 'edit' || mode === 'view') && workingHour) {
            // For edit and view modes, fetch detailed working hour information
            setDialogLoading(true);
            try {
                const response = await api.post('/api/wh/getById', {
                    id: workingHour.id
                });

                if (response.data.resultCode === 0 && response.data.data) {
                    const whDetails = response.data.data;
                    setFormData({
                        userId: whDetails.userId || '',
                        dinnerStartTime: whDetails.dinnerStartTime?.substring(0, 5) || '12:30',
                        dinnerEndTime: whDetails.dinnerEndTime?.substring(0, 5) || '13:00',
                        monday: whDetails.monday || 0,
                        mondayStartTime: whDetails.mondayStartTime?.substring(0, 5) || '09:00',
                        mondayEndTime: whDetails.mondayEndTime?.substring(0, 5) || '18:00',
                        tuesday: whDetails.tuesday || 0,
                        tuesdayStartTime: whDetails.tuesdayStartTime?.substring(0, 5) || '09:00',
                        tuesdayEndTime: whDetails.tuesdayEndTime?.substring(0, 5) || '18:00',
                        wednesday: whDetails.wednesday || 0,
                        wednesdayStartTime: whDetails.wednesdayStartTime?.substring(0, 5) || '09:00',
                        wednesdayEndTime: whDetails.wednesdayEndTime?.substring(0, 5) || '18:00',
                        thursday: whDetails.thursday || 0,
                        thursdayStartTime: whDetails.thursdayStartTime?.substring(0, 5) || '09:00',
                        thursdayEndTime: whDetails.thursdayEndTime?.substring(0, 5) || '18:00',
                        friday: whDetails.friday || 0,
                        fridayStartTime: whDetails.fridayStartTime?.substring(0, 5) || '09:00',
                        fridayEndTime: whDetails.fridayEndTime?.substring(0, 5) || '18:00',
                        saturday: whDetails.saturday || 0,
                        saturdayStartTime: whDetails.saturdayStartTime?.substring(0, 5) || '09:00',
                        saturdayEndTime: whDetails.saturdayEndTime?.substring(0, 5) || '18:00',
                        sunday: whDetails.sunday || 0,
                        sundayStartTime: whDetails.sundayStartTime?.substring(0, 5) || '09:00',
                        sundayEndTime: whDetails.sundayEndTime?.substring(0, 5) || '18:00',
                    });
                    setSelectedWorkingHour(whDetails);
                } else {
                    // Fallback to using the data from the table
                    setFormData({
                        userId: workingHour.userId || '',
                        dinnerStartTime: workingHour.dinnerStartTime?.substring(0, 5) || '12:30',
                        dinnerEndTime: workingHour.dinnerEndTime?.substring(0, 5) || '13:00',
                        monday: workingHour.monday || 0,
                        mondayStartTime: workingHour.mondayStartTime?.substring(0, 5) || '09:00',
                        mondayEndTime: workingHour.mondayEndTime?.substring(0, 5) || '18:00',
                        tuesday: workingHour.tuesday || 0,
                        tuesdayStartTime: workingHour.tuesdayStartTime?.substring(0, 5) || '09:00',
                        tuesdayEndTime: workingHour.tuesdayEndTime?.substring(0, 5) || '18:00',
                        wednesday: workingHour.wednesday || 0,
                        wednesdayStartTime: workingHour.wednesdayStartTime?.substring(0, 5) || '09:00',
                        wednesdayEndTime: workingHour.wednesdayEndTime?.substring(0, 5) || '18:00',
                        thursday: workingHour.thursday || 0,
                        thursdayStartTime: workingHour.thursdayStartTime?.substring(0, 5) || '09:00',
                        thursdayEndTime: workingHour.thursdayEndTime?.substring(0, 5) || '18:00',
                        friday: workingHour.friday || 0,
                        fridayStartTime: workingHour.fridayStartTime?.substring(0, 5) || '09:00',
                        fridayEndTime: workingHour.fridayEndTime?.substring(0, 5) || '18:00',
                        saturday: workingHour.saturday || 0,
                        saturdayStartTime: workingHour.saturdayStartTime?.substring(0, 5) || '09:00',
                        saturdayEndTime: workingHour.saturdayEndTime?.substring(0, 5) || '18:00',
                        sunday: workingHour.sunday || 0,
                        sundayStartTime: workingHour.sundayStartTime?.substring(0, 5) || '09:00',
                        sundayEndTime: workingHour.sundayEndTime?.substring(0, 5) || '18:00',
                    });
                }
            } catch (error) {
                console.error('Error fetching working hour details:', error);
                toast.error('Ma\'lumotlarni yuklashda xatolik yuz berdi');

                // Fallback to using the data from the table
                setFormData({
                    userId: workingHour.userId || '',
                    dinnerStartTime: workingHour.dinnerStartTime?.substring(0, 5) || '12:30',
                    dinnerEndTime: workingHour.dinnerEndTime?.substring(0, 5) || '13:00',
                    monday: workingHour.monday || 0,
                    mondayStartTime: workingHour.mondayStartTime?.substring(0, 5) || '09:00',
                    mondayEndTime: workingHour.mondayEndTime?.substring(0, 5) || '18:00',
                    tuesday: workingHour.tuesday || 0,
                    tuesdayStartTime: workingHour.tuesdayStartTime?.substring(0, 5) || '09:00',
                    tuesdayEndTime: workingHour.tuesdayEndTime?.substring(0, 5) || '18:00',
                    wednesday: workingHour.wednesday || 0,
                    wednesdayStartTime: workingHour.wednesdayStartTime?.substring(0, 5) || '09:00',
                    wednesdayEndTime: workingHour.wednesdayEndTime?.substring(0, 5) || '18:00',
                    thursday: workingHour.thursday || 0,
                    thursdayStartTime: workingHour.thursdayStartTime?.substring(0, 5) || '09:00',
                    thursdayEndTime: workingHour.thursdayEndTime?.substring(0, 5) || '18:00',
                    friday: workingHour.friday || 0,
                    fridayStartTime: workingHour.fridayStartTime?.substring(0, 5) || '09:00',
                    fridayEndTime: workingHour.fridayEndTime?.substring(0, 5) || '18:00',
                    saturday: workingHour.saturday || 0,
                    saturdayStartTime: workingHour.saturdayStartTime?.substring(0, 5) || '09:00',
                    saturdayEndTime: workingHour.saturdayEndTime?.substring(0, 5) || '18:00',
                    sunday: workingHour.sunday || 0,
                    sundayStartTime: workingHour.sundayStartTime?.substring(0, 5) || '09:00',
                    sundayEndTime: workingHour.sundayEndTime?.substring(0, 5) || '18:00',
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
        setSelectedWorkingHour(null);
        setFormData({
            userId: '',
            dinnerStartTime: '12:30',
            dinnerEndTime: '13:00',
            monday: 0,
            mondayStartTime: '09:00',
            mondayEndTime: '18:00',
            tuesday: 0,
            tuesdayStartTime: '09:00',
            tuesdayEndTime: '18:00',
            wednesday: 0,
            wednesdayStartTime: '09:00',
            wednesdayEndTime: '18:00',
            thursday: 0,
            thursdayStartTime: '09:00',
            thursdayEndTime: '18:00',
            friday: 0,
            fridayStartTime: '09:00',
            fridayEndTime: '18:00',
            saturday: 0,
            saturdayStartTime: '09:00',
            saturdayEndTime: '18:00',
            sunday: 0,
            sundayStartTime: '09:00',
            sundayEndTime: '18:00',
        });
        setValidationErrors({});
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (checked ? 1 : 0) : value
        }));
    };

    const handleSwitchChange = (dayKey) => (event) => {
        setFormData(prev => ({
            ...prev,
            [dayKey]: event.target.checked ? 1 : 0
        }));
    };

    const handleSave = async () => {
        try {
            // Validate form
            if (!validateForm()) {
                toast.error('Iltimos, barcha majburiy maydonlarni to\'ldiring');
                return;
            }

            const requestData = {
                ...formData,
                // Convert time format to HH:mm:ss
                dinnerStartTime: formData.dinnerStartTime ? formData.dinnerStartTime + ':00' : null,
                dinnerEndTime: formData.dinnerEndTime ? formData.dinnerEndTime + ':00' : null,
                mondayStartTime: formData.mondayStartTime + ':00',
                mondayEndTime: formData.mondayEndTime + ':00',
                tuesdayStartTime: formData.tuesdayStartTime + ':00',
                tuesdayEndTime: formData.tuesdayEndTime + ':00',
                wednesdayStartTime: formData.wednesdayStartTime + ':00',
                wednesdayEndTime: formData.wednesdayEndTime + ':00',
                thursdayStartTime: formData.thursdayStartTime + ':00',
                thursdayEndTime: formData.thursdayEndTime + ':00',
                fridayStartTime: formData.fridayStartTime + ':00',
                fridayEndTime: formData.fridayEndTime + ':00',
                saturdayStartTime: formData.saturdayStartTime + ':00',
                saturdayEndTime: formData.saturdayEndTime + ':00',
                sundayStartTime: formData.sundayStartTime + ':00',
                sundayEndTime: formData.sundayEndTime + ':00',
            };

            let response;
            if (dialogMode === 'create') {
                response = await api.post('/api/wh/create', requestData);
            } else {
                response = await api.post('/api/wh/update', {
                    id: selectedWorkingHour.id,
                    data: requestData
                });
            }

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote || 'Ish vaqtlari muvaffaqiyatli saqlandi!');
                handleCloseDialog();
                fetchWorkingHours(); // Refresh the list
            } else {
                toast.error(response.data.resultNote || 'Saqlashda xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving working hours:', error);
            // Show specific error message from backend (already in correct language)
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                (i18n.language === 'ru' ? 'Ошибка при сохранении' : 'Saqlashda xatolik yuz berdi');
            toast.error(errorMessage);
        }
    };

    const handleDeleteClick = (workingHour) => {
        setWorkingHourToDelete(workingHour);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!workingHourToDelete) return;

        try {
            const response = await api.post('/api/wh/delete', { id: workingHourToDelete.id });
            if (response.data.resultCode === 0) {
                toast.success(i18n.language === 'ru' ? 'Рабочие часы успешно удалены' : 'Ish vaqtlari muvaffaqiyatli o\'chirildi');
                fetchWorkingHours(); // Refresh the list
                setDeleteDialogOpen(false);
                setWorkingHourToDelete(null);
            } else {
                toast.error(response.data.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении' : 'O\'chirishda xatolik yuz berdi'));
            }
        } catch (error) {
            console.error('Error deleting working hours:', error);
            toast.error(error.response?.data?.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении рабочих часов' : 'O\'chirishda xatolik yuz berdi'));
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setWorkingHourToDelete(null);
    };

    if (loading) {
        return (
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
                title={t('page_doctor_working_hours') || 'Ish vaqtlari'}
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
                title={t('page_doctor_working_hours') || 'Ish vaqtlari'}
            >
                {/* Content */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                }}>

                    {/* Working Hours DataGrid */}
                    <Paper elevation={0} sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : '0px 4px 16px rgba(76, 91, 167, 0.06)',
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
                                Ish vaqtlari ro'yxati
                            </Typography>
                            <TextField
                                size="small"
                                variant="outlined"
                                placeholder="Qidirish..."
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    width: { xs: '100%', sm: '250px' },
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : '#fff',
                                        fontSize: '0.875rem',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                    }
                                }}
                            />
                        </Box>


                        {/* DataGrid */}
                        <Box sx={{
                            width: '100%',
                            overflowX: 'auto'
                        }}>
                            <DataGrid
                                apiRef={apiRef}
                                rows={filteredWorkingHoursWithSearch}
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
                                        borderTop: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : '2px solid #e9ecef',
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
                                    footerRowSelected: (count) => `${count} ta tanlangan`,
                                    footerTotalRows: 'Jami qatorlar:',
                                    // No results
                                    noRowsLabel: 'Hozircha ish vaqtlari ro\'yxati bo\'sh',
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
                    </Paper>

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
                </Box>
            </ModernLayout>

            {/* Dialog */}
            <Dialog
                open={openDialog}
                onClose={handleCloseDialog}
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
                <DialogTitle>
                    {dialogMode === 'create' && 'Yangi ish vaqti qo\'shish'}
                    {dialogMode === 'edit' && 'Ish vaqtini tahrirlash'}
                    {dialogMode === 'view' && 'Ish vaqti ma\'lumotlari'}
                </DialogTitle>

                <DialogContent>
                    {dialogLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress />
                            <Typography sx={{ ml: 2 }}>Ma'lumotlar yuklanmoqda...</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <FormControl fullWidth error={!!validationErrors.userId}>
                                    <InputLabel>Shifokor *</InputLabel>
                                    <Select
                                        name="userId"
                                        value={formData.userId}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label="Shifokor *"
                                        required
                                    >
                                        {doctors.map((doctor) => (
                                            <MenuItem key={doctor.id} value={doctor.id}>
                                                {doctor.firstname} {doctor.lastname}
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

                            {/* Lunch Time Fields */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Tushlik boshlanish vaqti"
                                    type="time"
                                    name="dinnerStartTime"
                                    value={formData.dinnerStartTime}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    InputLabelProps={{ shrink: true }}
                                    inputProps={{
                                        step: 300, // 5 min intervals
                                        style: { colorScheme: 'dark' }
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '8px',
                                        },
                                        '& input[type="time"]': {
                                            colorScheme: 'light',
                                            '&::-webkit-calendar-picker-indicator': {
                                                filter: 'invert(0.5)',
                                            },
                                            '&::-webkit-datetime-edit-ampm-field': {
                                                display: 'none',
                                            },
                                        },
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Tushlik tugash vaqti"
                                    type="time"
                                    name="dinnerEndTime"
                                    value={formData.dinnerEndTime}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    InputLabelProps={{ shrink: true }}
                                    inputProps={{
                                        step: 300, // 5 min intervals
                                        style: { colorScheme: 'dark' }
                                    }}
                                    sx={{
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '8px',
                                        },
                                        '& input[type="time"]': {
                                            colorScheme: 'light',
                                            '&::-webkit-calendar-picker-indicator': {
                                                filter: 'invert(0.5)',
                                            },
                                            '&::-webkit-datetime-edit-ampm-field': {
                                                display: 'none',
                                            },
                                        },
                                    }}
                                />
                            </Grid>

                            {validationErrors.general && (
                                <Grid item xs={12}>
                                    <Typography variant="body2" color="error" sx={{ textAlign: 'center', p: 1, bgcolor: 'error.light', borderRadius: 1, color: 'white' }}>
                                        {validationErrors.general}
                                    </Typography>
                                </Grid>
                            )}

                            {/* Days of Week */}
                            {daysOfWeek.map((day) => (
                                <Grid item xs={12} key={day.key}>
                                    <Paper sx={{
                                        p: 2,
                                        backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                                        borderRadius: 2.5,
                                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0,0,0,0.05)',
                                    }}>
                                        <Grid container spacing={2} alignItems="center">
                                            <Grid item xs={12} sm={3}>
                                                <FormControlLabel
                                                    control={
                                                        <Switch
                                                            checked={formData[day.key] === 1}
                                                            onChange={handleSwitchChange(day.key)}
                                                            disabled={dialogMode === 'view'}
                                                            color="primary"
                                                        />
                                                    }
                                                    label={
                                                        <Typography variant="body1" fontWeight="600">
                                                            {day.label}
                                                        </Typography>
                                                    }
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    fullWidth
                                                    label="Boshlanish vaqti"
                                                    type="time"
                                                    name={day.startTime}
                                                    value={formData[day.startTime]}
                                                    onChange={handleInputChange}
                                                    disabled={dialogMode === 'view' || formData[day.key] === 0}
                                                    InputLabelProps={{ shrink: true }}
                                                    inputProps={{
                                                        step: 300, // 5 min intervals
                                                        'data-testid': `${day.key}-start-time`,
                                                        style: { colorScheme: 'dark' } // Force 24-hour format
                                                    }}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '8px',
                                                        },
                                                        '& input[type="time"]': {
                                                            colorScheme: 'light',
                                                            '&::-webkit-calendar-picker-indicator': {
                                                                filter: 'invert(0.5)',
                                                            },
                                                            '&::-webkit-datetime-edit-ampm-field': {
                                                                display: 'none',
                                                            },
                                                            '&::-webkit-datetime-edit': {
                                                                color: 'inherit',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    fullWidth
                                                    label="Tugash vaqti"
                                                    type="time"
                                                    name={day.endTime}
                                                    value={formData[day.endTime]}
                                                    onChange={handleInputChange}
                                                    disabled={dialogMode === 'view' || formData[day.key] === 0}
                                                    InputLabelProps={{ shrink: true }}
                                                    inputProps={{
                                                        step: 300, // 5 min intervals
                                                        'data-testid': `${day.key}-end-time`,
                                                        style: { colorScheme: 'dark' } // Force 24-hour format
                                                    }}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '8px',
                                                        },
                                                        '& input[type="time"]': {
                                                            colorScheme: 'light',
                                                            '&::-webkit-calendar-picker-indicator': {
                                                                filter: 'invert(0.5)',
                                                            },
                                                            '&::-webkit-datetime-edit-ampm-field': {
                                                                display: 'none',
                                                            },
                                                            '&::-webkit-datetime-edit': {
                                                                color: 'inherit',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </Grid>
                            ))}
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
                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                '&:hover': {
                                    background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                                },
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
                            ? 'Вы уверены, что хотите удалить рабочие часы?'
                            : 'Ish vaqtlarini o\'chirishni xohlaysizmi?'
                        }
                    </Typography>
                    {workingHourToDelete && (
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
                                {workingHourToDelete.doctorName || getDoctorName(workingHourToDelete.userId)}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                                {i18n.language === 'ru' ? 'Рабочие дни:' : 'Ish kunlari:'} {getWorkingDays(workingHourToDelete)}
                            </Typography>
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