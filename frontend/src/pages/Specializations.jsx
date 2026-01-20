// src/pages/Specializations.jsx
import React, { useState, useEffect, useMemo, forwardRef, useImperativeHandle, useRef } from 'react';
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
import ModernLayout from '../components/ModernLayout';
import { specializationAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';

const Specializations = forwardRef(({ hideLayout = false }, ref) => {
    const { t } = useTranslation();
    const [activeItem, setActiveItem] = useState('specializations');
    const [userData, setUserData] = useState(null);
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();
    const containerRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    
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
        if (!hideLayout) {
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
        }
        loadSpecializations();
    }, [hideLayout]);

    // Check if container is visible and has width
    useEffect(() => {
        if (containerRef.current) {
            const checkVisibility = () => {
                const rect = containerRef.current.getBoundingClientRect();
                setIsVisible(rect.width > 0 && rect.height > 0);
            };
            
            checkVisibility();
            const observer = new ResizeObserver(checkVisibility);
            observer.observe(containerRef.current);
            
            return () => observer.disconnect();
        }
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

    // Expose openDialog method to parent via ref
    useImperativeHandle(ref, () => ({
        openDialog: () => handleOpenDialog(null)
    }));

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
            field: 'rowNumber',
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
            field: 'id',
            headerName: 'ID',
            width: 100,
            flex: 0,
            align: 'center',
            headerAlign: 'center',
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <Typography variant="body2" fontWeight="600" color="text.secondary">
                    {params.row.id || '-'}
                </Typography>
            ),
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

    const content = (
        <>
                <Box sx={{ 
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    minWidth: 0
                }}>
                    <Paper
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            width: '100%',
                            minWidth: 0,
                            overflow: 'hidden',
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                            background: isDark ? hexToRgba(theme.colors.surface, 0.8) : hexToRgba(theme.colors.surface, 0.6),
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                        }}
                    >
                        <Box sx={{ 
                            px: 3, 
                            py: 2,
                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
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
                        <Box sx={{ px: 3, py: 2, borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}` }}>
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
                                        borderRadius: 2.5,
                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                        border: '2px solid transparent',
                                        '&:hover': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.06),
                                            border: isDark ? `2px solid ${hexToRgba(theme.colors.primary, 0.3)}` : `2px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                                        },
                                        '&.Mui-focused': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#fff',
                                            border: `2px solid ${theme.colors.primary}`,
                                            boxShadow: isDark ? `0 4px 12px ${hexToRgba(theme.colors.primary, 0.3)}` : `0 4px 12px ${hexToRgba(theme.colors.primary, 0.15)}`,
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
                            <Box 
                                ref={containerRef}
                                sx={{ 
                                    height: 'auto',
                                    minHeight: 400,
                                    maxHeight: 'calc(100vh - 400px)',
                                    width: '100%',
                                    minWidth: '100%',
                                    overflowX: 'auto',
                                    position: 'relative'
                                }}
                            >
                                {isVisible && (
                                    <DataGrid
                                        apiRef={apiRef}
                                    rows={filteredSpecializations}
                                    columns={columns}
                                    paginationModel={paginationModel}
                                    onPaginationModelChange={setPaginationModel}
                                    pageSizeOptions={[5, 10, 25, 50]}
                                    checkboxSelection={false}
                                    disableRowSelectionOnClick
                                    autoHeight
                                    disableColumnResize
                                    sx={{
                                        width: '100%',
                                        minWidth: '100%',
                                        border: 'none',
                                        '& .MuiDataGrid-main': {
                                            borderRadius: 0,
                                        },
                                        '& .MuiDataGrid-cell': {
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            py: 1.5,
                                            px: 2,
                                        },
                                        '& .MuiDataGrid-columnHeaders': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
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
                                                backgroundColor: isDark ? `${theme.colors.primary}1A` : hexToRgba(theme.colors.primary, 0.05),
                                                transform: 'scale(1.001)',
                                                boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.08)',
                                            },
                                            '&:nth-of-type(even)': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.02),
                                            },
                                            transition: 'all 0.2s ease',
                                        },
                                        '& .MuiDataGrid-footerContainer': {
                                            borderTop: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            minHeight: '52px',
                                            px: 2,
                                        },
                                        '& .MuiDataGrid-virtualScroller': {
                                            '&::-webkit-scrollbar': {
                                                width: '8px',
                                                height: '8px',
                                            },
                                            '&::-webkit-scrollbar-track': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.05) : hexToRgba(theme.colors.primary, 0.05),
                                                borderRadius: '4px',
                                            },
                                            '&::-webkit-scrollbar-thumb': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.2) : hexToRgba(theme.colors.primary, 0.2),
                                                borderRadius: '4px',
                                                '&:hover': {
                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.4) : hexToRgba(theme.colors.primary, 0.4),
                                                },
                                            },
                                        },
                                    }}
                                    getRowId={(row) => row.id}
                                    localeText={{
                                        footerRowSelected: (count) => `${count} ta tanlangan`,
                                        footerTotalRows: 'Jami qatorlar:',
                                        noRowsLabel: t('no_data'),
                                        errorOverlayDefaultLabel: 'Xatolik yuz berdi',
                                        MuiTablePagination: {
                                            labelRowsPerPage: 'Sahifada:',
                                            labelDisplayedRows: ({ from, to, count }) => 
                                                `${from}–${to} / ${count !== -1 ? count : `${to} dan ko'p`}`,
                                        },
                                    }}
                                />
                                )}
                            </Box>
                        )}
                    </Paper>
                </Box>

                {/* Floating Action Button - Only show when not in Classifier */}
                {!hideLayout && (
                    <Fab
                        color="primary"
                        aria-label="add"
                        sx={{
                            position: 'fixed',
                            bottom: 24,
                            right: 24,
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            boxShadow: `0 8px 24px ${hexToRgba(theme.colors.primary, 0.4)}`,
                            width: 64,
                            height: 64,
                            zIndex: 1000,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                                boxShadow: `0 12px 32px ${hexToRgba(theme.colors.primary, 0.6)}`,
                                transform: 'scale(1.1)',
                            },
                            transition: 'all 0.3s ease'
                        }}
                        onClick={() => handleOpenDialog()}
                    >
                        <AddIcon sx={{ fontSize: 28 }} />
                    </Fab>
                )}
            
            {/* Create/Edit Dialog */}
            <Dialog 
                open={dialogOpen} 
                onClose={handleCloseDialog} 
                maxWidth="sm" 
                fullWidth
                PaperProps={{
                    sx: { 
                        borderRadius: '16px',
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                    }
                }}
            >
                <DialogTitle sx={{ 
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                    borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    {selectedSpecialization ? t('edit_specialization') : t('add_specialization')}
                </DialogTitle>
                <DialogContent sx={{ 
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Nomi (UZ) *"
                            value={formData.nameUz}
                            onChange={(e) => setFormData({ ...formData, nameUz: e.target.value })}
                            required
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                    borderRadius: '12px',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                        },
                                    },
                                    '&.Mui-focused': {
                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                            borderWidth: '2px',
                                        },
                                    },
                                },
                                '& .MuiInputLabel-root': {
                                    '&.Mui-focused': {
                                        color: theme.colors.primary,
                                    },
                                },
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Nomi (RU)"
                            value={formData.nameRu}
                            onChange={(e) => setFormData({ ...formData, nameRu: e.target.value })}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                    borderRadius: '12px',
                                    transition: 'all 0.3s ease',
                                    '&:hover': {
                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                        },
                                    },
                                    '&.Mui-focused': {
                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: theme.colors.primary,
                                            borderWidth: '2px',
                                        },
                                    },
                                },
                                '& .MuiInputLabel-root': {
                                    '&.Mui-focused': {
                                        color: theme.colors.primary,
                                    },
                                },
                            }}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ 
                    p: 3,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button onClick={handleCloseDialog}>
                        {t('cancel')}
                    </Button>
                    <Button 
                        onClick={handleSave} 
                        variant="contained"
                        disabled={loading}
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                            },
                        }}
                    >
                        {loading ? <CircularProgress size={20} /> : t('save')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog 
                open={deleteDialogOpen} 
                onClose={() => setDeleteDialogOpen(false)}
                PaperProps={{
                    sx: { 
                        borderRadius: '16px',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                    }
                }}
            >
                <DialogTitle sx={{ 
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                    borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    {t('confirm_delete')}
                </DialogTitle>
                <DialogContent sx={{ 
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Typography>
                        "{selectedSpecialization?.nameUz}" {t('confirm_delete_specialization')}?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ 
                    p: 3,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button onClick={() => setDeleteDialogOpen(false)}>
                        {t('cancel')}
                    </Button>
                    <Button 
                        onClick={handleDelete} 
                        color="error" 
                        variant="contained"
                        disabled={loading}
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.error} 0%, ${theme.colors.errorDark} 100%)`,
                            boxShadow: `0 4px 12px ${hexToRgba(theme.colors.error, 0.3)}`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.errorDark} 0%, ${hexToRgba(theme.colors.errorDark, 0.8)} 100%)`,
                                boxShadow: `0 6px 16px ${hexToRgba(theme.colors.error, 0.4)}`
                            }
                        }}
                    >
                        {loading ? <CircularProgress size={20} /> : t('delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );

    if (hideLayout) {
        return content;
    }

    return (
        <>
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
            >
                {content}
            </ModernLayout>
        </>
    );
});

Specializations.displayName = 'Specializations';

export default Specializations;

