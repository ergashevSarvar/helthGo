// src/pages/PublicMedicalReport.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    CircularProgress,
    Divider,
} from '@mui/material';
import { useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import api from '../api/axios';
import logoImage from '../assets/logo_main.png';

export default function PublicMedicalReport() {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [report, setReport] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/api/medical-report/public/${id}`);
                if (response.data.resultCode === 0) {
                    setReport(response.data.data);
                } else {
                    setError(response.data.resultNote || 'Xulosa topilmadi');
                }
            } catch (err) {
                console.error('Error fetching report:', err);
                setError('Xulosa yuklanishda xatolik');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchReport();
        }
    }, [id]);

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (e) {
            return 'N/A';
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return `${date.toLocaleDateString('ru-RU')} ${date.toLocaleTimeString('ru-RU', {
                hour: '2-digit',
                minute: '2-digit'
            })}`;
        } catch (e) {
            return 'N/A';
        }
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
                flexDirection: 'column',
                justifyContent: 'center', 
                alignItems: 'center', 
                minHeight: '100vh',
                backgroundColor: '#f5f5f5',
                p: 3
            }}>
                <Box
                    component="img"
                    src={logoImage}
                    alt="Hadicha Medical Logo"
                    sx={{ width: 100, height: 100, mb: 3 }}
                />
                <Typography variant="h5" color="error" gutterBottom>
                    {error}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Iltimos, QR kodni qayta skanerlang yoki ma'lumotlar to'g'riligini tekshiring.
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ 
            minHeight: '100vh', 
            backgroundColor: '#f5f5f5',
            py: 3,
            px: 2
        }}>
            <Paper 
                elevation={3}
                sx={{
                    p: { xs: 3, md: 5 },
                    backgroundColor: '#fff',
                    borderRadius: '8px',
                    maxWidth: '210mm',
                    margin: '0 auto',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    fontFamily: 'Times New Roman, serif',
                }}
            >
                {/* Header Section */}
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    mb: 2,
                    pb: 2,
                    borderBottom: '1px solid #e0e0e0',
                    flexWrap: 'wrap',
                    gap: 2
                }}>
                    {/* Left - Address and Phone */}
                    <Box sx={{ flex: 1, minWidth: 200 }}>
                        <Typography sx={{ 
                            fontSize: '13px', 
                            fontStyle: 'italic',
                            color: '#195569',
                            fontWeight: 700,
                            lineHeight: 1.6
                        }}>
                            Адрес: г.Ташкент
                        </Typography>
                        <Typography sx={{ 
                            fontSize: '13px', 
                            fontStyle: 'italic',
                            color: '#195569',
                            fontWeight: 700,
                            lineHeight: 1.6
                        }}>
                            Учтепинский район,
                        </Typography>
                        <Typography sx={{ 
                            fontSize: '13px', 
                            fontStyle: 'italic',
                            color: '#195569',
                            fontWeight: 700,
                            lineHeight: 1.6
                        }}>
                            ул.Ковунчи, 31 квартал.
                        </Typography>
                        <Typography sx={{ 
                            fontSize: '13px', 
                            fontStyle: 'italic',
                            color: '#195569',
                            fontWeight: 700,
                            lineHeight: 1.6,
                            mt: 0.5
                        }}>
                            Телефоны : (55)506 03 03
                        </Typography>
                        <Typography sx={{ 
                            fontSize: '13px', 
                            fontStyle: 'italic',
                            color: '#195569',
                            fontWeight: 700,
                            lineHeight: 1.6
                        }}>
                            (99)050 03 03 (55)510 03 03
                        </Typography>
                    </Box>

                    {/* Center - Logo */}
                    <Box sx={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center',
                        flex: 1,
                        px: 2
                    }}>
                        <Box
                            component="img"
                            src={logoImage}
                            alt="Hadicha Medical Logo"
                            sx={{
                                width: { xs: 100, md: 140 },
                                height: { xs: 100, md: 140 },
                                objectFit: 'contain',
                            }}
                        />
                    </Box>

                    {/* Right - QR Code */}
                    <Box sx={{ 
                        flex: 1,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                        minWidth: 120
                    }}>
                        <Box sx={{
                            p: 1.5,
                            borderRadius: '16px',
                            background: 'linear-gradient(145deg, #e6f4f7 0%, #d0eef3 50%, #b8e8ef 100%)',
                            boxShadow: '0 4px 16px rgba(25, 85, 105, 0.2)',
                            border: '2px solid #5ec5d4',
                        }}>
                            <QRCodeSVG
                                value={`https://mctac.uz/xulosa/${id}`}
                                size={80}
                                bgColor="transparent"
                                fgColor="#195569"
                                level="M"
                                includeMargin={false}
                                imageSettings={{
                                    src: logoImage,
                                    height: 20,
                                    width: 20,
                                    excavate: true,
                                }}
                            />
                        </Box>
                    </Box>
                </Box>

                {/* Date and Time */}
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                    <Typography sx={{ fontSize: '12px', color: '#333' }}>
                        {formatDateTime(report?.insTime)}
                    </Typography>
                </Box>

                <Divider sx={{ mb: 2 }} />

                {/* Patient Information */}
                <Box sx={{ mb: 2 }}>
                    <Typography sx={{ fontSize: '12px', mb: 1 }}>
                        Код пациента: {id}
                    </Typography>
                </Box>

                {/* Content Sections */}
                {report?.complaints && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Жалобы:</strong> {report.complaints}
                        </Typography>
                    </Box>
                )}

                {report?.diagnosis && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Диагнозы:</strong> {report.diagnosis}
                        </Typography>
                    </Box>
                )}

                {report?.anamnesisMorbi && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Anamnesis Morbi:</strong> {report.anamnesisMorbi}
                        </Typography>
                    </Box>
                )}

                {report?.anamnesisVitae && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Anamnesis Vitae:</strong> {report.anamnesisVitae}
                        </Typography>
                    </Box>
                )}

                {report?.statusPraesensObjectivus && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Status Praesens Objectivus:</strong> {report.statusPraesensObjectivus}
                        </Typography>
                    </Box>
                )}

                {report?.statusLocalis && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Status Localis:</strong> {report.statusLocalis}
                        </Typography>
                    </Box>
                )}

                {report?.examination && (
                    <Box sx={{ mb: 2 }}>
                        <Typography sx={{ fontSize: '12px', fontWeight: 'bold', mb: 0.5 }}>
                            Ko'rik:
                        </Typography>
                        <Box 
                            sx={{ 
                                fontSize: '12px',
                                lineHeight: 1.6,
                                '& p': { margin: 0, marginBottom: '4px' },
                                '& ul, & ol': { marginLeft: '20px', marginBottom: '4px' }
                            }}
                            dangerouslySetInnerHTML={{ __html: report.examination }}
                        />
                    </Box>
                )}

                {report?.recommendation && (
                    <Box sx={{ mb: 3 }}>
                        <Typography sx={{ fontSize: '12px', fontWeight: 'bold', mb: 1 }}>
                            Рекомендации:
                        </Typography>
                        <Box 
                            sx={{ 
                                fontSize: '12px',
                                lineHeight: 1.8,
                                '& p': { margin: 0, marginBottom: '4px' },
                                '& ul, & ol': { marginLeft: '20px', marginBottom: '4px' },
                                '& li': { marginBottom: '4px' }
                            }}
                            dangerouslySetInnerHTML={{ __html: report.recommendation }}
                        />
                    </Box>
                )}

                {/* Footer */}
                <Box sx={{ 
                    mt: 4,
                    pt: 3,
                    borderTop: '1px solid #e0e0e0',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: 2
                }}>
                    <Box>
                        <Typography sx={{ fontSize: '12px' }}>
                            <strong>Дата:</strong> {formatDateTime(report?.insTime)}
                        </Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                        <Typography sx={{ fontSize: '11px', color: '#666' }}>
                            Hadicha Medical
                        </Typography>
                    </Box>
                </Box>
            </Paper>

            {/* Footer branding */}
            <Box sx={{ textAlign: 'center', mt: 3 }}>
                <Typography variant="body2" color="text.secondary">
                    © {new Date().getFullYear()} Hadicha Medical
                </Typography>
            </Box>
        </Box>
    );
}

