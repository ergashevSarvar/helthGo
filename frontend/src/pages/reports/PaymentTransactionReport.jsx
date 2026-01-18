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
    Tooltip
} from '@mui/material';
import {
    Download as DownloadIcon,
    Refresh as RefreshIcon,
    Payment as PaymentIcon,
    CheckCircle as SuccessIcon,
    Error as FailedIcon,
    Replay as RefundIcon,
    AccountBalanceWallet as TransactionIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { Bar, Pie } from 'react-chartjs-2';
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

export default function PaymentTransactionReport() {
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
            const response = await axios.get('/api/reports/payment-transactions', {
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
            const response = await axios.get('/api/reports/payment-transactions/export/excel', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'payment_transaction_report.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Export failed:', err);
        }
    };

    const handleExportPdf = async () => {
        try {
            const response = await axios.get('/api/reports/payment-transactions/export/pdf', {
                params: { startDate, endDate },
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'payment_transaction_report.pdf');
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

    const paymentStatusChartData = data ? {
        labels: [
            t('successful_payments') || 'Successful',
            t('failed_payments') || 'Failed',
            t('refunded_payments') || 'Refunded'
        ],
        datasets: [{
            label: t('payment_status') || 'Payment Status',
            data: [
                data.successfulPayments || 0,
                data.failedPayments || 0,
                data.refundedPayments || 0
            ],
            backgroundColor: [
                'rgba(75, 192, 192, 0.5)',
                'rgba(255, 99, 132, 0.5)',
                'rgba(255, 205, 86, 0.5)',
            ],
            borderColor: [
                'rgba(75, 192, 192, 1)',
                'rgba(255, 99, 132, 1)',
                'rgba(255, 205, 86, 1)',
            ],
            borderWidth: 1,
        }]
    } : null;

    const paymentMethodsChartData = data?.paymentMethods ? {
        labels: Object.keys(data.paymentMethods),
        datasets: [{
            label: t('payment_methods') || 'Payment Methods',
            data: Object.values(data.paymentMethods),
            backgroundColor: [
                'rgba(54, 162, 235, 0.5)',
                'rgba(255, 99, 132, 0.5)',
                'rgba(255, 205, 86, 0.5)',
                'rgba(75, 192, 192, 0.5)',
                'rgba(153, 102, 255, 0.5)',
            ],
            borderColor: [
                'rgba(54, 162, 235, 1)',
                'rgba(255, 99, 132, 1)',
                'rgba(255, 205, 86, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(153, 102, 255, 1)',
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
            title={t('payment_transaction_report_title') || 'Payment and Transaction Report'}
        >
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>
                        {t('payment_transaction_report_title') || 'Payment and Transaction Report'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {t('payment_transaction_report_description') || 'Analysis of payment statuses, transaction methods, and financial transactions'}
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
                                            <TransactionIcon color="primary" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('total_transactions') || 'Total Transactions'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="primary">
                                            {data.totalTransactions}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <SuccessIcon color="success" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('successful_payments') || 'Successful'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="success.main">
                                            {data.successfulPayments}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <FailedIcon color="error" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('failed_payments') || 'Failed'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="error.main">
                                            {data.failedPayments}
                                        </Typography>
                                    </CardContent>
                                </Card>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Card>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                            <PaymentIcon color="info" sx={{ mr: 1 }} />
                                            <Typography variant="h6">
                                                {t('total_transaction_amount') || 'Total Amount'}
                                            </Typography>
                                        </Box>
                                        <Typography variant="h4" color="info.main">
                                            {formatCurrency(data.totalTransactionAmount)}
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
                                        {t('payment_status') || 'Payment Status Distribution'}
                                    </Typography>
                                    {paymentStatusChartData && (
                                        <Pie data={paymentStatusChartData} options={pieOptions} />
                                    )}
                                </Paper>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Paper sx={{ p: 3 }}>
                                    <Typography variant="h6" sx={{ mb: 2 }}>
                                        {t('payment_methods') || 'Payment Methods'}
                                    </Typography>
                                    {paymentMethodsChartData && (
                                        <Bar data={paymentMethodsChartData} options={chartOptions} />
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
