// src/pages/PublicMedicalReport.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Paper,
    Typography,
    CircularProgress,
    Divider,
    Button,
    Container,
    useTheme as useMuiTheme,
    useMediaQuery
} from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from 'react-i18next';
import logoImage from '../assets/logo_main.png';
import api from '../api/axios';
import { companyDetailsAPI } from '../api/companyDetails';

export default function PublicMedicalReport() {
    const { id } = useParams();
    const { t, i18n } = useTranslation();
    const muiTheme = useMuiTheme();
    const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));

    const [loading, setLoading] = useState(true);
    const [reportData, setReportData] = useState(null);
    const [companyDetails, setCompanyDetails] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [reportRes, companyRes] = await Promise.all([
                api.get(`/api/medical-report/pdf/${id}`),
                companyDetailsAPI.get()
            ]);

            setReportData(reportRes.data);
            if (companyRes.data && companyRes.data.resultCode === 0) {
                setCompanyDetails(companyRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.response?.data?.error || 'Xulosa topilmadi');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('uz-UZ', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            });
        } catch (e) {
            return dateString;
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '—';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('uz-UZ', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return dateString;
        }
    };

    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                backgroundColor: '#f8fafc'
            }}>
                <CircularProgress size={60} thickness={4} sx={{ color: '#195569' }} />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                backgroundColor: '#f8fafc',
                p: 3
            }}>
                <Paper sx={{ p: 5, maxWidth: 500, textAlign: 'center', borderRadius: 4, boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
                    <Typography variant="h5" color="error" gutterBottom sx={{ fontWeight: 700 }}>
                        {t('error_occurred') || 'Xatolik'}
                    </Typography>
                    <Typography variant="body1" sx={{ color: 'text.secondary', mb: 3 }}>
                        {error}
                    </Typography>
                    <Button variant="contained" onClick={() => window.location.reload()} sx={{ borderRadius: 2, background: '#195569' }}>
                        {t('refresh_data') || 'Yangilash'}
                    </Button>
                </Paper>
            </Box>
        );
    }

    return (
        <Container maxWidth={false} disableGutters sx={{
            minHeight: '100vh',
            backgroundColor: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pt: { xs: 2, md: 4 },
            pb: { xs: 4, md: 8 },
            px: { xs: 1, sm: 2 }
        }}>
            {/* Control Bar */}
            <Box sx={{
                width: '100%',
                maxWidth: '210mm',
                display: 'flex',
                justifyContent: 'center',
                mb: 3,
                '@media print': { display: 'none' }
            }}>
                <Button
                    variant="contained"
                    onClick={handlePrint}
                    startIcon={<span style={{ fontSize: '20px' }}>📄</span>}
                    sx={{
                        px: 4,
                        py: 1.5,
                        borderRadius: '12px',
                        textTransform: 'none',
                        fontWeight: 700,
                        fontSize: '16px',
                        boxShadow: '0 4px 12px rgba(25, 85, 105, 0.2)',
                        background: 'linear-gradient(135deg, #195569 0%, #0891b2 100%)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            transform: 'translateY(-2px)',
                            boxShadow: '0 6px 16px rgba(25, 85, 105, 0.3)',
                            background: 'linear-gradient(135deg, #0f3d4d 0%, #0e7490 100%)',
                        }
                    }}
                >
                    {t('print')} / PDF
                </Button>
            </Box>

            {/* A4 Paper */}
            <Paper
                elevation={4}
                sx={{
                    p: { xs: 3, sm: 5, md: '20mm' },
                    backgroundColor: '#ffffff',
                    width: '100%',
                    maxWidth: '210mm',
                    minHeight: { xs: 'auto', md: '297mm' },
                    fontFamily: '"Times New Roman", serif',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: { xs: 2, md: 0 },
                    '@media print': {
                        boxShadow: 'none',
                        margin: 0,
                        p: '15mm',
                        borderRadius: 0,
                        width: '210mm',
                        minHeight: '297mm',
                    }
                }}
            >
                {/* Header */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between',
                    alignItems: { xs: 'center', sm: 'flex-start' },
                    textAlign: { xs: 'center', sm: 'left' },
                    mb: 4,
                    pb: 3,
                    borderBottom: '2px solid #f0f4f8',
                    gap: { xs: 3, sm: 2 }
                }}>
                    {/* Left - Clinic Info */}
                    <Box sx={{ flex: 1, order: { xs: 2, sm: 1 } }}>
                        <Typography sx={{ fontSize: '14px', color: '#195569', fontWeight: 700, lineHeight: 1.6 }}>
                            {companyDetails?.address || 'Тошкент шаҳри'}
                        </Typography>
                        {(companyDetails?.phone1 || companyDetails?.phone2) && (
                            <Typography sx={{ fontSize: '14px', color: '#195569', fontWeight: 700, lineHeight: 1.6, mt: 0.5 }}>
                                тел: {[companyDetails.phone1, companyDetails.phone2].filter(Boolean).join(', ')}
                            </Typography>
                        )}
                    </Box>

                    {/* Center - Logo */}
                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', order: { xs: 1, sm: 2 } }}>
                        <Box
                            component="img"
                            src={logoImage}
                            alt="Clinic Logo"
                            sx={{ width: { xs: 100, sm: 140 }, height: { xs: 100, sm: 140 }, objectFit: 'contain' }}
                        />
                    </Box>

                    {/* Right - QR Code */}
                    <Box sx={{ flex: 1, display: 'flex', justifyContent: { xs: 'center', sm: 'flex-end' }, order: { xs: 3, sm: 3 } }}>
                        <Box sx={{
                            p: 1.5,
                            borderRadius: '16px',
                            background: 'linear-gradient(145deg, #e6f4f7 0%, #d0eef3 50%, #b8e8ef 100%)',
                            boxShadow: '0 4px 16px rgba(25, 85, 105, 0.1)',
                            border: '2px solid #5ec5d4',
                        }}>
                            <QRCodeSVG
                                value={window.location.href}
                                size={isMobile ? 80 : 100}
                                bgColor="transparent"
                                fgColor="#195569"
                                level="H"
                                imageSettings={{
                                    src: logoImage,
                                    height: 25,
                                    width: 25,
                                    excavate: true,
                                }}
                            />
                        </Box>
                    </Box>
                </Box>

                {/* Patient & Booking Details Section */}
                <Box
                    sx={{
                        mb: 4,
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'space-between',
                        gap: { xs: 2, sm: 4 },
                        backgroundColor: '#f8fafc',
                        p: 3,
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0'
                    }}
                >
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1 }}>
                        <Typography sx={{ fontSize: '14px' }}>
                            <strong style={{ color: '#195569' }}>{t('report_patient') || 'Бемор'}:</strong>
                            <span style={{ marginLeft: '8px' }}>{reportData?.patientFullName || '—'}</span>
                        </Typography>
                        <Typography sx={{ fontSize: '14px' }}>
                            <strong style={{ color: '#195569' }}>{t('report_service') || 'Хизмат'}:</strong>
                            <span style={{ marginLeft: '8px' }}>
                                {i18n.language === 'ru' ? reportData?.serviceNameRu : reportData?.serviceNameUz || reportData?.serviceNameRu || '—'}
                            </span>
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, flex: 1 }}>
                        <Typography sx={{ fontSize: '14px' }}>
                            <strong style={{ color: '#195569' }}>{t('report_phone') || 'Телефон'}:</strong>
                            <span style={{ marginLeft: '8px' }}>{reportData?.patientPhone || '—'}</span>
                        </Typography>
                        <Typography sx={{ fontSize: '14px' }}>
                            <strong style={{ color: '#195569' }}>{t('report_visit_date') || 'Ташриф санаси'}:</strong>
                            <span style={{ marginLeft: '8px' }}>{formatDate(reportData?.visitDate)}</span>
                        </Typography>
                    </Box>
                </Box>

                <Divider sx={{ mb: 4, opacity: 0.6 }} />

                {/* Medical Record Content */}
                {reportData?.content ? (
                    <Box
                        className="report-content"
                        sx={{
                            fontSize: '14px',
                            lineHeight: 1.8,
                            minHeight: '150mm',
                            textAlign: 'justify',
                            color: '#1e293b',
                            '& p': { mb: 2 },
                            '& .ql-align-center': { textAlign: 'center' },
                            '& .ql-align-right': { textAlign: 'right' },
                            '& .ql-align-justify': { textAlign: 'justify' },
                        }}
                        dangerouslySetInnerHTML={{ __html: reportData.content }}
                    />
                ) : (
                    <Box sx={{ py: 10, textAlign: 'center' }}>
                        <Typography sx={{ fontStyle: 'italic', color: 'text.disabled' }}>
                            {t('report_no_content') || 'Мазмун мавжуд эмас'}
                        </Typography>
                    </Box>
                )}

                {/* Footer Section */}
                <Box sx={{
                    mt: 6,
                    pt: 3,
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'flex-end' },
                    borderTop: '2px solid #f0f4f8',
                    gap: 3
                }}>
                    <Box>
                        <Typography sx={{ fontSize: '13px', color: 'text.secondary', fontWeight: 600 }}>
                            <strong>{t('report_time') || 'Вақт'}:</strong> {formatDateTime(reportData?.createdAt)}
                        </Typography>
                    </Box>
                    <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
                        <Typography sx={{ fontSize: '14px', color: '#195569', fontWeight: 700 }}>
                            <strong>{t('report_doctor') || 'Доктор'}:</strong> {reportData?.doctorFullName || '—'}
                        </Typography>
                        <Typography sx={{ fontSize: '12px', mt: 1, color: 'text.disabled', fontStyle: 'italic' }}>
                            М.Ў. _________________
                        </Typography>
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
}
