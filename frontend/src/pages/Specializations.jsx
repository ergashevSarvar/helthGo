// src/pages/Specializations.jsx
import React, { useState, useEffect, useMemo } from 'react';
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
    Stack,
    CircularProgress,
    InputAdornment,
} from '@mui/material';
import { DataGrid, useGridApiRef } from '@mui/x-data-grid';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Work as WorkIcon,
    Search as SearchIcon,
} from '@mui/icons-material';
import { Fab } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { specializationAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';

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
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState({
        page: 0,
        pageSize: 10,
    });
    const apiRef = useGridApiRef();

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');
        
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

    // Filter specializations based on search text
    const filteredSpecializations = useMemo(() => {
        if (!searchText) return specializations;
        
        const searchLower = searchText.toLowerCase();
        return specializations.filter((spec) => {
            const nameUz = (spec.nameUz || '').toLowerCase();
            const nameRu = (spec.nameRu || '').toLowerCase();
            const id = String(spec.id || '').toLowerCase();
            
            return (
                nameUz.includes(searchLower) ||
                nameRu.includes(searchLower) ||
                id.includes(searchLower)
            );
        });
    }, [specializations, searchText]);

    // Define DataGrid columns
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
                // Find index in filteredSpecializations array
                const index = filteredSpecializations.findIndex(row => {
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
            field: 'nameUz',
            headerName: 'Nomi (UZ)',
            flex: 1,
            minWidth: 200,
            renderCell: (params) => (
                <Typography variant="body2" fontWeight={500}>
                    {params.value || '-'}
                </Typography>
            ),
        },
        {
            field: 'nameRu',
            headerName: 'Nomi (RU)',
            flex: 1,
            minWidth: 200,
            renderCell: (params) => (
                <Typography variant="body2">
                    {params.value || '-'}
                </Typography>
            ),
        },
        {
            field: 'insTime',
            headerName: 'Yaratilgan',
            width: 150,
            flex: 0,
            renderCell: (params) => (
                <Typography variant="body2" color="text.secondary">
                    {formatDate(params.value)}
                </Typography>
            ),
        },
        {
            field: 'actions',
            headerName: 'Amallar',
            width: 120,
            flex: 0,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Stack direction="row" spacing={1}>
                    <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleOpenDialog(params.row)}
                    >
                        <EditIcon />
                    </IconButton>
                    <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleOpenDeleteDialog(params.row)}
                    >
                        <DeleteIcon />
                    </IconButton>
                </Stack>
            ),
        },
    ];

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
                <DashboardHeader user={userData} title={t('specializations')} />

                <Paper
                    elevation={0}
                    sx={{
                        borderRadius: '20px',
                        overflow: 'hidden',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                        border: '1px solid rgba(0,0,0,0.05)',
                        mt: 3,
                    }}
                >
                    <Box sx={{ 
                        px: 3, 
                        py: 2,
                        borderBottom: '1px solid rgba(0,0,0,0.06)',
                        backgroundColor: '#f8f9fa',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <WorkIcon color="primary" />
                            <Typography variant="h5" fontWeight="bold">
                                {t('specializations')}
                            </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            {filteredSpecializations.length} {t('specializations')}
                        </Typography>
                    </Box>

                    {/* Search Field */}
                    <Box sx={{ px: 3, py: 2, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                        <TextField
                            fullWidth
                            variant="outlined"
                            placeholder={t('search_specializations') || "Mutaxassislik qidirish (nomi, ID...)"}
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
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Box sx={{ 
                            height: 'calc(100vh - 400px)',
                            minHeight: 500,
                            width: '100%'
                        }}>
                            <DataGrid
                                apiRef={apiRef}
                                rows={filteredSpecializations}
                                columns={columns}
                                paginationModel={paginationModel}
                                onPaginationModelChange={setPaginationModel}
                                pageSizeOptions={[5, 10, 25, 50]}
                                checkboxSelection={false}
                                disableRowSelectionOnClick
                                pagination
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
                                        display: 'flex',
                                        alignItems: 'center',
                                    },
                                }}
                                getRowId={(row) => row.id}
                                slots={{
                                    noRowsOverlay: () => (
                                        <Box sx={{ 
                                            display: 'flex', 
                                            justifyContent: 'center', 
                                            alignItems: 'center', 
                                            height: '100%',
                                            py: 4
                                        }}>
                                            <Typography color="text.secondary">
                                                {t('no_data')}
                                            </Typography>
                                        </Box>
                                    ),
                                }}
                            />
                        </Box>
                    )}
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
                onClick={() => handleOpenDialog()}
            >
                <AddIcon sx={{ fontSize: 28 }} />
            </Fab>
        </Box>
    );
}

