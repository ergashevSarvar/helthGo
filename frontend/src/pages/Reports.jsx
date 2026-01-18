// src/pages/Reports.jsx
import React, { useState, useEffect, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    Grid,
    Card,
    CardContent,
    CardActions,
    Button,
    Chip,
} from '@mui/material';
import {
    Assessment as FinancialIcon,
    EventAvailable as BookingIcon,
    Person as DoctorIcon,
    People as PatientIcon,
    MedicalServices as MedicalIcon,
    Payment as PaymentIcon,
    DateRange as HolidayIcon,
    Dashboard as DashboardIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';

const reportTypes = [
    {
        id: 'financial-revenue',
        title: 'revenue_report_title',
        description: 'revenue_report_description',
        icon: FinancialIcon,
        color: 'success',
        category: 'financial_reports'
    },
    {
        id: 'booking-statistics',
        title: 'booking_statistics_title',
        description: 'booking_statistics_description',
        icon: BookingIcon,
        color: 'primary',
        category: 'operational_reports'
    },
    {
        id: 'doctor-performance',
        title: 'doctor_performance_title',
        description: 'doctor_performance_description',
        icon: DoctorIcon,
        color: 'info',
        category: 'management_reports'
    },
    {
        id: 'patient-demographics',
        title: 'patient_demographics_title',
        description: 'patient_demographics_description',
        icon: PatientIcon,
        color: 'secondary',
        category: 'operational_reports'
    },
    {
        id: 'medical-reports',
        title: 'medical_diagnosis_report_title',
        description: 'medical_diagnosis_report_description',
        icon: MedicalIcon,
        color: 'warning',
        category: 'medical_reports'
    },
    {
        id: 'payment-transactions',
        title: 'payment_transaction_report_title',
        description: 'payment_transaction_report_description',
        icon: PaymentIcon,
        color: 'error',
        category: 'financial_reports'
    },
    {
        id: 'holiday-working-hours',
        title: 'holiday_workhours_report_title',
        description: 'holiday_workhours_report_description',
        icon: HolidayIcon,
        color: 'primary',
        category: 'management_reports'
    },
    {
        id: 'clinic-kpi',
        title: 'clinic_kpi_dashboard_title',
        description: 'clinic_kpi_dashboard_description',
        icon: DashboardIcon,
        color: 'success',
        category: 'management_reports'
    }
];

export default function Reports() {
    const { theme, actualMode } = useTheme();
    const isDark = actualMode === 'dark';
    const { t } = useTranslation();
    const navigate = useNavigate();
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

    const handleReportClick = useCallback((reportId) => {
        navigate(`/reports/${reportId}`);
    }, [navigate]);

    const getCategoryColor = (category) => {
        switch (category) {
            case 'financial_reports': return 'success';
            case 'operational_reports': return 'primary';
            case 'medical_reports': return 'warning';
            case 'management_reports': return 'info';
            default: return 'default';
        }
    };

    const groupedReports = reportTypes.reduce((acc, report) => {
        if (!acc[report.category]) {
            acc[report.category] = [];
        }
        acc[report.category].push(report);
        return acc;
    }, {});

    return (
        <ModernLayout
            user={userData}
            activeItem="reports"
            title={t('reports') || 'Hisobotlar'}
        >
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" sx={{ mb: 2, fontWeight: 700 }}>
                        {t('reports') || 'Hisobotlar'}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {t('clinic_overview') || 'Klinika faoliyati bo\'yicha batafsil hisobotlar'}
                    </Typography>
                </Box>

                {/* Reports by Category */}
                {Object.entries(groupedReports).map(([category, reports]) => (
                    <Box key={category} sx={{ mb: 4 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h5" sx={{ fontWeight: 600, mr: 2 }}>
                                {t(category) || category.replace('_', ' ').toUpperCase()}
                            </Typography>
                            <Chip
                                label={`${reports.length} ${t('reports') || 'hisobot'}`}
                                color={getCategoryColor(category)}
                                size="small"
                                variant="outlined"
                            />
                        </Box>

                        <Grid container spacing={3}>
                            {reports.map((report) => {
                                const IconComponent = report.icon;
                                return (
                                    <Grid item xs={12} sm={6} md={4} lg={3} key={report.id}>
                                        <Card
                                            sx={{
                                                height: '100%',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    boxShadow: isDark
                                                        ? `0 8px 25px rgba(255, 255, 255, 0.1)`
                                                        : `0 8px 25px rgba(0, 0, 0, 0.1)`,
                                                }
                                            }}
                                            onClick={() => handleReportClick(report.id)}
                                        >
                                            <CardContent sx={{ flexGrow: 1, textAlign: 'center', pb: 1 }}>
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        mb: 2,
                                                        '& .MuiSvgIcon-root': {
                                                            fontSize: '3rem',
                                                            color: `${report.color}.main`
                                                        }
                                                    }}
                                                >
                                                    <IconComponent />
                                                </Box>
                                                <Typography
                                                    variant="h6"
                                                    sx={{
                                                        fontWeight: 600,
                                                        mb: 1,
                                                        color: isDark ? '#ffffff' : '#1a1a1a'
                                                    }}
                                                >
                                                    {t(report.title) || report.title}
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                    sx={{
                                                        lineHeight: 1.4,
                                                        minHeight: '2.8em'
                                                    }}
                                                >
                                                    {t(report.description) || report.description}
                                                </Typography>
                                            </CardContent>
                                            <CardActions sx={{ justifyContent: 'center', pt: 0 }}>
                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color={report.color}
                                                    sx={{ fontWeight: 500 }}
                                                >
                                                    {t('view_report') || 'Ko\'rish'}
                                                </Button>
                                            </CardActions>
                                        </Card>
                                    </Grid>
                                );
                            })}
                        </Grid>
                    </Box>
                ))}

                {/* Quick Stats */}
                <Paper sx={{ p: 3, mt: 4 }}>
                    <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                        {t('report_categories') || 'Hisobot kategoriyalari'}
                    </Typography>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" color="success.main" sx={{ fontWeight: 700 }}>
                                    {reportTypes.filter(r => r.category === 'financial_reports').length}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('financial_reports') || 'Moliyaviy hisobotlar'}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" color="primary.main" sx={{ fontWeight: 700 }}>
                                    {reportTypes.filter(r => r.category === 'operational_reports').length}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('operational_reports') || 'Operatsion hisobotlar'}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" color="warning.main" sx={{ fontWeight: 700 }}>
                                    {reportTypes.filter(r => r.category === 'medical_reports').length}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('medical_reports') || 'Tibbiy hisobotlar'}
                                </Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={6} md={3}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="h4" color="info.main" sx={{ fontWeight: 700 }}>
                                    {reportTypes.filter(r => r.category === 'management_reports').length}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {t('management_reports') || 'Boshqaruv hisobotlari'}
                                </Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </Paper>
            </Box>
        </ModernLayout>
    );
}

