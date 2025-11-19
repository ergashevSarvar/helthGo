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
    Fab,
    InputAdornment,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Event as EventIcon,
    Search as SearchIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import { holidayAPI } from '../api/categories';
import api from '../api/axios';

export default function Holidays() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('holidays');
    const [loading, setLoading] = useState(true);
    const [dialogLoading, setDialogLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [holidays, setHolidays] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, edit, view
    const [selectedHoliday, setSelectedHoliday] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [holidayToDelete, setHolidayToDelete] = useState(null);
    const { t, i18n } = useTranslation();
    const [formData, setFormData] = useState({
        userId: '',
        type: 0,
        description: '',
        startDateTime: '',
        endDateTime: '',
    });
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
        
        if (!formData.userId) {
            errors.userId = t('holiday_user_required');
        }
        if (!formData.startDateTime) {
            errors.startDateTime = t('holiday_start_date_required');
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

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleOpenDialog = async (mode, holiday = null) => {
        setDialogMode(mode);
        setSelectedHoliday(holiday);
        
        if (mode === 'create') {
            setFormData({
                userId: '',
                type: 0,
                description: '',
                startDateTime: '',
                endDateTime: '',
            });
        } else if ((mode === 'edit' || mode === 'view') && holiday) {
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
                setSelectedHoliday(holiday);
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
        setSelectedHoliday(null);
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

            // Convert datetime-local format to ISO string for backend
            const holidayData = {
                ...formData,
                id: dialogMode === 'edit' ? selectedHoliday.id : null,
                startDateTime: formData.startDateTime ? new Date(formData.startDateTime).toISOString() : null,
                endDateTime: formData.endDateTime ? new Date(formData.endDateTime).toISOString() : null,
                type: parseInt(formData.type) || 0,
            };

            let response;
            if (dialogMode === 'create') {
                response = await holidayAPI.create(holidayData);
            } else {
                response = await holidayAPI.update(holidayData);
            }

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
                toast.success(i18n.language === 'ru' ? 'Та\'тил успешно удален' : 'Ta\'til muvaffaqiyatli o\'chirildi');
                fetchHolidays();
                setDeleteDialogOpen(false);
                setHolidayToDelete(null);
            } else {
                toast.error(response.data.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении' : 'O\'chirishda xatolik yuz berdi'));
            }
        } catch (error) {
            console.error('Error deleting holiday:', error);
            toast.error(error.response?.data?.resultNote || (i18n.language === 'ru' ? 'Ошибка при удалении та\'тила' : 'O\'chirishda xatolik yuz berdi'));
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
            return date.toLocaleString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return '-';
        }
    };

    // DataGrid columns definition
    const columns = [
        {
            field: 'id',
            headerName: 'ID',
            width: 100,
            flex: 0,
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
            width: 140,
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
                            {t('page_holidays')}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                            {t('page_holidays_subtitle')}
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
                        {/* Search and DataGrid */}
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
                                    {t('holidays_list')}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('holidays_total', { count: filteredHolidays.length })}
                                </Typography>
                            </Box>

                            {/* Search Field */}
                            <Box sx={{ px: 3, py: 2, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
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
                                maxHeight: 'calc(100vh - 400px)',
                                width: '100%'
                            }}>
                                <DataGrid
                                    rows={filteredHolidays}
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
                    {dialogMode === 'create' && t('holiday_create_title')}
                    {dialogMode === 'edit' && t('holiday_edit_title')}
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
                            ? 'Вы уверены, что хотите удалить та\'тил?'
                            : 'Ta\'tilni o\'chirishni xohlaysizmi?'
                        }
                    </Typography>
                    {holidayToDelete && (
                        <Box sx={{ 
                            bgcolor: 'rgba(255, 107, 107, 0.1)', 
                            borderRadius: '8px', 
                            p: 2,
                            border: '1px solid rgba(255, 107, 107, 0.2)'
                        }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1, color: 'error.main' }}>
                                {t('holiday_doctor')}:
                            </Typography>
                            <Typography variant="body1" sx={{ color: 'text.primary' }}>
                                {getDoctorName(holidayToDelete.userId)}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
                                {t('holiday_start_date')}: {formatDateTime(holidayToDelete.startDateTime)}
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 0.5, color: 'text.secondary' }}>
                                {t('holiday_end_date')}: {formatDateTime(holidayToDelete.endDateTime)}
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

