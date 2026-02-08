// src/pages/Categories.jsx
import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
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
    Alert,
    CircularProgress,
    FormControl,
    FormControlLabel,
    Radio,
    RadioGroup,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Category as CategoryIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import DraggableFab from '../components/DraggableFab';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ModernLayout from '../components/ModernLayout';
import { categoryAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';
import { useCategories } from '../hooks/useClassifierData';
import { useQueryClient } from '@tanstack/react-query';

const Categories = forwardRef(({ hideLayout = false }, ref) => {
    const { t } = useTranslation();
    const [activeItem, setActiveItem] = useState('categories');
    const [userData, setUserData] = useState(null);
    const isSuperAdmin = (userData?.userType || userData?.user_type)?.toLowerCase() === 'superadmin';
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();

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
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [formData, setFormData] = useState({
        nameUz: '',
        nameRu: '',
        show: 0,
    });

    const queryClient = useQueryClient();
    const { data: categories = [], isLoading: loading, error } = useCategories();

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
    }, []);

    useEffect(() => {
        if (error) {
            toast.error(error.message || 'Kategoriyalarni yuklashda xatolik');
        }
    }, [error]);

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleOpenDialog = (category = null) => {
        if (category) {
            setSelectedCategory(category);
            setFormData({
                nameUz: category.nameUz || '',
                nameRu: category.nameRu || '',
                show: typeof category.show === 'number' ? category.show : 0,
            });
        } else {
            setSelectedCategory(null);
            setFormData({
                nameUz: '',
                nameRu: '',
                show: 0,
            });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedCategory(null);
        setFormData({
            nameUz: '',
            nameRu: '',
            show: 0,
        });
    };

    const handleSave = async () => {
        if (!formData.nameUz.trim()) {
            toast.error('Kategoriya nomi (UZ) kiritilishi shart');
            return;
        }

        setActionLoading(true);
        try {
            let response;
            if (selectedCategory) {
                // Update
                response = await categoryAPI.update({
                    id: selectedCategory.id,
                    ...formData
                });
            } else {
                // Create
                response = await categoryAPI.create(formData);
            }

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                handleCloseDialog();
                queryClient.invalidateQueries({ queryKey: ['categories'] });
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving category:', error);
            toast.error('Saqlashda xatolik yuz berdi');
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedCategory) return;

        setActionLoading(true);
        try {
            const response = await categoryAPI.delete(selectedCategory.id);
            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                setDeleteDialogOpen(false);
                setSelectedCategory(null);
                queryClient.invalidateQueries({ queryKey: ['categories'] });
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error deleting category:', error);
            toast.error('O\'chirishda xatolik yuz berdi');
        } finally {
            setActionLoading(false);
        }
    };

    const handleOpenDeleteDialog = (category) => {
        setSelectedCategory(category);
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

    const content = (
        <>
            <Box sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%'
            }}>
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        borderRadius: 3,
                        width: '100%',
                        overflow: 'hidden',
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                        background: isDark ? hexToRgba(theme.colors.surface, 0.8) : hexToRgba(theme.colors.surface, 0.6),
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <CategoryIcon color="primary" />
                            <Typography variant="h5" fontWeight="bold">
                                {t('categories')} ({categories.length} {t('ta') || 'ta'})
                            </Typography>
                        </Box>
                    </Box>

                    {loading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                        <Table>
                            <TableHead>
                                <TableRow sx={{
                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                }}>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }} align="center">{t('col_no') || '№'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }} align="center">{t('col_id') || 'ID'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_name_uz') || 'Номи (УЗ)'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_name_ru') || 'Номи (РУ)'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }} align="center">{t('col_show_in_bot') || 'Ботда кўриниши'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_created') || t('created_date') || 'Яратилган'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_actions') || 'Амаллар'}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {categories.map((category, index) => (
                                    <TableRow
                                        key={category.id}
                                        sx={{
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.1) : hexToRgba(theme.colors.primary, 0.05),
                                            },
                                            '&:nth-of-type(even)': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.02),
                                            },
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }} align="center">
                                            <Typography variant="body2" fontWeight="600" color="text.secondary">
                                                {index + 1}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }} align="center">
                                            <Typography variant="body2" fontWeight="600" color="text.secondary">
                                                {category.id || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" fontWeight={500}>
                                                {category.nameUz || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2">
                                                {category.nameRu || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }} align="center">
                                            <Box
                                                sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: '6px',
                                                    backgroundColor: category.show === 1
                                                        ? 'rgba(76, 175, 80, 0.1)'
                                                        : 'rgba(244, 67, 54, 0.1)',
                                                }}
                                            >
                                                {category.show === 1 ? (
                                                    <VisibilityIcon
                                                        sx={{
                                                            color: '#4caf50',
                                                            fontSize: 18,
                                                        }}
                                                    />
                                                ) : (
                                                    <VisibilityOffIcon
                                                        sx={{
                                                            color: '#f44336',
                                                            fontSize: 18,
                                                        }}
                                                    />
                                                )}
                                            </Box>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" color="text.secondary">
                                                {formatDate(category.insTime)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        }}>
                                            <Stack direction="row" spacing={1}>
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => handleOpenDialog(category)}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                                {isSuperAdmin && (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleOpenDeleteDialog(category)}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                )}
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {categories.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            align="center"
                                            sx={{
                                                py: 4,
                                                borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            }}
                                        >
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

            {/* Floating Action Button - Only show when not in Classifier */}
            {!hideLayout && (
                <DraggableFab
                    color="primary"
                    aria-label="add"
                    sx={{
                        background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                        boxShadow: `0 8px 24px ${hexToRgba(theme.colors.primary, 0.4)}`,
                        '&:hover': {
                            background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                            boxShadow: `0 12px 32px ${hexToRgba(theme.colors.primary, 0.6)}`,
                            transform: 'scale(1.1)',
                        },
                        transition: 'all 0.3s ease'
                    }}
                    onClick={() => handleOpenDialog()}
                >
                    <AddIcon sx={{ fontSize: 20 }} />
                </DraggableFab>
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
                    {selectedCategory ? (t('clf_modal_cat_edit') || 'Категорияни таҳрирлаш') : (t('clf_modal_cat_add') || 'Янги категория')}
                </DialogTitle>
                <DialogContent sx={{
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label={`${t('col_name_uz') || 'Номи (УЗ)'} *`}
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
                            label={t('col_name_ru') || 'Номи (РУ)'}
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
                        <FormControl>
                            <Typography variant="body2" sx={{ mb: 0.5 }}>
                                {t('clf_show_in_bot_question') || 'Ботда кўринишини?'}
                            </Typography>
                            <RadioGroup
                                row
                                value={String(formData.show ?? 0)}
                                onChange={(e) => setFormData({ ...formData, show: Number(e.target.value) })}
                            >
                                <FormControlLabel value="1" control={<Radio />} label={t('clf_yes') || t('yes') || 'Ҳа'} />
                                <FormControlLabel value="0" control={<Radio />} label={t('clf_no') || 'Йўқ'} />
                            </RadioGroup>
                        </FormControl>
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
                        disabled={actionLoading}
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                            },
                        }}
                    >
                        {actionLoading ? <CircularProgress size={20} /> : t('save')}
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
                    {t('clf_confirm_delete_title') || t('confirm_delete_title') || 'Ўчиришни тасдиқлаш'}
                </DialogTitle>
                <DialogContent sx={{
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Typography>
                        {t('clf_confirm_delete_category', { name: selectedCategory?.nameUz || '' }) || `«${selectedCategory?.nameUz || ''}» категориясини ўчиришни хоҳлайсизми?`}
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
                        disabled={actionLoading}
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.error} 0%, ${theme.colors.errorDark} 100%)`,
                            boxShadow: `0 4px 12px ${hexToRgba(theme.colors.error, 0.3)}`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.errorDark} 0%, ${hexToRgba(theme.colors.errorDark, 0.8)} 100%)`,
                                boxShadow: `0 6px 16px ${hexToRgba(theme.colors.error, 0.4)}`
                            }
                        }}
                    >
                        {actionLoading ? <CircularProgress size={20} /> : t('delete')}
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

Categories.displayName = 'Categories';

export default Categories;
