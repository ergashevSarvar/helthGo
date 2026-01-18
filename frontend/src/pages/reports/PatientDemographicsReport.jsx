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
    Alert
} from '@mui/material';
import {
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    People as PeopleIcon,
    PersonAdd as NewPatientIcon,
    Person as ReturningPatientIcon,
    Wc as GenderIcon,
    CalendarToday as AgeIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Pie, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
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
    ArcElement,
    Title,
    ChartTooltip,
    Legend
);

export default function PatientDemographicsReport() {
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
            const response = await axios.get('/api/reports/patient-demographics', {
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
            const response = await axios.get('/api/reports/patient-demographics/export/excel', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'patient_demographics_report.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const handleExportPdf = async () => {
        try {
            const response = await axios.get('/api/reports/patient-demographics/export/pdf', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'patient_demographics_report.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const genderChartData = data?.patientsByGender ? {
        labels: Object.keys(data.patientsByGender),
        datasets: [{
            label: t('patients_by_gender') || 'Patients by Gender',
            data: Object.values(data.patientsByGender),
            backgroundColor: [
                'rgba(255, 99, 132, 0.5)',
                'rgba(54, 162, 235, 0.5)',
                'rgba(255, 205, 86, 0.5)',
                'rgba(75, 192, 192, 0.5)',
                'rgba(153, 102, 255, 0.5)'
            ],
            borderColor: [
                'rgba(255, 99, 132, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(255, 205, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)'
            ],
            borderWidth: 1,
        }]
    } : null;

    const ageChartData = data?.patientsByAge ? {
        labels: Object.keys(data.patientsByAge),
        datasets: [{
            label: t('patients_by_age') || 'Patients by Age Group',
            data: Object.values(data.patientsByAge),
            backgroundColor: 'rgba(75, 192, 192, 0.5)',
            borderColor: 'rgba(75, 192, 192, 1)',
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
        scales: ageChartData ? {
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
        } : undefined
    };

    const pieOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: isDark ? '#ffffff' : '#000000'
                }
            }
        }
    };

    return (
        <ModernLayout
            user={userData}
            activeItem="reports"
            title={t('patient_demographics_title') || 'Patient Demographics Report'}
        >
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>
                        {t('patient_demographics_title') || 'Patient Demographics Report'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {t('patient_demographics_description') || 'Patient age, gender and complaint analysis'}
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
                                            <PeopleIcon color="primary" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('total_patients') || 'Total Patients'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="primary">
                                            {data.totalPatients}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <NewPatientIcon color="success" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('new_patients') || 'New Patients'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="success.main">
                                            {data.newPatients}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <ReturningPatientIcon color="info" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('returning_patients') || 'Returning'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="info.main">
                                            {data.returningPatients}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <GenderIcon color="secondary" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('common_complaints') || 'Complaints'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h6" color="secondary.main">
                                            {Object.keys(data.commonComplaints || {}).length} types
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                        </Grid>

                        {/* Charts */}
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('patients_by_gender') || 'Patients by Gender'}
                                    </Typography>
                                    {genderChartData && (
                                        <Pie data={genderChartData} options={pieOptions} />
                                    )}
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('patients_by_age') || 'Patients by Age Group'}
                                    </Typography>
                                    {ageChartData && (
                                        <Bar data={ageChartData} options={chartOptions} />
                                    )}
                                </Paper>
                            </Grid>
                        </Grid>

                        {/* Common Complaints */}
                        {data.commonComplaints && Object.keys(data.commonComplaints).length > 0 && (
                            <Grid container spacing={3} sx={{ mt: 2 }}>
                                <Grid item xs={12}>
                                    <Paper sx={{ p: 3 }}>
                                        <Typography variant="h6" sx={{ mb: 2 }}>
                                            {t('common_complaints') || 'Common Complaints'}
                                        </Typography>
                                        <Grid container spacing={2}>
                                            {Object.entries(data.commonComplaints)
                                                .sort(([,a], [,b]) => b - a)
                                                .slice(0, 10)
                                                .map(([complaint, count], index) => (
                                                <Grid item xs={12} sm={6} md={4} key={index}>
                                                    <Card variant="outlined">
                                                        <CardContent>
                                                            <Typography variant="body2" color="text.secondary">
                                                                {complaint.length > 30 ? complaint.substring(0, 30) + '...' : complaint}
                                                            </Typography>
                                                            <Typography variant="h6" color="primary">
                                                                {count} {t('patients') || 'patients'}
                                                            </Typography>
                                                        </CardContent>
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    </Paper>
                                </Grid>
                            </Grid>
                        )}
                    </>
                )}
            </Box>
        </ModernLayout>
    );
}
