// src/pages/LowCategories.jsx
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
        price1: 0,
        price2: 0,
        treatTime: 0,
        breakTime: 0
    });

    useEffect(() => {
        // Set favicon
        setFavicon('/logo.png');
        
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
        if (category) {
            setSelectedCategory(category);
            setFormData({
                nameUz: category.nameUz || '',
                nameRu: category.nameRu || '',
                categoryId: category.categoryId || '',
                topCategoryId: category.topCategoryId || '',
                price1: category.price1 || 0,
                price2: category.price2 || 0,
                treatTime: category.treatTime || 0,
                breakTime: category.breakTime || 0
            });
        } else {
            setSelectedCategory(null);
            setFormData({
                nameUz: '',
                nameRu: '',
                categoryId: '',
                topCategoryId: '',
                price1: 0,
                price2: 0,
                treatTime: 0,
                breakTime: 0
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
            price1: 0,
            price2: 0,
            treatTime: 0,
            breakTime: 0
        });
    };

    const handleSave = async () => {
        // Barcha maydonlarni validatsiya qilish
        const errors = [];

        if (!formData.nameUz || !formData.nameUz.trim()) {
            errors.push('Kategoriya nomi (UZ) kiritilishi shart');
        }

        if (!formData.nameRu || !formData.nameRu.trim()) {
            errors.push('Kategoriya nomi (RU) kiritilishi shart');
        }

        if (!formData.categoryId) {
            errors.push('Asosiy kategoriya tanlanishi shart');
        }

        if (!formData.topCategoryId) {
            errors.push('Yuqori kategoriya tanlanishi shart');
        }

        if (!formData.price1 || formData.price1 <= 0) {
            errors.push('Narx 1 kiritilishi shart va 0 dan katta bo\'lishi kerak');
        }

        if (!formData.price2 || formData.price2 <= 0) {
            errors.push('Narx 2 kiritilishi shart va 0 dan katta bo\'lishi kerak');
        }

        if (!formData.treatTime || formData.treatTime <= 0) {
            errors.push('O\'rtacha muolaja vaqti kiritilishi shart va 0 dan katta bo\'lishi kerak');
        }

        if (!formData.breakTime || formData.breakTime <= 0) {
            errors.push('Tanaffus vaqti kiritilishi shart va 0 dan katta bo\'lishi kerak');
        }

        // Agar xatoliklar bo'lsa, barchasini ko'rsatish
        if (errors.length > 0) {
            errors.forEach(error => {
                toast.error(error);
            });
            return;
        }

        setLoading(true);
        try {
            let response;
            if (selectedCategory) {
                // Update
                response = await lowCategoryAPI.update({
                    id: selectedCategory.id,
                    ...formData
                });
            } else {
                // Create
                response = await lowCategoryAPI.create(formData);
            }

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                handleCloseDialog();
                loadLowCategories();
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
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => handleOpenDialog()}
                            sx={{ borderRadius: '8px' }}
                        >
                            Yangi qo'shish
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
                            onChange={(e) => setFormData({ ...formData, nameUz: e.target.value })}
                            required
                        />
                        <TextField
                            fullWidth
                            label="Nomi (RU)"
                            value={formData.nameRu}
                            onChange={(e) => setFormData({ ...formData, nameRu: e.target.value })}
                        />
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <FormControl fullWidth required>
                                <InputLabel>Asosiy kategoriya</InputLabel>
                                <Select
                                    value={formData.categoryId}
                                    label="Asosiy kategoriya"
                                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                >
                                    {categories.map((category) => (
                                        <MenuItem key={category.id} value={category.id.toString()}>
                                            {category.nameUz}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth>
                                <InputLabel>Yuqori kategoriya</InputLabel>
                                <Select
                                    value={formData.topCategoryId}
                                    label="Yuqori kategoriya"
                                    onChange={(e) => setFormData({ ...formData, topCategoryId: e.target.value })}
                                >
                                    {topCategories.map((topCategory) => (
                                        <MenuItem key={topCategory.id} value={topCategory.id.toString()}>
                                            {getTopCategoryName(topCategory)}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="Narx 1 (UZS)"
                                type="number"
                                value={formData.price1}
                                onChange={(e) => setFormData({ ...formData, price1: parseInt(e.target.value) || 0 })}
                                inputProps={{ min: 0 }}
                            />
                            <TextField
                                fullWidth
                                label="Narx 2 (UZS)"
                                type="number"
                                value={formData.price2}
                                onChange={(e) => setFormData({ ...formData, price2: parseInt(e.target.value) || 0 })}
                                inputProps={{ min: 0 }}
                            />
                        </Box>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label="O'rtacha muolaja vaqti (daqiqa)"
                                type="number"
                                value={formData.treatTime}
                                onChange={(e) => setFormData({ ...formData, treatTime: parseInt(e.target.value) || 0 })}
                                inputProps={{ min: 0 }}
                                helperText="Muolaja uchun ketadigan o'rtacha vaqt"
                            />
                            <TextField
                                fullWidth
                                label="Tanaffus vaqti (daqiqa)"
                                type="number"
                                value={formData.breakTime}
                                onChange={(e) => setFormData({ ...formData, breakTime: parseInt(e.target.value) || 0 })}
                                inputProps={{ min: 0 }}
                                helperText="Keyingi bemor uchun tanaffus vaqti"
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
        </Box>
    );
}
