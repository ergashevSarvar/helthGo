// src/components/BarcodeScanner.jsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    Button, 
    Box, 
    Typography 
} from '@mui/material';
import { 
    Description as DescriptionIcon,
    Print as PrintIcon 
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import logoImage from '../assets/logo_main.png';

/**
 * Global Barcode Scanner Component
 * Listens to NT-2050 barcode scanner keyboard input
 * Automatically processes booking QR codes
 */
export default function BarcodeScanner() {
    const { t, i18n } = useTranslation();
    const [checkDialogOpen, setCheckDialogOpen] = useState(false);
    const [checkBooking, setCheckBooking] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    
    // Barcode scanner buffer
    const scanBuffer = useRef('');
    const scanTimeout = useRef(null);
    const successAudioRef = useRef(null);

    // Process scanned booking ID
    const processBookingId = useCallback(async (bookingId) => {
        if (isProcessing) {
            console.log('Already processing a booking, skipping...');
            return;
        }

        console.log('=== BARCODE SCANNER: Processing Booking ID ===');
        console.log('Booking ID:', bookingId);

        setIsProcessing(true);

        try {
            // 🔊 SUCCESS SOUND
            if (successAudioRef.current) {
                successAudioRef.current.currentTime = 0;
                successAudioRef.current.play().catch(() => {});
            }

            // 1️⃣ Mark booking as used (status=2)
            const response = await api.post('/api/booking/markAsUsed', {
                id: bookingId
            });

            const data = response.data?.data;
            if (!data) {
                toast.error('Ushbu buyurtma tizimda topilmadi', {
                    position: 'top-right',
                    autoClose: 3000,
                });
                return;
            }

            // 2️⃣ Success notification
            toast.success('Buyurtma yetib keldi maqomiga o\'tkazildi', {
                position: 'top-right',
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
            });

            // 3️⃣ Open check dialog with booking data
            setCheckBooking(data);
            setCheckDialogOpen(true);

        } catch (err) {
            console.error('Error processing booking:', err);
            toast.error(err.response?.data?.resultNote || 'Xatolik yuz berdi', {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setIsProcessing(false);
        }
    }, [isProcessing]);

    // Global keyboard event listener for barcode scanner
    useEffect(() => {
        const handleKeyDown = (event) => {
            // Ignore if user is typing in an input/textarea
            const activeElement = document.activeElement;
            if (
                activeElement.tagName === 'INPUT' ||
                activeElement.tagName === 'TEXTAREA' ||
                activeElement.isContentEditable
            ) {
                return;
            }

            // Clear previous timeout
            if (scanTimeout.current) {
                clearTimeout(scanTimeout.current);
            }

            // Handle Enter key (scanner sends Enter after barcode)
            if (event.key === 'Enter') {
                event.preventDefault();
                const scannedValue = scanBuffer.current.trim();
                
                if (scannedValue.length > 0) {
                    console.log('=== BARCODE SCANNED ===');
                    console.log('Value:', scannedValue);
                    
                    // Process as booking ID
                    processBookingId(scannedValue);
                }
                
                // Clear buffer
                scanBuffer.current = '';
                return;
            }

            // Accumulate characters (ignore special keys)
            if (event.key.length === 1) {
                scanBuffer.current += event.key;
                
                // Auto-clear buffer after 100ms of inactivity (scanner is fast)
                scanTimeout.current = setTimeout(() => {
                    scanBuffer.current = '';
                }, 100);
            }
        };

        // Add event listener
        window.addEventListener('keydown', handleKeyDown);

        // Cleanup
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            if (scanTimeout.current) {
                clearTimeout(scanTimeout.current);
            }
        };
    }, [processBookingId]);

    const handleCheckDialogClose = () => {
        setCheckDialogOpen(false);
        setCheckBooking(null);
    };

    const handlePrintCheck = () => {
        window.print();
    };

    // Helper functions for check dialog
    const getPatientFullName = () => {
        if (!checkBooking || !checkBooking.patient) return "Noma'lum";
        const patient = checkBooking.patient;
        return [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ') || "Noma'lum";
    };

    const getDoctorFullName = () => {
        if (!checkBooking || !checkBooking.doctor) return "Noma'lum";
        const doctor = checkBooking.doctor;
        return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || "Noma'lum";
    };

    const getLowCategoryName = () => {
        if (!checkBooking || !checkBooking.categories?.lowCategory) return "Noma'lum xizmat";
        const lowCategory = checkBooking.categories.lowCategory;
        return i18n.language === 'ru' 
            ? (lowCategory.nameRu || lowCategory.nameUz || "Noma'lum xizmat")
            : (lowCategory.nameUz || lowCategory.nameRu || "Noma'lum xizmat");
    };

    return (
        <>
            {/* Check/Receipt Dialog */}
            <Dialog
                open={checkDialogOpen}
                onClose={handleCheckDialogClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { 
                        borderRadius: '16px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                <DialogTitle sx={{ 
                    pb: 1,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    borderRadius: '16px 16px 0 0',
                    flexShrink: 0
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ 
                            bgcolor: 'rgba(255,255,255,0.2)', 
                            borderRadius: '50%', 
                            p: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <DescriptionIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            СЧЁТ / Чек
                        </Typography>
                    </Box>
                </DialogTitle>
                
                <DialogContent sx={{ pt: 3, pb: 2 }}>
                    {checkBooking && (
                        <Box 
                            id="check-content"
                            sx={{
                                width: '100%',
                                maxWidth: '400px',
                                margin: '0 auto',
                                fontFamily: 'monospace',
                                fontSize: '14px',
                                lineHeight: '1.4',
                                '@media print': {
                                    maxWidth: '100%',
                                    margin: 0,
                                    fontSize: '11px !important',
                                    lineHeight: '1.3 !important',
                                }
                            }}
                        >
                            {/* Header with Date/Time */}
                            <Box sx={{ textAlign: 'left', mb: 2, fontSize: '12px' }}>
                                {(() => {
                                    const now = new Date();
                                    const date = now.toLocaleDateString('ru-RU', { 
                                        day: '2-digit', 
                                        month: '2-digit', 
                                        year: 'numeric' 
                                    });
                                    const time = now.toLocaleTimeString('ru-RU', { 
                                        hour: '2-digit', 
                                        minute: '2-digit' 
                                    });
                                    return `${date}, ${time}`;
                                })()}
                            </Box>

                            {/* Logo */}
                            <Box sx={{ textAlign: 'center', mb: 2 }}>
                                <Box
                                    component="img"
                                    src={logoImage}
                                    alt="Logo"
                                    sx={{
                                        maxWidth: '120px',
                                        height: 'auto',
                                        '@media print': {
                                            maxWidth: '35mm !important',
                                            width: '35mm !important',
                                            height: 'auto !important',
                                        }
                                    }}
                                />
                            </Box>

                            {/* Clinic Information */}
                            <Box sx={{ textAlign: 'center', mb: 2, fontSize: '13px' }}>
                                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                                    Манзил: Яшнабад тумани, Андижон 1-тор 33/2
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5, fontWeight: 'bold' }}>
                                    Саодат тиш клиникаси ва паспорт столы
                                </Typography>
                                <Typography variant="body2">
                                    Тел: +998(95)870-57-33
                                </Typography>
                            </Box>

                            {/* Separator */}
                            <Box sx={{ borderTop: '1px dashed #000', my: 2 }} />

                            {/* Receipt Title */}
                            <Typography 
                                variant="h6" 
                                sx={{ 
                                    textAlign: 'center', 
                                    fontWeight: 'bold', 
                                    mb: 2,
                                    fontSize: '16px'
                                }}
                            >
                                СЧЁТ
                            </Typography>

                            {/* Patient Information */}
                            <Box sx={{ mb: 2 }}>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    Пациент: {getPatientFullName()}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    ФИО: {getPatientFullName()}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    {(() => {
                                        const startTime = checkBooking.startTime 
                                            ? new Date(checkBooking.startTime) 
                                            : null;
                                        if (startTime && !isNaN(startTime)) {
                                            return `Дата приёма: ${startTime.toLocaleDateString('ru-RU', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric'
                                            })}`;
                                        }
                                        return 'Дата приёма: - - -';
                                    })()}
                                </Typography>
                                <Typography variant="body2" sx={{ mb: 0.5 }}>
                                    Доктор: {getDoctorFullName()}
                                </Typography>
                            </Box>

                            {/* Separator */}
                            <Box sx={{ borderTop: '1px dashed #000', my: 2 }} />

                            {/* Service Table Header */}
                            <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                mb: 1,
                                fontWeight: 'bold',
                                fontSize: '13px'
                            }}>
                                <Typography variant="body2" sx={{ width: '30px' }}>№</Typography>
                                <Typography variant="body2" sx={{ flex: 1, textAlign: 'left', ml: 1 }}>Услуга</Typography>
                                <Typography variant="body2" sx={{ width: '100px', textAlign: 'right' }}>Цена</Typography>
                            </Box>

                            {/* Service Item */}
                            <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                mb: 1,
                                fontSize: '13px',
                                '@media print': {
                                    display: 'flex !important',
                                    visibility: 'visible !important',
                                }
                            }}>
                                <Typography variant="body2" sx={{ 
                                    width: '30px',
                                    '@media print': {
                                        visibility: 'visible !important',
                                        display: 'block !important',
                                    }
                                }}>1</Typography>
                                <Typography variant="body2" sx={{ 
                                    flex: 1, 
                                    textAlign: 'left', 
                                    ml: 1,
                                    '@media print': {
                                        visibility: 'visible !important',
                                        display: 'block !important',
                                    }
                                }}>
                                    {getLowCategoryName()}
                                </Typography>
                                <Typography variant="body2" sx={{ 
                                    width: '100px', 
                                    textAlign: 'right',
                                    '@media print': {
                                        visibility: 'visible !important',
                                        display: 'block !important',
                                    }
                                }}>
                                    {checkBooking.price ? checkBooking.price.toLocaleString() : '0'}
                                </Typography>
                            </Box>

                            {/* Separator */}
                            <Box sx={{ borderTop: '1px dashed #000', my: 2 }} />

                            {/* Total */}
                            <Box sx={{ 
                                display: 'flex', 
                                justifyContent: 'space-between',
                                fontWeight: 'bold',
                                fontSize: '14px'
                            }}>
                                <Typography variant="body2">ИТОГО:</Typography>
                                <Typography variant="body2">
                                    {checkBooking.price ? checkBooking.price.toLocaleString() : '0'} сум
                                </Typography>
                            </Box>
                        </Box>
                    )}
                </DialogContent>
                
                <DialogActions sx={{ p: 3, pt: 2, flexShrink: 0, gap: 2 }}>
                    <Button
                        onClick={handleCheckDialogClose}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                        }}
                    >
                        {t('close')}
                    </Button>
                    <Button
                        onClick={handlePrintCheck}
                        variant="contained"
                        startIcon={<PrintIcon />}
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        }}
                    >
                        Печать / Печат
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Success Audio */}
            <audio ref={successAudioRef} src="/sounds/check.mp3" preload="auto" />
        </>
    );
}

