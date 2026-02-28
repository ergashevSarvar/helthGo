// src/pages/Reports.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    InputAdornment,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    IconButton,
    Button,
    Tabs,
    Tab,
    Chip,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    Tooltip,
    Fade,
    Grow,
    Autocomplete,
    useTheme as useMuiTheme,
} from '@mui/material';
import {
    DataGrid,
    gridPageCountSelector,
    gridPageSelector,
    useGridApiContext,
    useGridSelector
} from '@mui/x-data-grid';
import { Pagination, PaginationItem } from '@mui/material';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';
import {
    Search as SearchIcon,
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    BarChart as ChartViewIcon,
    Folder as FolderIcon,
    ArrowUpward as ArrowUpIcon,
    ArrowDownward as ArrowDownIcon,
    AttachMoney as MoneyIcon,
    AccountBalanceWallet as CashIcon,
    CreditCard as CardIcon,
    LocalHospital as ServiceIcon,
    Person as DoctorIcon,
    Category as CategoryIcon,
    Label as LabelIcon,
    Cancel as CancelIcon,
    Event as BookingIcon,
    EventBusy as HolidayIcon,
    Assignment as ReportIcon,
    Info as InfoIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
    Percent as PercentIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import { partnerAPI } from '../api/partners';
import ExcelJS from 'exceljs';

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

// Generate dummy data
const generateDummyData = () => {
    const ruleSets = [
        'ValidCreditCardNumber',
        'ValidCreditCard',
        'CreditRatingExist',
        'ValidEmailAddress',
        'ValidNameExist',
        'QualityRule1',
        'QualityRule2',
        'QualityRule3',
        'DataRule1',
        'DataRule2',
        'RuleSet1',
        'RuleSet2',
        'GovernanceRule1',
        'DataClassRule1',
        'DataTypeRule1',
        'KeyRule1',
        'KeyRule2',
        'KeyRule3',
        'QualityRule4',
        'DataRule3',
    ];

    const ruleStatuses = ['Candidate', 'Active', 'Inactive'];
    const runStatuses = ['Successful', 'Unsuccessful'];
    const ruleTypes = ['Data rule', 'Rule set', 'Quality rule'];
    const bindings = ['CCN', 'Email address', 'Credit_report', 'Name', '--'];

    return ruleSets.map((ruleSet, index) => {
        const ruleStatus = ruleStatuses[Math.floor(Math.random() * ruleStatuses.length)];
        const runStatus = runStatuses[Math.floor(Math.random() * runStatuses.length)];
        const ruleType = ruleTypes[Math.floor(Math.random() * ruleTypes.length)];
        const binding = bindings[Math.floor(Math.random() * bindings.length)];
        const failedRow = Math.floor(Math.random() * 100);
        const deltaValue = Math.floor(Math.random() * 10);
        const deltaDirection = Math.random() > 0.5 ? 'up' : 'down';
        const hasDelta = Math.random() > 0.1; // 90% chance of having delta

        return {
            id: index + 1,
            ruleSet,
            ruleStatus,
            runStatus,
            ruleType,
            binding,
            failedRow,
            delta: hasDelta ? (deltaDirection === 'up' ? `↑${deltaValue}%` : `↓${deltaValue}%`) : 'No change',
            deltaDirection,
            deltaValue,
        };
    });
};

// Custom Pagination Component for a more modern look
const CustomPagination = () => {
    const apiRef = useGridApiContext();
    const page = useGridSelector(apiRef, gridPageSelector);
    const pageCount = useGridSelector(apiRef, gridPageCountSelector);
    const { theme } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { t } = useTranslation();

    // Get current page size from state or localStorage (handled in parent component, but we access state here)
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
                    {t('rows_per_page') || 'Ko\'rsatish:'}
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
                    {t('total') || 'Jami'}: <Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{totalRows}</Box>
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

export default function Reports() {
    const { theme, actualMode } = useTheme();
    const isDark = actualMode === 'dark';
    const { t, i18n } = useTranslation();
    const [userData, setUserData] = useState(null);
    const [activeTab, setActiveTab] = useState(0);
    const [searchText, setSearchText] = useState('');
    const [ruleStatusFilter, setRuleStatusFilter] = useState('all');
    const [ruleTypeFilter, setRuleTypeFilter] = useState('all');
    const [dummyData] = useState(generateDummyData());
    const [generalStatistics, setGeneralStatistics] = useState(null);
    const [loadingStatistics, setLoadingStatistics] = useState(true);
    // Determine effective superadmin status during initialization
    const isSuperAdmin = useMemo(() => {
        let isAdmin = false;
        try {
            const storedUser = localStorage.getItem('userData');
            if (storedUser) {
                const u = JSON.parse(storedUser);
                isAdmin = [u?.userType, u?.user_type, u?.role].some(
                    (v) => {
                        const role = String(v || '').toLowerCase().replace(/^role[_-]?/, '').trim();
                        return role === 'superadmin';
                    }
                );
            }
        } catch (e) {
            // ignore
        }
        return isAdmin;
    }, []);

    const [generalStatsDateFrom, setGeneralStatsDateFrom] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [generalStatsDateTo, setGeneralStatsDateTo] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [stats2Bookings, setStats2Bookings] = useState([]);
    const [loadingStats2, setLoadingStats2] = useState(false);
    const [stats2Range, setStats2Range] = useState(null);
    const [stats2Year, setStats2Year] = useState(new Date().getFullYear());
    const [stats2Month, setStats2Month] = useState(new Date().getMonth() + 1);

    // Report 1 - Bookings
    const [bookings, setBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(false);
    const [dateFrom, setDateFrom] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [dateTo, setDateTo] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [summaryDateFrom, setSummaryDateFrom] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [summaryDateTo, setSummaryDateTo] = useState(() => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [summaryPartnerFilter, setSummaryPartnerFilter] = useState(null);
    const [summaryBookings, setSummaryBookings] = useState([]);
    const [loadingSummaryBookings, setLoadingSummaryBookings] = useState(false);

    // Enforce current date for non-superadmins on mount or role change
    useEffect(() => {
        if (!isSuperAdmin) {
            const d = new Date();
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const today = `${year}-${month}-${day}`;

            setGeneralStatsDateFrom(today);
            setGeneralStatsDateTo(today);
            setDateFrom(today);
            setDateTo(today);
            setSummaryDateFrom(today);
            setSummaryDateTo(today);
            setStats2Year(d.getFullYear());
            setStats2Month(d.getMonth() + 1);
        }
    }, [isSuperAdmin]);

    // Filters
    const [topCategoryFilter, setTopCategoryFilter] = useState(null); // AutoComplete uchun object
    const [categoryFilter, setCategoryFilter] = useState(null); // AutoComplete uchun object
    const [lowCategoryFilter, setLowCategoryFilter] = useState(null); // AutoComplete uchun object
    const [doctorFilter, setDoctorFilter] = useState(null); // AutoComplete uchun object
    const [patientFilter, setPatientFilter] = useState(null); // AutoComplete uchun object
    const [partnerFilter, setPartnerFilter] = useState(null); // AutoComplete uchun object
    const [paymentStatusFilter, setPaymentStatusFilter] = useState('all'); // To'lov holati
    const [paymentTypeFilter, setPaymentTypeFilter] = useState('all'); // To'lov turi (naqd, elektron)

    // Umumiy qidiruv funksiyasi (latin va kirill)
    const createLatinCyrillicFilter = () => {
        // Latin to Cyrillic and Cyrillic to Latin conversion maps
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

        return (options, params) => {
            const { inputValue } = params;
            const searchTerm = (inputValue || '').toLowerCase().trim();

            // If no search term, return all options
            if (!searchTerm) {
                return options;
            }

            // Convert search term to both Latin and Cyrillic
            let searchLatin = '';
            let searchCyrillic = '';

            // Check if search term is Latin or Cyrillic
            const hasCyrillic = /[а-яёўқғҳ]/.test(searchTerm);
            const hasLatin = /[a-z]/.test(searchTerm);

            if (hasCyrillic) {
                // Convert Cyrillic to Latin
                searchLatin = searchTerm.split('').map(char => cyrillicToLatin[char] || char).join('');
                searchCyrillic = searchTerm;
            } else if (hasLatin) {
                // Convert Latin to Cyrillic
                searchCyrillic = searchTerm.split('').map(char => latinToCyrillic[char] || char).join('');
                searchLatin = searchTerm;
            } else {
                searchLatin = searchTerm;
                searchCyrillic = searchTerm;
            }

            // Filter options based on search term (both Latin and Cyrillic)
            return options.filter(option => {
                // Get searchable text from option (can be customized per option type)
                let searchableText = '';
                if (option.nameUz) {
                    searchableText = option.nameUz.toLowerCase();
                } else if (option.nameRu) {
                    searchableText = option.nameRu.toLowerCase();
                } else if (option.lastname || option.firstname || option.middlename) {
                    searchableText = [option.lastname, option.firstname, option.middlename]
                        .filter(Boolean)
                        .join(' ')
                        .toLowerCase();
                } else if (typeof option === 'string') {
                    searchableText = option.toLowerCase();
                }

                // Search in text (both Latin and Cyrillic)
                return searchableText.includes(searchTerm) ||
                    searchableText.includes(searchLatin) ||
                    searchableText.includes(searchCyrillic);
            });
        };
    };

    const latinCyrillicFilter = createLatinCyrillicFilter();

    // Filter options
    const [topCategories, setTopCategories] = useState([]);
    const [categories, setCategories] = useState([]);
    const [lowCategories, setLowCategories] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [paginationModel, setPaginationModel] = useState(() => {
        const savedPageSize = localStorage.getItem('reportsPageSize');
        return {
            page: 0,
            pageSize: savedPageSize ? parseInt(savedPageSize, 10) : 10,
        };
    });

    // Save pageSize to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('reportsPageSize', paginationModel.pageSize);
    }, [paginationModel.pageSize]);

    const [patients, setPatients] = useState([]);
    const [partners, setPartners] = useState([]);

    useEffect(() => {
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                const user = JSON.parse(storedUserData);
                setUserData(user);
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, []);

    const fetchGeneralStatistics = async () => {
        try {
            setLoadingStatistics(true);
            const params = {};
            if (generalStatsDateFrom) params.dateFrom = generalStatsDateFrom;
            if (generalStatsDateTo) params.dateTo = generalStatsDateTo;

            const response = await api.get('/api/statistics/general', { params });
            if (response.data.resultCode === 0) {
                setGeneralStatistics(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching general statistics:', error);
        } finally {
            setLoadingStatistics(false);
        }
    };

    const getMonthRange = (year, month) => {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        return { start, end };
    };

    const toDateKey = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const toDateLabel = (date) => {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        return `${day}.${month}`;
    };

    // Umumiy hisobot: dd.mm.yyyy va dd.mm.yyyy soat:minute
    const formatReportDate = (dateValue) => {
        if (!dateValue) return '';
        const d = new Date(dateValue);
        if (isNaN(d.getTime())) return '';
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}.${month}.${year}`;
    };
    const formatReportDateTime = (dateValue) => {
        if (!dateValue) return '';
        const d = new Date(dateValue);
        if (isNaN(d.getTime())) return '';
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        const hour = String(d.getHours()).padStart(2, '0');
        const minute = String(d.getMinutes()).padStart(2, '0');
        return `${day}.${month}.${year} ${hour}:${minute}`;
    };

    const isInCustomInsTimeRange = (insTime, fromDate, toDate) => {
        if (!insTime || !fromDate || !toDate) return false;
        const createdAt = new Date(insTime);
        if (Number.isNaN(createdAt.getTime())) return false;

        const startBoundary = new Date(`${fromDate}T03:00:00`);
        const endBoundaryExclusive = new Date(`${toDate}T03:00:00`);
        endBoundaryExclusive.setDate(endBoundaryExclusive.getDate() + 1);

        return createdAt >= startBoundary && createdAt < endBoundaryExclusive;
    };

    const fetchStats2Bookings = async () => {
        try {
            setLoadingStats2(true);
            const { start, end } = getMonthRange(stats2Year, stats2Month);
            setStats2Range({ start, end });
            const requestData = {
                statuses: [1, 3], // 1=completed, 3=arrived
                dateFrom: toDateKey(start),
                dateTo: toDateKey(end),
            };
            const response = await api.post('/api/booking/getAll', requestData);
            if (response.data.resultCode === 0) {
                setStats2Bookings(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching statistics 2 bookings:', error);
        } finally {
            setLoadingStats2(false);
        }
    };

    const fetchFilterOptions = async () => {
        try {
            // Fetch top categories
            const topCatsResponse = await api.post('/api/topcat/all', {});
            if (topCatsResponse.data.resultCode === 0) {
                setTopCategories(topCatsResponse.data.data || []);
            }

            // Fetch categories
            const catsResponse = await api.post('/api/cat/all', {});
            if (catsResponse.data.resultCode === 0) {
                setCategories(catsResponse.data.data || []);
            }

            // Fetch low categories
            const lowCatsResponse = await api.post('/api/lowcat/all', {});
            if (lowCatsResponse.data.resultCode === 0) {
                setLowCategories(lowCatsResponse.data.data || []);
            }

            // Fetch doctors
            const doctorsResponse = await api.post('/api/doctor/all', {});
            if (doctorsResponse.data.resultCode === 0) {
                setDoctors(doctorsResponse.data.data || []);
            }

            // Fetch partners
            const partnersResponse = await partnerAPI.getAll();
            if (partnersResponse.data.resultCode === 0) {
                setPartners(partnersResponse.data.data || []);
            }

            // Fetch patients (user_type = 'patient')
            const patientsResponse = await api.post('/api/user/all', {});
            if (patientsResponse.data.resultCode === 0) {
                const patientList = (patientsResponse.data.data || []).filter(
                    user => {
                        const userType = user.userType || user.user_type || '';
                        return userType.toLowerCase() === 'patient';
                    }
                );
                setPatients(patientList);
            }
        } catch (error) {
            console.error('Error fetching filter options:', error);
        }
    };

    const fetchBookings = async () => {
        try {
            setLoadingBookings(true);
            const requestData = {
                statuses: [1, 3], // 1=completed, 3=arrived — hisobotda ikkalasini ham ko'rsatamiz
                dateFrom: dateFrom || null,
                dateTo: dateTo || null,
            };

            // Add category filters
            if (topCategoryFilter && topCategoryFilter.id) {
                requestData.topCategoryId = topCategoryFilter.id;
            }
            if (categoryFilter && categoryFilter.id) {
                requestData.categoryId = categoryFilter.id;
            }
            if (lowCategoryFilter && lowCategoryFilter.id) {
                requestData.lowCategoryId = lowCategoryFilter.id;
            }

            // Add doctor filter
            if (doctorFilter && doctorFilter.id) {
                requestData.doctorId = doctorFilter.id;
            }

            // Add patient filter
            if (patientFilter && patientFilter.id) {
                requestData.patientId = patientFilter.id;
            }

            // Add payment status filter (To'lov holati)
            if (paymentStatusFilter !== 'all') {
                requestData.statusPayment = paymentStatusFilter === 'paid' ? 1 : 0;
            }

            // Add partner filter
            if (partnerFilter && partnerFilter.id) {
                requestData.partnerId = partnerFilter.id;
            }

            // Add payment type filter (To'lov turi: naqd, elektron)
            // Note: This will be handled on frontend after fetching, as backend doesn't have this filter yet
            // We'll filter by paymmentType field: 'cash' for naqd, 'card' or 'payme' for elektron

            const response = await api.post('/api/booking/getAll', requestData);
            if (response.data.resultCode === 0) {
                let bookingsData = response.data.data || [];

                // Enrich bookings with all related information
                bookingsData = bookingsData.map((booking) => {
                    // Backend returns categories in a nested structure: booking.categories.topCategory, etc.
                    // Map them to top-level for easier access
                    if (booking.categories) {
                        if (booking.categories.topCategory) {
                            booking.topCategory = booking.categories.topCategory;
                        }
                        if (booking.categories.category) {
                            booking.category = booking.categories.category;
                        }
                        if (booking.categories.lowCategory) {
                            booking.lowCategory = booking.categories.lowCategory;
                        }
                    }

                    // Map paymentType to paymmentType for consistency
                    if (booking.paymentType && !booking.paymmentType) {
                        booking.paymmentType = booking.paymentType;
                    }

                    // Enrich partner information
                    if (booking.partner && typeof booking.partner === 'object') {
                        // Partner already included
                    } else if (booking.partnerId && partners.length > 0) {
                        const partner = partners.find(p => p.id === booking.partnerId);
                        if (partner) {
                            booking.partner = partner;
                        }
                    }

                    return booking;
                });

                // 03:00 -> next day 03:00 window
                if (dateFrom && dateTo) {
                    bookingsData = bookingsData.filter((booking) =>
                        isInCustomInsTimeRange(booking.insTime, dateFrom, dateTo)
                    );
                }

                // Filter by payment type (naqd, terminal, payme, click) on frontend
                if (paymentTypeFilter !== 'all') {
                    if (paymentTypeFilter === 'naqd') {
                        bookingsData = bookingsData.filter(booking =>
                            booking.paymmentType === 'cash' ||
                            (booking.paymmentType === 'mixed' && (booking.priceCash || 0) > 0)
                        );
                    } else if (paymentTypeFilter === 'terminal') {
                        bookingsData = bookingsData.filter(booking =>
                            booking.paymmentType === 'card' ||
                            (booking.paymmentType === 'mixed' && (booking.priceCard || 0) > 0)
                        );
                    } else if (paymentTypeFilter === 'payme') {
                        bookingsData = bookingsData.filter(booking =>
                            booking.paymmentType === 'payme' ||
                            (booking.paymmentType === 'mixed' && (booking.priceElectron || 0) > 0)
                        );
                    } else if (paymentTypeFilter === 'click') {
                        bookingsData = bookingsData.filter(booking =>
                            booking.paymmentType === 'click' ||
                            (booking.paymmentType === 'mixed' && (booking.priceClick || 0) > 0)
                        );
                    } else if (paymentTypeFilter === 'mixed') {
                        bookingsData = bookingsData.filter(booking => booking.paymmentType === 'mixed');
                    }
                }

                setBookings(bookingsData);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoadingBookings(false);
        }
    };

    const fetchSummaryBookings = async () => {
        try {
            setLoadingSummaryBookings(true);
            const requestData = {
                statuses: activeTab === 3 ? [0, 1, 3, 4] : [1, 3], // 1=completed, 3=arrived — hammasini hisobotga
                dateFrom: summaryDateFrom || null,
                dateTo: summaryDateTo || null,
            };

            if (activeTab === 3) {
                requestData.statusPayment = 1;
            }

            if (summaryPartnerFilter?.id) {
                requestData.partnerId = summaryPartnerFilter.id;
            }

            const response = await api.post('/api/booking/getAll', requestData);
            if (response.data.resultCode === 0) {
                setSummaryBookings(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching summary bookings:', error);
        } finally {
            setLoadingSummaryBookings(false);
        }
    };

    useEffect(() => {
        if (activeTab === 0) {
            fetchGeneralStatistics();
        } else if (activeTab === 1) {
            fetchStats2Bookings();
        } else if (activeTab === 2 || activeTab === 3 || activeTab === 4) {
            fetchFilterOptions();
        }
    }, [activeTab, generalStatsDateFrom, generalStatsDateTo]);

    useEffect(() => {
        if (activeTab === 1) {
            fetchStats2Bookings();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stats2Year, stats2Month, activeTab]);

    useEffect(() => {
        if (activeTab === 2) {
            fetchBookings();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, dateFrom, dateTo, topCategoryFilter, categoryFilter, lowCategoryFilter, doctorFilter, patientFilter, partnerFilter, paymentStatusFilter, paymentTypeFilter, partners]);

    useEffect(() => {
        if (activeTab === 3 || activeTab === 4) {
            fetchSummaryBookings();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, summaryDateFrom, summaryDateTo, summaryPartnerFilter]);

    const tabs = [
        t('general_statistics_1') || 'Umumiy statistika №1',
        t('general_statistics_2') || 'Umumiy statistika №2',
        t('report_universal') || 'Hisobot (Universal)',
        t('partners_tab') || 'Hamkorlar',
        t('doctors_tab') || 'Doktorlar',
    ];

    const stats2ChartData = useMemo(() => {
        if (!stats2Range) return [];
        const { start, end } = stats2Range;
        const dayMap = new Map();
        const cursor = new Date(start);
        while (cursor <= end) {
            const key = toDateKey(cursor);
            dayMap.set(key, {
                key,
                label: toDateLabel(cursor),
                cashRevenue: 0,
                electronicRevenue: 0,
                electronicQueue: 0,
                liveQueue: 0,
            });
            cursor.setDate(cursor.getDate() + 1);
        }

        const todayKey = toDateKey(new Date());

        stats2Bookings.forEach((booking) => {
            const rawDate = booking.insTime || booking.bookingTime || booking.startTime;
            if (!rawDate) return;
            const dateObj = new Date(rawDate);
            if (Number.isNaN(dateObj.getTime())) return;
            const key = toDateKey(dateObj);

            // Special handling for non-superadmins: only show today's data in the charts
            if (!isSuperAdmin && key !== todayKey) return;

            if (!dayMap.has(key)) return;
            const dayEntry = dayMap.get(key);

            const priceCash = booking.priceCash || 0;
            const priceCard = booking.priceCard || 0;
            if (priceCash > 0 || priceCard > 0) {
                dayEntry.cashRevenue += priceCash;
                dayEntry.electronicRevenue += priceCard;
            } else {
                const paymentType = booking.paymmentType || booking.paymentType || '';
                if (paymentType === 'cash') {
                    dayEntry.cashRevenue += booking.price || 0;
                } else if (paymentType === 'card' || paymentType === 'payme') {
                    dayEntry.electronicRevenue += booking.price || 0;
                }
            }

            const bookType = booking.bookType || booking.book_type || '';
            if (bookType === 'TG') {
                dayEntry.electronicQueue += 1;
            } else if (bookType === 'PC') {
                dayEntry.liveQueue += 1;
            }
        });

        // Return all days to maintain proper chart context and stick appearance
        return Array.from(dayMap.values());
    }, [stats2Bookings, stats2Range, isSuperAdmin]);

    const renderStatsTooltip = ({ active, payload, label }) => {
        if (!active || !payload || payload.length === 0) return null;
        const total = payload.reduce((sum, entry) => sum + (Number(entry.value) || 0), 0);
        return (
            <Box
                sx={{
                    p: 1.5,
                    borderRadius: '8px',
                    backgroundColor: isDark ? 'rgba(26, 26, 26, 0.9)' : '#ffffff',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(0, 0, 0, 0.08)',
                    boxShadow: isDark ? '0px 4px 16px rgba(0,0,0,0.4)' : '0px 4px 16px rgba(0,0,0,0.1)',
                }}
            >
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {label}
                </Typography>
                {payload.map((entry) => (
                    <Box key={entry.dataKey} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <Typography variant="body2" sx={{ color: entry.color }}>
                            {entry.name}
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                            {new Intl.NumberFormat('uz-UZ').format(entry.value || 0)}
                        </Typography>
                    </Box>
                ))}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mt: 0.5 }}>
                    <Typography variant="body2" fontWeight={600}>
                        {t('total') || 'Jami'}
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                        {new Intl.NumberFormat('uz-UZ').format(total)}
                    </Typography>
                </Box>
            </Box>
        );
    };

    const monthOptions = useMemo(() => ([
        { value: 1, label: t('month_january') || 'Yanvar' },
        { value: 2, label: t('month_february') || 'Fevral' },
        { value: 3, label: t('month_march') || 'Mart' },
        { value: 4, label: t('month_april') || 'Aprel' },
        { value: 5, label: t('month_may') || 'May' },
        { value: 6, label: t('month_june') || 'Iyun' },
        { value: 7, label: t('month_july') || 'Iyul' },
        { value: 8, label: t('month_august') || 'Avgust' },
        { value: 9, label: t('month_september') || 'Sentyabr' },
        { value: 10, label: t('month_october') || 'Oktyabr' },
        { value: 11, label: t('month_november') || 'Noyabr' },
        { value: 12, label: t('month_december') || 'Dekabr' },
    ]), [t, i18n.language]);

    const yearOptions = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const startYear = 2026;
        const maxYear = Math.max(currentYear, startYear);
        const years = [];
        for (let year = maxYear; year >= startYear; year -= 1) {
            years.push(year);
        }
        return years;
    }, []);

    const stats2Totals = useMemo(() => {
        return stats2ChartData.reduce(
            (acc, item) => ({
                cashRevenue: acc.cashRevenue + (item.cashRevenue || 0),
                electronicRevenue: acc.electronicRevenue + (item.electronicRevenue || 0),
                liveQueue: acc.liveQueue + (item.liveQueue || 0),
                electronicQueue: acc.electronicQueue + (item.electronicQueue || 0),
            }),
            { cashRevenue: 0, electronicRevenue: 0, liveQueue: 0, electronicQueue: 0 }
        );
    }, [stats2ChartData]);

    // Status 1 (completed) va 3 (arrived) bo'lgan barcha bronlar — hisobotda hammasi
    const paidCompletedSummary = useMemo(() => {
        return (summaryBookings || []).filter((booking) => {
            if (activeTab === 3) {
                return [0, 1, 3, 4].includes(booking.status) && booking.statusPayment === 1 && booking.isDeleted !== 1;
            }
            return booking.status === 1 || booking.status === 3;
        });
    }, [summaryBookings, activeTab]);

    const getPartnerDisplayName = useCallback((partner) => {
        if (!partner) return '-';
        const parts = [partner.lastname, partner.firstname, partner.middlename].filter(Boolean);
        return parts.length ? parts.join(' ') : '-';
    }, []);

    const getPartnerShareValue = useCallback((booking) => {
        if (!booking?.partnerId) return 0;
        const partner = booking.partner || partners.find((item) => item.id === booking.partnerId);
        if (!partner) return 0;
        const bonusPercent = partner.bonusPercent;
        if (bonusPercent == null || isNaN(bonusPercent) || bonusPercent <= 0) return 0;
        if (!booking.price) return 0;
        return Math.round(booking.price * (Number(bonusPercent) / 100));
    }, [partners]);

    const partnerReportRows = useMemo(() => {
        const partnerMap = new Map();
        paidCompletedSummary.forEach((booking) => {
            if (!booking.partnerId) return;
            if (summaryPartnerFilter?.id && booking.partnerId !== summaryPartnerFilter.id) return;
            const partner = booking.partner || partners.find((item) => item.id === booking.partnerId);
            const name = getPartnerDisplayName(partner);
            const share = getPartnerShareValue(booking);
            const existing = partnerMap.get(booking.partnerId) || {
                id: booking.partnerId,
                partnerName: name,
                partnerShare: 0,
                patientsCount: 0,
            };
            existing.partnerShare += share;
            existing.patientsCount += 1;
            if (name !== '-' && existing.partnerName === '-') {
                existing.partnerName = name;
            }
            partnerMap.set(booking.partnerId, existing);
        });
        return Array.from(partnerMap.values()).map((row, index) => ({
            id: row.id || index,
            number: index + 1,
            partnerName: row.partnerName,
            partnerShare: row.partnerShare,
            patientsCount: row.patientsCount,
        }));
    }, [paidCompletedSummary, partners, summaryPartnerFilter, getPartnerDisplayName, getPartnerShareValue]);

    const doctorReportRows = useMemo(() => {
        const doctorMap = new Map();
        paidCompletedSummary.forEach((booking) => {
            const doctorId = booking.doctorId || booking.doctor?.id;
            if (!doctorId) return;
            const doctor = booking.doctor || doctors.find((item) => item.id === doctorId);
            const doctorName = doctor
                ? [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ')
                : (doctorId ? `ID: ${doctorId}` : 'Noma\'lum');
            const existing = doctorMap.get(doctorId) || {
                id: doctorId,
                doctorName,
                totalSum: 0,
                patientsCount: 0,
            };
            existing.totalSum += booking.price || 0;
            existing.patientsCount += 1;
            if (doctorName && existing.doctorName.startsWith('ID:')) {
                existing.doctorName = doctorName;
            }
            doctorMap.set(doctorId, existing);
        });
        return Array.from(doctorMap.values()).map((row, index) => ({
            id: row.id || index,
            number: index + 1,
            doctorName: row.doctorName,
            totalSum: row.totalSum,
            patientsCount: row.patientsCount,
        }));
    }, [paidCompletedSummary, doctors]);

    const partnerTotals = useMemo(() => {
        return partnerReportRows.reduce(
            (acc, row) => ({
                partnerShare: acc.partnerShare + (row.partnerShare || 0),
                patientsCount: acc.patientsCount + (row.patientsCount || 0),
            }),
            { partnerShare: 0, patientsCount: 0 }
        );
    }, [partnerReportRows]);

    const doctorTotals = useMemo(() => {
        return doctorReportRows.reduce(
            (acc, row) => ({
                totalSum: acc.totalSum + (row.totalSum || 0),
                patientsCount: acc.patientsCount + (row.patientsCount || 0),
            }),
            { totalSum: 0, patientsCount: 0 }
        );
    }, [doctorReportRows]);

    const exportSummaryReport = async ({ rows, columns, filename, sheetName }) => {
        if (!rows || rows.length === 0) return;
        try {
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet(sheetName);
            worksheet.columns = columns;

            const headerRow = worksheet.getRow(1);
            headerRow.height = 24;
            columns.forEach((col, index) => {
                const cell = headerRow.getCell(index + 1);
                cell.font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };
                cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FF000000' } },
                    left: { style: 'thin', color: { argb: 'FF000000' } },
                    bottom: { style: 'thin', color: { argb: 'FF000000' } },
                    right: { style: 'thin', color: { argb: 'FF000000' } },
                };
            });

            rows.forEach((row, rowIndex) => {
                const dataRow = worksheet.addRow(row);
                dataRow.height = 20;
                dataRow.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
                columns.forEach((col, colIndex) => {
                    const cell = dataRow.getCell(colIndex + 1);
                    cell.border = {
                        top: { style: 'thin', color: { argb: 'FF000000' } },
                        left: { style: 'thin', color: { argb: 'FF000000' } },
                        bottom: { style: 'thin', color: { argb: 'FF000000' } },
                        right: { style: 'thin', color: { argb: 'FF000000' } },
                    };
                    if (rowIndex % 2 === 0) {
                        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
                    }
                });
            });

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting summary report:', error);
        }
    };

    // Filter data based on search and filters
    const filteredData = useMemo(() => {
        return dummyData.filter((row) => {
            const matchesSearch = searchText === '' ||
                row.ruleSet.toLowerCase().includes(searchText.toLowerCase()) ||
                row.binding.toLowerCase().includes(searchText.toLowerCase());

            const matchesRuleStatus = ruleStatusFilter === 'all' || row.ruleStatus === ruleStatusFilter;
            const matchesRuleType = ruleTypeFilter === 'all' || row.ruleType === ruleTypeFilter;

            return matchesSearch && matchesRuleStatus && matchesRuleType;
        });
    }, [searchText, ruleStatusFilter, ruleTypeFilter, dummyData]);

    const columns = [
        {
            field: 'ruleSet',
            headerName: t('rule_set') || 'Rule set',
            flex: 1,
            minWidth: 200,
        },
        {
            field: 'ruleStatus',
            headerName: t('rule_status') || 'Rule status',
            flex: 0.8,
            minWidth: 150,
            renderCell: (params) => {
                const statusColors = {
                    'Candidate': isDark ? '#9c27b0' : '#9c27b0',
                    'Active': isDark ? '#4caf50' : '#4caf50',
                    'Inactive': isDark ? '#757575' : '#757575',
                };
                return (
                    <Chip
                        label={params.value}
                        size="small"
                        sx={{
                            backgroundColor: hexToRgba(statusColors[params.value] || '#757575', isDark ? 0.2 : 0.1),
                            color: statusColors[params.value] || '#757575',
                            fontWeight: 500,
                        }}
                    />
                );
            },
        },
        {
            field: 'runStatus',
            headerName: t('run_status') || 'Run status',
            flex: 0.8,
            minWidth: 150,
            renderCell: (params) => {
                const isSuccessful = params.value === 'Successful';
                return (
                    <Chip
                        label={params.value}
                        size="small"
                        sx={{
                            backgroundColor: isSuccessful
                                ? hexToRgba('#4caf50', isDark ? 0.2 : 0.1)
                                : hexToRgba('#f44336', isDark ? 0.2 : 0.1),
                            color: isSuccessful ? '#4caf50' : '#f44336',
                            fontWeight: 500,
                        }}
                    />
                );
            },
        },
        {
            field: 'ruleType',
            headerName: t('rule_type') || 'Rule type',
            flex: 0.8,
            minWidth: 150,
        },
        {
            field: 'binding',
            headerName: t('bindings') || 'Bindings',
            flex: 0.8,
            minWidth: 150,
        },
        {
            field: 'failedRow',
            headerName: t('failed_row') || 'Failed row (%)',
            flex: 0.7,
            minWidth: 120,
            renderCell: (params) => `${params.value}%`,
        },
        {
            field: 'delta',
            headerName: t('delta') || 'Delta',
            flex: 0.7,
            minWidth: 120,
            renderCell: (params) => {
                const isUp = params.row.deltaDirection === 'up';
                const isDown = params.row.deltaDirection === 'down';
                const isNoChange = params.value === 'No change';

                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        {isUp && <ArrowUpIcon sx={{ fontSize: '16px', color: '#4caf50' }} />}
                        {isDown && <ArrowDownIcon sx={{ fontSize: '16px', color: '#f44336' }} />}
                        <Typography
                            variant="body2"
                            sx={{
                                color: isUp ? '#4caf50' : isDown ? '#f44336' : 'text.secondary',
                                fontWeight: 500,
                            }}
                        >
                            {params.value}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            field: 'actions',
            headerName: t('actions') || 'Actions',
            flex: 0.5,
            minWidth: 100,
            sortable: false,
            renderCell: () => (
                <IconButton
                    size="small"
                    sx={{
                        color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.54)',
                        '&:hover': {
                            backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                            color: theme.colors.primary,
                        },
                    }}
                >
                    <FolderIcon fontSize="small" />
                </IconButton>
            ),
        },
    ];

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
    };

    const handleDownload = async () => {
        if (activeTab !== 2 || bookings.length === 0) {
            return;
        }

        try {
            // Prepare data for Excel export
            const exportData = bookings.map((booking, index) => {
                // Get patient name
                let patientName = t('unknown') || 'Номаълум';
                let patientPhone = '-';
                let patientBirthDate = '-';
                if (booking.patient) {
                    const parts = [
                        booking.patient.lastname,
                        booking.patient.firstname,
                        booking.patient.middlename
                    ].filter(Boolean);
                    patientName = parts.length > 0 ? parts.join(' ') : (t('unknown') || 'Номаълум');

                    // Get patient phone
                    patientPhone = booking.patient.phone || booking.patient.phone1 || '-';

                    // Get patient birth date — dd.mm.yyyy
                    const birthRaw = booking.patient.birthDate || booking.patient.birth_date;
                    if (birthRaw) {
                        patientBirthDate = formatReportDate(birthRaw) || patientBirthDate;
                    }
                }

                // Get category names
                const unknownStr = t('unknown') || 'Номаълум';
                const topCategoryName = booking.topCategory?.nameUz || booking.topCategory?.nameRu ||
                    (booking.categories?.topCategory?.nameUz || booking.categories?.topCategory?.nameRu) || unknownStr;
                const categoryName = booking.category?.nameUz || booking.category?.nameRu ||
                    (booking.categories?.category?.nameUz || booking.categories?.category?.nameRu) || unknownStr;
                const lowCategoryName = booking.lowCategory?.nameUz || booking.lowCategory?.nameRu ||
                    (booking.categories?.lowCategory?.nameUz || booking.categories?.lowCategory?.nameRu) || unknownStr;

                // Get doctor name
                let doctorName = unknownStr;
                if (booking.doctor) {
                    const parts = [
                        booking.doctor.lastname,
                        booking.doctor.firstname,
                        booking.doctor.middlename
                    ].filter(Boolean);
                    doctorName = parts.length > 0 ? parts.join(' ') : unknownStr;
                }

                // Get partner name
                let partnerName = '-';
                let partnerShare = 0;
                if (booking.partner) {
                    const parts = [
                        booking.partner.lastname,
                        booking.partner.firstname,
                        booking.partner.middlename
                    ].filter(Boolean);
                    partnerName = parts.length > 0 ? parts.join(' ') : '-';

                    const bonusPercent = booking.partner.bonusPercent;
                    if (partnerName !== '-' && bonusPercent != null && !isNaN(bonusPercent) && bonusPercent > 0 && booking.price) {
                        partnerShare = Math.round(booking.price * (Number(bonusPercent) / 100));
                    }
                } else if (booking.partnerId && partners.length > 0) {
                    const partner = partners.find(p => p.id === booking.partnerId);
                    if (partner) {
                        const parts = [
                            partner.lastname,
                            partner.firstname,
                            partner.middlename
                        ].filter(Boolean);
                        partnerName = parts.length > 0 ? parts.join(' ') : '-';

                        const bonusPercent = partner.bonusPercent;
                        if (partnerName !== '-' && bonusPercent != null && !isNaN(bonusPercent) && bonusPercent > 0 && booking.price) {
                            partnerShare = Math.round(booking.price * (Number(bonusPercent) / 100));
                        }
                    }
                }

                // Get payment type
                const paymentType = booking.paymmentType || booking.paymentType || '';
                let paymentTypeText = unknownStr;

                if (paymentType === 'cash') {
                    paymentTypeText = t('naqd') || 'Нақд';
                } else if (paymentType === 'card' || paymentType === 'terminal') {
                    paymentTypeText = t('terminal') || 'Терминал (Банк картаси)';
                } else if (paymentType === 'payme') {
                    paymentTypeText = t('elektron') || 'Электрон (Payme)';
                } else if (paymentType === 'click') {
                    paymentTypeText = t('filter_click') || 'Click';
                } else {
                    if (booking.priceCash > 0) {
                        paymentTypeText = t('naqd') || 'Нақд';
                    } else if (booking.priceCard > 0) {
                        paymentTypeText = t('terminal') || 'Терминал (Банк картаси)';
                    } else if (booking.priceElectron > 0) {
                        paymentTypeText = t('elektron') || 'Электрон (Payme)';
                    } else if (booking.priceClick > 0) {
                        paymentTypeText = t('filter_click') || 'Click';
                    }
                }

                const createdAt = booking.insTime ? formatReportDateTime(booking.insTime) : unknownStr;

                return {
                    [t('col_no') || '№']: index + 1,
                    [t('patient') || 'Бемор']: patientName,
                    [t('patient_phone') || 'Бемор тел.']: patientPhone,
                    [t('patient_birth_date') || 'Туғилган кун']: patientBirthDate,
                    [t('top_categories') || 'Юқори категориялар']: topCategoryName,
                    [t('categories') || 'Категориялар']: categoryName,
                    [t('low_categories') || 'Қуйи категориялар']: lowCategoryName,
                    [t('summa') || 'Сумма']: booking.price || 0,
                    [t('price_cash') || 'Нақд']: booking.priceCash || 0,
                    [t('price_card') || 'Терминал']: booking.priceCard || 0,
                    [t('price_electron') || 'Электрон']: booking.priceElectron || 0,
                    [t('price_click_label') || 'Click']: booking.priceClick || 0,
                    [t('doctor') || 'Шифокор']: doctorName,
                    [t('partner') || 'Ҳамкор']: partnerName,
                    [t('partner_share') || 'Ҳамкор улуши']: partnerShare,
                    [t('payment_type') || 'Тўлов тури']: paymentTypeText,
                    [t('created_date') || 'Яратилган сана']: createdAt,
                };
            });

            const allData = exportData;
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet(t('report') || 'Ҳисобот');

            const columns = [
                { header: t('col_no') || '№', key: 'number', width: 8 },
                { header: t('patient') || 'Бемор', key: 'patient', width: 30 },
                { header: t('patient_phone') || 'Бемор тел.', key: 'patientPhone', width: 18 },
                { header: t('patient_birth_date') || 'Туғилган кун', key: 'patientBirthDate', width: 18 },
                { header: t('top_categories') || 'Юқори категориялар', key: 'topCategory', width: 25 },
                { header: t('categories') || 'Категориялар', key: 'category', width: 25 },
                { header: t('low_categories') || 'Қуйи категориялар', key: 'lowCategory', width: 25 },
                { header: t('summa') || 'Сумма', key: 'summa', width: 18 },
                { header: t('price_cash') || 'Нақд', key: 'priceCash', width: 15 },
                { header: t('price_card') || 'Терминал', key: 'priceCard', width: 15 },
                { header: t('price_electron') || 'Электрон', key: 'priceElectron', width: 15 },
                { header: t('price_click_label') || 'Click', key: 'priceClick', width: 15 },
                { header: t('doctor') || 'Шифокор', key: 'doctor', width: 30 },
                { header: t('partner') || 'Ҳамкор', key: 'partner', width: 30 },
                { header: t('partner_share') || 'Ҳамкор улуши', key: 'partnerShare', width: 18 },
                { header: t('payment_type') || 'Тўлов тури', key: 'paymentType', width: 18 },
                { header: t('created_date') || 'Яратилган сана', key: 'createdAt', width: 22 },
            ];

            worksheet.columns = columns;

            const headerRow = worksheet.getRow(1);
            headerRow.height = 25;

            columns.forEach((col, index) => {
                const cell = headerRow.getCell(index + 1);
                cell.font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF4472C4' }
                };
                cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FF000000' } },
                    left: { style: 'thin', color: { argb: 'FF000000' } },
                    bottom: { style: 'thin', color: { argb: 'FF000000' } },
                    right: { style: 'thin', color: { argb: 'FF000000' } }
                };
            });

            allData.forEach((row, rowIndex) => {
                const dataRow = worksheet.addRow({
                    number: row[t('col_no') || '№'],
                    patient: row[t('patient') || 'Бемор'] || '',
                    patientPhone: row[t('patient_phone') || 'Бемор тел.'] || '',
                    patientBirthDate: row[t('patient_birth_date') || 'Туғилган кун'] || '',
                    topCategory: row[t('top_categories') || 'Юқори категориялар'] || '',
                    category: row[t('categories') || 'Категориялар'] || '',
                    lowCategory: row[t('low_categories') || 'Қуйи категориялар'] || '',
                    summa: row[t('summa') || 'Сумма'] || 0,
                    priceCash: row[t('price_cash') || 'Нақд'] || 0,
                    priceCard: row[t('price_card') || 'Терминал'] || 0,
                    priceElectron: row[t('price_electron') || 'Электрон'] || 0,
                    priceClick: row[t('price_click_label') || 'Click'] || 0,
                    doctor: row[t('doctor') || 'Шифокор'] || '',
                    partner: row[t('partner') || 'Ҳамкор'] || '',
                    partnerShare: row[t('partner_share') || 'Ҳамкор улуши'] || 0,
                    paymentType: row[t('payment_type') || 'Тўлов тури'] || '',
                    createdAt: row[t('created_date') || 'Яратилган сана'] || '',
                });

                dataRow.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
                dataRow.height = 20;

                columns.forEach((col, colIndex) => {
                    const cell = dataRow.getCell(colIndex + 1);
                    cell.border = {
                        top: { style: 'thin', color: { argb: 'FF000000' } },
                        left: { style: 'thin', color: { argb: 'FF000000' } },
                        bottom: { style: 'thin', color: { argb: 'FF000000' } },
                        right: { style: 'thin', color: { argb: 'FF000000' } }
                    };

                    if (rowIndex % 2 === 0) {
                        cell.fill = {
                            type: 'pattern',
                            pattern: 'solid',
                            fgColor: { argb: 'FFF2F2F2' }
                        };
                    }
                });
            });

            const totalSum = allData.reduce((sum, row) => sum + (row[t('summa') || 'Сумма'] || 0), 0);
            const totalCash = allData.reduce((sum, row) => sum + (row[t('price_cash') || 'Нақд'] || 0), 0);
            const totalCard = allData.reduce((sum, row) => sum + (row[t('price_card') || 'Терминал'] || 0), 0);
            const totalElectron = allData.reduce((sum, row) => sum + (row[t('price_electron') || 'Электрон'] || 0), 0);
            const totalClick = allData.reduce((sum, row) => sum + (row[t('price_click_label') || 'Click'] || 0), 0);
            const totalPartnerShare = allData.reduce((sum, row) => sum + (row[t('partner_share') || 'Ҳамкор улуши'] || 0), 0);

            const totalRow = worksheet.addRow({
                number: t('summa') || 'Сумма',
                patient: '',
                patientPhone: '',
                patientBirthDate: '',
                topCategory: '',
                category: '',
                lowCategory: '',
                summa: totalSum,
                priceCash: totalCash,
                priceCard: totalCard,
                priceElectron: totalElectron,
                priceClick: totalClick,
                doctor: '',
                partner: '',
                partnerShare: totalPartnerShare,
                paymentType: '',
                createdAt: '',
            });

            totalRow.height = 25;

            columns.forEach((col, colIndex) => {
                const cell = totalRow.getCell(colIndex + 1);
                cell.font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF4472C4' }
                };
                cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
                cell.border = {
                    top: { style: 'thin', color: { argb: 'FF000000' } },
                    left: { style: 'thin', color: { argb: 'FF000000' } },
                    bottom: { style: 'thin', color: { argb: 'FF000000' } },
                    right: { style: 'thin', color: { argb: 'FF000000' } }
                };
            });

            const dateFromStr = dateFrom ? new Date(dateFrom).toLocaleDateString('uz-UZ') : '';
            const dateToStr = dateTo ? new Date(dateTo).toLocaleDateString('uz-UZ') : '';
            const reportName = t('report') || 'Hisobot';
            const filename = `${reportName}_${dateFromStr}_${dateToStr}_${new Date().toISOString().split('T')[0]}.xlsx`;

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            link.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting to Excel:', error);
        }
    };

    const handleRefresh = () => {
        // TODO: Implement refresh functionality
        console.log('Refresh clicked');
    };

    const handleChartView = () => {
        // TODO: Implement chart view functionality
        console.log('Chart view clicked');
    };

    const formatNumber = (num, isRevenue = false) => {
        if (num === null || num === undefined) return '0';
        const formatted = new Intl.NumberFormat('uz-UZ').format(num);
        if (isRevenue) {
            return `${formatted} ${t('sum') || 'so\'m'}`;
        }
        return `${formatted} ${t('ta') || 'ta'}`;
    };

    const StatCard = ({ title, value, icon: Icon, color, isRevenue = false, infoKey, showNumber = false, number }) => {
        const infoText = infoKey ? t(infoKey) : '';

        return (
            <Card
                sx={{
                    height: '100%',
                    backgroundColor: isDark
                        ? hexToRgba(theme.colors.surface, 0.95)
                        : '#ffffff',
                    borderRadius: '16px',
                    border: 'none',
                    boxShadow: isDark
                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    overflow: 'hidden',
                    position: 'relative',
                    '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: isDark
                            ? '0px 4px 12px rgba(0, 0, 0, 0.2), 0px 8px 24px rgba(0, 0, 0, 0.15)'
                            : '0px 4px 12px rgba(0, 0, 0, 0.08), 0px 8px 24px rgba(0, 0, 0, 0.06)',
                    },
                }}
            >
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                        <Box sx={{ flex: 1, pr: 1.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        color: isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)',
                                        fontWeight: 600,
                                        fontSize: '0.95rem',
                                        lineHeight: 1.3,
                                    }}
                                >
                                    {title}
                                </Typography>
                                {infoText && (
                                    <Tooltip
                                        title={
                                            <Box sx={{ p: 1 }}>
                                                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                                    {title}
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                                                    {infoText}
                                                </Typography>
                                            </Box>
                                        }
                                        arrow
                                        placement="top"
                                        PopperProps={{
                                            modifiers: [
                                                {
                                                    name: 'offset',
                                                    options: {
                                                        offset: [0, -10],
                                                    },
                                                },
                                            ],
                                            style: {
                                                marginTop: '-8px',
                                            },
                                        }}
                                        componentsProps={{
                                            tooltip: {
                                                sx: {
                                                    mt: '0 !important',
                                                    '& .MuiTooltip-arrow': {
                                                        mt: '0 !important',
                                                    },
                                                },
                                            },
                                        }}
                                    >
                                        <InfoIcon
                                            sx={{
                                                fontSize: '0.9rem',
                                                color: isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.5)',
                                                cursor: 'help',
                                                '&:hover': {
                                                    color: theme.colors.primary,
                                                },
                                            }}
                                        />
                                    </Tooltip>
                                )}
                            </Box>
                        </Box>
                        {showNumber ? (
                            <Box
                                sx={{
                                    width: '2.5rem',
                                    height: '2.5rem',
                                    borderRadius: '50%',
                                    backgroundColor: hexToRgba(color || theme.colors.primary, isDark ? 0.2 : 0.1),
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <Typography
                                    variant="h4"
                                    sx={{
                                        fontWeight: 700,
                                        color: color || theme.colors.primary,
                                        fontSize: '1.4rem',
                                    }}
                                >
                                    {number}
                                </Typography>
                            </Box>
                        ) : (
                            <Icon
                                sx={{
                                    fontSize: '2rem',
                                    color: color || theme.colors.primary,
                                    flexShrink: 0,
                                }}
                            />
                        )}
                    </Box>
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: 700,
                            color: isDark ? '#ffffff' : '#1a1a1a',
                            fontSize: '1.75rem',
                            lineHeight: 1.2,
                        }}
                    >
                        {loadingStatistics ? (
                            <CircularProgress size={24} sx={{ color: theme.colors.primary }} />
                        ) : (
                            formatNumber(value, isRevenue)
                        )}
                    </Typography>
                </CardContent>
            </Card>
        );
    };

    return (
        <ModernLayout
            user={userData}
            activeItem="reports"
            title={t('reports') || 'Hisobotlar'}
            onMenuItemClick={() => { }}
        >
            <Box sx={{ p: 3, pr: 6, pl: 2 }}>
                {/* Header Section */}
                <Box sx={{ mb: 3 }}>
                    {/* Tabs - Custom styled like the image */}
                    <Box
                        sx={{
                            display: 'flex',
                            gap: 1,
                            p: 1,
                            borderRadius: '12px',
                            backgroundColor: isDark
                                ? 'rgba(255, 255, 255, 0.05)'
                                : '#ffffff',
                            mb: 3,
                            width: 'fit-content', // Chapdan o'ngga tekislash uchun
                        }}
                    >
                        {tabs.map((tab, index) => (
                            <Button
                                key={index}
                                onClick={() => handleTabChange(null, index)}
                                sx={{
                                    textTransform: 'none',
                                    fontWeight: activeTab === index ? 600 : 500,
                                    fontSize: '0.875rem',
                                    minHeight: '36px',
                                    px: 2,
                                    py: 0.75,
                                    borderRadius: '8px',
                                    whiteSpace: 'nowrap',
                                    color: activeTab === index
                                        ? theme.colors.primary
                                        : 'text.primary',
                                    backgroundColor: activeTab === index
                                        ? `${theme.colors.primary}15`
                                        : (isDark ? 'rgba(255, 255, 255, 0.05)' : 'transparent'),
                                    border: 'none',
                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    '&:hover': {
                                        backgroundColor: activeTab === index
                                            ? `${theme.colors.primary}25`
                                            : (isDark
                                                ? 'rgba(255, 255, 255, 0.08)'
                                                : 'rgba(0, 0, 0, 0.04)'),
                                    },
                                }}
                            >
                                {tab}
                            </Button>
                        ))}
                    </Box>
                </Box>

                {/* Content based on active tab */}
                {activeTab === 0 && (
                    <Fade in={activeTab === 0} timeout={300}>
                        <Box>
                            {/* Date Filter for General Statistics #1 */}
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2,
                                    mb: 3,
                                    borderRadius: '12px',
                                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
                                    border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2,
                                    width: 'fit-content'
                                }}
                            >
                                <TextField
                                    label={t('from_date') || 'Dan'}
                                    type="date"
                                    value={generalStatsDateFrom}
                                    onChange={(e) => !isSuperAdmin ? null : setGeneralStatsDateFrom(e.target.value)}
                                    disabled={!isSuperAdmin}
                                    InputProps={{ readOnly: !isSuperAdmin }}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                    sx={{ width: 150 }}
                                />
                                <TextField
                                    label={t('to_date') || 'Gacha'}
                                    type="date"
                                    value={generalStatsDateTo}
                                    onChange={(e) => !isSuperAdmin ? null : setGeneralStatsDateTo(e.target.value)}
                                    disabled={!isSuperAdmin}
                                    InputProps={{ readOnly: !isSuperAdmin }}
                                    size="small"
                                    InputLabelProps={{ shrink: true }}
                                    sx={{ width: 150 }}
                                />
                            </Paper>

                            {/* Umumiy tab - Statistics */}
                            <Box
                                sx={{
                                    display: 'grid',
                                    gap: 2,
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: '1fr 1fr',
                                        md: 'repeat(4, 1fr)',
                                        xl: 'repeat(5, 1fr)', // 5 columns on large screens
                                    },
                                    mb: 3
                                }}
                            >
                                <Box>
                                    <StatCard
                                        title={t('total_revenue') || 'Умумий даромад'}
                                        value={generalStatistics?.totalRevenue || 0}
                                        icon={MoneyIcon}
                                        color="#4caf50"
                                        isRevenue={true}
                                        infoKey="total_revenue_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('naqd') || 'Нақд'}
                                        value={generalStatistics?.cashRevenue || 0}
                                        icon={CashIcon}
                                        color="#4caf50"
                                        isRevenue={true}
                                        infoKey="cash_revenue_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('terminal') || 'Терминал (Банк картаси)'}
                                        value={generalStatistics?.cardRevenue || 0}
                                        icon={CardIcon}
                                        color="#4caf50"
                                        isRevenue={true}
                                        infoKey="card_revenue_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('elektron') || 'Электрон'}
                                        value={generalStatistics?.electronicRevenue || 0}
                                        icon={CardIcon}
                                        color="#4caf50"
                                        isRevenue={true}
                                        infoKey="electronic_revenue_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('completed_services') || 'Кўрсатилган хизматлар'}
                                        value={generalStatistics?.completedServices || 0}
                                        icon={ServiceIcon}
                                        color="#ff9800"
                                        isRevenue={false}
                                        infoKey="completed_services_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('total_doctors') || 'Докторлар'}
                                        value={generalStatistics?.totalDoctors || 0}
                                        icon={DoctorIcon}
                                        color="#9c27b0"
                                        isRevenue={false}
                                        infoKey="total_doctors_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('top_categories') || 'Юқори категориялар'}
                                        value={generalStatistics?.topCategories || 0}
                                        icon={CategoryIcon}
                                        color="#f44336"
                                        isRevenue={false}
                                        showNumber={true}
                                        number={1}
                                        infoKey="top_categories_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('categories') || 'Категориялар'}
                                        value={generalStatistics?.categories || 0}
                                        icon={CategoryIcon}
                                        color="#00bcd4"
                                        isRevenue={false}
                                        showNumber={true}
                                        number={2}
                                        infoKey="categories_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('low_categories') || 'Қуйи категориялар'}
                                        value={generalStatistics?.lowCategories || 0}
                                        icon={CategoryIcon}
                                        color="#795548"
                                        isRevenue={false}
                                        showNumber={true}
                                        number={3}
                                        infoKey="low_categories_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('cancelled_bookings') || 'Бекор қилинган бронлар'}
                                        value={generalStatistics?.cancelledBookings || 0}
                                        icon={CancelIcon}
                                        color="#e91e63"
                                        isRevenue={false}
                                        infoKey="cancelled_bookings_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('total_bookings') || 'Умумий бронлар'}
                                        value={generalStatistics?.totalBookings || 0}
                                        icon={BookingIcon}
                                        color="#607d8b"
                                        isRevenue={false}
                                        infoKey="total_bookings_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('total_holidays') || 'Умумий таътиллар'}
                                        value={generalStatistics?.totalHolidays || 0}
                                        icon={HolidayIcon}
                                        color="#ff5722"
                                        isRevenue={false}
                                        infoKey="total_holidays_info"
                                    />
                                </Box>
                                <Box>
                                    <StatCard
                                        title={t('total_reports') || 'Жами ҳулосалар'}
                                        value={generalStatistics?.totalMedicalReports || 0}
                                        icon={ReportIcon}
                                        color="#009688"
                                        isRevenue={false}
                                        infoKey="total_reports_info"
                                    />
                                </Box>
                                {isSuperAdmin && (
                                    <Box>
                                        <StatCard
                                            title={t('share_label') || 'Улуш'}
                                            value={(generalStatistics?.totalRevenue || 0) * 0.005} // 0.5%
                                            icon={PercentIcon}
                                            color="#3f51b5"
                                            isRevenue={true}
                                            infoKey="share_info"
                                        />
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    </Fade>
                )}
                {activeTab === 1 && (
                    <Fade in={activeTab === 1} timeout={300}>
                        <Box>
                            <Paper
                                sx={{
                                    p: 2,
                                    mb: 3,
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.6)
                                        : '#ffffff',
                                    borderRadius: '12px',
                                    boxShadow: isDark
                                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                }}
                            >
                                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                                    <FormControl size="small" sx={{ minWidth: 160 }}>
                                        <InputLabel>{t('year') || 'Йил'}</InputLabel>
                                        <Select
                                            value={stats2Year}
                                            label={t('year') || 'Йил'}
                                            onChange={(e) => !isSuperAdmin ? null : setStats2Year(Number(e.target.value))}
                                            readOnly={!isSuperAdmin}
                                            disabled={!isSuperAdmin}
                                        >
                                            {yearOptions.map((year) => (
                                                <MenuItem key={year} value={year}>
                                                    {year}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                    <FormControl size="small" sx={{ minWidth: 180 }}>
                                        <InputLabel>{t('month') || 'Ой'}</InputLabel>
                                        <Select
                                            value={stats2Month}
                                            label={t('month') || 'Ой'}
                                            onChange={(e) => !isSuperAdmin ? null : setStats2Month(Number(e.target.value))}
                                            readOnly={!isSuperAdmin}
                                            disabled={!isSuperAdmin}
                                        >
                                            {monthOptions.map((month) => (
                                                <MenuItem key={month.value} value={month.value}>
                                                    {month.label}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                    <Typography variant="body2" color="text.secondary">
                                        {t('one_month_range') || '1 ойлик динамика'}
                                    </Typography>
                                </Box>
                            </Paper>

                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <Paper
                                        sx={{
                                            p: 3,
                                            backgroundColor: isDark
                                                ? hexToRgba(theme.colors.surface, 0.6)
                                                : '#ffffff',
                                            borderRadius: '16px',
                                            boxShadow: isDark
                                                ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                                : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                            width: '100%',
                                            maxWidth: '100%',
                                            boxSizing: 'border-box',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
                                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                {t('revenue_dynamics') || 'Даромадлар динамикаси'}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {t('total') || 'Jami'}: {new Intl.NumberFormat('uz-UZ').format(stats2Totals.cashRevenue + stats2Totals.electronicRevenue)}, {t('naqd') || 'Нақд'}: {new Intl.NumberFormat('uz-UZ').format(stats2Totals.cashRevenue)}, {t('elektron') || 'Электрон'}: {new Intl.NumberFormat('uz-UZ').format(stats2Totals.electronicRevenue)}
                                            </Typography>
                                        </Box>
                                        {loadingStats2 ? (
                                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
                                                <CircularProgress />
                                            </Box>
                                        ) : stats2ChartData.length === 0 ? (
                                            <Typography color="text.secondary">
                                                {t('no_data') || 'Маълумот йўқ'}
                                            </Typography>
                                        ) : (
                                            <Box sx={{ width: '100%', height: 320 }}>
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart
                                                        data={stats2ChartData}
                                                        margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                                                    >
                                                        <CartesianGrid
                                                            strokeDasharray="3 3"
                                                            stroke={isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}
                                                        />
                                                        <XAxis
                                                            dataKey="label"
                                                            tick={{ fontSize: 10 }}
                                                            interval={0}
                                                            angle={-45}
                                                            textAnchor="end"
                                                            height={50}
                                                        />
                                                        <YAxis tick={{ fontSize: 11 }} />
                                                        <RechartsTooltip content={renderStatsTooltip} />
                                                        <Legend />
                                                        <Bar
                                                            dataKey="cashRevenue"
                                                            name={t('naqd') || 'Нақд'}
                                                            fill="#4caf50"
                                                            radius={[4, 4, 0, 0]}
                                                        />
                                                        <Bar
                                                            dataKey="electronicRevenue"
                                                            name={t('elektron') || 'Электрон'}
                                                            fill="#2196f3"
                                                            radius={[4, 4, 0, 0]}
                                                        />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </Box>
                                        )}
                                    </Paper>
                                </Grid>
                                <Grid item xs={12}>
                                    <Paper
                                        sx={{
                                            p: 3,
                                            backgroundColor: isDark
                                                ? hexToRgba(theme.colors.surface, 0.6)
                                                : '#ffffff',
                                            borderRadius: '16px',
                                            boxShadow: isDark
                                                ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                                : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                            width: '100%',
                                            maxWidth: '100%',
                                            boxSizing: 'border-box',
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 2 }}>
                                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                                {t('queue_dynamics') || 'Навбатлар динамикаси'}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                {t('total') || 'Jami'}: {new Intl.NumberFormat('uz-UZ').format(stats2Totals.liveQueue + stats2Totals.electronicQueue)}, {t('live') || 'Жонли'}: {new Intl.NumberFormat('uz-UZ').format(stats2Totals.liveQueue)}, {t('elektron') || 'Электрон'}: {new Intl.NumberFormat('uz-UZ').format(stats2Totals.electronicQueue)}
                                            </Typography>
                                        </Box>
                                        {loadingStats2 ? (
                                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 6 }}>
                                                <CircularProgress />
                                            </Box>
                                        ) : stats2ChartData.length === 0 ? (
                                            <Typography color="text.secondary">
                                                {t('no_data') || 'Маълумот йўқ'}
                                            </Typography>
                                        ) : (
                                            <Box sx={{ width: '100%', height: 320 }}>
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <BarChart
                                                        data={stats2ChartData}
                                                        margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                                                    >
                                                        <CartesianGrid
                                                            strokeDasharray="3 3"
                                                            stroke={isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}
                                                        />
                                                        <XAxis
                                                            dataKey="label"
                                                            tick={{ fontSize: 10 }}
                                                            interval={0}
                                                            angle={-45}
                                                            textAnchor="end"
                                                            height={50}
                                                        />
                                                        <YAxis tick={{ fontSize: 11 }} />
                                                        <RechartsTooltip content={renderStatsTooltip} />
                                                        <Legend />
                                                        <Bar
                                                            dataKey="liveQueue"
                                                            name={t('live') || 'Жонли'}
                                                            fill="#ff9800"
                                                            radius={[4, 4, 0, 0]}
                                                        />
                                                        <Bar
                                                            dataKey="electronicQueue"
                                                            name={t('elektron') || 'Электрон'}
                                                            fill="#9c27b0"
                                                            radius={[4, 4, 0, 0]}
                                                        />
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </Box>
                                        )}
                                    </Paper>
                                </Grid>
                            </Grid>
                        </Box>
                    </Fade>
                )}
                {activeTab === 2 && (
                    <Fade in={activeTab === 2} timeout={300}>
                        <Box>
                            {/* Report 1 - Bookings Table */}
                            {/* Filters */}
                            <Paper
                                sx={{
                                    p: 3,
                                    mb: 3,
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.6)
                                        : '#ffffff',
                                    borderRadius: '16px',
                                    boxShadow: isDark
                                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
                                    {/* First Row - Category filters, Payment filters, Export button */}
                                    <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', flexWrap: 'wrap', justifyContent: 'space-between', width: '100%' }}>
                                        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', flexWrap: 'wrap', flex: 1, minWidth: 0 }}>
                                            {/* Date Range */}
                                            <TextField
                                                label={t('from_date') || 'Дан'}
                                                type="date"
                                                value={dateFrom}
                                                onChange={(e) => !isSuperAdmin ? null : setDateFrom(e.target.value)}
                                                disabled={!isSuperAdmin}
                                                InputProps={{ readOnly: !isSuperAdmin }}
                                                InputLabelProps={{ shrink: true }}
                                                size="small"
                                                sx={{ minWidth: 160 }}
                                            />
                                            <TextField
                                                label={t('to_date') || 'Гача'}
                                                type="date"
                                                value={dateTo}
                                                onChange={(e) => !isSuperAdmin ? null : setDateTo(e.target.value)}
                                                disabled={!isSuperAdmin}
                                                InputProps={{ readOnly: !isSuperAdmin }}
                                                InputLabelProps={{ shrink: true }}
                                                size="small"
                                                sx={{ minWidth: 160 }}
                                            />

                                            {/* Top Category Filter - AutoComplete */}
                                            <Autocomplete
                                                size="small"
                                                options={topCategories}
                                                getOptionLabel={(option) => {
                                                    if (!option || typeof option === 'string') return '';
                                                    return i18n.language === 'uz' ? (option.nameUz || option.nameRu) : (option.nameRu || option.nameUz) || `ID: ${option.id}`;
                                                }}
                                                value={topCategoryFilter}
                                                onChange={(event, newValue) => {
                                                    setTopCategoryFilter(newValue);
                                                }}
                                                filterOptions={latinCyrillicFilter}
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

                                            {/* Category Filter - AutoComplete */}
                                            <Autocomplete
                                                size="small"
                                                options={categories}
                                                getOptionLabel={(option) => {
                                                    if (!option || typeof option === 'string') return '';
                                                    return i18n.language === 'uz' ? (option.nameUz || option.nameRu) : (option.nameRu || option.nameUz) || `ID: ${option.id}`;
                                                }}
                                                value={categoryFilter}
                                                onChange={(event, newValue) => {
                                                    setCategoryFilter(newValue);
                                                }}
                                                filterOptions={latinCyrillicFilter}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label={t('categories') || 'Категория'}
                                                        size="small"
                                                        sx={{ minWidth: 200 }}
                                                    />
                                                )}
                                                sx={{ minWidth: 200 }}
                                            />

                                            {/* Low Category Filter - AutoComplete */}
                                            <Autocomplete
                                                size="small"
                                                options={lowCategories}
                                                getOptionLabel={(option) => {
                                                    if (!option || typeof option === 'string') return '';
                                                    return i18n.language === 'uz' ? (option.nameUz || option.nameRu) : (option.nameRu || option.nameUz) || `ID: ${option.id}`;
                                                }}
                                                value={lowCategoryFilter}
                                                onChange={(event, newValue) => {
                                                    setLowCategoryFilter(newValue);
                                                }}
                                                filterOptions={latinCyrillicFilter}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label={t('low_categories') || 'Қуйи категория'}
                                                        size="small"
                                                        sx={{ minWidth: 200 }}
                                                    />
                                                )}
                                                sx={{ minWidth: 200 }}
                                            />

                                            {/* Payment Status Filter (To'lov holati) */}
                                            <FormControl size="small" sx={{ minWidth: 200 }}>
                                                <InputLabel>{t('payment_status') || 'Тўлов ҳолати'}</InputLabel>
                                                <Select
                                                    value={paymentStatusFilter}
                                                    onChange={(e) => setPaymentStatusFilter(e.target.value)}
                                                    label={t('payment_status') || 'Тўлов ҳолати'}
                                                >
                                                    <MenuItem value="all">{t('all') || 'Барчаси'}</MenuItem>
                                                    <MenuItem value="paid">{t('booking_payment_paid') || 'Тўланган'}</MenuItem>
                                                    <MenuItem value="not_paid">{t('booking_payment_not_paid') || 'Тўланмаган'}</MenuItem>
                                                </Select>
                                            </FormControl>

                                            {/* Payment Type Filter (To'lov turi) */}
                                            <FormControl size="small" sx={{ minWidth: 200 }}>
                                                <InputLabel>{t('payment_type') || 'Тўлов тури'}</InputLabel>
                                                <Select
                                                    value={paymentTypeFilter}
                                                    onChange={(e) => setPaymentTypeFilter(e.target.value)}
                                                    label={t('payment_type') || 'Тўлов тури'}
                                                >
                                                    <MenuItem value="all">{t('all') || 'Барчаси'}</MenuItem>
                                                    <MenuItem value="naqd">{t('naqd') || 'Нақд'}</MenuItem>
                                                    <MenuItem value="terminal">{t('terminal') || 'Терминал (Банк картаси)'}</MenuItem>
                                                    <MenuItem value="payme">{t('elektron') || 'Электрон (Payme)'}</MenuItem>
                                                    <MenuItem value="click">{t('filter_click') || 'Click'}</MenuItem>
                                                    <MenuItem value="mixed">{t('mixed') || 'Аралаш'}</MenuItem>
                                                </Select>
                                            </FormControl>

                                            {/* Doctor Filter - AutoComplete */}
                                            <Autocomplete
                                                size="small"
                                                options={doctors}
                                                getOptionLabel={(option) => {
                                                    if (!option || typeof option === 'string') return '';
                                                    const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || '';
                                                    return name || `ID: ${option.id}`;
                                                }}
                                                value={doctorFilter}
                                                onChange={(event, newValue) => {
                                                    setDoctorFilter(newValue);
                                                }}
                                                filterOptions={(options, params) => {
                                                    const { inputValue } = params;
                                                    const searchTerm = (inputValue || '').toLowerCase().trim();

                                                    if (!searchTerm) {
                                                        return options;
                                                    }

                                                    // Use the same Latin/Cyrillic conversion logic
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

                                                    let searchLatin = '';
                                                    let searchCyrillic = '';

                                                    const hasCyrillic = /[а-яёўқғҳ]/.test(searchTerm);
                                                    const hasLatin = /[a-z]/.test(searchTerm);

                                                    if (hasCyrillic) {
                                                        searchLatin = searchTerm.split('').map(char => cyrillicToLatin[char] || char).join('');
                                                        searchCyrillic = searchTerm;
                                                    } else if (hasLatin) {
                                                        searchCyrillic = searchTerm.split('').map(char => latinToCyrillic[char] || char).join('');
                                                        searchLatin = searchTerm;
                                                    } else {
                                                        searchLatin = searchTerm;
                                                        searchCyrillic = searchTerm;
                                                    }

                                                    return options.filter(option => {
                                                        const lastname = (option.lastname || '').toLowerCase();
                                                        const firstname = (option.firstname || '').toLowerCase();
                                                        const middlename = (option.middlename || '').toLowerCase();
                                                        const fullName = [option.lastname, option.firstname, option.middlename]
                                                            .filter(Boolean)
                                                            .join(' ')
                                                            .toLowerCase();

                                                        return fullName.includes(searchTerm) ||
                                                            fullName.includes(searchLatin) ||
                                                            fullName.includes(searchCyrillic) ||
                                                            lastname.includes(searchTerm) ||
                                                            lastname.includes(searchLatin) ||
                                                            lastname.includes(searchCyrillic) ||
                                                            firstname.includes(searchTerm) ||
                                                            firstname.includes(searchLatin) ||
                                                            firstname.includes(searchCyrillic) ||
                                                            middlename.includes(searchTerm) ||
                                                            middlename.includes(searchLatin) ||
                                                            middlename.includes(searchCyrillic);
                                                    });
                                                }}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label={t('doctor') || 'Доктор'}
                                                        size="small"
                                                        sx={{ minWidth: 280 }}
                                                    />
                                                )}
                                                sx={{ minWidth: 280 }}
                                            />

                                            {/* Patient Filter (Bemorlar) - AutoComplete */}
                                            <Autocomplete
                                                size="small"
                                                options={patients}
                                                getOptionLabel={(option) => {
                                                    if (!option || typeof option === 'string') return '';
                                                    const phone = option.phone || option.phone1 || '';
                                                    const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || '';
                                                    return phone ? `${phone} - ${name}` : name || '';
                                                }}
                                                value={patientFilter}
                                                onChange={(event, newValue) => {
                                                    setPatientFilter(newValue);
                                                }}
                                                filterOptions={(options, params) => {
                                                    const { inputValue } = params;
                                                    const searchTerm = (inputValue || '').toLowerCase().trim();

                                                    // If no search term, return all options
                                                    if (!searchTerm) {
                                                        return options;
                                                    }

                                                    // Latin to Cyrillic and Cyrillic to Latin conversion maps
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

                                                    // Convert search term to both Latin and Cyrillic
                                                    let searchLatin = '';
                                                    let searchCyrillic = '';

                                                    // Check if search term is Latin or Cyrillic
                                                    const hasCyrillic = /[а-яёўқғҳ]/.test(searchTerm);
                                                    const hasLatin = /[a-z]/.test(searchTerm);

                                                    if (hasCyrillic) {
                                                        // Convert Cyrillic to Latin
                                                        searchLatin = searchTerm.split('').map(char => cyrillicToLatin[char] || char).join('');
                                                        searchCyrillic = searchTerm;
                                                    } else if (hasLatin) {
                                                        // Convert Latin to Cyrillic
                                                        searchCyrillic = searchTerm.split('').map(char => latinToCyrillic[char] || char).join('');
                                                        searchLatin = searchTerm;
                                                    } else {
                                                        searchLatin = searchTerm;
                                                        searchCyrillic = searchTerm;
                                                    }

                                                    // Filter options based on search term (both Latin and Cyrillic)
                                                    return options.filter(option => {
                                                        const phone = (option.phone || option.phone1 || '').toLowerCase();
                                                        const lastname = (option.lastname || '').toLowerCase();
                                                        const firstname = (option.firstname || '').toLowerCase();
                                                        const middlename = (option.middlename || '').toLowerCase();
                                                        const fullName = [option.lastname, option.firstname, option.middlename]
                                                            .filter(Boolean)
                                                            .join(' ')
                                                            .toLowerCase();

                                                        // Search in phone, full name, or individual name parts (both Latin and Cyrillic)
                                                        return phone.includes(searchTerm) ||
                                                            phone.includes(searchLatin) ||
                                                            phone.includes(searchCyrillic) ||
                                                            fullName.includes(searchTerm) ||
                                                            fullName.includes(searchLatin) ||
                                                            fullName.includes(searchCyrillic) ||
                                                            lastname.includes(searchTerm) ||
                                                            lastname.includes(searchLatin) ||
                                                            lastname.includes(searchCyrillic) ||
                                                            firstname.includes(searchTerm) ||
                                                            firstname.includes(searchLatin) ||
                                                            firstname.includes(searchCyrillic) ||
                                                            middlename.includes(searchTerm) ||
                                                            middlename.includes(searchLatin) ||
                                                            middlename.includes(searchCyrillic);
                                                    });
                                                }}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label={t('patients') || 'Беморлар'}
                                                        size="small"
                                                        sx={{ minWidth: 280 }}
                                                    />
                                                )}
                                                sx={{ minWidth: 280 }}
                                            />

                                            {/* Partner Filter (Hamkorlar) - AutoComplete */}
                                            <Autocomplete
                                                size="small"
                                                options={partners}
                                                getOptionLabel={(option) => {
                                                    if (!option || typeof option === 'string') return '';
                                                    const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || '';
                                                    return name || `ID: ${option.id}`;
                                                }}
                                                value={partnerFilter}
                                                onChange={(event, newValue) => {
                                                    setPartnerFilter(newValue);
                                                }}
                                                filterOptions={(options, params) => {
                                                    const { inputValue } = params;
                                                    const searchTerm = (inputValue || '').toLowerCase().trim();

                                                    if (!searchTerm) {
                                                        return options;
                                                    }

                                                    // Use the same Latin/Cyrillic conversion logic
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

                                                    let searchLatin = '';
                                                    let searchCyrillic = '';

                                                    const hasCyrillic = /[а-яёўқғҳ]/.test(searchTerm);
                                                    const hasLatin = /[a-z]/.test(searchTerm);

                                                    if (hasCyrillic) {
                                                        searchLatin = searchTerm.split('').map(char => cyrillicToLatin[char] || char).join('');
                                                        searchCyrillic = searchTerm;
                                                    } else if (hasLatin) {
                                                        searchCyrillic = searchTerm.split('').map(char => latinToCyrillic[char] || char).join('');
                                                        searchLatin = searchTerm;
                                                    } else {
                                                        searchLatin = searchTerm;
                                                        searchCyrillic = searchTerm;
                                                    }

                                                    return options.filter(option => {
                                                        const lastname = (option.lastname || '').toLowerCase();
                                                        const firstname = (option.firstname || '').toLowerCase();
                                                        const middlename = (option.middlename || '').toLowerCase();
                                                        const fullName = [option.lastname, option.firstname, option.middlename]
                                                            .filter(Boolean)
                                                            .join(' ')
                                                            .toLowerCase();

                                                        return fullName.includes(searchTerm) ||
                                                            fullName.includes(searchLatin) ||
                                                            fullName.includes(searchCyrillic) ||
                                                            lastname.includes(searchTerm) ||
                                                            lastname.includes(searchLatin) ||
                                                            lastname.includes(searchCyrillic) ||
                                                            firstname.includes(searchTerm) ||
                                                            firstname.includes(searchLatin) ||
                                                            firstname.includes(searchCyrillic) ||
                                                            middlename.includes(searchTerm) ||
                                                            middlename.includes(searchLatin) ||
                                                            middlename.includes(searchCyrillic);
                                                    });
                                                }}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label={t('partners') || 'Ҳамкорлар'}
                                                        size="small"
                                                        sx={{ minWidth: 280 }}
                                                    />
                                                )}
                                                sx={{ minWidth: 280 }}
                                            />
                                        </Box>

                                        {/* Export Button - Filtr qatorida */}
                                        <Button
                                            variant="contained"
                                            startIcon={<DownloadIcon />}
                                            onClick={handleDownload}
                                            disabled={bookings.length === 0 || loadingBookings}
                                            sx={{
                                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                                '&:hover': {
                                                    background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                                                },
                                                '&:disabled': {
                                                    background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                                    color: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                                                },
                                                minWidth: 'auto',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {t('export_excel') || 'EXCELГА ЭКСПОРТ'}
                                        </Button>
                                    </Box>
                                </Box>
                            </Paper>

                            {/* Bookings Table */}
                            <Paper
                                sx={{
                                    p: 3,
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.6)
                                        : '#ffffff',
                                    borderRadius: '16px',
                                    boxShadow: isDark
                                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                    overflow: 'hidden',
                                }}
                            >
                                {/* Statistics Banner */}
                                <Grid container spacing={2} sx={{ mb: 2 }}>
                                    {/* 1. Umumiy daromad */}
                                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 1,
                                                px: 2,
                                                py: 1.5,
                                                borderRadius: '8px',
                                                backgroundColor: '#e8f5e9',
                                                border: '1px solid #4caf50',
                                                width: '100%',
                                                minHeight: '48px',
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,
                                                    color: '#2e7d32',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {t('total_revenue')}:{' '}
                                                <span style={{ fontWeight: 700 }}>
                                                    {new Intl.NumberFormat('uz-UZ').format(
                                                        bookings.reduce((sum, booking) => sum + (booking.price || 0), 0)
                                                    )} {t('sum')}
                                                </span>
                                            </Typography>
                                        </Box>
                                    </Grid>

                                    {/* 2. Naqd */}
                                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 1,
                                                px: 2,
                                                py: 1.5,
                                                borderRadius: '8px',
                                                backgroundColor: '#e8f5e9',
                                                border: '1px solid #4caf50',
                                                width: '100%',
                                                minHeight: '48px',
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,
                                                    color: '#2e7d32',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {t('naqd')}:{' '}
                                                <span style={{ fontWeight: 700 }}>
                                                    {new Intl.NumberFormat('uz-UZ').format(
                                                        bookings.reduce((sum, booking) => sum + (booking.priceCash || 0), 0)
                                                    )} {t('sum')}
                                                </span>
                                            </Typography>
                                        </Box>
                                    </Grid>

                                    {/* 3. Terminal (Bank kartasi) */}
                                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 1,
                                                px: 2,
                                                py: 1.5,
                                                borderRadius: '8px',
                                                backgroundColor: '#e8f5e9',
                                                border: '1px solid #4caf50',
                                                width: '100%',
                                                minHeight: '48px',
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,
                                                    color: '#2e7d32',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {t('terminal')}:{' '}
                                                <span style={{ fontWeight: 700 }}>
                                                    {new Intl.NumberFormat('uz-UZ').format(
                                                        bookings.reduce((sum, booking) => sum + (booking.priceCard || 0), 0)
                                                    )} {t('sum')}
                                                </span>
                                            </Typography>
                                        </Box>
                                    </Grid>

                                    {/* 4. Elektron (Payme) */}
                                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 1,
                                                px: 2,
                                                py: 1.5,
                                                borderRadius: '8px',
                                                backgroundColor: '#e8f5e9',
                                                border: '1px solid #4caf50',
                                                width: '100%',
                                                minHeight: '48px',
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,
                                                    color: '#2e7d32',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {t('elektron')}:{' '}
                                                <span style={{ fontWeight: 700 }}>
                                                    {new Intl.NumberFormat('uz-UZ').format(
                                                        bookings.reduce((sum, booking) => sum + (booking.priceElectron || 0), 0)
                                                    )} {t('sum')}
                                                </span>
                                            </Typography>
                                        </Box>
                                    </Grid>

                                    {/* 5. Click */}
                                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 1,
                                                px: 2,
                                                py: 1.5,
                                                borderRadius: '8px',
                                                backgroundColor: '#e8f5e9',
                                                border: '1px solid #4caf50',
                                                width: '100%',
                                                minHeight: '48px',
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,
                                                    color: '#2e7d32',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {t('filter_click') || 'Click'}:{' '}
                                                <span style={{ fontWeight: 700 }}>
                                                    {new Intl.NumberFormat('uz-UZ').format(
                                                        bookings.reduce((sum, booking) => sum + (booking.priceClick || 0), 0)
                                                    )} {t('sum')}
                                                </span>
                                            </Typography>
                                        </Box>
                                    </Grid>

                                    {/* 6. Ko'rsatilgan xizmatlar */}
                                    <Grid item xs={12} sm={6} md={2} sx={{ display: 'flex' }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 1,
                                                px: 2,
                                                py: 1.5,
                                                borderRadius: '8px',
                                                backgroundColor: '#e8f5e9',
                                                border: '1px solid #4caf50',
                                                width: '100%',
                                                minHeight: '48px',
                                            }}
                                        >
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    fontWeight: 600,
                                                    color: '#2e7d32',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {t('completed_services')}:{' '}
                                                <span style={{ fontWeight: 700 }}>
                                                    {bookings.length} {t('count_unit') || 'та'}
                                                </span>
                                            </Typography>
                                        </Box>
                                    </Grid>
                                </Grid>

                                <Box
                                    sx={{
                                        width: '100%',
                                        overflowX: 'auto',
                                        overflowY: 'hidden',
                                        '&::-webkit-scrollbar': {
                                            height: '8px',
                                        },
                                        '&::-webkit-scrollbar-track': {
                                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                                            borderRadius: '4px',
                                        },
                                        '&::-webkit-scrollbar-thumb': {
                                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                                            borderRadius: '4px',
                                            '&:hover': {
                                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                                            },
                                        },
                                    }}
                                >
                                    <DataGrid
                                        pagination
                                        slots={{
                                            pagination: CustomPagination,
                                        }}
                                        paginationModel={paginationModel}
                                        onPaginationModelChange={setPaginationModel}
                                        pageSizeOptions={[5, 10, 25, 50, 100]}
                                        rows={bookings.map((booking, index) => {
                                            // Get patient name
                                            let patientName = 'Noma\'lum';
                                            let patientPhone = '-';
                                            let patientBirthDate = '-';
                                            if (booking.patient) {
                                                const parts = [
                                                    booking.patient.lastname,
                                                    booking.patient.firstname,
                                                    booking.patient.middlename
                                                ].filter(Boolean);
                                                patientName = parts.length > 0 ? parts.join(' ') : 'Noma\'lum';

                                                // Get patient phone
                                                patientPhone = booking.patient.phone || booking.patient.phone1 || '-';

                                                // Get patient birth date — dd.mm.yyyy
                                                const birthRaw = booking.patient.birthDate || booking.patient.birth_date;
                                                if (birthRaw) {
                                                    patientBirthDate = formatReportDate(birthRaw) || patientBirthDate;
                                                }
                                            }

                                            // Get category names
                                            const topCategoryName = booking.topCategory?.nameUz || booking.topCategory?.nameRu ||
                                                (booking.categories?.topCategory?.nameUz || booking.categories?.topCategory?.nameRu) || 'Noma\'lum';
                                            const categoryName = booking.category?.nameUz || booking.category?.nameRu ||
                                                (booking.categories?.category?.nameUz || booking.categories?.category?.nameRu) || 'Noma\'lum';
                                            const lowCategoryName = booking.lowCategory?.nameUz || booking.lowCategory?.nameRu ||
                                                (booking.categories?.lowCategory?.nameUz || booking.categories?.lowCategory?.nameRu) || 'Noma\'lum';

                                            // Get doctor name
                                            let doctorName = 'Noma\'lum';
                                            if (booking.doctor) {
                                                const parts = [
                                                    booking.doctor.lastname,
                                                    booking.doctor.firstname,
                                                    booking.doctor.middlename
                                                ].filter(Boolean);
                                                doctorName = parts.length > 0 ? parts.join(' ') : 'Noma\'lum';
                                            }

                                            // Get partner name
                                            let partnerName = '-';
                                            let partnerShare = 0;
                                            if (booking.partner) {
                                                const parts = [
                                                    booking.partner.lastname,
                                                    booking.partner.firstname,
                                                    booking.partner.middlename
                                                ].filter(Boolean);
                                                partnerName = parts.length > 0 ? parts.join(' ') : '-';

                                                // Calculate partner share (bonus percent) - if partner has FISH, calculate share
                                                // bonusPercent is a Double in Partner.java, so we need to handle it properly
                                                const bonusPercent = booking.partner.bonusPercent;
                                                if (partnerName !== '-' && bonusPercent != null && !isNaN(bonusPercent) && bonusPercent > 0 && booking.price) {
                                                    partnerShare = Math.round(booking.price * (Number(bonusPercent) / 100));
                                                }
                                            } else if (booking.partnerId && partners.length > 0) {
                                                // If partner object is not included, try to find it from partners list
                                                const partner = partners.find(p => p.id === booking.partnerId);
                                                if (partner) {
                                                    const parts = [
                                                        partner.lastname,
                                                        partner.firstname,
                                                        partner.middlename
                                                    ].filter(Boolean);
                                                    partnerName = parts.length > 0 ? parts.join(' ') : '-';

                                                    // Calculate partner share
                                                    const bonusPercent = partner.bonusPercent;
                                                    if (partnerName !== '-' && bonusPercent != null && !isNaN(bonusPercent) && bonusPercent > 0 && booking.price) {
                                                        partnerShare = Math.round(booking.price * (Number(bonusPercent) / 100));
                                                    }
                                                }
                                            }

                                            // Get payment type
                                            // Get payment type
                                            const paymentType = booking.paymmentType || booking.paymentType || '';
                                            let paymentTypeText = 'Noma\'lum';

                                            if (paymentType === 'cash') {
                                                paymentTypeText = t('naqd') || 'Нақд';
                                            } else if (paymentType === 'card' || paymentType === 'terminal') {
                                                paymentTypeText = t('terminal') || 'Терминал (Банк картаси)';
                                            } else if (paymentType === 'payme') {
                                                paymentTypeText = t('elektron') || 'Электрон (Payme)';
                                            } else if (paymentType === 'click') {
                                                paymentTypeText = t('filter_click') || 'Click';
                                            } else {
                                                // Try to infer from price fields if payment type is missing/unknown
                                                if (booking.priceCash > 0) {
                                                    paymentTypeText = t('naqd') || 'Нақд';
                                                } else if (booking.priceCard > 0) {
                                                    paymentTypeText = t('terminal') || 'Терминал (Банк картаси)';
                                                } else if (booking.priceElectron > 0) {
                                                    paymentTypeText = t('elektron') || 'Электрон (Payme)';
                                                } else if (booking.priceClick > 0) {
                                                    paymentTypeText = t('filter_click') || 'Click';
                                                }
                                            }

                                            return {
                                                id: booking.id || index,
                                                number: index + 1,
                                                patient: patientName,
                                                patientPhone: patientPhone,
                                                patientBirthDate: patientBirthDate,
                                                topCategory: topCategoryName,
                                                category: categoryName,
                                                lowCategory: lowCategoryName,
                                                summa: booking.price || 0,
                                                priceCash: booking.priceCash || 0,
                                                priceCard: booking.priceCard || 0,
                                                priceElectron: booking.priceElectron || 0,
                                                priceClick: booking.priceClick || 0,
                                                doctor: doctorName,
                                                partner: partnerName,
                                                partnerShare: partnerShare,
                                                paymentType: paymentTypeText,
                                                // Yaratilgan sana — dd.mm.yyyy soat:minute
                                                createdAt: booking.insTime ? formatReportDateTime(booking.insTime) : 'Noma\'lum',
                                            };
                                        })}
                                        columns={[
                                            {
                                                field: 'number',
                                                headerName: t('col_no') || '№',
                                                width: 80,
                                                headerAlign: 'center',
                                                align: 'center',
                                                resizable: false,
                                            },
                                            {
                                                field: 'patient',
                                                headerName: t('patient') || 'Бемор',
                                                width: 250,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'patientPhone',
                                                headerName: t('patient_phone') || 'Бемор тел.',
                                                width: 150,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'patientBirthDate',
                                                headerName: t('patient_birth_date') || 'Туғилган кун',
                                                width: 150,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'topCategory',
                                                headerName: t('top_categories') || 'Юқори',
                                                width: 200,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'category',
                                                headerName: t('categories') || 'О\'рта',
                                                width: 200,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'lowCategory',
                                                headerName: t('low_categories') || 'Қуйи',
                                                width: 250,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'summa',
                                                headerName: t('summa') || 'Сумма',
                                                width: 140,
                                                headerAlign: 'right',
                                                align: 'right',
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            textAlign: 'right',
                                                            width: '100%',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {new Intl.NumberFormat('uz-UZ').format(params.value)}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'priceCash',
                                                headerName: t('price_cash') || 'Нақд',
                                                width: 120,
                                                headerAlign: 'right',
                                                align: 'right',
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem',
                                                            fontWeight: 500
                                                        }}>
                                                            {new Intl.NumberFormat('uz-UZ').format(params.value)}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'priceCard',
                                                headerName: t('price_card') || 'Терминал',
                                                width: 120,
                                                headerAlign: 'right',
                                                align: 'right',
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem',
                                                            fontWeight: 500
                                                        }}>
                                                            {new Intl.NumberFormat('uz-UZ').format(params.value)}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'priceElectron',
                                                headerName: t('price_electron') || 'Электрон',
                                                width: 120,
                                                headerAlign: 'right',
                                                align: 'right',
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem',
                                                            fontWeight: 500
                                                        }}>
                                                            {new Intl.NumberFormat('uz-UZ').format(params.value)}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'priceClick',
                                                headerName: t('price_click_label') || 'Click',
                                                width: 120,
                                                headerAlign: 'right',
                                                align: 'right',
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem',
                                                            fontWeight: 500
                                                        }}>
                                                            {new Intl.NumberFormat('uz-UZ').format(params.value)}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'doctor',
                                                headerName: t('doctor') || 'Доктор',
                                                width: 280,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'partner',
                                                headerName: t('partner') || 'Ҳамкор',
                                                width: 280,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'partnerShare',
                                                headerName: t('partner_share') || 'Ҳамкор улуши',
                                                width: 150,
                                                headerAlign: 'right',
                                                align: 'right',
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            textAlign: 'right',
                                                            width: '100%',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value > 0 ? new Intl.NumberFormat('uz-UZ').format(params.value) : '-'}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'paymentType',
                                                headerName: t('tolov_turi') || 'Тўлов тури',
                                                width: 150,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                            {
                                                field: 'createdAt',
                                                headerName: t('yaratilgan_sana') || 'Яратилган вақт',
                                                width: 200,
                                                resizable: true,
                                                renderCell: (params) => {
                                                    return (
                                                        <Box sx={{
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            fontSize: '0.8125rem', // 13px
                                                        }}>
                                                            {params.value}
                                                        </Box>
                                                    );
                                                },
                                            },
                                        ]}
                                        loading={loadingBookings}
                                        disableRowSelectionOnClick
                                        autoHeight={true}
                                        sx={{
                                            border: 'none',
                                            fontSize: '0.8125rem', // 13px (default 15px - 2px)
                                            '& .MuiDataGrid-cell': {
                                                borderRight: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                                whiteSpace: 'nowrap',
                                                padding: '6px 12px', // Reduced from 8px 16px
                                                fontSize: '0.8125rem', // 13px
                                            },
                                            '& .MuiDataGrid-columnHeader': {
                                                borderRight: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                                whiteSpace: 'nowrap',
                                                padding: '6px 12px', // Reduced padding
                                                fontSize: '0.8125rem', // 13px
                                            },
                                            '& .MuiDataGrid-columnHeaders': {
                                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                                borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                            },
                                            '& .MuiDataGrid-row:hover': {
                                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                                            },
                                            '& .even-row': {
                                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                            },
                                            '& .odd-row': {
                                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                            },
                                        }}
                                    />
                                </Box>
                            </Paper>
                        </Box>
                    </Fade>
                )}
                {activeTab === 3 && (
                    <Fade in={activeTab === 3} timeout={300}>
                        <Box>
                            <Paper
                                sx={{
                                    p: 3,
                                    mb: 3,
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.6)
                                        : '#ffffff',
                                    borderRadius: '16px',
                                    boxShadow: isDark
                                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                                    <TextField
                                        label={t('from_date') || 'Дан'}
                                        type="date"
                                        value={summaryDateFrom}
                                        onChange={(e) => !isSuperAdmin ? null : setSummaryDateFrom(e.target.value)}
                                        disabled={!isSuperAdmin}
                                        InputProps={{ readOnly: !isSuperAdmin }}
                                        InputLabelProps={{ shrink: true }}
                                        size="small"
                                        sx={{ minWidth: 160 }}
                                    />
                                    <TextField
                                        label={t('to_date') || 'Гача'}
                                        type="date"
                                        value={summaryDateTo}
                                        onChange={(e) => !isSuperAdmin ? null : setSummaryDateTo(e.target.value)}
                                        disabled={!isSuperAdmin}
                                        InputProps={{ readOnly: !isSuperAdmin }}
                                        InputLabelProps={{ shrink: true }}
                                        size="small"
                                        sx={{ minWidth: 160 }}
                                    />
                                    <Autocomplete
                                        size="small"
                                        options={partners}
                                        getOptionLabel={(option) => {
                                            if (!option || typeof option === 'string') return '';
                                            const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || '';
                                            return name || `ID: ${option.id}`;
                                        }}
                                        value={summaryPartnerFilter}
                                        onChange={(event, newValue) => {
                                            setSummaryPartnerFilter(newValue);
                                        }}
                                        filterOptions={latinCyrillicFilter}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label={t('partner') || 'Ҳамкор'}
                                                size="small"
                                                sx={{ minWidth: 280 }}
                                            />
                                        )}
                                        sx={{ minWidth: 280 }}
                                    />
                                    <Button
                                        variant="contained"
                                        startIcon={<DownloadIcon />}
                                        onClick={() => {
                                            const dateFromStr = summaryDateFrom ? new Date(summaryDateFrom).toLocaleDateString('uz-UZ') : '';
                                            const dateToStr = summaryDateTo ? new Date(summaryDateTo).toLocaleDateString('uz-UZ') : '';
                                            const file = `Hamkorlar_${dateFromStr}_${dateToStr}_${new Date().toISOString().split('T')[0]}.xlsx`;
                                            const rows = partnerReportRows.map((row) => ({
                                                number: row.number,
                                                partnerName: row.partnerName,
                                                partnerShare: row.partnerShare,
                                                patientsCount: row.patientsCount,
                                            }));
                                            exportSummaryReport({
                                                rows,
                                                columns: [
                                                    { header: t('col_no') || '№', key: 'number', width: 8 },
                                                    { header: t('partner') || 'Ҳамкор', key: 'partnerName', width: 35 },
                                                    { header: t('partner_share') || 'Ҳамкор улуши', key: 'partnerShare', width: 18 },
                                                    { header: t('sent_patients_count') || 'Юборилган беморлар сони', key: 'patientsCount', width: 22 },
                                                ],
                                                filename: file,
                                                sheetName: t('partners_tab') || 'Ҳамкорлар',
                                            });
                                        }}
                                        disabled={partnerReportRows.length === 0 || loadingSummaryBookings}
                                        sx={{
                                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                            '&:hover': {
                                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                                            },
                                            '&:disabled': {
                                                background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                                color: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                                            },
                                            minWidth: 'auto',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {t('export_excel') || 'EXCELГА ЭКСПОРТ'}
                                    </Button>
                                </Box>
                            </Paper>

                            <Paper
                                sx={{
                                    p: 3,
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.6)
                                        : '#ffffff',
                                    borderRadius: '16px',
                                    boxShadow: isDark
                                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                    overflow: 'hidden',
                                }}
                            >
                                {/* Statistics Box - Inside Table Container */}
                                <Box sx={{ mb: 2, display: 'flex', gap: 2, overflowX: 'auto', pb: 1 }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            px: 3,
                                            py: 1.5,
                                            borderRadius: '8px',
                                            backgroundColor: '#e8f5e9',
                                            border: '1px solid #4caf50',
                                            minWidth: '200px',
                                            flex: '1 1 auto',
                                        }}
                                    >
                                        <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {t('jami_hamkor_ulushi') || 'ЖAMИ ҲАМКОР УЛУШИ'}
                                        </Typography>
                                        <Typography variant="h6" sx={{ color: '#1b5e20', fontWeight: 700, mt: 0.5 }}>
                                            {new Intl.NumberFormat('uz-UZ').format(partnerTotals.partnerShare)} <span style={{ fontSize: '0.7em', fontWeight: 500 }}>{t('sum') || 'сўм'}</span>
                                        </Typography>
                                    </Box>

                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            px: 3,
                                            py: 1.5,
                                            borderRadius: '8px',
                                            backgroundColor: '#e0f2f1',
                                            border: '1px solid #009688',
                                            minWidth: '200px',
                                            flex: '1 1 auto',
                                        }}
                                    >
                                        <Typography variant="caption" sx={{ color: '#00695c', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {t('jami_yuborilgan_bemorlar_soni') || 'ЖАМИ ЮБОРИЛГАН БЕМОРЛАР СОНИ'}
                                        </Typography>
                                        <Typography variant="h6" sx={{ color: '#004d40', fontWeight: 700, mt: 0.5 }}>
                                            {partnerTotals.patientsCount} <span style={{ fontSize: '0.7em', fontWeight: 500 }}>{t('ta') || 'та'}</span>
                                        </Typography>
                                    </Box>
                                </Box>

                                <DataGrid
                                    pagination
                                    slots={{
                                        pagination: CustomPagination,
                                    }}
                                    rows={partnerReportRows}
                                    columns={[
                                        {
                                            field: 'number',
                                            headerName: t('col_no') || '№',
                                            width: 80,
                                            headerAlign: 'center',
                                            align: 'center',
                                        },
                                        {
                                            field: 'partnerName',
                                            headerName: t('partner') || 'Ҳамкор',
                                            flex: 1,
                                            minWidth: 240,
                                        },
                                        {
                                            field: 'partnerShare',
                                            headerName: t('partner_share') || 'Ҳамкор улуши',
                                            width: 160,
                                            headerAlign: 'right',
                                            align: 'right',
                                            valueFormatter: (params) => new Intl.NumberFormat('uz-UZ').format(params.value || 0),
                                        },
                                        {
                                            field: 'patientsCount',
                                            headerName: t('sent_patients_count') || 'Юборилган беморлар сони',
                                            width: 200,
                                            headerAlign: 'center',
                                            align: 'center',
                                        },
                                    ]}
                                    loading={loadingSummaryBookings}
                                    disableRowSelectionOnClick
                                    autoHeight
                                    sx={{
                                        border: 'none',
                                        '& .MuiDataGrid-columnHeaders': {
                                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                            borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                        },
                                        '& .MuiDataGrid-cell': {
                                            borderRight: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                            padding: '6px 12px',
                                            fontSize: '0.8125rem',
                                        },
                                    }}
                                />
                            </Paper>
                        </Box>
                    </Fade>
                )}
                {activeTab === 4 && (
                    <Fade in={activeTab === 4} timeout={300}>
                        <Box>
                            <Paper
                                sx={{
                                    p: 3,
                                    mb: 3,
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.6)
                                        : '#ffffff',
                                    borderRadius: '16px',
                                    boxShadow: isDark
                                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}>
                                    <TextField
                                        label={t('from_date') || 'Дан'}
                                        type="date"
                                        value={summaryDateFrom}
                                        onChange={(e) => !isSuperAdmin ? null : setSummaryDateFrom(e.target.value)}
                                        disabled={!isSuperAdmin}
                                        InputProps={{ readOnly: !isSuperAdmin }}
                                        InputLabelProps={{ shrink: true }}
                                        size="small"
                                        sx={{ minWidth: 160 }}
                                    />
                                    <TextField
                                        label={t('to_date') || 'Гача'}
                                        type="date"
                                        value={summaryDateTo}
                                        onChange={(e) => !isSuperAdmin ? null : setSummaryDateTo(e.target.value)}
                                        disabled={!isSuperAdmin}
                                        InputProps={{ readOnly: !isSuperAdmin }}
                                        InputLabelProps={{ shrink: true }}
                                        size="small"
                                        sx={{ minWidth: 160 }}
                                    />
                                    <Button
                                        variant="contained"
                                        startIcon={<DownloadIcon />}
                                        onClick={() => {
                                            const dateFromStr = summaryDateFrom ? new Date(summaryDateFrom).toLocaleDateString('uz-UZ') : '';
                                            const dateToStr = summaryDateTo ? new Date(summaryDateTo).toLocaleDateString('uz-UZ') : '';
                                            const file = `Doktorlar_${dateFromStr}_${dateToStr}_${new Date().toISOString().split('T')[0]}.xlsx`;
                                            const rows = doctorReportRows.map((row) => ({
                                                number: row.number,
                                                doctorName: row.doctorName,
                                                totalSum: row.totalSum,
                                                patientsCount: row.patientsCount,
                                            }));
                                            exportSummaryReport({
                                                rows,
                                                columns: [
                                                    { header: t('col_no') || '№', key: 'number', width: 8 },
                                                    { header: t('doctor') || 'Доктор', key: 'doctorName', width: 35 },
                                                    { header: t('total_sum') || 'Жами сумма', key: 'totalSum', width: 18 },
                                                    { header: t('patients_count') || 'Кўрилган беморлар сони', key: 'patientsCount', width: 22 },
                                                ],
                                                filename: file,
                                                sheetName: t('doctors_tab') || 'Докторлар',
                                            });
                                        }}
                                        disabled={doctorReportRows.length === 0 || loadingSummaryBookings}
                                        sx={{
                                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                            '&:hover': {
                                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${theme.colors.primary} 100%)`,
                                            },
                                            '&:disabled': {
                                                background: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                                color: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                                            },
                                            minWidth: 'auto',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {t('export_excel') || 'EXCELГА ЭКСПОРТ'}
                                    </Button>
                                </Box>
                            </Paper>

                            <Paper
                                sx={{
                                    p: 3,
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.6)
                                        : '#ffffff',
                                    borderRadius: '16px',
                                    boxShadow: isDark
                                        ? '0px 2px 8px rgba(0, 0, 0, 0.15), 0px 4px 16px rgba(0, 0, 0, 0.1)'
                                        : '0px 2px 8px rgba(0, 0, 0, 0.06), 0px 4px 16px rgba(0, 0, 0, 0.04)',
                                    width: '100%',
                                    maxWidth: '100%',
                                    boxSizing: 'border-box',
                                    overflow: 'hidden',
                                }}
                            >
                                {/* Statistics Box - Inside Table Container */}
                                <Box sx={{ mb: 2, display: 'flex', gap: 2, overflowX: 'auto', pb: 1 }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            px: 3,
                                            py: 1.5,
                                            borderRadius: '8px',
                                            backgroundColor: '#e8f5e9',
                                            border: '1px solid #4caf50',
                                            minWidth: '200px',
                                            flex: '1 1 auto',
                                        }}
                                    >
                                        <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {t('total_sum') || 'ЖAMИ СУММА'}
                                        </Typography>
                                        <Typography variant="h6" sx={{ color: '#1b5e20', fontWeight: 700, mt: 0.5 }}>
                                            {new Intl.NumberFormat('uz-UZ').format(doctorTotals.totalSum)} <span style={{ fontSize: '0.7em', fontWeight: 500 }}>{t('sum') || 'сўм'}</span>
                                        </Typography>
                                    </Box>

                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            px: 3,
                                            py: 1.5,
                                            borderRadius: '8px',
                                            backgroundColor: '#e0f2f1',
                                            border: '1px solid #009688',
                                            minWidth: '200px',
                                            flex: '1 1 auto',
                                        }}
                                    >
                                        <Typography variant="caption" sx={{ color: '#00695c', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {t('jami_koringan_bemorlar_soni') || 'ЖАМИ КЎРИЛГАН БЕМОРЛАР СОНИ'}
                                        </Typography>
                                        <Typography variant="h6" sx={{ color: '#004d40', fontWeight: 700, mt: 0.5 }}>
                                            {doctorTotals.patientsCount} <span style={{ fontSize: '0.7em', fontWeight: 500 }}>{t('ta') || 'та'}</span>
                                        </Typography>
                                    </Box>
                                </Box>

                                <DataGrid
                                    pagination
                                    slots={{
                                        pagination: CustomPagination,
                                    }}
                                    rows={doctorReportRows}
                                    columns={[
                                        {
                                            field: 'number',
                                            headerName: t('col_no') || '№',
                                            width: 80,
                                            headerAlign: 'center',
                                            align: 'center',
                                        },
                                        {
                                            field: 'doctorName',
                                            headerName: t('doctor') || 'Доктор',
                                            flex: 1,
                                            minWidth: 240,
                                        },
                                        {
                                            field: 'totalSum',
                                            headerName: t('total_sum') || 'Жами сумма',
                                            width: 160,
                                            headerAlign: 'right',
                                            align: 'right',
                                            valueFormatter: (params) => new Intl.NumberFormat('uz-UZ').format(params.value || 0),
                                        },
                                        {
                                            field: 'patientsCount',
                                            headerName: t('patients_count') || 'Кўрилган беморлар сони',
                                            width: 200,
                                            headerAlign: 'center',
                                            align: 'center',
                                        },
                                    ]}
                                    loading={loadingSummaryBookings}
                                    disableRowSelectionOnClick
                                    autoHeight
                                    sx={{
                                        border: 'none',
                                        '& .MuiDataGrid-columnHeaders': {
                                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                            borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                        },
                                        '& .MuiDataGrid-cell': {
                                            borderRight: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                            padding: '6px 12px',
                                            fontSize: '0.8125rem',
                                        },
                                    }}
                                />
                            </Paper>
                        </Box>
                    </Fade>
                )}
            </Box>
        </ModernLayout>
    );
}
