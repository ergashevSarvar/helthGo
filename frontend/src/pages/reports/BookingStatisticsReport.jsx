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
    IconButton
} from '@mui/material';
import {
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    EventAvailable as CompletedIcon,
    Cancel as CancelledIcon,
    Schedule as PendingIcon,
    CheckCircle as ArrivedIcon,
    Timeline as QueueIcon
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

export default function BookingStatisticsReport() {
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
            const response = await axios.get('/api/reports/booking-statistics', {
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
            const response = await axios.get('/api/reports/booking-statistics/export/excel', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'booking_statistics_report.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const handleExportPdf = async () => {
        try {
            const response = await axios.get('/api/reports/booking-statistics/export/pdf', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'booking_statistics_report.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const bookingsByDayChartData = data?.bookingsByDay ? {
        labels: Object.keys(data.bookingsByDay),
        datasets: [{
            label: t('booking_by_day') || 'Bookings by Day',
            data: Object.values(data.bookingsByDay),
            backgroundColor: [
                'rgba(255, 99, 132, 0.5)',
                'rgba(54, 162, 235, 0.5)',
                'rgba(255, 205, 86, 0.5)',
                'rgba(75, 192, 192, 0.5)',
                'rgba(153, 102, 255, 0.5)',
                'rgba(255, 159, 64, 0.5)',
                'rgba(199, 199, 199, 0.5)'
            ],
            borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 205, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
                'rgba(255, 159, 64, 1)',
                'rgba(199, 199, 199, 1)'
            ],
            borderWidth: 1,
        }]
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
            title={t('booking_statistics_title') || 'Booking Statistics Report'}
        >
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>
                        {t('booking_statistics_title') || 'Booking Statistics Report'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {t('booking_statistics_description') || 'Daily booking counts, statuses and queue length'}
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
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <QueueIcon color="primary" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('total_bookings') || 'Total Bookings'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="primary">
                                            {data.totalBookings}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <CompletedIcon color="success" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('completed_bookings') || 'Completed'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="success.main">
                                            {data.completedBookings}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <CancelledIcon color="error" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('cancelled_bookings') || 'Cancelled'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="error.main">
                                            {data.cancelledBookings}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <PendingIcon color="warning" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('average_queue_length') || 'Avg Queue'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="warning.main">
                                            {data.averageQueueLength?.toFixed(1) || '0.0'}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Additional Stats */}
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <ArrivedIcon color="info" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('booking_status_arrived') || 'Arrived'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="info.main">
                                            {data.arrivedBookings}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <PendingIcon color="secondary" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('pending_bookings') || 'Pending'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="secondary.main">
                                            {data.pendingBookings}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Chart */}
                        <Grid container spacing={3}>
                            <Grid item xs={12}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('booking_by_day') || 'Bookings by Day of Week'}
                                    </Typography>
                                    {bookingsByDayChartData && (
                                        <Bar data={bookingsByDayChartData} options={chartOptions} />
                                    )}
                                </Paper>
                            </Grid>
                        </Grid>
                    </>
                )}
            </Box>
        </ModernLayout>
    );
}
