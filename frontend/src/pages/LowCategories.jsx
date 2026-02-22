// src/pages/LowCategories.jsx 2
import React, { useState, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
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
    InputAdornment,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    FormControlLabel,
    Radio,
    RadioGroup,
    Autocomplete,
    Tooltip,
    Pagination,
    PaginationItem,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    SubdirectoryArrowRight as LowCategoryIcon,
    AccountTree as HierarchyIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon,
    Search as SearchIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
} from '@mui/icons-material';
import DraggableFab from '../components/DraggableFab';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ModernLayout from '../components/ModernLayout';
import { lowCategoryAPI, categoryAPI, topCategoryAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';
import { useTopCategories, useCategories, useLowCategories } from '../hooks/useClassifierData';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import ServiceHierarchyDialog from '../components/ServiceHierarchyDialog';

const CustomPagination = ({ page, pageCount, pageSize, totalRows, onPageChange, onPageSizeChange }) => {
    const { theme } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { t } = useTranslation();

    const hexToRgbaLocal = (hex, alpha) => {
        if (!hex || typeof hex !== 'string') return `rgba(102, 126, 234, ${alpha || 1})`;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    return (
        <Box sx={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            width: '100%', p: 1.5, gap: 2, flexWrap: 'wrap',
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgbaLocal(theme.colors.primary, 0.1)}`,
        }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {t('rows_per_page') || 'Ko\'rsatish:'}
                </Typography>
                <Select
                    value={pageSize}
                    onChange={(e) => onPageSizeChange(Number(e.target.value))}
                    size="small" variant="outlined"
                    MenuProps={{ anchorOrigin: { vertical: 'top', horizontal: 'left' }, transformOrigin: { vertical: 'bottom', horizontal: 'left' } }}
                    sx={{
                        borderRadius: '10px', height: '34px', minWidth: '75px', fontSize: '0.875rem', fontWeight: 600,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
                        '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)' },
                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.colors.primary },
                    }}
                >
                    {[10, 25, 50, 100].map((size) => (
                        <MenuItem key={size} value={size} sx={{ fontWeight: 500 }}>{size}</MenuItem>
                    ))}
                </Select>
                <Typography variant="body2" sx={{ color: 'text.secondary', ml: 1, fontWeight: 500 }}>
                    {t('total') || 'Jami'}: <Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{totalRows}</Box>
                </Typography>
            </Box>

            <Pagination
                color="primary" shape="rounded" variant="outlined"
                page={page + 1} count={pageCount}
                onChange={(event, value) => onPageChange(value - 1)}
                renderItem={(item) => (
                    <PaginationItem
                        slots={{ previous: NavigateBeforeIcon, next: NavigateNextIcon }}
                        {...item}
                        sx={{
                            borderRadius: '10px', fontWeight: 700, minWidth: '36px', height: '36px', fontSize: '0.875rem',
                            border: '1px solid', borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&.Mui-selected': {
                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%) !important`,
                                color: 'white', border: 'none', boxShadow: `0 4px 12px ${hexToRgbaLocal(theme.colors.primary, 0.4)}`,
                                '&:hover': { transform: 'translateY(-1px) scale(1.05)', boxShadow: `0 6px 16px ${hexToRgbaLocal(theme.colors.primary, 0.5)}` }
                            },
                            '&:hover': { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)', transform: 'translateY(-1px)', borderColor: theme.colors.primary }
                        }}
                    />
                )}
            />
        </Box>
    );
};

