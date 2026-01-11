// src/pages/LowCategories.jsx 2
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
    Alert,
    CircularProgress,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    SubdirectoryArrowRight as LowCategoryIcon,
} from '@mui/icons-material';
import { Fab } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { lowCategoryAPI, categoryAPI, topCategoryAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';

export default function LowCategories() {
    const { t, i18n } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('low_categories');
    const [userData, setUserData] = useState(null);
    const [lowCategories, setLowCategories] = useState([]);
    const [categories, setCategories] = useState([]);
    const [topCategories, setTopCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [formData, setFormData] = useState({
        nameUz: '',
        nameRu: '',
        categoryId: '',
        topCategoryId: '',
        price1: '',
        price2: '',
        treatTime: '',
        breakTime: ''
    });
    const [errors, setErrors] = useState({
        nameUz: '',
        nameRu: '',
        categoryId: '',
        topCategoryId: '',
        price1: '',
        price2: '',
        treatTime: '',
        breakTime: ''
    });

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
        loadLowCategories();
        loadCategories();
        loadTopCategories();
    }, []);

    const loadLowCategories = async () => {
        setLoading(true);
        try {
            const response = await lowCategoryAPI.getAll();
            if (response.data.resultCode === 0) {
                setLowCategories(response.data.data || []);
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error loading low categories:', error);
            toast.error('Quyi kategoriyalarni yuklashda xatolik');
        } finally {
            setLoading(false);
        }
    };

    const loadCategories = async () => {
        try {
            const response = await categoryAPI.getAll();
            if (response.data.resultCode === 0) {
                setCategories(response.data.data || []);
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const loadTopCategories = async () => {
        try {
            const response = await topCategoryAPI.getAll();
            if (response.data.resultCode === 0) {
                setTopCategories(response.data.data || []);
            }
        } catch (error) {
            console.error('Error loading top categories:', error);
        }
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleOpenDialog = (category = null) => {
        // Errors'ni tozalash
        setErrors({
            nameUz: '',
            nameRu: '',
            categoryId: '',
            topCategoryId: '',
            price1: '',
            price2: '',
            treatTime: '',
            breakTime: ''
        });

        if (category) {
            setSelectedCategory(category);
            setFormData({
                nameUz: category.nameUz || '',
                nameRu: category.nameRu || '',
                categoryId: category.categoryId || '',
                topCategoryId: category.topCategoryId || '',
                price1: category.price1 || '',
                price2: category.price2 || '',
                treatTime: category.treatTime || '',
                breakTime: category.breakTime || ''
            });
        } else {
            setSelectedCategory(null);
            setFormData({
                nameUz: '',
                nameRu: '',
                categoryId: '',
                topCategoryId: '',
                price1: '',
                price2: '',
                treatTime: '',
                breakTime: ''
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
            categoryId: '',
            topCategoryId: '',
            price1: '',
            price2: '',
            treatTime: '',
            breakTime: ''
        });
        setErrors({
            nameUz: '',
            nameRu: '',
            categoryId: '',
            topCategoryId: '',
            price1: '',
            price2: '',
            treatTime: '',
            breakTime: ''
        });
    };

    const handleSave = async () => {
        // Barcha maydonlarni validatsiya qilish
        const newErrors = {
            nameUz: '',
            nameRu: '',
            categoryId: '',
            topCategoryId: '',
            price1: '',
            price2: '',
            treatTime: '',
            breakTime: ''
        };

        let hasErrors = false;

        if (!formData.nameUz || !formData.nameUz.trim()) {
            newErrors.nameUz = t('low_category_name_uz_required');
            hasErrors = true;
        }

        if (!formData.nameRu || !formData.nameRu.trim()) {
            newErrors.nameRu = t('low_category_name_ru_required');
            hasErrors = true;
        }

        if (!formData.categoryId) {
            newErrors.categoryId = t('low_category_category_required');
            hasErrors = true;
        }

        if (!formData.topCategoryId) {
            newErrors.topCategoryId = t('low_category_top_category_required');
            hasErrors = true;
        }

        if (!formData.price1 || formData.price1 === '' || parseInt(formData.price1) <= 0) {
            newErrors.price1 = t('low_category_price1_required');
            hasErrors = true;
        }

        if (!formData.price2 || formData.price2 === '' || parseInt(formData.price2) <= 0) {
            newErrors.price2 = t('low_category_price2_required');
            hasErrors = true;
        }

        if (!formData.treatTime || formData.treatTime === '' || parseInt(formData.treatTime) <= 0) {
            newErrors.treatTime = t('low_category_treat_time_required');
            hasErrors = true;
        }

        if (!formData.breakTime || formData.breakTime === '' || parseInt(formData.breakTime) <= 0) {
            newErrors.breakTime = t('low_category_break_time_required');
            hasErrors = true;
        }

        // Error state'ni yangilash
        setErrors(newErrors);

        // Agar xatoliklar bo'lsa, saqlashni to'xtatish
        if (hasErrors) {
            return;
        }

        setLoading(true);
        try {
            let response;
            if (selectedCategory) {
                // Update - convert empty strings to 0 for numbers
                const dataToSend = {
                    id: selectedCategory.id,
                    ...formData,
                    price1: formData.price1 === '' ? 0 : parseInt(formData.price1),
                    price2: formData.price2 === '' ? 0 : parseInt(formData.price2),
                    treatTime: formData.treatTime === '' ? 0 : parseInt(formData.treatTime),
                    breakTime: formData.breakTime === '' ? 0 : parseInt(formData.breakTime)
                };
                response = await lowCategoryAPI.update(dataToSend);
            } else {
                // Create - convert empty strings to 0 for numbers
                const dataToSend = {
                    ...formData,
                    price1: formData.price1 === '' ? 0 : parseInt(formData.price1),
                    price2: formData.price2 === '' ? 0 : parseInt(formData.price2),
                    treatTime: formData.treatTime === '' ? 0 : parseInt(formData.treatTime),
                    breakTime: formData.breakTime === '' ? 0 : parseInt(formData.breakTime)
                };
                response = await lowCategoryAPI.create(dataToSend);
            }

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                handleCloseDialog();
                loadLowCategories();
                // Errors'ni tozalash
                setErrors({
                    nameUz: '',
                    nameRu: '',
                    categoryId: '',
                    topCategoryId: '',
                    price1: '',
                    price2: '',
                    treatTime: '',
                    breakTime: ''
                });
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving category:', error);
            toast.error('Saqlashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedCategory) return;

        setLoading(true);
        try {
            const response = await lowCategoryAPI.delete(selectedCategory.id);
            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                setDeleteDialogOpen(false);
                setSelectedCategory(null);
                loadLowCategories();
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error deleting category:', error);
            toast.error('O\'chirishda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDeleteDialog = (category) => {
        setSelectedCategory(category);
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

    const getCategoryName = (categoryId) => {
        const category = categories.find(cat => cat.id.toString() === categoryId);
        return category ? category.nameUz : 'Noma\'lum';
    };

    const getTopCategoryName = (topCategory) => {
        if (!topCategory) return '';
        const currentLang = i18n.language || 'uz';
        return currentLang === 'ru' ? (topCategory.nameRu || topCategory.nameUz) : (topCategory.nameUz || topCategory.nameRu);
    };

    const getTopCategoryNameById = (topCategoryId) => {
        if (!topCategoryId) return '-';
        const topCategory = topCategories.find(tc => tc.id.toString() === topCategoryId);
        return topCategory ? getTopCategoryName(topCategory) : 'Noma\'lum';
    };

    const formatPrice = (price) => {
        if (!price || price === 0) return '-';
        return new Intl.NumberFormat('uz-UZ').format(price) + ' UZS';
    };

    const formatTime = (minutes) => {
        if (!minutes || minutes === 0) return '-';
        return `${minutes} daqiqa`;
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
                    overflow: { xs: 'auto', md: 'auto' },
                    overflowX: 'hidden',
                }}
            >
                <DashboardHeader user={userData} title={t('low_categories')} />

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
                            <LowCategoryIcon color="primary" />
                            <Typography variant="h5" fontWeight="bold">
                                {t('low_categories')}
                            </Typography>
                        </Box>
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
                                    <TableCell sx={{ fontWeight: 600 }} align="center">№</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Nomi (UZ)</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Nomi (RU)</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Yuqori kategoriya</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Kategoriya</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Narx 1</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Narx 2</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>O'rtacha muolaja vaqti</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Tanaffus vaqti</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Amallar</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {lowCategories.map((category, index) => (
                                    <TableRow
                                        key={category.id}
                                        sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}
                                    >
                                        <TableCell align="center">
                                            <Typography variant="body2" fontWeight="600" color="text.secondary">
                                                {index + 1}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {category.nameUz || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {category.nameRu || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="primary">
                                                {getTopCategoryNameById(category.topCategoryId)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="primary">
                                                {getCategoryName(category.categoryId)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="success.main">
                                                {formatPrice(category.price1)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="success.main">
                                                {formatPrice(category.price2)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="info.main">
                                                {formatTime(category.treatTime)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" color="warning.main">
                                                {formatTime(category.breakTime)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={1}>
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => handleOpenDialog(category)}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleOpenDeleteDialog(category)}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {lowCategories.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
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
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>
                    {selectedCategory ? 'Quyi kategoriyani tahrirlash' : 'Yangi quyi kategoriya'}
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Nomi (UZ) *"
                            value={formData.nameUz}
                            onChange={(e) => {
                                setFormData({ ...formData, nameUz: e.target.value });
                                if (errors.nameUz) {
                                    setErrors({ ...errors, nameUz: '' });
                                }
                            }}
                            error={!!errors.nameUz}
                            helperText={errors.nameUz}
                            required
                        />
                        <TextField
                            fullWidth
                            label="Nomi (RU)"
                            value={formData.nameRu}
                            onChange={(e) => {
                                setFormData({ ...formData, nameRu: e.target.value });
                                if (errors.nameRu) {
                                    setErrors({ ...errors, nameRu: '' });
                                }
                            }}
                            error={!!errors.nameRu}
                            helperText={errors.nameRu}
                        />
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <FormControl fullWidth required error={!!errors.categoryId}>
                                <InputLabel>Asosiy kategoriya</InputLabel>
                                <Select
                                    value={formData.categoryId}
                                    label="Asosiy kategoriya"
                                    onChange={(e) => {
                                        setFormData({ ...formData, categoryId: e.target.value });
                                        if (errors.categoryId) {
                                            setErrors({ ...errors, categoryId: '' });
                                        }
                                    }}
                                >
                                    {categories.map((category) => (
                                        <MenuItem key={category.id} value={category.id.toString()}>
                                            {category.nameUz}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {errors.categoryId && (
                                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                                        {errors.categoryId}
                                    </Typography>
                                )}
                            </FormControl>
                            <FormControl fullWidth error={!!errors.topCategoryId}>
                                <InputLabel>Yuqori kategoriya</InputLabel>
                                <Select
                                    value={formData.topCategoryId}
                                    label="Yuqori kategoriya"
                                    onChange={(e) => {
                                        setFormData({ ...formData, topCategoryId: e.target.value });
                                        if (errors.topCategoryId) {
                                            setErrors({ ...errors, topCategoryId: '' });
                                        }
                                    }}
                                >
                                    {topCategories.map((topCategory) => (
                                        <MenuItem key={topCategory.id} value={topCategory.id.toString()}>
                                            {getTopCategoryName(topCategory)}
                                        </MenuItem>
                                    ))}
                                </Select>
                                {errors.topCategoryId && (
                                    <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>
                                        {errors.topCategoryId}
                                    </Typography>
                                )}
                            </FormControl>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Narx 1 (UZS)"
                                type="text"
                                value={formData.price1}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Faqat raqamlar va bo'sh qator qabul qilinadi
                                    if (value === '' || /^\d+$/.test(value)) {
                                        setFormData({ ...formData, price1: value });
                                        if (errors.price1) {
                                            setErrors({ ...errors, price1: '' });
                                        }
                                    }
                                }}
                                error={!!errors.price1}
                                helperText={errors.price1 || ''}
                            />
                            <TextField
                                fullWidth
                                label="Narx 2 (UZS)"
                                type="text"
                                value={formData.price2}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Faqat raqamlar va bo'sh qator qabul qilinadi
                                    if (value === '' || /^\d+$/.test(value)) {
                                        setFormData({ ...formData, price2: value });
                                        if (errors.price2) {
                                            setErrors({ ...errors, price2: '' });
                                        }
                                    }
                                }}
                                error={!!errors.price2}
                                helperText={errors.price2 || ''}
                            />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="O'rtacha muolaja vaqti (daqiqa)"
                                type="text"
                                value={formData.treatTime}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Faqat raqamlar va bo'sh qator qabul qilinadi
                                    if (value === '' || /^\d+$/.test(value)) {
                                        setFormData({ ...formData, treatTime: value });
                                        if (errors.treatTime) {
                                            setErrors({ ...errors, treatTime: '' });
                                        }
                                    }
                                }}
                                error={!!errors.treatTime}
                                helperText={errors.treatTime || "Muolaja uchun ketadigan o'rtacha vaqt"}
                            />
                            <TextField
                                fullWidth
                                label="Tanaffus vaqti (daqiqa)"
                                type="text"
                                value={formData.breakTime}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    // Faqat raqamlar va bo'sh qator qabul qilinadi
                                    if (value === '' || /^\d+$/.test(value)) {
                                        setFormData({ ...formData, breakTime: value });
                                        if (errors.breakTime) {
                                            setErrors({ ...errors, breakTime: '' });
                                        }
                                    }
                                }}
                                error={!!errors.breakTime}
                                helperText={errors.breakTime || "Keyingi bemor uchun tanaffus vaqti"}
                            />
                        </Box>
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
                <DialogTitle>O'chirishni tasdiqlash</DialogTitle>
                <DialogContent>
                    <Typography>
                        "{selectedCategory?.nameUz}" kategoriyasini o'chirishni xohlaysizmi?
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
