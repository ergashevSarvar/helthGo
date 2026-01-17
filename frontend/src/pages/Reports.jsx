// src/pages/Reports.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Tabs,
    Tab,
    TextField,
    InputAdornment,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Button,
    IconButton,
    Chip,
    CircularProgress,
    Grid,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Search as SearchIcon,
    FilterList as FilterIcon,
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    BarChart as BarChartIcon,
    Edit as EditIcon,
    Visibility as ViewIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';
import { setFavicon } from '../utils/favicon';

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

// Dummy data generator
const generateDummyReports = () => {
    const reportTypes = ['Data rule', 'Rule set', 'Quality rule'];
    const statuses = ['Candidate', 'Active', 'Inactive'];
    const runStatuses = ['Successful', 'Unsuccessful', 'Pending'];
    const bindings = ['CCN', 'Email address', 'Credit_report', 'Name', '--'];
    
    return Array.from({ length: 20 }, (_, index) => ({
        id: index + 1,
        ruleSet: `ReportRule${index + 1}`,
        ruleStatus: statuses[Math.floor(Math.random() * statuses.length)],
        runStatus: runStatuses[Math.floor(Math.random() * runStatuses.length)],
        ruleType: reportTypes[Math.floor(Math.random() * reportTypes.length)],
        bindings: bindings[Math.floor(Math.random() * bindings.length)],
        failedRow: Math.floor(Math.random() * 100),
        delta: (Math.random() * 10 - 5).toFixed(1),
        deltaDirection: Math.random() > 0.5 ? '↑' : '↓',
    }));
};

