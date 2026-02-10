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
    Tab,
    Tabs,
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
                    {t('rows_per_page') || t('wh_label_rows_per_page') || 'Кўрсатиш:'}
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
                    {t('total') || 'Жами'}: <Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{totalRows}</Box>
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
    const [activeTab, setActiveTab] = useState(0);
    const [onlineWeekDays, setOnlineWeekDays] = useState([]);
    const [onlineWeekDaysLoading, setOnlineWeekDaysLoading] = useState(false);
    const [doctorOnlineDays, setDoctorOnlineDays] = useState([]);
    const [doctorOnlineDaysLoading, setDoctorOnlineDaysLoading] = useState(false);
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
        { key: 'monday', label: t('monday') || 'Душанба', startTime: 'mondayStartTime', endTime: 'mondayEndTime' },
        { key: 'tuesday', label: t('tuesday') || 'Сешанба', startTime: 'tuesdayStartTime', endTime: 'tuesdayEndTime' },
        { key: 'wednesday', label: t('wednesday') || 'Чоршанба', startTime: 'wednesdayStartTime', endTime: 'wednesdayEndTime' },
        { key: 'thursday', label: t('thursday') || 'Пайшанба', startTime: 'thursdayStartTime', endTime: 'thursdayEndTime' },
        { key: 'friday', label: t('friday') || 'Жума', startTime: 'fridayStartTime', endTime: 'fridayEndTime' },
        { key: 'saturday', label: t('saturday') || 'Шанба', startTime: 'saturdayStartTime', endTime: 'saturdayEndTime' },
        { key: 'sunday', label: t('sunday') || 'Якшанба', startTime: 'sundayStartTime', endTime: 'sundayEndTime' },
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
                    label={t('wh_rest_day') || 'Дам'}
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
        return days.join(', ') || (t('wh_rest_days') || 'Дам кунлари');
    };

    const getDoctorName = (userId) => {
        const doctor = doctors.find(d => d.id === userId);
        return doctor ? `${doctor.firstname} ${doctor.lastname}` : (t('wh_unknown_doctor') || 'Номаълум');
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
        fetchOnlineWeekDays();
        fetchDoctorOnlineDays();
    }, []);

    const fetchWorkingHours = async () => {
        try {
            setLoading(true);
            const response = await api.post('/api/wh/getAll', {});

            if (response.data.resultCode === 0) {
                setWorkingHours(response.data.data);
            } else {
                toast.error(response.data.resultNote || (t('wh_toast_load_error') || 'Иш вақтлари маълумотларини юклашда хатолик'));
            }
        } catch (error) {
            console.error('Error fetching working hours:', error);
            toast.error(t('wh_toast_load_error') || 'Иш вақтлари маълумотларини юклашда хатолик');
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

    const fetchOnlineWeekDays = async () => {
        try {
            setOnlineWeekDaysLoading(true);
            const response = await api.post('/api/online-working-days/getAll', {});
            if (response.data.resultCode === 0) {
                setOnlineWeekDays(response.data.data || []);
            } else {
                toast.error(response.data.resultNote || 'Online ish kunlarini yuklashda xatolik');
            }
        } catch (error) {
            console.error('Error fetching online weekdays:', error);
            toast.error('Online ish kunlarini yuklashda xatolik');
            setOnlineWeekDays(daysOfWeek.map((day, index) => ({
                id: `${index + 1}`,
                dayOfWeek: day.key,
                dayOrder: index + 1,
                enabled: 1,
            })));
        } finally {
            setOnlineWeekDaysLoading(false);
        }
    };

    const fetchDoctorOnlineDays = async () => {
        try {
            setDoctorOnlineDaysLoading(true);
            const response = await api.post('/api/doctor-online-days/getAll', {});
            if (response.data.resultCode === 0) {
                setDoctorOnlineDays(response.data.data || []);
            } else {
                toast.error(response.data.resultNote || 'Online doktorlar ish kunlarini yuklashda xatolik');
            }
        } catch (error) {
            console.error('Error fetching doctor online weekdays:', error);
            toast.error('Online doktorlar ish kunlarini yuklashda xatolik');
            setDoctorOnlineDays([]);
        } finally {
            setDoctorOnlineDaysLoading(false);
        }
    };

    const handleToggleOnlineWeekDay = async (dayOfWeek, checked) => {
        const enabled = checked ? 1 : 0;
        const prevRows = onlineWeekDays;

        setOnlineWeekDays(prev => prev.map(row => row.dayOfWeek === dayOfWeek ? { ...row, enabled } : row));

        try {
            const response = await api.post('/api/online-working-days/update', { dayOfWeek, enabled });
            if (response.data.resultCode !== 0) {
                throw new Error(response.data.resultNote || 'Saqlashda xatolik');
            }
        } catch (error) {
            console.error('Error updating online weekday:', error);
            toast.error(error.message || 'Online ish kunini saqlashda xatolik');
            setOnlineWeekDays(prevRows);
        }
    };

    const handleToggleDoctorOnlineDay = async (userId, dayOfWeek, checked) => {
        const enabled = checked ? 1 : 0;
        const prevRows = doctorOnlineDays;

        setDoctorOnlineDays(prev => prev.map(row => row.userId === userId ? { ...row, [dayOfWeek]: enabled } : row));

        try {
            const response = await api.post('/api/doctor-online-days/update', { userId, dayOfWeek, enabled });
            if (response.data.resultCode !== 0) {
                throw new Error(response.data.resultNote || 'Saqlashda xatolik');
            }
        } catch (error) {
            console.error('Error updating doctor online weekday:', error);
            toast.error(error.message || 'Doktor online kunini saqlashda xatolik');
            setDoctorOnlineDays(prevRows);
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
            headerName: t('doctor') || 'Шифокор',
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
            headerName: t('monday') || 'Душанба',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'monday'),
        },
        {
            field: 'tuesday',
            headerName: t('tuesday') || 'Сешанба',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'tuesday'),
        },
        {
            field: 'wednesday',
            headerName: t('wednesday') || 'Чоршанба',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'wednesday'),
        },
        {
            field: 'thursday',
            headerName: t('thursday') || 'Пайшанба',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'thursday'),
        },
        {
            field: 'friday',
            headerName: t('friday') || 'Жума',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'friday'),
        },
        {
            field: 'saturday',
            headerName: t('saturday') || 'Шанба',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'saturday'),
        },
        {
            field: 'sunday',
            headerName: t('sunday') || 'Якшанба',
            flex: 0.8,
            minWidth: 120,
            renderCell: (params) => renderDayChip(params.row, 'sunday'),
        },
        {
            field: 'actions',
            headerName: t('actions') || 'Амаллар',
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

    const doctorOnlineColumns = [
        {
            field: 'id',
            headerName: '№',
            width: 70,
            align: 'center',
            headerAlign: 'center',
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Typography variant="body2" fontWeight="600" color="text.secondary">
                    {params.api.getRowIndexRelativeToVisibleRows(params.row.userId) + 1}
                </Typography>
            ),
        },
        {
            field: 'doctorName',
            headerName: t('doctor') || 'Шифокор',
            minWidth: 240,
            flex: 1.4,
            renderCell: (params) => (
                <Box>
                    <Typography variant="body2" fontWeight="600">
                        {params.value || '-'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {params.row.doctorEmail || '-'}
                    </Typography>
                </Box>
            ),
        },
        ...daysOfWeek.map((day) => ({
            field: day.key,
            headerName: day.label,
            minWidth: 160,
            flex: 1,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                const checked = (params.row?.[day.key] || 0) === 1;
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Switch
                            checked={checked}
                            onChange={(event) => handleToggleDoctorOnlineDay(params.row.userId, day.key, event.target.checked)}
                            size="small"
                        />
                        <Chip
                            label={checked ? (t('wh_work_day') || 'Иш куни') : (t('wh_rest_day') || 'Дам')}
                            size="small"
                            sx={{
                                fontWeight: 700,
                                borderRadius: '8px',
                                backgroundColor: checked
                                    ? (isDark ? 'rgba(129, 199, 132, 0.28)' : 'rgba(129, 199, 132, 0.2)')
                                    : (isDark ? 'rgba(158, 158, 158, 0.25)' : 'rgba(158, 158, 158, 0.12)'),
                                color: checked ? '#2e7d32' : '#616161',
                                border: checked
                                    ? '1px solid rgba(76, 175, 80, 0.35)'
                                    : '1px solid rgba(158, 158, 158, 0.28)',
                            }}
                        />
                    </Box>
                );
            },
        })),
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

    const filteredDoctorOnlineDaysWithSearch = doctorOnlineDays.filter((row) => {
        if (!searchText) return true;
        const searchLower = searchText.toLowerCase();
        return (
            (row.doctorName || '').toLowerCase().includes(searchLower) ||
            (row.doctorEmail || '').toLowerCase().includes(searchLower)
        );
    });

    const getDayFullLabel = (dayKey) => daysOfWeek.find((day) => day.key === dayKey)?.label || dayKey;

    const validateForm = () => {
        const errors = {};

        if (!formData.userId.trim()) {
            errors.userId = t('wh_validation_doctor') || 'Шифокорни танлаш шарт';
        }

        // Check if at least one day is selected
        const hasWorkingDay = daysOfWeek.some(day => formData[day.key] === 1);
        if (!hasWorkingDay) {
            errors.general = t('wh_validation_work_day') || 'Камида битта иш кунини танлаш шарт';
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
                toast.error(t('wh_toast_load_error_detail') || 'Маълумотларни юклашда хатолик юз берди');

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
                toast.error(t('wh_toast_fill_required') || t('fill_all_required') || 'Илтимос, барча мажбурий майдонларни тўлдиринг');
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
                toast.success(response.data.resultNote || (t('wh_toast_save_success') || 'Иш вақтлари муваффақиятли сақланди!'));
                handleCloseDialog();
                fetchWorkingHours(); // Refresh the list
            } else {
                toast.error(response.data.resultNote || (t('wh_toast_save_error') || 'Сақлашда хатолик юз берди'));
            }
        } catch (error) {
            console.error('Error saving working hours:', error);
            // Show specific error message from backend (already in correct language)
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                (i18n.language === 'ru' ? 'Ошибка при сохранении' : (t('wh_toast_save_error') || 'Сақлашда хатолик юз берди'));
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
                toast.success(i18n.language === 'ru' ? 'Рабочие часы успешно удалены' : (t('wh_toast_delete_success') || 'Иш вақтлари муваффақиятли ўчирилди'));
                fetchWorkingHours(); // Refresh the list
                setDeleteDialogOpen(false);
                setWorkingHourToDelete(null);
            } else {
                toast.error(response.data.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении' : (t('wh_toast_delete_error') || 'Ўчиришда хатолик юз берди')));
            }
        } catch (error) {
            console.error('Error deleting working hours:', error);
            toast.error(error.response?.data?.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении рабочих часов' : (t('wh_toast_delete_error') || 'Ўчиришда хатолик юз берди')));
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
                title={t('page_doctor_working_hours') || 'Иш вақтлари'}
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
                title={t('page_doctor_working_hours') || 'Иш вақтлари'}
            >
                {/* Content */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                }}>
                    <Paper elevation={0} sx={{
                        borderRadius: 3,
                        px: 2,
                        py: 1,
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                        background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    }}>
                        <Tabs
                            value={activeTab}
                            onChange={(event, value) => setActiveTab(value)}
                            variant="scrollable"
                            scrollButtons="auto"
                            sx={{
                                '& .MuiTab-root': {
                                    fontWeight: 700,
                                    textTransform: 'none',
                                    minHeight: 44,
                                    borderRadius: 2,
                                    mx: 0.5,
                                    color: 'text.secondary',
                                },
                                '& .Mui-selected': {
                                    color: `${theme.colors.primary} !important`,
                                    backgroundColor: hexToRgba(theme.colors.primary, 0.1),
                                },
                                '& .MuiTabs-indicator': {
                                    height: 3,
                                    borderRadius: 4,
                                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                }
                            }}
                        >
                            <Tab label={t('wh_list_title') || 'Иш вақтлари рўйхати'} />
                            <Tab label="Онлайн иш кунлари" />
                            <Tab label="Онлайн докторлар иш кунлари" />
                        </Tabs>
                    </Paper>

                    {/* Working Hours DataGrid */}
                    {activeTab === 0 && (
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
                                {t('wh_list_title') || 'Иш вақтлари рўйхати'}
                            </Typography>
                            <TextField
                                size="small"
                                variant="outlined"
                                placeholder={t('search') || 'Қидириш...'}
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
                                    footerRowSelected: (count) => (t('wh_footer_rows_selected', { count }) || `${count} та танланган`),
                                    footerTotalRows: t('wh_footer_total_rows') || 'Жами қаторлар:',
                                    noRowsLabel: t('wh_no_rows') || 'Ҳозирча иш вақтлари рўйхати бўш',
                                    errorOverlayDefaultLabel: t('wh_error_overlay') || 'Хатолик юз берди',
                                    MuiTablePagination: {
                                        labelRowsPerPage: t('wh_label_rows_per_page') || t('rows_per_page') || 'Саҳифада:',
                                        labelDisplayedRows: ({ from, to, count }) =>
                                            `${from}–${to} / ${count !== -1 ? count : (t('wh_label_displayed_rows_more', { to }) || `${to} дан кўп`)}`,
                                    },
                                }}
                            />
                        </Box>
                    </Paper>
                    )}

                    {activeTab === 1 && (
                        <Paper elevation={0} sx={{
                            borderRadius: 3,
                            overflow: 'hidden',
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                            background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        }}>
                            <Box sx={{
                                px: 3,
                                py: 2,
                                borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                            }}>
                                <Typography variant="h6" fontWeight="700">Онлайн иш кунлари</Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Ҳафта кунларини on/off қилиб онлайн қабул кунларини бошқаринг.
                                </Typography>
                            </Box>
                            {onlineWeekDaysLoading ? (
                                <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                                    <CircularProgress />
                                </Box>
                            ) : (
                                <Grid container spacing={1.5} sx={{ p: 2 }}>
                                    {daysOfWeek.map((day) => {
                                        const row = onlineWeekDays.find((item) => item.dayOfWeek === day.key);
                                        const checked = (row?.enabled || 0) === 1;
                                        return (
                                            <Grid item xs={12} sm={6} key={day.key}>
                                                <Paper
                                                    elevation={0}
                                                    sx={{
                                                        borderRadius: 2,
                                                        p: 1.5,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        minHeight: 86,
                                                        border: checked
                                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.4)}`
                                                            : (isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.08)'),
                                                        background: checked
                                                            ? `linear-gradient(135deg, ${hexToRgba(theme.colors.primary, 0.12)} 0%, ${hexToRgba(theme.colors.primaryDark, 0.08)} 100%)`
                                                            : (isDark ? 'rgba(45,45,45,0.5)' : 'rgba(255,255,255,0.85)'),
                                                    }}
                                                >
                                                    <Box>
                                                        <Typography variant="subtitle2" fontWeight="700">
                                                            {getDayFullLabel(day.key)}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {checked ? 'Онлайн қабул бор' : 'Онлайн қабул йўқ'}
                                                        </Typography>
                                                    </Box>
                                                    <Switch
                                                        size="small"
                                                        checked={checked}
                                                        onChange={(event) => handleToggleOnlineWeekDay(day.key, event.target.checked)}
                                                        color="primary"
                                                    />
                                                </Paper>
                                            </Grid>
                                        );
                                    })}
                                </Grid>
                            )}
                        </Paper>
                    )}

                    {activeTab === 2 && (
                        <Paper elevation={0} sx={{
                            borderRadius: 3,
                            overflow: 'hidden',
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.4)',
                            background: isDark ? 'rgba(45, 45, 45, 0.8)' : 'rgba(255, 255, 255, 0.6)',
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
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
                                <Typography variant="h6" fontWeight="700">Онлайн докторлар иш кунлари</Typography>
                                <TextField
                                    size="small"
                                    variant="outlined"
                                    placeholder={t('search') || 'Qidirish...'}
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
                                        width: { xs: '100%', sm: '260px' },
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: 2,
                                            backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : '#fff',
                                        },
                                    }}
                                />
                            </Box>

                            <Box sx={{ width: '100%', overflowX: 'auto' }}>
                                <DataGrid
                                    rows={filteredDoctorOnlineDaysWithSearch}
                                    columns={doctorOnlineColumns}
                                    getRowId={(row) => row.userId}
                                    loading={doctorOnlineDaysLoading}
                                    pagination
                                    paginationModel={paginationModel}
                                    onPaginationModelChange={setPaginationModel}
                                    pageSizeOptions={[5, 10, 25, 50, 100]}
                                    disableRowSelectionOnClick
                                    autoHeight
                                    slots={{ pagination: CustomPagination }}
                                    sx={{
                                        border: 'none',
                                        '& .MuiDataGrid-cell': {
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            py: 1.2,
                                            px: 1.5,
                                        },
                                        '& .MuiDataGrid-columnHeaders': {
                                            backgroundColor: isDark ? 'rgba(45, 45, 45, 0.4)' : hexToRgba(theme.colors.primary, 0.03),
                                            borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                        },
                                    }}
                                />
                            </Box>
                        </Paper>
                    )}

                    {/* Floating Action Button */}
                    {activeTab === 0 && (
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
                    )}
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
                    {dialogMode === 'create' && (t('wh_add_title') || 'Янги иш вақти қўшиш')}
                    {dialogMode === 'edit' && (t('wh_edit_title') || 'Иш вақтини таҳрирлаш')}
                    {dialogMode === 'view' && (t('wh_view_title') || 'Иш вақти маълумотлари')}
                </DialogTitle>

                <DialogContent>
                    {dialogLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress />
                            <Typography sx={{ ml: 2 }}>{t('loading') || t('wh_toast_load_error_detail') || 'Маълумотлар юкланмоқда...'}</Typography>
                        </Box>
                    ) : (
                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12}>
                                <FormControl fullWidth error={!!validationErrors.userId}>
                                    <InputLabel>{t('doctor') || 'Шифокор'} *</InputLabel>
                                    <Select
                                        name="userId"
                                        value={formData.userId}
                                        onChange={handleInputChange}
                                        disabled={dialogMode === 'view'}
                                        label={`${t('doctor') || 'Шифокор'} *`}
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
                                    label={t('wh_dinner_start') || 'Тушлик бошланиш вақти'}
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
                                    label={t('wh_dinner_end') || 'Тушлик тугаш вақти'}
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
                                                    label={t('wh_start_time') || 'Бошланиш вақти'}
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
                                                    label={t('wh_end_time') || 'Тугаш вақти'}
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
                        {dialogMode === 'view' ? (t('close') || 'Ёпиш') : (t('cancel') || 'Бекор қилиш')}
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
                            {t('save') || 'Сақлаш'}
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
                            {t('wh_delete_confirm_title') || t('confirm_delete_title') || (i18n.language === 'ru' ? 'Подтверждение удаления' : 'Ўчиришни тасдиқлаш')}
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ pt: 3, pb: 2 }}>
                    <Typography variant="body1" sx={{ mb: 2, color: 'text.primary' }}>
                        {t('wh_confirm_delete_wh') || (i18n.language === 'ru'
                            ? 'Вы уверены, что хотите удалить рабочие часы?'
                            : 'Иш вақтларини ўчиришни хоҳлайсизми?')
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
                                {(t('doctor') || (i18n.language === 'ru' ? 'Врач' : 'Шифокор'))}:
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'text.primary' }}>
                                {workingHourToDelete.doctorName || getDoctorName(workingHourToDelete.userId)}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                                {t('wh_working_days_label') || (i18n.language === 'ru' ? 'Рабочие дни:' : 'Иш кунлари:')} {getWorkingDays(workingHourToDelete)}
                            </Typography>
                        </Box>
                    )}
                    <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary', fontStyle: 'italic' }}>
                        {t('wh_action_irreversible') || (i18n.language === 'ru'
                            ? 'Это действие нельзя отменить.'
                            : 'Бу амални бекор қилиб бўлмайди.')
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
                        {t('cancel') || (i18n.language === 'ru' ? 'Отмена' : 'Бекор қилиш')}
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
                        {t('delete') || (i18n.language === 'ru' ? 'Удалить' : 'Ўчириш')}
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}
