import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow
} from '@mui/material';
import {
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    Person as PersonIcon,
    AttachMoney as MoneyIcon,
    EventBusy as HolidayIcon,
    Work as WorkIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip as ChartTooltip,
    Legend,
} from 'chart.js';
import ModernLayout from '../../components/ModernLayout';
import { useTheme } from '../../context/ThemeContext';
import axios from '../../api/axios';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    ChartTooltip,
    Legend
);

export default function DoctorPerformanceReport() {
    const { theme, actualMode } = useTheme();
    const isDark = actualMode === 'dark';
    const { t } = useTranslation();

    const [loading, setLoading] = useState(false);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        date.setMonth(date.getMonth() - 1);
        return date.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [userData, setUserData] = useState(null);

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

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get('/api/reports/doctor-performance', {
                params: { startDate, endDate }
            });
            setData(response.data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch report data');
        } finally {
            setLoading(false);
        }
    }, [startDate, endDate]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleExportExcel = async () => {
        try {
            const response = await axios.get('/api/reports/doctor-performance/export/excel', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'doctor_performance_report.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const handleExportPdf = async () => {
        try {
            const response = await axios.get('/api/reports/doctor-performance/export/pdf', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'doctor_performance_report.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('uz-UZ', {
            style: 'currency',
            currency: 'UZS',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const performanceChartData = data?.doctorPerformance ? {
        labels: data.doctorPerformance.map(p => p.doctorName.split(' ')[0]), // First name only for chart
        datasets: [
            {
                label: t('doctor_bookings_count') || 'Bookings',
                data: data.doctorPerformance.map(p => p.bookingCount),
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
            },
            {
                label: t('doctor_revenue') || 'Revenue (UZS)',
                data: data.doctorPerformance.map(p => p.revenue),
                backgroundColor: 'rgba(75, 192, 192, 0.5)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            }
        ]
    } : null;

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: isDark ? '#ffffff' : '#000000'
                }
            },
            title: {
                display: true,
                color: isDark ? '#ffffff' : '#000000'
            }
        },
        scales: {
            y: {
                ticks: {
                    color: isDark ? '#ffffff' : '#000000'
                },
                grid: {
                    color: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
                }
            },
            x: {
                ticks: {
                    color: isDark ? '#ffffff' : '#000000'
                },
                grid: {
                    color: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
                }
            }
        }
    };

    return (
        <ModernLayout
            user={userData}
            activeItem="reports"
            title={t('doctor_performance_title') || 'Doctor Performance Report'}
        >
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>
                        {t('doctor_performance_title') || 'Doctor Performance Report'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {t('doctor_performance_description') || 'Doctor bookings, revenue and holiday statistics'}
                    </Typography>
                </Box>

                {/* Filters */}
                <Paper sx={{ p: 3, mb: 3 }}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label={t('from_date') || 'From Date'}
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <TextField
                                label={t('to_date') || 'To Date'}
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={6}>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Button
                                    variant="contained"
                                    onClick={fetchData}
                                    disabled={loading}
                                    startIcon={loading ? <CircularProgress size={20} /> : <RefreshIcon />}
                                >
                                    {t('refresh_data') || 'Refresh'}
                                </Button>
                                <Button
                                    variant="outlined"
                                    onClick={handleExportExcel}
                                    startIcon={<DownloadIcon />}
                                >
                                    {t('export_excel') || 'Export Excel'}
                                </Button>
                                <Button
                                    variant="outlined"
                                    onClick={handleExportPdf}
                                    startIcon={<DownloadIcon />}
                                >
                                    {t('export_pdf') || 'Export PDF'}
                                </Button>
                            </Box>
                        </Grid>
                    </Grid>
                </Paper>

                {/* Error Display */}
                {error && (
                    <Alert severity="error" sx={{ mb: 3 }}>
                        {error}
                    </Alert>
                )}

                {/* Loading */}
                {loading && !data && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                )}

                {/* Data Display */}
                {data && (
                    <>
                        {/* Summary Cards */}
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                            <Grid item xs={12} sm={6} md={4}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <PersonIcon color="primary" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('total_doctors') || 'Total Doctors'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="primary">
                                            {data.doctorPerformance?.length || 0}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <MoneyIcon color="success" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('total_revenue') || 'Total Revenue'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="success.main">
                                            {formatCurrency(data.doctorPerformance?.reduce((sum, p) => sum + p.revenue, 0) || 0)}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <HolidayIcon color="warning" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('doctor_holidays') || 'Total Holidays'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="warning.main">
                                            {data.doctorPerformance?.reduce((sum, p) => sum + p.holidays, 0) || 0}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Chart */}
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                            <Grid item xs={12}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('performance_by_doctor') || 'Performance by Doctor'}
                                    </Typography>
                                    {performanceChartData && (
                                        <Bar data={performanceChartData} options={chartOptions} />
                                    )}
                                </Paper>
                            </Grid>
                        </Grid>

                        {/* Detailed Table */}
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('doctor_performance') || 'Doctor Performance Details'}
                                    </Typography>
                                    <TableContainer>
                                        <Table>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>{t('doctor') || 'Doctor'}</TableCell>
                                                    <TableCell align="right">{t('doctor_bookings_count') || 'Bookings'}</TableCell>
                                                    <TableCell align="right">{t('doctor_revenue') || 'Revenue'}</TableCell>
                                                    <TableCell align="right">{t('doctor_holidays') || 'Holidays'}</TableCell>
                                                    <TableCell align="right">{t('doctor_working_hours') || 'Working Days/Week'}</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {data.doctorPerformance?.map((performance, index) => (
                                                    <TableRow key={index}>
                                                        <TableCell component="th" scope="row">
                                                            {performance.doctorName}
                                                        </TableCell>
                                                        <TableCell align="right">{performance.bookingCount}</TableCell>
                                                        <TableCell align="right">{formatCurrency(performance.revenue)}</TableCell>
                                                        <TableCell align="right">{performance.holidays}</TableCell>
                                                        <TableCell align="right">
                                                            {performance.workingDaysPerWeek || 'N/A'}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Paper>
                            </Grid>
                        </Grid>
                    </>
                )}
            </Box>
        </ModernLayout>
    );
}