export default function Reports() {
    const { theme, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';
    const { t } = useTranslation();
    const [activeItem, setActiveItem] = useState('reports');
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(false);
    const [reports, setReports] = useState([]);
    const [filteredReports, setFilteredReports] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        setFavicon('/logo_main.png');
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

    useEffect(() => {
        // Load dummy data
        const dummyData = generateDummyReports();
        setReports(dummyData);
        setFilteredReports(dummyData);
    }, []);

    useEffect(() => {
        filterReports();
    }, [reports, searchText, statusFilter, typeFilter]);

    const filterReports = () => {
        let filtered = [...reports];

        // Search filter
        if (searchText) {
            const searchLower = searchText.toLowerCase();
            filtered = filtered.filter(report =>
                report.ruleSet.toLowerCase().includes(searchLower) ||
                report.bindings.toLowerCase().includes(searchLower) ||
                report.ruleType.toLowerCase().includes(searchLower)
            );
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(report => report.ruleStatus === statusFilter);
        }

        // Type filter
        if (typeFilter !== 'all') {
            filtered = filtered.filter(report => report.ruleType === typeFilter);
        }

        setFilteredReports(filtered);
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
    };

    const tabs = [
        t('data_rules') || 'Data rules',
        t('columns') || 'Columns',
        t('data_quality') || 'Data quality',
        t('data_classes') || 'Data classes',
        t('governance') || 'Governance',
        t('data_types') || 'Data types',
        t('keys') || 'Keys',
    ];

    const columns = [
        {
            field: 'ruleSet',
            headerName: t('rule_set') || 'Rule set',
            width: 200,
            minWidth: 180,
            flex: 1,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {params.row.ruleSet}
                    </Typography>
                </Box>
            ),
        },
        {
            field: 'ruleStatus',
            headerName: t('rule_status') || 'Rule status',
            width: 150,
            minWidth: 130,
            flex: 0.8,
            renderCell: (params) => {
                const getStatusColor = (status) => {
                    switch (status) {
                        case 'Candidate': return 'warning';
                        case 'Active': return 'success';
                        case 'Inactive': return 'default';
                        default: return 'default';
                    }
                };
                return (
                    <Chip
                        label={params.row.ruleStatus}
                        color={getStatusColor(params.row.ruleStatus)}
                        size="small"
                        sx={{ fontSize: '0.75rem' }}
                    />
                );
            },
        },
        {
            field: 'runStatus',
            headerName: t('run_status') || 'Run status',
            width: 150,
            minWidth: 130,
            flex: 0.8,
            renderCell: (params) => {
                const getRunStatusColor = (status) => {
                    switch (status) {
                        case 'Successful': return 'success';
                        case 'Unsuccessful': return 'error';
                        case 'Pending': return 'warning';
                        default: return 'default';
                    }
                };
                return (
                    <Chip
                        label={params.row.runStatus}
                        color={getRunStatusColor(params.row.runStatus)}
                        size="small"
                        sx={{ fontSize: '0.75rem' }}
                    />
                );
            },
        },
        {
            field: 'ruleType',
            headerName: t('rule_type') || 'Rule type',
            width: 150,
            minWidth: 130,
            flex: 0.8,
            renderCell: (params) => (
                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                    {params.row.ruleType}
                </Typography>
            ),
        },
        {
            field: 'bindings',
            headerName: t('bindings') || 'Bindings',
            width: 150,
            minWidth: 130,
            flex: 0.8,
            renderCell: (params) => (
                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                    {params.row.bindings}
                </Typography>
            ),
        },
        {
            field: 'failedRow',
            headerName: t('failed_row') || 'Failed row (%)',
            width: 130,
            minWidth: 120,
            flex: 0.7,
            renderCell: (params) => (
                <Typography variant="body2" sx={{ fontSize: '0.875rem', fontWeight: 500 }}>
                    {params.row.failedRow}%
                </Typography>
            ),
        },
        {
            field: 'delta',
            headerName: t('delta') || 'Delta',
            width: 120,
            minWidth: 100,
            flex: 0.7,
            renderCell: (params) => {
                const isPositive = params.row.deltaDirection === '↑';
                return (
                    <Typography
                        variant="body2"
                        sx={{
                            fontSize: '0.875rem',
                            color: isPositive ? '#4caf50' : '#f44336',
                            fontWeight: 500,
                        }}
                    >
                        {params.row.deltaDirection} {Math.abs(params.row.delta)}%
                    </Typography>
                );
            },
        },
        {
            field: 'actions',
            headerName: t('actions') || 'Actions',
            width: 120,
            minWidth: 100,
            flex: 0.7,
            sortable: false,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <IconButton
                        size="small"
                        sx={{
                            color: theme.colors.primary,
                            padding: '4px',
                            '&:hover': {
                                backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                            },
                        }}
                    >
                        <ViewIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                        size="small"
                        sx={{
                            color: theme.colors.primary,
                            padding: '4px',
                            '&:hover': {
                                backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                            },
                        }}
                    >
                        <EditIcon fontSize="small" />
                    </IconButton>
                </Box>
            ),
        },
    ];

    return (
        <ModernLayout
            user={userData}
            activeItem={activeItem}
            onMenuItemClick={handleMenuItemClick}
            title={t('reports') || 'Hisobotlar'}
        >
            <Paper
                elevation={0}
                sx={{
                    borderRadius: 3,
                    border: isDark
                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                        : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                    background: isDark
                        ? hexToRgba(theme.colors.primary, 0.05)
                        : 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    boxShadow: isDark
                        ? `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.1)}`
                        : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.08)}`,
                    p: 3,
                    width: '100%',
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                }}
            >
                {/* Header Section with Tabs */}
                <Box sx={{ mb: 3 }}>
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 700,
                            mb: 2,
                            color: isDark ? '#ffffff' : '#1a1a1a',
                        }}
                    >
                        {t('reports') || 'Hisobot'}
                    </Typography>
                    <Tabs
                        value={activeTab}
                        onChange={handleTabChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{
                            borderBottom: isDark
                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                            '& .MuiTab-root': {
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                minHeight: 48,
                                '&.Mui-selected': {
                                    color: theme.colors.primary,
                                    fontWeight: 600,
                                },
                            },
                            '& .MuiTabs-indicator': {
                                backgroundColor: theme.colors.primary,
                                height: 2,
                            },
                        }}
                    >
                        {tabs.map((tab, index) => (
                            <Tab key={index} label={tab} />
                        ))}
                    </Tabs>
                </Box>

                {/* Filters Section */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 2.5,
                        mb: 3,
                        borderRadius: 2,
                        backgroundColor: isDark
                            ? hexToRgba(theme.colors.primary, 0.08)
                            : hexToRgba(theme.colors.primary, 0.03),
                        border: isDark
                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`
                            : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                    }}
                >
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} sm={6} md={4}>
                            <TextField
                                placeholder={t('search') || 'Qidirish...'}
                                variant="outlined"
                                size="small"
                                fullWidth
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.05)
                                            : 'rgba(255, 255, 255, 0.9)',
                                        border: isDark
                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused': {
                                            borderColor: theme.colors.primary,
                                        },
                                    },
                                    '& .MuiInputBase-input': {
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                    },
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }} />
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <FormControl size="small" fullWidth>
                                <InputLabel sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}>
                                    {t('rule_status') || 'Rule status'}
                                </InputLabel>
                                <Select
                                    value={statusFilter}
                                    label={t('rule_status') || 'Rule status'}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    sx={{
                                        backgroundColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.05)
                                            : 'rgba(255, 255, 255, 0.9)',
                                        border: isDark
                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: isDark
                                                ? hexToRgba(theme.colors.primary, 0.2)
                                                : hexToRgba(theme.colors.primary, 0.15),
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
                                    <MenuItem value="Candidate">Candidate</MenuItem>
                                    <MenuItem value="Active">Active</MenuItem>
                                    <MenuItem value="Inactive">Inactive</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <FormControl size="small" fullWidth>
                                <InputLabel sx={{ color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)' }}>
                                    {t('rule_type') || 'Rule type'}
                                </InputLabel>
                                <Select
                                    value={typeFilter}
                                    label={t('rule_type') || 'Rule type'}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    sx={{
                                        backgroundColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.05)
                                            : 'rgba(255, 255, 255, 0.9)',
                                        border: isDark
                                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                            : `1px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                            borderColor: isDark
                                                ? hexToRgba(theme.colors.primary, 0.2)
                                                : hexToRgba(theme.colors.primary, 0.15),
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
                                    <MenuItem value="Data rule">Data rule</MenuItem>
                                    <MenuItem value="Rule set">Rule set</MenuItem>
                                    <MenuItem value="Quality rule">Quality rule</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6} md={2}>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <IconButton
                                    size="small"
                                    sx={{
                                        backgroundColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.1)
                                            : hexToRgba(theme.colors.primary, 0.05),
                                        color: theme.colors.primary,
                                        '&:hover': {
                                            backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                        },
                                    }}
                                >
                                    <DownloadIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    sx={{
                                        backgroundColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.1)
                                            : hexToRgba(theme.colors.primary, 0.05),
                                        color: theme.colors.primary,
                                        '&:hover': {
                                            backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                        },
                                    }}
                                >
                                    <RefreshIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    sx={{
                                        backgroundColor: isDark
                                            ? hexToRgba(theme.colors.primary, 0.1)
                                            : hexToRgba(theme.colors.primary, 0.05),
                                        color: theme.colors.primary,
                                        '&:hover': {
                                            backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.1),
                                        },
                                    }}
                                >
                                    <BarChartIcon fontSize="small" />
                                </IconButton>
                            </Box>
                        </Grid>
                    </Grid>
                </Paper>

                {/* Table Section */}
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                        <CircularProgress size={40} sx={{ color: theme.colors.primary }} />
                    </Box>
                ) : filteredReports.length === 0 ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                        <Typography
                            variant="body2"
                            sx={{
                                color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                            }}
                        >
                            {t('no_data') || 'Ma\'lumot topilmadi'}
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ height: 600, width: '100%' }}>
                        <DataGrid
                            rows={filteredReports}
                            columns={columns}
                            pageSize={10}
                            rowsPerPageOptions={[10, 25, 50]}
                            disableSelectionOnClick
                            autoHeight={false}
                            sx={{
                                border: 'none',
                                '& .MuiDataGrid-cell': {
                                    borderBottom: isDark
                                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`
                                        : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                    fontSize: '0.875rem',
                                },
                                '& .MuiDataGrid-columnHeaders': {
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.primary, 0.1)
                                        : hexToRgba(theme.colors.primary, 0.05),
                                    fontWeight: 700,
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                    borderBottom: isDark
                                        ? `2px solid ${hexToRgba(theme.colors.primary, 0.2)}`
                                        : `2px solid ${hexToRgba(theme.colors.primary, 0.15)}`,
                                    fontSize: '0.875rem',
                                },
                                '& .MuiDataGrid-row:hover': {
                                    backgroundColor: isDark
                                        ? hexToRgba(theme.colors.primary, 0.08)
                                        : hexToRgba(theme.colors.primary, 0.04),
                                },
                                '& .MuiDataGrid-footerContainer': {
                                    borderTop: isDark
                                        ? `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`
                                        : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                    color: isDark ? '#ffffff' : '#1a1a1a',
                                },
                            }}
                        />
                    </Box>
                )}
            </Paper>
        </ModernLayout>
    );
}

