// src/pages/PublicMedicalReport.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Paper,
    Typography,
    CircularProgress,
    Divider,
    Button
} from '@mui/material';
import { QRCodeSVG } from 'qrcode.react';
import logoImage from '../assets/logo_main.png';
import api from '../api/axios';

export default function PublicMedicalReport() {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [reportData, setReportData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchReportData();
    }, [id]);

    const fetchReportData = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/medical-report/pdf/${id}`);
            console.log('Report data:', response.data);
            setReportData(response.data);
        } catch (error) {
            console.error('Error fetching report:', error);
            setError(error.response?.data?.error || 'Xulosa topilmadi');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) {
        return (
            <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                minHeight: '100vh',
                backgroundColor: '#f5f5f5'
            }}>
                <CircularProgress size={60} />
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
                backgroundColor: '#f5f5f5',
                p: 3
            }}>
                <Paper sx={{ p: 4, maxWidth: 500, textAlign: 'center' }}>
                    <Typography variant="h5" color="error" gutterBottom>
                        Xatolik
                    </Typography>
                    <Typography variant="body1">
                        {error}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ 
            minHeight: '100vh',
            backgroundColor: '#f5f5f5',
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
        }}>
            {/* Print tugmasi - faqat ekranda ko'rinadi */}
            <Box sx={{ 
                mb: 2, 
                '@media print': { display: 'none' }
            }}>
                <Button 
                    variant="contained" 
                    onClick={handlePrint}
                    sx={{
                        background: 'linear-gradient(135deg, #195569 0%, #0891b2 100%)',
                        '&:hover': {
                            background: 'linear-gradient(135deg, #0f3d4d 0%, #0e7490 100%)',
                        }
                    }}
                >
                    📄 Print / PDF
                </Button>
            </Box>

            {/* A4 qog'oz */}
            <Paper 
                elevation={3}
                sx={{
                    p: 5,
                    backgroundColor: '#fff',
                    width: '210mm',
                    minHeight: '297mm',
                    fontFamily: 'Times New Roman, serif',
                    '@media print': {
                        boxShadow: 'none',
                        margin: 0,
                        padding: '20mm',
                    }
                }}
            >
                {/* Header */}
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    mb: 2,
                    pb: 2,
                    borderBottom: '1px solid #e0e0e0',
                }}>
                    {/* Left - Address */}
                    <Box sx={{ flex: 1 }}>
                        <Typography sx={{ fontSize: '13px', fontStyle: 'italic', color: '#195569', fontWeight: 700, lineHeight: 1.6 }}>
                            Адрес: г.Ташкент
                        </Typography>
                        <Typography sx={{ fontSize: '13px', fontStyle: 'italic', color: '#195569', fontWeight: 700, lineHeight: 1.6 }}>
                            Учтепинский район,
                        </Typography>
                        <Typography sx={{ fontSize: '13px', fontStyle: 'italic', color: '#195569', fontWeight: 700, lineHeight: 1.6 }}>
                            ул.Ковунчи, 31 квартал.
                        </Typography>
                        <Typography sx={{ fontSize: '13px', fontStyle: 'italic', color: '#195569', fontWeight: 700, lineHeight: 1.6, mt: 0.5 }}>
                            Телефоны : (55)506 03 03
                        </Typography>
                        <Typography sx={{ fontSize: '13px', fontStyle: 'italic', color: '#195569', fontWeight: 700, lineHeight: 1.6 }}>
                            (99)050 03 03 (55)510 03 03
                        </Typography>
                    </Box>

                    {/* Center - Logo */}
                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', px: 2 }}>
                        <Box
                            component="img"
                            src={logoImage}
                            alt="Hadicha Medical Logo"
                            sx={{ width: 140, height: 140, objectFit: 'contain' }}
                        />
                    </Box>

                    {/* Right - QR Code */}
                    <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                        <Box sx={{
                            p: 1.5,
                            borderRadius: '16px',
                            background: 'linear-gradient(145deg, #e6f4f7 0%, #d0eef3 50%, #b8e8ef 100%)',
                            boxShadow: '0 4px 16px rgba(25, 85, 105, 0.2)',
                            border: '2px solid #5ec5d4',
                        }}>
                            <QRCodeSVG
                                value={window.location.href}
                                size={100}
                                bgColor="transparent"
                                fgColor="#195569"
                                level="H"
                                imageSettings={{
                                    src: logoImage,
                                    height: 30,
                                    width: 30,
                                    excavate: true,
                                }}
                            />
                        </Box>
                    </Box>
                </Box>

                {/* Title */}
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                    <Typography sx={{ fontSize: '14px', fontWeight: 'bold', color: '#1a5f7a' }}>
                        Медицинская Консультация
                    </Typography>
                    <Typography sx={{ fontSize: '12px', color: '#333' }}>
                        {reportData?.createdAt ? new Date(reportData.createdAt).toLocaleString('ru-RU') : ''}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

                {/* Patient Info */}
                <Box sx={{ mb: 2 }}>
                    <Typography sx={{ fontSize: '12px', mb: 1 }}>
                        Код пациента: {reportData?.id?.substring(0, 12) || 'N/A'}
                    </Typography>
                </Box>

                {/* Content */}
                {reportData?.complaints && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Жалобы:</strong> {reportData.complaints}
                        </Typography>
                    </Box>
                )}

                {reportData?.diagnosis && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Диагнозы:</strong> {reportData.diagnosis}
                        </Typography>
                    </Box>
                )}

                {reportData?.anamnesisMorbi && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Anamnesis Morbi:</strong> {reportData.anamnesisMorbi}
                        </Typography>
                    </Box>
                )}

                {reportData?.anamnesisVitae && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Anamnesis Vitae:</strong> {reportData.anamnesisVitae}
                        </Typography>
                    </Box>
                )}

                {reportData?.statusPraesensObjectivus && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Status Praesens Objectivus:</strong> {reportData.statusPraesensObjectivus}
                        </Typography>
                    </Box>
                )}

                {reportData?.statusLocalis && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Status Localis:</strong> {reportData.statusLocalis}
                        </Typography>
                    </Box>
                )}

                {reportData?.examination && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px', fontWeight: 'bold', mb: 0.5 }}>
                            Ko'rik:
                        </Typography>
                        <Box 
                            sx={{ fontSize: '12px', lineHeight: 1.6 }}
                            dangerouslySetInnerHTML={{ __html: reportData.examination }}
                        />
                    </Box>
                )}

                {reportData?.recommendation && (
                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{ fontSize: '12px', fontWeight: 'bold', mb: 1 }}>
                            Рекомендации:
                        </Typography>
                        <Box 
                            sx={{ fontSize: '12px', lineHeight: 1.8 }}
                            dangerouslySetInnerHTML={{ __html: reportData.recommendation }}
                        />
                    </Box>
                )}

                {/* Footer */}
                <Box sx={{ 
                    mt: 'auto',
                    pt: 3,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end'
                }}>
                    <Box>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Дата:</strong> {reportData?.createdAt ? new Date(reportData.createdAt).toLocaleDateString('ru-RU') : ''}
                        </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Врач:</strong> _________________
                        </Typography>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
}
