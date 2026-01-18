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
    IconButton,
    Tooltip,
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
    DateRange as HolidayIcon,
    Work as WorkIcon,
    Schedule as ScheduleIcon,
    Person as PersonIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Bar, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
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
    LineElement,
    PointElement,
    Title,
    ChartTooltip,
    Legend
);

export default function HolidayWorkingHoursReport() {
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
            const response = await axios.get('/api/reports/holiday-working-hours', {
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
            const response = await axios.get('/api/reports/holiday-working-hours/export/excel', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'holiday_working_hours_report.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const handleExportPdf = async () => {
        try {
            const response = await axios.get('/api/reports/holiday-working-hours/export/pdf', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'holiday_working_hours_report.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const workingDaysChartData = data?.workingHoursSummary ? {
        labels: data.workingHoursSummary.map(item => item.doctorName.split(' ')[0]), // First name only for chart
        datasets: [{
            label: t('working_days_per_week') || 'Working Days per Week',
            data: data.workingHoursSummary.map(item => item.workingDaysPerWeek),
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
        }]
    } : null;

    const workingHoursChartData = data?.workingHoursSummary ? {
        labels: data.workingHoursSummary.map(item => item.doctorName.split(' ')[0]), // First name only for chart
        datasets: [{
            label: t('working_hours_per_week') || 'Working Hours per Week',
            data: data.workingHoursSummary.map(item => item.workingHoursPerWeek),
            borderColor: 'rgba(75, 192, 192, 1)',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            tension: 0.1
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
            title={t('holiday_workhours_report_title') || 'Holiday and Working Hours Report'}
        >
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>
                        {t('holiday_workhours_report_title') || 'Holiday and Working Hours Report'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {t('holiday_workhours_report_description') || 'Analysis of doctor holidays, working schedules, and time management'}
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
                                            <HolidayIcon color="primary" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('total_holidays') || 'Total Holidays'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="primary">
                                            {data.totalHolidays}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <WorkIcon color="success" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('working_days') || 'Working Days'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="success.main">
                                            {data.workingHoursSummary?.length || 0}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={4}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <ScheduleIcon color="info" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('working_hours') || 'Working Hours'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="info.main">
                                            {data.workingHoursSummary?.reduce((sum, item) => sum + item.workingHoursPerWeek, 0) || 0}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Charts */}
                        <Grid container spacing={3} sx={{ mb: 3 }}>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('working_days_per_week') || 'Working Days per Week'}
                                    </Typography>
                                    {workingDaysChartData && (
                                        <Bar data={workingDaysChartData} options={chartOptions} />
                                    )}
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('working_hours_per_week') || 'Working Hours per Week'}
                                    </Typography>
                                    {workingHoursChartData && (
                                        <Line data={workingHoursChartData} options={chartOptions} />
                                    )}
                                </Paper>
                            </Grid>
                        </Grid>

                        {/* Working Hours Summary Table */}
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                                {t('working_hours_summary') || 'Working Hours Summary'}
                            </Typography>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 600 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                    <PersonIcon sx={{ mr: 1 }} />
                                                    {t('doctor_name') || 'Doctor Name'}
                                                </Box>
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600 }} align="center">
                                                {t('working_days_per_week') || 'Working Days/Week'}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600 }} align="center">
                                                {t('working_hours_per_week') || 'Working Hours/Week'}
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {data.workingHoursSummary?.map((item, index) => (
                                            <TableRow key={index} hover>
                                                <TableCell>{item.doctorName}</TableCell>
                                                <TableCell align="center">{item.workingDaysPerWeek}</TableCell>
                                                <TableCell align="center">{item.workingHoursPerWeek}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    </>
                )}
            </Box>
        </ModernLayout>
    );
}
