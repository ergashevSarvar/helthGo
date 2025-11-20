// src/pages/Specializations.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Stack,
    CircularProgress,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Work as WorkIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { specializationAPI } from '../api/categories';

export default function Specializations() {
    const { t } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('specializations');
    const [userData, setUserData] = useState(null);
    const [specializations, setSpecializations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedSpecialization, setSelectedSpecialization] = useState(null);
    const [formData, setFormData] = useState({
        nameUz: '',
        nameRu: ''
    });

    useEffect(() => {
        // Get user data from localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                setUserData(JSON.parse(storedUserData));
            } catch (error) {
                console.error('Error parsing user data:', error);
            }
        }
        loadSpecializations();
    }, []);

    const loadSpecializations = async () => {
        setLoading(true);
        try {
            const response = await specializationAPI.getAll();
            if (response.data.resultCode === 0) {
                setSpecializations(response.data.data || []);
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error loading specializations:', error);
            toast.error('Mutaxassisliklarni yuklashda xatolik');
        } finally {
            setLoading(false);
        }
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleOpenDialog = (specialization = null) => {
        if (specialization) {
            setSelectedSpecialization(specialization);
            setFormData({
                nameUz: specialization.nameUz || '',
                nameRu: specialization.nameRu || ''
            });
        } else {
            setSelectedSpecialization(null);
            setFormData({
                nameUz: '',
                nameRu: ''
            });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedSpecialization(null);
        setFormData({
            nameUz: '',
            nameRu: ''
        });
    };

    const handleSave = async () => {
        if (!formData.nameUz.trim()) {
            toast.error('Mutaxassislik nomi (UZ) kiritilishi shart');
            return;
        }

        setLoading(true);
        try {
            let response;
            if (selectedSpecialization) {
                // Update
                response = await specializationAPI.update({
                    id: selectedSpecialization.id,
                    ...formData
                });
            } else {
                // Create
                response = await specializationAPI.create(formData);
            }

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                handleCloseDialog();
                loadSpecializations();
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving specialization:', error);
            toast.error('Saqlashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedSpecialization) return;

        setLoading(true);
        try {
            const response = await specializationAPI.delete(selectedSpecialization.id);
            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                setDeleteDialogOpen(false);
                setSelectedSpecialization(null);
                loadSpecializations();
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error deleting specialization:', error);
            toast.error('O\'chirishda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDeleteDialog = (specialization) => {
        setSelectedSpecialization(specialization);
        setDeleteDialogOpen(true);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        try {
            return new Date(dateString).toLocaleDateString('uz-UZ');
        } catch {
            return '-';
        }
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
                    overflow: 'hidden',
                }}
            >
                <DashboardHeader user={userData} title={t('specializations')} />

                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        borderRadius: '12px',
                        border: '1px solid #e0e0e0',
                        mt: 3,
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <WorkIcon color="primary" />
                            <Typography variant="h5" fontWeight="bold">
                                {t('specializations')}
                            </Typography>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenDialog()}
                            sx={{ borderRadius: '8px' }}
                        >
                            {t('add_new')}
                        </Button>
                    </Box>

                    {loading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Nomi (UZ)</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Nomi (RU)</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Yaratilgan</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Amallar</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {specializations.map((specialization) => (
                                    <TableRow
                                        key={specialization.id}
                                        sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}
                                    >
                                        <TableCell>{specialization.id}</TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {specialization.nameUz || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {specialization.nameRu || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="text.secondary">
                                                {formatDate(specialization.insTime)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1}>
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => handleOpenDialog(specialization)}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleOpenDeleteDialog(specialization)}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {specializations.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">
                                                {t('no_data')}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            </Box>

            {/* Create/Edit Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {selectedSpecialization ? t('edit_specialization') : t('add_specialization')}
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Nomi (UZ) *"
                            value={formData.nameUz}
                            onChange={(e) => setFormData({ ...formData, nameUz: e.target.value })}
                            required
                        />
                        <TextField
                            fullWidth
                            label="Nomi (RU)"
                            value={formData.nameRu}
                            onChange={(e) => setFormData({ ...formData, nameRu: e.target.value })}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>
                        {t('cancel')}
                    </Button>
                    <Button 
                        onClick={handleSave} 
                        variant="contained"
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={20} /> : t('save')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle>{t('confirm_delete')}</DialogTitle>
                <DialogContent>
                    <Typography>
                        "{selectedSpecialization?.nameUz}" {t('confirm_delete_specialization')}?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)}>
                        {t('cancel')}
                    </Button>
                    <Button 
                        onClick={handleDelete} 
                        color="error" 
                        variant="contained"
                        disabled={loading}
                    >
                        {loading ? <CircularProgress size={20} /> : t('delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </Box>
    );
}

