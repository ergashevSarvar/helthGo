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
    Tooltip,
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
    Info as InfoIcon,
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
    
    // Report 1 - Bookings
    const [bookings, setBookings] = useState([]);
    const [loadingBookings, setLoadingBookings] = useState(false);
    const [dateFrom, setDateFrom] = useState(() => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    });
    const [dateTo, setDateTo] = useState(() => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    });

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

    const fetchBookings = async () => {
        try {
            setLoadingBookings(true);
            const response = await api.post('/api/booking/getAll', {
                status: 1, // Only completed bookings
                dateFrom: dateFrom || null,
                dateTo: dateTo || null,
            });
            if (response.data.resultCode === 0) {
                setBookings(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoadingBookings(false);
        }
    };

    useEffect(() => {
        if (activeTab === 0) {
            fetchGeneralStatistics();
        } else if (activeTab === 1) {
            fetchBookings();
        }
    }, [activeTab, dateFrom, dateTo]);

    const tabs = [
        t('general') || 'Umumiy',
        t('report_1') || 'Hisobot - 1',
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
                <CardContent sx={{ p: 3.5, '&:last-child': { pb: 3.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2.5 }}>
                        <Box sx={{ flex: 1, pr: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        color: isDark ? 'rgba(255, 255, 255, 0.9)' : 'rgba(0, 0, 0, 0.8)',
                                        fontWeight: 600,
                                        fontSize: '1.1rem',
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
                                                fontSize: '1rem',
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
                                    width: '3rem',
                                    height: '3rem',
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
                                        fontSize: '1.75rem',
                                    }}
                                >
                                    {number}
                                </Typography>
                            </Box>
                        ) : (
                            <Icon
                                sx={{
                                    fontSize: '2.5rem',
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
    };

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
                                    title={t('total_revenue') || 'Ундирилган сумма'}
                                    value={generalStatistics?.totalRevenue || 0}
                                    icon={MoneyIcon}
                                    color={theme.colors.primary}
                                    isRevenue={true}
                                    infoKey="total_revenue_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('cash_revenue') || 'Нақд ундирилган сумма'}
                                    value={generalStatistics?.cashRevenue || 0}
                                    icon={CashIcon}
                                    color="#4caf50"
                                    isRevenue={true}
                                    infoKey="cash_revenue_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('electronic_revenue') || 'Электрон ундирилган сумма'}
                                    value={generalStatistics?.electronicRevenue || 0}
                                    icon={CardIcon}
                                    color="#2196f3"
                                    isRevenue={true}
                                    infoKey="electronic_revenue_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('completed_services') || 'Кўрсатилган хизматлар'}
                                    value={generalStatistics?.completedServices || 0}
                                    icon={ServiceIcon}
                                    color="#ff9800"
                                    isRevenue={false}
                                    infoKey="completed_services_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_doctors') || 'Докторлар'}
                                    value={generalStatistics?.totalDoctors || 0}
                                    icon={DoctorIcon}
                                    color="#9c27b0"
                                    isRevenue={false}
                                    infoKey="total_doctors_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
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
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('categories') || 'Категориялар'}
                                    value={generalStatistics?.categories || 0}
                                    icon={LabelIcon}
                                    color="#00bcd4"
                                    isRevenue={false}
                                    showNumber={true}
                                    number={2}
                                    infoKey="categories_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('low_categories') || 'Қуйи категориялар'}
                                    value={generalStatistics?.lowCategories || 0}
                                    icon={FolderIcon}
                                    color="#795548"
                                    isRevenue={false}
                                    showNumber={true}
                                    number={3}
                                    infoKey="low_categories_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('cancelled_bookings') || 'Бекор қилинганлар'}
                                    value={generalStatistics?.cancelledBookings || 0}
                                    icon={CancelIcon}
                                    color="#e91e63"
                                    isRevenue={false}
                                    infoKey="cancelled_bookings_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_bookings') || 'Жами бронлар'}
                                    value={generalStatistics?.totalBookings || 0}
                                    icon={BookingIcon}
                                    color="#607d8b"
                                    isRevenue={false}
                                    infoKey="total_bookings_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_holidays') || 'Жами таътиллар'}
                                    value={generalStatistics?.totalHolidays || 0}
                                    icon={HolidayIcon}
                                    color="#ff5722"
                                    isRevenue={false}
                                    infoKey="total_holidays_info"
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard
                                    title={t('total_medical_reports') || 'Жами хулосалар'}
                                    value={generalStatistics?.totalMedicalReports || 0}
                                    icon={ReportIcon}
                                    color="#009688"
                                    isRevenue={false}
                                    infoKey="total_medical_reports_info"
                                />
                            </Grid>
                        </Grid>
                    </Box>
                ) : activeTab === 1 ? (
                    // Report 1 - Bookings Table
                    <Box>
                        {/* Date Range Filter */}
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
                            }}
                        >
                            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                                <TextField
                                    label={t('from_date') || 'Дан'}
                                    type="date"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    sx={{ minWidth: 200 }}
                                />
                                <TextField
                                    label={t('to_date') || 'Гача'}
                                    type="date"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                    InputLabelProps={{ shrink: true }}
                                    size="small"
                                    sx={{ minWidth: 200 }}
                                />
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
                            }}
                        >
                            <DataGrid
                                rows={bookings.map((booking, index) => ({
                                    id: booking.id || index,
                                    number: index + 1,
                                    patient: booking.patient 
                                        ? [booking.patient.lastname, booking.patient.firstname, booking.patient.middlename].filter(Boolean).join(' ')
                                        : 'Noma\'lum',
                                    topCategory: booking.topCategory?.nameUz || booking.topCategory?.nameRu || 'Noma\'lum',
                                    category: booking.category?.nameUz || booking.category?.nameRu || 'Noma\'lum',
                                    lowCategory: booking.lowCategory?.nameUz || booking.lowCategory?.nameRu || 'Noma\'lum',
                                    summa: booking.price || 0,
                                    doctor: booking.doctor
                                        ? [booking.doctor.lastname, booking.doctor.firstname, booking.doctor.middlename].filter(Boolean).join(' ')
                                        : 'Noma\'lum',
                                    paymentType: booking.paymmentType === 'cash' 
                                        ? (t('naqd') || 'Нақд')
                                        : booking.paymmentType === 'card' || booking.paymmentType === 'payme'
                                        ? (t('elektron') || 'Электрон')
                                        : 'Noma\'lum',
                                    createdAt: booking.insTime 
                                        ? new Date(booking.insTime).toLocaleString('uz-UZ', {
                                            year: 'numeric',
                                            month: '2-digit',
                                            day: '2-digit',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                          })
                                        : 'Noma\'lum',
                                }))}
                                columns={[
                                    {
                                        field: 'number',
                                        headerName: '№',
                                        width: 80,
                                        headerAlign: 'center',
                                        align: 'center',
                                    },
                                    {
                                        field: 'patient',
                                        headerName: t('patient') || 'Бемор',
                                        flex: 1,
                                        minWidth: 150,
                                    },
                                    {
                                        field: 'topCategory',
                                        headerName: t('top_categories') || 'Юқори',
                                        flex: 1,
                                        minWidth: 120,
                                    },
                                    {
                                        field: 'category',
                                        headerName: t('categories') || 'О\'рта',
                                        flex: 1,
                                        minWidth: 120,
                                    },
                                    {
                                        field: 'lowCategory',
                                        headerName: t('low_categories') || 'Қуйи',
                                        flex: 1,
                                        minWidth: 120,
                                    },
                                    {
                                        field: 'summa',
                                        headerName: t('summa') || 'Сумма',
                                        flex: 1,
                                        minWidth: 120,
                                        headerAlign: 'right',
                                        align: 'right',
                                        renderCell: (params) => {
                                            return `${new Intl.NumberFormat('uz-UZ').format(params.value)} ${t('sum') || 'сўм'}`;
                                        },
                                    },
                                    {
                                        field: 'doctor',
                                        headerName: t('doctor') || 'Доктор',
                                        flex: 1,
                                        minWidth: 150,
                                    },
                                    {
                                        field: 'paymentType',
                                        headerName: t('tolov_turi') || 'Тўлов тури',
                                        flex: 1,
                                        minWidth: 120,
                                    },
                                    {
                                        field: 'createdAt',
                                        headerName: t('yaratilgan_sana') || 'Яратилган вақт',
                                        flex: 1,
                                        minWidth: 180,
                                    },
                                ]}
                                loading={loadingBookings}
                                autoHeight
                                disableRowSelectionOnClick
                                sx={{
                                    border: 'none',
                                    '& .MuiDataGrid-cell': {
                                        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                    },
                                    '& .MuiDataGrid-columnHeaders': {
                                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                    },
                                    '& .MuiDataGrid-row:hover': {
                                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                    },
                                }}
                            />
                        </Paper>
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