const LowCategories = forwardRef(({ hideLayout = false }, ref) => {
    const { t, i18n } = useTranslation();
    const [activeItem, setActiveItem] = useState('low_categories');
    const [userData, setUserData] = useState(null);
    const isSuperAdmin = (userData?.userType || userData?.user_type)?.toLowerCase() === 'superadmin';
    const canSeeHierarchyIcon = String(userData?.login || '').trim() === 'Sarvar';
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
    const [topCategoryFilter, setTopCategoryFilter] = useState(null);
    const [categoryFilter, setCategoryFilter] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [hierarchyDialogOpen, setHierarchyDialogOpen] = useState(false);
    const [hierarchyRootService, setHierarchyRootService] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [formData, setFormData] = useState({
        nameUz: '',
        nameRu: '',
        categoryId: '',
        topCategoryId: '',
        price1: '',
        price2: '',
        treatTime: '',
        breakTime: '',
        show: 0,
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

    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    // When filters or search changes, reset to page 0
    useEffect(() => {
        setPage(0);
    }, [topCategoryFilter, categoryFilter, searchText]);

    const queryClient = useQueryClient();
    const { data: topCategories = [] } = useTopCategories();
    const { data: categories = [] } = useCategories();
    const { data: lowCategories = [] } = useLowCategories();

    // Server-side paginated request
    const { data: paginationData, isLoading: loading, error } = useQuery({
        queryKey: ['lowCategoriesPage', page, pageSize, topCategoryFilter?.id, categoryFilter?.id, searchText],
        queryFn: async () => {
            const res = await lowCategoryAPI.getPage({
                page,
                size: pageSize,
                searchText: searchText || null,
                topCategoryId: topCategoryFilter?.id || null,
                categoryId: categoryFilter?.id || null
            });
            if (res.data.resultCode === 0) {
                return res.data.data;
            }
            throw new Error(res.data.resultNote || 'Error fetching low categories');
        },
        keepPreviousData: true
    });

    const filteredLowCategories = paginationData?.data || [];
    const totalRows = paginationData?.totalRows || 0;
    const totalPages = paginationData?.totalPages || 0;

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
            toast.error(error.message || 'Quyi kategoriyalarni yuklashda xatolik');
        }
    }, [error]);

    const loadLowCategories = () => {
        // useLowCategories qolgan joylar bo'lsa yangilasin, o'zimiznikini invalid qilamiz:
        queryClient.invalidateQueries({ queryKey: ['lowCategoriesPage'] });
        queryClient.invalidateQueries({ queryKey: ['lowCategories'] });
    }

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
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
                breakTime: category.breakTime || '',
                show: typeof category.show === 'number' ? category.show : 0,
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
                breakTime: '',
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
            categoryId: '',
            topCategoryId: '',
            price1: '',
            price2: '',
            treatTime: '',
            breakTime: '',
            show: 0,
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

        // Allow price2 to be 0 or empty (optional)
        // if (!formData.price2 || formData.price2 === '' || parseInt(formData.price2) <= 0) {
        //     newErrors.price2 = t('low_category_price2_required');
        //     hasErrors = true;
        // }

        if (!formData.treatTime || formData.treatTime === '' || parseInt(formData.treatTime) <= 0) {
            newErrors.treatTime = t('low_category_treat_time_required');
            hasErrors = true;
        }

        // Allow breakTime to be 0 (optional)
        // if (!formData.breakTime || formData.breakTime === '' || parseInt(formData.breakTime) <= 0) {
        //     newErrors.breakTime = t('low_category_break_time_required');
        //     hasErrors = true;
        // }

        // Error state'ni yangilash
        setErrors(newErrors);

        // Agar xatoliklar bo'lsa, saqlashni to'xtatish
        if (hasErrors) {
            return;
        }

        setActionLoading(true);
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
                queryClient.invalidateQueries({ queryKey: ['lowCategoriesPage'] });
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
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedCategory) return;

        setActionLoading(true);
        try {
            const response = await lowCategoryAPI.delete(selectedCategory.id);
            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                setDeleteDialogOpen(false);
                setSelectedCategory(null);
                queryClient.invalidateQueries({ queryKey: ['lowCategoriesPage'] });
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

    const handleOpenHierarchyDialog = (category) => {
        setHierarchyRootService(category);
        setHierarchyDialogOpen(true);
    };

    const handleCloseHierarchyDialog = () => {
        setHierarchyDialogOpen(false);
        setHierarchyRootService(null);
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
        return new Intl.NumberFormat('uz-UZ').format(price);
    };

    const formatTime = (minutes) => {
        if (!minutes || minutes === 0) return '-';
        return `${minutes}`;
    };

    // Umumiy qidiruv (latin/cyrillic)
    const createLatinCyrillicFilter = () => {
        const latinToCyrillic = {
            'a': 'а', 'b': 'б', 'd': 'д', 'e': 'е', 'f': 'ф', 'g': 'г', 'h': 'ҳ',
            'i': 'и', 'j': 'ж', 'k': 'к', 'l': 'л', 'm': 'м', 'n': 'н', 'o': 'о',
            'p': 'п', 'q': 'қ', 'r': 'р', 's': 'с', 't': 'т', 'u': 'у', 'v': 'в',
            'x': 'х', 'y': 'й', 'z': 'з', 'c': 'ц', 'ch': 'ч', 'sh': 'ш', 'ng': 'нг',
            'o\'': 'ў', 'g\'': 'ғ'
        };
        const cyrillicToLatin = {
            'а': 'a', 'б': 'b', 'д': 'd', 'е': 'e', 'ф': 'f', 'г': 'g', 'ҳ': 'h',
            'и': 'i', 'ж': 'j', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
            'п': 'p', 'қ': 'q', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'в': 'v',
            'х': 'x', 'й': 'y', 'з': 'z', 'ц': 'c', 'ч': 'ch', 'ш': 'sh', 'нг': 'ng',
            'ў': 'o\'', 'ғ': 'g\''
        };

        const getVariants = (inputValue) => {
            const searchTerm = (inputValue || '').toLowerCase().trim();
            if (!searchTerm) return [];
            const hasCyrillic = /[а-яёўқғҳ]/.test(searchTerm);
            const hasLatin = /[a-z]/.test(searchTerm);
            let searchLatin = searchTerm;
            let searchCyrillic = searchTerm;
            if (hasCyrillic) {
                searchLatin = searchTerm.split('').map(char => cyrillicToLatin[char] || char).join('');
            } else if (hasLatin) {
                searchCyrillic = searchTerm.split('').map(char => latinToCyrillic[char] || char).join('');
            }
            return Array.from(new Set([searchTerm, searchLatin, searchCyrillic].filter(Boolean)));
        };

        const matches = (text, inputValue) => {
            const searchVariants = getVariants(inputValue);
            if (searchVariants.length === 0) return true;
            const haystack = (text || '').toLowerCase();
            return searchVariants.some((variant) => haystack.includes(variant));
        };

        const filterOptions = (options, params) => {
            const { inputValue } = params;
            return options.filter((option) => {
                let searchableText = '';
                if (option?.nameUz) {
                    searchableText = option.nameUz.toLowerCase();
                } else if (option?.nameRu) {
                    searchableText = option.nameRu.toLowerCase();
                }
                return matches(searchableText, inputValue);
            });
        };

        return { filterOptions, matches };
    };

    // Frontend filter-qidiruvlari o'chirildi, chunki endi API orqali backend'dan qidiramiz
    // const latinCyrillicFilter = createLatinCyrillicFilter();
    // filteredLowCategories qismi useQuery orqali olinadi.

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
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, gap: 2, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <LowCategoryIcon color="primary" />
                            <Typography variant="h5" fontWeight="bold">
                                {t('low_categories')} ({filteredLowCategories.length} {t('ta') || 'ta'})
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                            <Autocomplete
                                size="small"
                                options={topCategories}
                                value={topCategoryFilter}
                                onChange={(event, newValue) => setTopCategoryFilter(newValue)}
                                getOptionLabel={(option) => {
                                    if (!option || typeof option === 'string') return '';
                                    return option.nameUz || option.nameRu || `ID: ${option.id}`;
                                }}
                                filterOptions={(options, params) => {
                                    const { inputValue } = params;
                                    return options.filter(option =>
                                        (option.nameUz && option.nameUz.toLowerCase().includes(inputValue.toLowerCase())) ||
                                        (option.nameRu && option.nameRu.toLowerCase().includes(inputValue.toLowerCase()))
                                    );
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label={t('top_categories') || 'Юқори категория'}
                                        size="small"
                                        sx={{ minWidth: 200 }}
                                    />
                                )}
                                sx={{ minWidth: 200 }}
                            />
                            <Autocomplete
                                size="small"
                                options={categories}
                                value={categoryFilter}
                                onChange={(event, newValue) => setCategoryFilter(newValue)}
                                getOptionLabel={(option) => {
                                    if (!option || typeof option === 'string') return '';
                                    return option.nameUz || option.nameRu || `ID: ${option.id}`;
                                }}
                                filterOptions={(options, params) => {
                                    const { inputValue } = params;
                                    return options.filter(option =>
                                        (option.nameUz && option.nameUz.toLowerCase().includes(inputValue.toLowerCase())) ||
                                        (option.nameRu && option.nameRu.toLowerCase().includes(inputValue.toLowerCase()))
                                    );
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label={t('categories') || 'Категориялар'}
                                        size="small"
                                        sx={{ minWidth: 200 }}
                                    />
                                )}
                                sx={{ minWidth: 200 }}
                            />
                            <TextField
                                size="small"
                                placeholder={t('search') || 'Қидириш...'}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ minWidth: 240 }}
                            />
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
                                    }}>{t('col_top_category') || 'Юқори категория'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_category') || 'Категория'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_price1') || 'Нарх 1'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_price2') || 'Нарх 2'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_treat_time') || 'Ўртача муолажа вақти (дақиқа)'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_break_time') || 'Танаффус вақти (дақиқа)'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }} align="center">{t('col_show_in_bot') || 'Ботда кўриниши'}</TableCell>
                                    <TableCell sx={{
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>{t('col_actions') || 'Амаллар'}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredLowCategories.map((category, index) => (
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
                                        }}>
                                            <Typography variant="body2" color="primary">
                                                {getTopCategoryNameById(category.topCategoryId)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" color="primary">
                                                {getCategoryName(category.categoryId)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" color="success.main">
                                                {formatPrice(category.price1)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" color="success.main">
                                                {formatPrice(category.price2)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" color="info.main">
                                                {formatTime(category.treatTime)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" color="warning.main">
                                                {formatTime(category.breakTime)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        }} align="center">
                                            {(() => {
                                                const showValue = category.show ?? category.showInBot ?? category.show_in_bot;
                                                const isVisibleInBot =
                                                    showValue === true ||
                                                    showValue === 'true' ||
                                                    Number(showValue) === 1;
                                                return (
                                                    <Box
                                                        sx={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            width: 28,
                                                            height: 28,
                                                            borderRadius: '6px',
                                                            backgroundColor: isVisibleInBot
                                                                ? 'rgba(76, 175, 80, 0.1)'
                                                                : 'rgba(244, 67, 54, 0.1)',
                                                        }}
                                                    >
                                                        {isVisibleInBot ? (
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
                                                );
                                            })()}
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        }}>
                                            <Stack direction="row" spacing={1}>
                                                {canSeeHierarchyIcon && (
                                                    <Tooltip title="Ierarxiya">
                                                        <IconButton
                                                            size="small"
                                                            color="info"
                                                            onClick={() => handleOpenHierarchyDialog(category)}
                                                        >
                                                            <HierarchyIcon />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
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
                                {filteredLowCategories.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={11}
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
                    {totalPages > 0 && (
                        <CustomPagination
                            page={page}
                            pageCount={totalPages}
                            pageSize={pageSize}
                            totalRows={totalRows}
                            onPageChange={setPage}
                            onPageSizeChange={(newSize) => {
                                setPageSize(newSize);
                                setPage(0);
                            }}
                        />
                    )}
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
                maxWidth="md"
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
                    {selectedCategory ? (t('clf_modal_low_edit') || 'Қуйи категорияни таҳрирлаш') : (t('clf_modal_low_add') || 'Янги қуйи категория')}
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
                            onChange={(e) => {
                                setFormData({ ...formData, nameUz: e.target.value });
                                if (errors.nameUz) {
                                    setErrors({ ...errors, nameUz: '' });
                                }
                            }}
                            error={!!errors.nameUz}
                            helperText={errors.nameUz}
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
                            onChange={(e) => {
                                setFormData({ ...formData, nameRu: e.target.value });
                                if (errors.nameRu) {
                                    setErrors({ ...errors, nameRu: '' });
                                }
                            }}
                            error={!!errors.nameRu}
                            helperText={errors.nameRu}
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
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <FormControl fullWidth required error={!!errors.categoryId} sx={{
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
                            }}>
                                <InputLabel>{t('clf_main_category') || 'Асосий категория'}</InputLabel>
                                <Select
                                    value={formData.categoryId}
                                    label={t('clf_main_category') || 'Асосий категория'}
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
                            <FormControl fullWidth error={!!errors.topCategoryId} sx={{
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
                            }}>
                                <InputLabel>{t('col_top_category') || 'Юқори категория'}</InputLabel>
                                <Select
                                    value={formData.topCategoryId}
                                    label={t('col_top_category') || 'Юқори категория'}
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
                                label={t('clf_price1_uzs') || 'Нарх 1 (УЗС)'}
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
                                label={t('clf_price2_uzs') || 'Нарх 2 (УЗС)'}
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
                        </Box>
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
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label={t('col_treat_time') || 'Ўртача муолажа вақти (дақиқа)'}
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
                                helperText={errors.treatTime || (t('clf_treat_time_hint') || 'Муолажа учун кетадиган ўртача вақт')}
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
                                label={t('col_break_time') || 'Танаффус вақти (дақиқа)'}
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
                                helperText={errors.breakTime || (t('clf_break_time_hint') || 'Кейинги бемор учун танаффус вақти')}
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
                        </Box>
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

            <ServiceHierarchyDialog
                open={hierarchyDialogOpen}
                onClose={handleCloseHierarchyDialog}
                currentService={hierarchyRootService}
                allServices={lowCategories}
                language={i18n.language}
                isDark={isDark}
            />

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

LowCategories.displayName = 'LowCategories';

export default LowCategories;
