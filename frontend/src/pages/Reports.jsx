// src/pages/Reports.jsx
import React, { useState, useEffect, useMemo } from 'react';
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
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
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
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';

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

export default function Reports() {
    const { theme, actualMode } = useTheme();
    const isDark = actualMode === 'dark';
    const { t } = useTranslation();
    const [userData, setUserData] = useState(null);
    const [activeTab, setActiveTab] = useState(0);
    const [searchText, setSearchText] = useState('');
    const [ruleStatusFilter, setRuleStatusFilter] = useState('all');
    const [ruleTypeFilter, setRuleTypeFilter] = useState('all');
    const [dummyData] = useState(generateDummyData());
    const [generalStatistics, setGeneralStatistics] = useState(null);
    const [loadingStatistics, setLoadingStatistics] = useState(true);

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
            const response = await api.get('/api/statistics/general');
            if (response.data.resultCode === 0) {
                setGeneralStatistics(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching general statistics:', error);
        } finally {
            setLoadingStatistics(false);
        }
    };

    useEffect(() => {
        if (activeTab === 0) {
            fetchGeneralStatistics();
        }
    }, [activeTab]);

    const tabs = [
        t('general') || 'Umumiy',
        t('data_rules') || 'Data rules',
        t('columns') || 'Columns',
        t('data_quality') || 'Data quality',
        t('data_classes') || 'Data classes',
        t('governance') || 'Governance',
        t('data_types') || 'Data types',
        t('keys') || 'Keys',
    ];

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

    const handleDownload = () => {
        // TODO: Implement download functionality
        console.log('Download clicked');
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

    const StatCard = ({ title, value, icon: Icon, color, isRevenue = false }) => (
        <Card
            sx={{
                height: '100%',
                backgroundColor: isDark
                    ? hexToRgba(theme.colors.surface, 0.6)
                    : hexToRgba('#ffffff', 0.8),
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                border: isDark
                    ? `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`
                    : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                boxShadow: isDark
                    ? `0px 4px 16px ${hexToRgba('#000000', 0.3)}`
                    : `0px 4px 16px ${hexToRgba('#000000', 0.08)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: isDark
                        ? `0px 8px 24px ${hexToRgba('#000000', 0.4)}`
                        : `0px 8px 24px ${hexToRgba('#000000', 0.12)}`,
                },
            }}
        >
            <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5 }}>
                    <Typography
                        variant="h6"
                        sx={{
                            color: isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)',
                            fontWeight: 600,
                            fontSize: '1.1rem',
                            lineHeight: 1.3,
                            flex: 1,
                            pr: 2,
                        }}
                    >
                        {title}
                    </Typography>
                    <Icon
                        sx={{
                            fontSize: '2.5rem',
                            color: color || theme.colors.primary,
                            flexShrink: 0,
                        }}
                    />
                </Box>
                <Typography
                    variant="h3"
                    sx={{
                        fontWeight: 700,
                        color: isDark ? '#ffffff' : '#1a1a1a',
                        fontSize: '2rem',
                        lineHeight: 1.2,
                    }}
                >
                    {loadingStatistics ? (
                        <CircularProgress size={28} sx={{ color: theme.colors.primary }} />
                    ) : (
                        formatNumber(value, isRevenue)
                    )}
                </Typography>
            </CardContent>
        </Card>
    );

    return (
        <ModernLayout
            user={userData}
            activeItem="reports"
            title={t('reports') || 'Hisobotlar'}
        >
            <Box sx={{ p: 3 }}>
                {/* Header Section */}
                <Box sx={{ mb: 3 }}>
                    <Typography
                        variant="h4"
                        sx={{
                            fontWeight: 700,
                            color: isDark ? '#ffffff' : '#1a1a1a',
                            mb: 2,
                        }}
                    >
                        {t('reports') || 'Hisobot'}
                    </Typography>

                    {/* Tabs */}
                    <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                        <Tabs
                            value={activeTab}
                            onChange={handleTabChange}
                            sx={{
                                '& .MuiTab-root': {
                                    textTransform: 'none',
                                    fontWeight: 500,
                                    fontSize: '0.95rem',
                                    minHeight: '48px',
                                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                    '&.Mui-selected': {
                                        color: theme.colors.primary,
                                        fontWeight: 600,
                                    },
                                },
                                '& .MuiTabs-indicator': {
                                    backgroundColor: theme.colors.primary,
                                    height: 3,
                                },
                            }}
                        >
                            {tabs.map((tab, index) => (
                                <Tab key={index} label={tab} />
                            ))}
                        </Tabs>
                    </Box>
                </Box>

                {/* Content based on active tab */}
                {activeTab === 0 ? (
                    // Umumiy tab - Statistics
                    <Box>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 600,
                                color: isDark ? '#ffffff' : '#1a1a1a',
                                mb: 3,
                            }}
                        >
                            {t('general_statistics') || 'Umumiy statistika'}
                        </Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_revenue') || 'Undirilgan summa'}
                                    value={generalStatistics?.totalRevenue || 0}
                                    icon={MoneyIcon}
                                    color={theme.colors.primary}
                                    isRevenue={true}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('cash_revenue') || 'Naqd undirilgan summa'}
                                    value={generalStatistics?.cashRevenue || 0}
                                    icon={CashIcon}
                                    color="#4caf50"
                                    isRevenue={true}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('electronic_revenue') || 'Elektron undirilgan summa'}
                                    value={generalStatistics?.electronicRevenue || 0}
                                    icon={CardIcon}
                                    color="#2196f3"
                                    isRevenue={true}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('completed_services') || 'Ko\'rsatilgan xizmatlar'}
                                    value={generalStatistics?.completedServices || 0}
                                    icon={ServiceIcon}
                                    color="#ff9800"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_doctors') || 'Doktorlar'}
                                    value={generalStatistics?.totalDoctors || 0}
                                    icon={DoctorIcon}
                                    color="#9c27b0"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('top_categories') || 'Yuqori kategoriya'}
                                    value={generalStatistics?.topCategories || 0}
                                    icon={CategoryIcon}
                                    color="#f44336"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('categories') || 'Kategoriyalar'}
                                    value={generalStatistics?.categories || 0}
                                    icon={LabelIcon}
                                    color="#00bcd4"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('low_categories') || 'Quyi kategoriyalar'}
                                    value={generalStatistics?.lowCategories || 0}
                                    icon={FolderIcon}
                                    color="#795548"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('cancelled_bookings') || 'Бекор қилинганлар'}
                                    value={generalStatistics?.cancelledBookings || 0}
                                    icon={CancelIcon}
                                    color="#e91e63"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_bookings') || 'Жами бронлар'}
                                    value={generalStatistics?.totalBookings || 0}
                                    icon={BookingIcon}
                                    color="#607d8b"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_holidays') || 'Жами таътиллар'}
                                    value={generalStatistics?.totalHolidays || 0}
                                    icon={HolidayIcon}
                                    color="#ff5722"
                                    isRevenue={false}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_medical_reports') || 'Жами хулосалар'}
                                    value={generalStatistics?.totalMedicalReports || 0}
                                    icon={ReportIcon}
                                    color="#009688"
                                    isRevenue={false}
                                />
                            </Grid>
                        </Grid>
                    </Box>
                ) : (
                    // Other tabs - Filters and Table
                    <>
                        {/* Filters Box */}
                        <Paper
                    sx={{
                        p: 3,
                        mb: 3,
                        backgroundColor: isDark
                            ? hexToRgba(theme.colors.surface, 0.6)
                            : hexToRgba('#ffffff', 0.8),
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: isDark
                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`
                            : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                        boxShadow: isDark
                            ? `0px 4px 16px ${hexToRgba('#000000', 0.3)}`
                            : `0px 4px 16px ${hexToRgba('#000000', 0.08)}`,
                    }}
                >
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                        {/* Search */}
                        <TextField
                            placeholder={t('report_search_placeholder') || 'Qidirish...'}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            size="small"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.54)' }} />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{
                                flex: '1 1 300px',
                                minWidth: '250px',
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.5)
                                        : hexToRgba('#ffffff', 0.9),
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                    '& fieldset': {
                                        borderColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.2)
                                            : hexToRgba(theme.colors.primary, 0.2),
                                    },
                                    '&:hover fieldset': {
                                        borderColor: theme.colors.primary,
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: theme.colors.primary,
                                    },
                                },
                            }}
                        />

                        {/* Rule Status Filter */}
                        <FormControl size="small" sx={{ flex: '0 1 200px', minWidth: '150px' }}>
                            <InputLabel
                                sx={{
                                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                }}
                            >
                                {t('rule_status') || 'Rule status'}
                            </InputLabel>
                            <Select
                                value={ruleStatusFilter}
                                onChange={(e) => setRuleStatusFilter(e.target.value)}
                                label={t('rule_status') || 'Rule status'}
                                sx={{
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.5)
                                        : hexToRgba('#ffffff', 0.9),
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.2)
                                            : hexToRgba(theme.colors.primary, 0.2),
                                    },
                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                }}
                            >
                                <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                <MenuItem value="Candidate">{t('report_candidate') || 'Candidate'}</MenuItem>
                                <MenuItem value="Active">{t('report_active') || 'Active'}</MenuItem>
                                <MenuItem value="Inactive">{t('report_inactive') || 'Inactive'}</MenuItem>
                            </Select>
                        </FormControl>

                        {/* Rule Type Filter */}
                        <FormControl size="small" sx={{ flex: '0 1 200px', minWidth: '150px' }}>
                            <InputLabel
                                sx={{
                                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                }}
                            >
                                {t('rule_type') || 'Rule type'}
                            </InputLabel>
                            <Select
                                value={ruleTypeFilter}
                                onChange={(e) => setRuleTypeFilter(e.target.value)}
                                label={t('rule_type') || 'Rule type'}
                                sx={{
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.surface, 0.5)
                                        : hexToRgba('#ffffff', 0.9),
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.2)
                                            : hexToRgba(theme.colors.primary, 0.2),
                                    },
                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                }}
                            >
                                <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                <MenuItem value="Data rule">{t('report_data_rule') || 'Data rule'}</MenuItem>
                                <MenuItem value="Rule set">{t('report_rule_set') || 'Rule set'}</MenuItem>
                                <MenuItem value="Quality rule">{t('report_quality_rule') || 'Quality rule'}</MenuItem>
                            </Select>
                        </FormControl>

                        {/* Action Buttons */}
                        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                            <IconButton
                                onClick={handleDownload}
                                sx={{
                                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.54)',
                                    '&:hover': {
                                        backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                        color: theme.colors.primary,
                                    },
                                }}
                                title={t('report_download') || 'Yuklab olish'}
                            >
                                <DownloadIcon />
                            </IconButton>
                            <IconButton
                                onClick={handleRefresh}
                                sx={{
                                    color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.54)',
                                    '&:hover': {
                                        backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                        color: theme.colors.primary,
                                    },
                                }}
                                title={t('report_refresh') || 'Yangilash'}
                            >
                                <RefreshIcon />
                            </IconButton>
                            <Button
                                variant="outlined"
                                startIcon={<ChartViewIcon />}
                                onClick={handleChartView}
                                sx={{
                                    textTransform: 'none',
                                    borderColor: isDark
                                        ? hexToRgba(theme.colors.primary, 0.3)
                                        : hexToRgba(theme.colors.primary, 0.5),
                                    color: theme.colors.primary,
                                    '&:hover': {
                                        borderColor: theme.colors.primary,
                                        backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.1 : 0.05),
                                    },
                                }}
                            >
                                {t('report_chart_view') || 'Chart view'}
                            </Button>
                        </Box>
                    </Box>
                </Paper>

                {/* Table */}
                <Paper
                    sx={{
                        height: 'calc(100vh - 400px)',
                        minHeight: '500px',
                        backgroundColor: isDark
                            ? hexToRgba(theme.colors.surface, 0.6)
                            : hexToRgba('#ffffff', 0.8),
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        border: isDark
                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`
                            : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                        boxShadow: isDark
                            ? `0px 4px 16px ${hexToRgba('#000000', 0.3)}`
                            : `0px 4px 16px ${hexToRgba('#000000', 0.08)}`,
                    }}
                >
                    <DataGrid
                        rows={filteredData}
                        columns={columns}
                        pageSize={10}
                        rowsPerPageOptions={[10, 25, 50]}
                        checkboxSelection
                        disableSelectionOnClick
                        sx={{
                            border: 'none',
                            '& .MuiDataGrid-root': {
                                border: 'none',
                            },
                            '& .MuiDataGrid-main': {
                                backgroundColor: 'transparent',
                            },
                            '& .MuiDataGrid-cell': {
                                borderColor: isDark
                                    ? hexToRgba(theme.colors.primary, 0.1)
                                    : hexToRgba(theme.colors.primary, 0.1),
                                color: isDark ? '#ffffff' : '#1a1a1a',
                            },
                            '& .MuiDataGrid-columnHeaders': {
                                backgroundColor: isDark
                                    ? hexToRgba(theme.colors.surface, 0.8)
                                    : hexToRgba('#f5f5f5', 0.8),
                                borderColor: isDark
                                    ? hexToRgba(theme.colors.primary, 0.1)
                                    : hexToRgba(theme.colors.primary, 0.1),
                                '& .MuiDataGrid-columnHeader': {
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                    fontWeight: 600,
                                    fontSize: '0.875rem',
                                },
                            },
                            '& .MuiDataGrid-row:hover': {
                                backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.1 : 0.05),
                            },
                            '& .MuiDataGrid-footerContainer': {
                                borderColor: isDark
                                    ? hexToRgba(theme.colors.primary, 0.1)
                                    : hexToRgba(theme.colors.primary, 0.1),
                                color: isDark ? '#ffffff' : '#1a1a1a',
                            },
                            '& .MuiDataGrid-selectedRowCount': {
                                color: isDark ? '#ffffff' : '#1a1a1a',
                            },
                            '& .MuiTablePagination-root': {
                                color: isDark ? '#ffffff' : '#1a1a1a',
                            },
                            '& .MuiCheckbox-root': {
                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.54)',
                                '&.Mui-checked': {
                                    color: theme.colors.primary,
                                },
                            },
                        }}
                    />
                </Paper>
                    </>
                )}
            </Box>
        </ModernLayout>
    );
}
