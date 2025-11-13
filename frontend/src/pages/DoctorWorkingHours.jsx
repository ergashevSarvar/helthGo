// src/pages/DoctorWorkingHours.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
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
    Card,
    CardContent,
    Fab,
    Avatar,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Visibility as ViewIcon,
    Schedule as ScheduleIcon,
    Person as PersonIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';

export default function DoctorWorkingHours() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('shifokor-ish-vaqtlari');
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [workingHours, setWorkingHours] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, edit, view
    const [selectedWorkingHour, setSelectedWorkingHour] = useState(null);
    const [formData, setFormData] = useState({
        userId: '',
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

    const daysOfWeek = [
        { key: 'monday', label: 'Dushanba', startTime: 'mondayStartTime', endTime: 'mondayEndTime' },
        { key: 'tuesday', label: 'Seshanba', startTime: 'tuesdayStartTime', endTime: 'tuesdayEndTime' },
        { key: 'wednesday', label: 'Chorshanba', startTime: 'wednesdayStartTime', endTime: 'wednesdayEndTime' },
        { key: 'thursday', label: 'Payshanba', startTime: 'thursdayStartTime', endTime: 'thursdayEndTime' },
        { key: 'friday', label: 'Juma', startTime: 'fridayStartTime', endTime: 'fridayEndTime' },
        { key: 'saturday', label: 'Shanba', startTime: 'saturdayStartTime', endTime: 'saturdayEndTime' },
        { key: 'sunday', label: 'Yakshanba', startTime: 'sundayStartTime', endTime: 'sundayEndTime' },
    ];

    useEffect(() => {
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
            // Mock doctors data - bu yerda real API dan olish kerak
            setDoctors([
                { id: '1', firstname: 'Alisher', lastname: 'Valiyev', userType: 'doctor' },
                { id: '2', firstname: 'Malika', lastname: 'Tosheva', userType: 'doctor' },
            ]);
        } catch (error) {
            console.error('Error fetching doctors:', error);
        }
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleOpenDialog = (mode, workingHour = null) => {
        setDialogMode(mode);
        setSelectedWorkingHour(workingHour);
        
        if (mode === 'create') {
            setFormData({
                userId: '',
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
        } else if (mode === 'edit' && workingHour) {
            setFormData({
                userId: workingHour.userId || '',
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
        
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedWorkingHour(null);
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
            if (!formData.userId) {
                toast.error('Shifokorni tanlang');
                return;
            }

            const requestData = {
                ...formData,
                // Convert time format to HH:mm:ss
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
            toast.error(error.response?.data?.resultNote || 'Saqlashda xatolik yuz berdi');
        }
    };

    const handleDelete = async (workingHour) => {
        if (window.confirm(`${workingHour.doctorName} ning ish vaqtlarini o'chirishni xohlaysizmi?`)) {
            try {
                const response = await api.post('/api/wh/delete', { id: workingHour.id });
                
                if (response.data.resultCode === 0) {
                    toast.success('Ish vaqtlari muvaffaqiyatli o\'chirildi');
                    fetchWorkingHours(); // Refresh the list
                } else {
                    toast.error(response.data.resultNote || 'O\'chirishda xatolik yuz berdi');
                }
            } catch (error) {
                console.error('Error deleting working hours:', error);
                toast.error('O\'chirishda xatolik yuz berdi');
            }
        }
    };

    const getWorkingDays = (workingHour) => {
        const days = [];
        daysOfWeek.forEach(day => {
            if (workingHour[day.key] === 1) {
                days.push(day.label.substring(0, 3)); // First 3 letters
            }
        });
        return days.join(', ');
    };

    const getDoctorName = (userId) => {
        const doctor = doctors.find(d => d.id === userId);
        return doctor ? `${doctor.firstname} ${doctor.lastname}` : 'Noma\'lum';
    };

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
                            background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                            color: 'white',
                            p: 4,
                        }}
                    >
                        <Typography variant="h4" fontWeight="bold">
                            Shifokor Ish Vaqtlari
                        </Typography>
                        <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>
                            Shifokorlar ish jadvalini boshqarish
                        </Typography>
                    </Box>

                    {/* Content */}
                    <Box sx={{ p: 4 }}>
                        {/* Stats Cards */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: 'secondary.main' }}>
                                                <ScheduleIcon />
                                            </Avatar>
                                            <Box>
                                                <Typography variant="h4" fontWeight="bold">
                                                    {workingHours.length}
                                                </Typography>
                                                <Typography color="text.secondary">
                                                    Ish jadvallari
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Working Hours Table */}
                        <Paper elevation={3} sx={{ borderRadius: '16px', overflow: 'hidden' }}>
                            <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
                                <Typography variant="h6" fontWeight="bold">
                                    Ish vaqtlari ro'yxati
                                </Typography>
                            </Box>
                            
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                                            <TableCell>Shifokor</TableCell>
                                            <TableCell>Ish kunlari</TableCell>
                                            <TableCell>Dushanba</TableCell>
                                            <TableCell>Seshanba</TableCell>
                                            <TableCell>Chorshanba</TableCell>
                                            <TableCell>Payshanba</TableCell>
                                            <TableCell>Juma</TableCell>
                                            <TableCell>Amallar</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {workingHours.map((workingHour) => (
                                            <TableRow key={workingHour.id} hover>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight="bold">
                                                        {workingHour.doctorName || getDoctorName(workingHour.userId)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2">
                                                        {getWorkingDays(workingHour)}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>
                                                    {workingHour.monday === 1 ? (
                                                        <Chip
                                                            label={`${workingHour.mondayStartTime?.substring(0, 5)} - ${workingHour.mondayEndTime?.substring(0, 5)}`}
                                                            color="success"
                                                            size="small"
                                                        />
                                                    ) : (
                                                        <Chip label="Dam" color="default" size="small" />
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {workingHour.tuesday === 1 ? (
                                                        <Chip
                                                            label={`${workingHour.tuesdayStartTime?.substring(0, 5)} - ${workingHour.tuesdayEndTime?.substring(0, 5)}`}
                                                            color="success"
                                                            size="small"
                                                        />
                                                    ) : (
                                                        <Chip label="Dam" color="default" size="small" />
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {workingHour.wednesday === 1 ? (
                                                        <Chip
                                                            label={`${workingHour.wednesdayStartTime?.substring(0, 5)} - ${workingHour.wednesdayEndTime?.substring(0, 5)}`}
                                                            color="success"
                                                            size="small"
                                                        />
                                                    ) : (
                                                        <Chip label="Dam" color="default" size="small" />
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {workingHour.thursday === 1 ? (
                                                        <Chip
                                                            label={`${workingHour.thursdayStartTime?.substring(0, 5)} - ${workingHour.thursdayEndTime?.substring(0, 5)}`}
                                                            color="success"
                                                            size="small"
                                                        />
                                                    ) : (
                                                        <Chip label="Dam" color="default" size="small" />
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {workingHour.friday === 1 ? (
                                                        <Chip
                                                            label={`${workingHour.fridayStartTime?.substring(0, 5)} - ${workingHour.fridayEndTime?.substring(0, 5)}`}
                                                            color="success"
                                                            size="small"
                                                        />
                                                    ) : (
                                                        <Chip label="Dam" color="default" size="small" />
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleOpenDialog('view', workingHour)}
                                                            sx={{ color: 'info.main' }}
                                                        >
                                                            <ViewIcon />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleOpenDialog('edit', workingHour)}
                                                            sx={{ color: 'warning.main' }}
                                                        >
                                                            <EditIcon />
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleDelete(workingHour)}
                                                            sx={{ color: 'error.main' }}
                                                        >
                                                            <DeleteIcon />
                                                        </IconButton>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    </Box>

                    {/* Floating Action Button */}
                    <Fab
                        color="secondary"
                        aria-label="add"
                        sx={{
                            position: 'fixed',
                            bottom: 24,
                            right: 24,
                            background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                        }}
                        onClick={() => handleOpenDialog('create')}
                    >
                        <AddIcon />
                    </Fab>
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
                    {dialogMode === 'create' && 'Yangi ish vaqti qo\'shish'}
                    {dialogMode === 'edit' && 'Ish vaqtini tahrirlash'}
                    {dialogMode === 'view' && 'Ish vaqti ma\'lumotlari'}
                </DialogTitle>
                
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Shifokor</InputLabel>
                                <Select
                                    name="userId"
                                    value={formData.userId}
                                    onChange={handleInputChange}
                                    disabled={dialogMode === 'view'}
                                    label="Shifokor"
                                    required
                                >
                                    {doctors.map((doctor) => (
                                        <MenuItem key={doctor.id} value={doctor.id}>
                                            {doctor.firstname} {doctor.lastname}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>

                        {/* Days of Week */}
                        {daysOfWeek.map((day) => (
                            <Grid item xs={12} key={day.key}>
                                <Paper sx={{ p: 2, backgroundColor: '#f8f9fa' }}>
                                    <Grid container spacing={2} alignItems="center">
                                        <Grid item xs={12} sm={3}>
                                            <FormControlLabel
                                                control={
                                                    <Switch
                                                        checked={formData[day.key] === 1}
                                                        onChange={handleSwitchChange(day.key)}
                                                        disabled={dialogMode === 'view'}
                                                    />
                                                }
                                                label={day.label}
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
                                            />
                                        </Grid>
                                    </Grid>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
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
                                background: 'linear-gradient(135deg, #764ba2 0%, #667eea 100%)',
                            }}
                        >
                            Saqlash
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}
