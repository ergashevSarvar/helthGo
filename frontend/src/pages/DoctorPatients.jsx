// src/pages/DoctorPatients.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    CircularProgress,
    Chip,
    TextField,
    InputAdornment,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Switch,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
    Button,
    Drawer,
    IconButton,
    Stepper,
    Step,
    StepLabel,
    StepButton,
    Divider,
    Grid,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Search as SearchIcon,
    People as PeopleIcon,
    Description as ReportIcon,
    Close as CloseIcon,
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import jsPDF from 'jspdf';
import QRCodeLib from 'qrcode';
import logoImage from '../assets/logo_main.png';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';

export default function DoctorPatients() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('doctor_patients');
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [paymentFilter, setPaymentFilter] = useState('all');
    const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [reportDrawerOpen, setReportDrawerOpen] = useState(false);
    const [reportBooking, setReportBooking] = useState(null);
    const [activeStep, setActiveStep] = useState(0);
    const [questionnaireData, setQuestionnaireData] = useState({
        complaints: '',
        anamnesisMorbi: '',
        anamnesisVitae: ''
    });
    const [examinationData, setExaminationData] = useState({
        statusPraesensObjectivus: '',
        statusLocalls: '',
        examination: ''
    });
    const [diagnosisData, setDiagnosisData] = useState('');
    const [recommendationData, setRecommendationData] = useState('');
    const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
    const { t, i18n } = useTranslation();

    // Generate QR code on mount
    useEffect(() => {
        const generateQRCode = async () => {
            try {
                const canvas = document.createElement('canvas');
                await QRCodeLib.toCanvas(canvas, 'https://t.me/mermaid_clinics_bot', {
                    width: 200,
                    margin: 1
                });
                setQrCodeDataUrl(canvas.toDataURL('image/png'));
            } catch (error) {
                console.error('Error generating QR code:', error);
            }
        };
        generateQRCode();
    }, []);

    useEffect(() => {
        setFavicon('/logo_main.png');
        
        // Get user data from localStorage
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

    useEffect(() => {
        if (userData?.id) {
            fetchBookings();
        }
    }, [userData]);

    useEffect(() => {
        filterBookings();
    }, [bookings, searchText, statusFilter, paymentFilter]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await api.post('/api/booking/getAllByDoctorIdEnhanced', {
                doctorId: userData.id,
            });

            if (response.data.resultCode === 0) {
                const bookingsData = response.data.data || [];
                setBookings(bookingsData);
            } else {
                console.error('Error fetching bookings:', response.data.resultNote);
                setBookings([]);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    const filterBookings = () => {
        let filtered = [...bookings];

        // Search filter
        if (searchText) {
            const searchLower = searchText.toLowerCase();
            filtered = filtered.filter(booking => {
                const patient = booking.patient || {};
                const patientName = [
                    patient.lastname || '',
                    patient.firstname || '',
                    patient.middlename || ''
                ].filter(Boolean).join(' ').toLowerCase();
                const patientPhone = (patient.phone || patient.phone1 || '').toLowerCase();
                const patientId = (booking.patientId || '').toLowerCase();
                
                return patientName.includes(searchLower) ||
                       patientPhone.includes(searchLower) ||
                       patientId.includes(searchLower);
            });
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(booking => booking.status === parseInt(statusFilter));
        }

        // Payment filter
        if (paymentFilter !== 'all') {
            filtered = filtered.filter(booking => booking.statusPayment === parseInt(paymentFilter));
        }

        setFilteredBookings(filtered);
    };

    const getPatientFullName = (booking) => {
        const patient = booking.patient;
        if (!patient) return 'Noma\'lum';
        const parts = [
            patient.lastname || '',
            patient.firstname || '',
            patient.middlename || ''
        ].filter(Boolean);
        return parts.join(' ') || 'Noma\'lum';
    };

    const getStatusText = (status) => {
        switch (status) {
            case 0: return t('booking_status_created');
            case 1: return t('booking_status_completed');
            case 2: return t('booking_status_cancelled');
            case 3: return t('booking_status_arrived');
            default: return 'Noma\'lum';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 0: return 'warning';
            case 1: return 'success';
            case 2: return 'error';
            case 3: return 'info';
            default: return 'default';
        }
    };

    const getPaymentStatusText = (statusPayment) => {
        switch (statusPayment) {
            case 0: return t('booking_payment_pending');
            case 1: return t('booking_payment_paid');
            default: return 'Noma\'lum';
        }
    };

    const getPaymentStatusColor = (statusPayment) => {
        return statusPayment === 1 ? 'success' : 'warning';
    };

    const getLowCategoryName = (booking) => {
        const lowCategory = booking.categories?.lowCategory;
        if (!lowCategory) return 'Noma\'lum';
        const isRu = i18n.language === 'ru';
        return isRu ? (lowCategory.nameRu || lowCategory.nameUz || 'Noma\'lum') : (lowCategory.nameUz || lowCategory.nameRu || 'Noma\'lum');
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('uz-UZ', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        } catch (e) {
            return '-';
        }
    };

    const formatDateTime = (dateString) => {
        if (!dateString) return '-';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('uz-UZ', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return '-';
        }
    };

    const columns = [
        {
            field: 'patientName',
            headerName: t('patient') || 'Bemor',
            width: 250,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {getPatientFullName(params.row)}
                    </Typography>
                );
            }
        },
        {
            field: 'patientPhone',
            headerName: t('phone') || 'Telefon',
            width: 150,
            renderCell: (params) => {
                const patient = params.row.patient || {};
                return (
                    <Typography variant="body2">
                        {patient.phone || patient.phone1 || '-'}
                    </Typography>
                );
            }
        },
        {
            field: 'service',
            headerName: t('service') || 'Xizmat',
            width: 200,
            renderCell: (params) => {
                return (
                    <Typography variant="body2">
                        {getLowCategoryName(params.row)}
                    </Typography>
                );
            }
        },
        {
            field: 'startTime',
            headerName: t('visit_date') || 'Tashrif sanasi',
            width: 150,
            renderCell: (params) => {
                return (
                    <Typography variant="body2">
                        {formatDate(params.row.startTime)}
                    </Typography>
                );
            }
        },
        {
            field: 'startTimeFull',
            headerName: t('visit_time') || 'Tashrif vaqti',
            width: 150,
            renderCell: (params) => {
                if (!params.row.startTime) return '-';
                try {
                    const date = new Date(params.row.startTime);
                    return date.toLocaleTimeString('uz-UZ', {
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                } catch (e) {
                    return '-';
                }
            }
        },
        {
            field: 'statusPayment',
            headerName: t('payment_status') || 'To\'lov holati',
            width: 150,
            renderCell: (params) => {
                return (
                    <Chip
                        label={getPaymentStatusText(params.row.statusPayment)}
                        color={getPaymentStatusColor(params.row.statusPayment)}
                        size="small"
                    />
                );
            }
        },
        {
            field: 'status',
            headerName: t('status') || 'Holat',
            width: 150,
            renderCell: (params) => {
                return (
                    <Chip
                        label={getStatusText(params.row.status)}
                        color={getStatusColor(params.row.status)}
                        size="small"
                    />
                );
            }
        },
        {
            field: 'price',
            headerName: t('price') || 'Narx',
            width: 120,
            renderCell: (params) => {
                return (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {params.row.price ? params.row.price.toLocaleString() : '0'} {t('sum') || 'sum'}
                    </Typography>
                );
            }
        },
        {
            field: 'insTime',
            headerName: t('created_date') || 'Yaratilgan sana',
            width: 150,
            renderCell: (params) => {
                return (
                    <Typography variant="body2">
                        {formatDate(params.row.insTime)}
                    </Typography>
                );
            }
        },
        {
            field: 'actions',
            headerName: t('actions') || 'Amallar',
            width: 200,
            sortable: false,
            renderCell: (params) => {
                const isArrived = params.row.status === 3;
                const canEdit = params.row.status === 0 || params.row.status === 3;
                
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <IconButton
                            size="small"
                            onClick={() => handleOpenReport(params.row)}
                            color="primary"
                            sx={{ 
                                '&:hover': { backgroundColor: 'primary.light', color: 'white' }
                            }}
                        >
                            <ReportIcon fontSize="small" />
                        </IconButton>
                        <Switch
                            checked={isArrived}
                            onChange={() => handleToggleArrival(params.row)}
                            size="small"
                            disabled={updatingStatus || !canEdit}
                        />
                    </Box>
                );
            }
        },
    ];

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    const handleToggleArrival = (booking) => {
        // If status is 3 (arrived), toggle to 0 without confirmation
        if (booking.status === 3) {
            toggleArrivalStatus(booking.id, false);
        } else {
            // If status is 0, show confirmation dialog
            setSelectedBooking(booking);
            setConfirmDialogOpen(true);
        }
    };

    const handleConfirmArrival = () => {
        if (selectedBooking) {
            toggleArrivalStatus(selectedBooking.id, true);
            setConfirmDialogOpen(false);
            setSelectedBooking(null);
        }
    };

    const handleCancelConfirm = () => {
        setConfirmDialogOpen(false);
        setSelectedBooking(null);
    };

    const toggleArrivalStatus = async (bookingId, showSuccessMessage = true) => {
        try {
            setUpdatingStatus(true);
            const response = await api.post('/api/booking/toggleArrivalStatus', {
                id: bookingId
            });

            if (response.data.resultCode === 0) {
                // Refresh bookings list
                await fetchBookings();
                
                if (showSuccessMessage) {
                    toast.success(t('patient_arrival_confirmed') || 'Bemor yetib kelganligi tasdiqlandi', {
                        position: 'top-right',
                        autoClose: 3000,
                    });
                }
            } else {
                toast.error(response.data.resultNote || t('error_occurred') || 'Xatolik yuz berdi', {
                    position: 'top-right',
                    autoClose: 3000,
                });
            }
        } catch (error) {
            console.error('Error toggling arrival status:', error);
            const errorMessage = error.response?.data?.resultNote || error.message || t('error_occurred') || 'Xatolik yuz berdi';
            toast.error(errorMessage, {
                position: 'top-right',
                autoClose: 3000,
            });
        } finally {
            setUpdatingStatus(false);
        }
    };

    const getPatientFullNameForDialog = (booking) => {
        const patient = booking?.patient;
        if (!patient) return 'Noma\'lum';
        const parts = [
            patient.lastname || '',
            patient.firstname || '',
            patient.middlename || ''
        ].filter(Boolean);
        return parts.join(' ') || 'Noma\'lum';
    };

    const handleOpenReport = (booking) => {
        // Check if patient has arrived (status = 3) - Switch unchecked means status !== 3
        if (booking.status !== 3) {
            const patientName = getPatientFullNameForDialog(booking);
            const message = `${patientName} ${t('patient_arrival_not_confirmed') || 'yetib kelganligi tasdiqlanmagan'}`;
            toast.error(message, {
                position: 'top-right',
                autoClose: 3000,
            });
            return;
        }
        
        // Status is 3 (arrived), open the report drawer
        setReportBooking(booking);
        setActiveStep(0);
        setReportDrawerOpen(true);
    };

    const handleCloseReport = () => {
        setReportDrawerOpen(false);
        setReportBooking(null);
        setActiveStep(0);
        // Reset form data
        setQuestionnaireData({
            complaints: '',
            anamnesisMorbi: '',
            anamnesisVitae: ''
        });
        setExaminationData({
            statusPraesensObjectivus: '',
            statusLocalls: '',
            examination: ''
        });
        setDiagnosisData('');
        setRecommendationData('');
    };

    const handleNextStep = () => {
        setActiveStep((prevStep) => prevStep + 1);
    };

    const handleBackStep = () => {
        setActiveStep((prevStep) => prevStep - 1);
    };

    // Helper function to get random sample data
    const getRandomSampleData = () => {
        const sampleComplaints = [
            "Головная боль, слабость, повышение температуры тела до 37.5°C. Боли в области поясницы.",
            "Боли в животе, тошнота, нарушение аппетита. Общая слабость.",
            "Кашель, насморк, боль в горле. Повышение температуры тела."
        ];
        
        const sampleAnamnesisMorbi = [
            "Заболевание началось 3 дня назад с появления головной боли. Самостоятельно принимал обезболивающие препараты без эффекта.",
            "Симптомы появились 5 дней назад. Обратился к врачу после ухудшения состояния.",
            "Заболевание началось остро, с повышения температуры. Лечился симптоматически."
        ];
        
        const sampleAnamnesisVitae = [
            "Хронические заболевания отрицает. Аллергические реакции отрицает. Операции отрицает.",
            "В анамнезе гипертоническая болезнь. Аллергия на пенициллин. Операции не переносил.",
            "Хронические заболевания: сахарный диабет 2 типа. Аллергии отрицает."
        ];
        
        const sampleStatusPraesens = [
            "Состояние удовлетворительное. Сознание ясное. Кожные покровы бледные, чистые. Периферические лимфоузлы не увеличены.",
            "Состояние средней тяжести. Сознание ясное. Кожные покровы обычной окраски. Дыхание везикулярное.",
            "Состояние удовлетворительное. Сознание ясное. Кожные покровы розовые, чистые."
        ];
        
        const sampleStatusLocalls = [
            "При осмотре: язык обложен белым налетом. Зев гиперемирован. Миндалины не увеличены.",
            "При осмотре: живот мягкий, безболезненный при пальпации. Печень не увеличена.",
            "При осмотре: в легких дыхание везикулярное, хрипов нет. Тоны сердца ясные."
        ];
        
        const sampleExamination = [
            "<p>При объективном осмотре: состояние удовлетворительное. Кожные покровы бледные. Дыхание везикулярное, хрипов нет. Тоны сердца ясные, ритмичные. Живот мягкий, безболезненный.</p>",
            "<p>Объективно: состояние средней тяжести. Кожные покровы обычной окраски. В легких дыхание жесткое, хрипов нет. Сердечные тоны приглушены.</p>"
        ];
        
        const sampleDiagnosis = [
            "Острый респираторный вирус. Острый фарингит.",
            "Острый гастрит. Функциональное расстройство желудка.",
            "Острый бронхит. Острая респираторная вирусная инфекция."
        ];
        
        const sampleRecommendation = [
            "<p><strong>Рекомендации:</strong></p><ul><li>Постельный режим на 3-5 дней</li><li>Обильное питье</li><li>Прием жаропонижающих препаратов при температуре выше 38°C</li><li>Повторный осмотр через 3 дня</li></ul>",
            "<p><strong>Лечение:</strong></p><ul><li>Диета: стол №1</li><li>Прием антацидных препаратов</li><li>Исключить острую, жирную пищу</li><li>Контрольный осмотр через неделю</li></ul>"
        ];
        
        return {
            complaints: sampleComplaints[Math.floor(Math.random() * sampleComplaints.length)],
            anamnesisMorbi: sampleAnamnesisMorbi[Math.floor(Math.random() * sampleAnamnesisMorbi.length)],
            anamnesisVitae: sampleAnamnesisVitae[Math.floor(Math.random() * sampleAnamnesisVitae.length)],
            statusPraesensObjectivus: sampleStatusPraesens[Math.floor(Math.random() * sampleStatusPraesens.length)],
            statusLocalls: sampleStatusLocalls[Math.floor(Math.random() * sampleStatusLocalls.length)],
            examination: sampleExamination[Math.floor(Math.random() * sampleExamination.length)],
            diagnosis: sampleDiagnosis[Math.floor(Math.random() * sampleDiagnosis.length)],
            recommendation: sampleRecommendation[Math.floor(Math.random() * sampleRecommendation.length)]
        };
    };

    const generatePDF = async () => {
        try {
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const margin = 15;
            const contentWidth = pageWidth - (margin * 2);

            // Helper function to add text with word wrap
            const addText = (text, x, y, maxWidth, fontSize = 10, fontStyle = 'normal') => {
                pdf.setFontSize(fontSize);
                pdf.setFont('helvetica', fontStyle);
                const lines = pdf.splitTextToSize(text, maxWidth);
                pdf.text(lines, x, y);
                return y + (lines.length * (fontSize * 0.4));
            };

            let yPos = margin;

            // Load logo image
            const loadImage = (src) => {
                return new Promise((resolve, reject) => {
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => resolve(img);
                    img.onerror = reject;
                    img.src = src;
                });
            };

            const img = await loadImage(logoImage);

            // Left side - Address and Phone
            pdf.setFontSize(9);
            pdf.setTextColor(50, 50, 50);
            pdf.text('Адрес: г. Ташкент, Учтепинский район,', margin, yPos);
            yPos += 5;
            pdf.text('ул. Ковунчи, 31 квартал', margin, yPos);
            yPos += 5;
            pdf.text('Телефоны:', margin, yPos);
            yPos += 5;
            pdf.text('(55)506 03 03', margin, yPos);
            yPos += 4;
            pdf.text('(99)050 03 03', margin, yPos);
            yPos += 4;
            pdf.text('(55)510 03 03', margin, yPos);

            // Center - Logo and Clinic Name
            const logoSize = 20;
            const logoX = (pageWidth - logoSize) / 2;
            const logoY = margin;
            
            pdf.addImage(img, 'PNG', logoX, logoY, logoSize, logoSize);
            
            yPos = logoY + logoSize + 5;
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(0, 51, 102);
            const clinicName = 'Hadicha Medical';
            const clinicNameWidth = pdf.getTextWidth(clinicName);
            pdf.text(clinicName, (pageWidth - clinicNameWidth) / 2, yPos);

            // Right side - QR Code
            const qrSize = 30;
            const qrX = pageWidth - margin - qrSize;
            const qrY = margin;

            // Generate QR code
            const qrText = 'https://t.me/mermaid_clinics_bot';
            const qrCanvas = document.createElement('canvas');
            await QRCodeLib.toCanvas(qrCanvas, qrText, {
                width: 200,
                margin: 1
            });
            
            const qrDataUrl = qrCanvas.toDataURL('image/png');
            pdf.addImage(qrDataUrl, 'PNG', qrX, qrY, qrSize, qrSize);

            // Patient Information
            yPos = margin + 40;
            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(0, 0, 0);

            const patient = reportBooking?.patient || {};
            const patientName = [
                patient.lastname || '',
                patient.firstname || '',
                patient.middlename || ''
            ].filter(Boolean).join(' ') || 'Noma\'lum';

            const patientCode = reportBooking?.patientId || 'N/A';
            const patientPhone = patient.phone || patient.phone1 || 'N/A';
            
            // Patient Code
            pdf.setFont('helvetica', 'bold');
            pdf.text(`Код пациента: ${patientCode}`, margin, yPos);
            yPos += 8;

            // Patient Name
            pdf.setFont('helvetica', 'normal');
            pdf.text(`1. Ф.И.О: ${patientName}`, margin, yPos);
            yPos += 6;

            // Date of Birth (if available)
            if (patient.birthday) {
                const birthDate = new Date(patient.birthday);
                const formattedBirthday = birthDate.toLocaleDateString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });
                pdf.text(`2. Дата рождения: ${formattedBirthday}`, margin, yPos);
                yPos += 6;
            }

            // Phone
            pdf.text(`3. Телефон: ${patientPhone}`, margin, yPos);
            yPos += 10;

            // Diagnosis Section
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(12);
            pdf.text('Диагноз:', margin, yPos);
            yPos += 8;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10);
            const diagnosisText = diagnosisData || 'Диагноз не указан';
            const diagnosisLines = pdf.splitTextToSize(diagnosisText, contentWidth);
            diagnosisLines.forEach(line => {
                pdf.text(line, margin, yPos);
                yPos += 5;
            });

            yPos += 5;

            // Date and Doctor Signature
            const currentDate = new Date();
            const formattedDate = currentDate.toLocaleDateString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            yPos = pageHeight - 30;
            pdf.setFontSize(10);
            pdf.text(`Дата: ${formattedDate}`, margin, yPos);
            yPos += 8;

            // Doctor signature line
            pdf.text('Врач: _________________', margin, yPos);
            yPos += 5;
            
            const doctorName = userData ? [
                userData.lastname || '',
                userData.firstname || '',
                userData.middlename || ''
            ].filter(Boolean).join(' ') : '';

            if (doctorName) {
                pdf.text(doctorName, margin + 30, yPos - 5);
            }

            // Save PDF
            const fileName = `Tashxis_${patientName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
            pdf.save(fileName);

            toast.success(t('pdf_generated_success') || 'PDF muvaffaqiyatli yaratildi', {
                position: 'top-right',
                autoClose: 3000,
            });
        } catch (error) {
            console.error('Error generating PDF:', error);
            toast.error(t('pdf_generation_error') || 'PDF yaratishda xatolik', {
                position: 'top-right',
                autoClose: 3000,
            });
        }
    };

    const steps = [
        t('wizard_step_questionnaire') || 'So\'rovnoma',
        t('examination') || 'Ko\'rik',
        t('wizard_step_diagnosis') || 'Tashxis',
        t('wizard_step_recommendation') || 'Recommendation',
        t('wizard_step_generation') || 'Generatsiya'
    ];

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
            <Sidebar
                user={userData}
                onMenuItemClick={handleMenuItemClick}
                activeItem={activeItem}
                open={sidebarOpen}
                onToggle={handleSidebarToggle}
            />
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: { xs: 2, md: 3 },
                    transition: 'all 0.3s',
                    width: '100%',
                    maxWidth: '100%',
                    overflow: { xs: 'auto', md: 'auto' },
                    overflowX: 'hidden',
                }}
            >
                <DashboardHeader user={userData} title={t('patients') || 'Bemorlar'} />
                
                <Paper
                    elevation={0}
                    sx={{
                        p: 3,
                        borderRadius: '12px',
                        border: '1px solid #e0e0e0',
                        backgroundColor: '#fff',
                    }}
                >

                    {/* Filters */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'center' }}>
                        <TextField
                            placeholder={t('search') || 'Qidirish...'}
                            variant="outlined"
                            size="small"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            sx={{ flexGrow: 1, minWidth: 200 }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>{t('status') || 'Holat'}</InputLabel>
                            <Select
                                value={statusFilter}
                                label={t('status') || 'Holat'}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                <MenuItem value="0">{t('booking_status_created')}</MenuItem>
                                <MenuItem value="1">{t('booking_status_completed')}</MenuItem>
                                <MenuItem value="2">{t('booking_status_cancelled')}</MenuItem>
                                <MenuItem value="3">{t('booking_status_arrived')}</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>{t('payment_status') || 'To\'lov holati'}</InputLabel>
                            <Select
                                value={paymentFilter}
                                label={t('payment_status') || 'To\'lov holati'}
                                onChange={(e) => setPaymentFilter(e.target.value)}
                            >
                                <MenuItem value="all">{t('all') || 'Barchasi'}</MenuItem>
                                <MenuItem value="0">{t('booking_payment_pending')}</MenuItem>
                                <MenuItem value="1">{t('booking_payment_paid')}</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Data Grid */}
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <CircularProgress size={40} />
                        </Box>
                    ) : filteredBookings.length === 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {t('booking_no_data') || 'Ma\'lumot topilmadi'}
                            </Typography>
                        </Box>
                    ) : (
                        <Box sx={{ height: 600, width: '100%' }}>
                            <DataGrid
                                rows={filteredBookings}
                                columns={columns}
                                pageSize={10}
                                rowsPerPageOptions={[10, 25, 50]}
                                disableSelectionOnClick
                                sx={{
                                    '& .MuiDataGrid-cell': {
                                        borderBottom: '1px solid #e0e0e0',
                                    },
                                    '& .MuiDataGrid-columnHeaders': {
                                        backgroundColor: '#f5f5f5',
                                        fontWeight: 'bold',
                                    },
                                    '& .MuiDataGrid-row:hover': {
                                        backgroundColor: '#f5f5f5',
                                    },
                                }}
                            />
                        </Box>
                    )}
                </Paper>

                {/* Confirmation Dialog */}
                <Dialog
                    open={confirmDialogOpen}
                    onClose={handleCancelConfirm}
                    PaperProps={{
                        sx: { borderRadius: '12px' }
                    }}
                >
                    <DialogTitle sx={{ fontWeight: 'bold' }}>
                        {t('confirm_arrival') || 'Tasdiqlash'}
                    </DialogTitle>
                    <DialogContent>
                        <DialogContentText>
                            {selectedBooking && (
                                <>
                                    <strong>{getPatientFullNameForDialog(selectedBooking)}</strong> {t('patient_arrival_confirm_text') || 'bemor yetib kelganligini tasdiqlaysizmi?'}
                                </>
                            )}
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={{ p: 3, gap: 2 }}>
                        <Button
                            onClick={handleCancelConfirm}
                            variant="outlined"
                            sx={{
                                borderRadius: '8px',
                                textTransform: 'none',
                                fontWeight: 'bold',
                                px: 3,
                            }}
                        >
                            {t('cancel') || 'Bekor qilish'}
                        </Button>
                        <Button
                            onClick={handleConfirmArrival}
                            variant="contained"
                            color="primary"
                            disabled={updatingStatus}
                            sx={{
                                borderRadius: '8px',
                                textTransform: 'none',
                                fontWeight: 'bold',
                                px: 3,
                            }}
                        >
                            {t('yes') || 'Ha'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Report OffCanvas Drawer */}
                <Drawer
                    anchor="right"
                    open={reportDrawerOpen}
                    onClose={handleCloseReport}
                    sx={{
                        '& .MuiDrawer-paper': {
                            width: '90%',
                            maxWidth: '1600px',
                        },
                    }}
                >
                    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                        {/* Header */}
                        <Box
                            sx={{
                                p: 3,
                                borderBottom: '1px solid #e0e0e0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                backgroundColor: '#f5f5f5',
                            }}
                        >
                            <Typography variant="h6" fontWeight="bold">
                                {reportBooking ? getPatientFullNameForDialog(reportBooking) : t('patient') || 'Bemor'}
                            </Typography>
                            <IconButton onClick={handleCloseReport} size="small">
                                <CloseIcon />
                            </IconButton>
                        </Box>

                        {/* Stepper */}
                        <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
                            <Stepper activeStep={activeStep} alternativeLabel>
                                {steps.map((label, index) => {
                                    const isCompleted = index < activeStep;
                                    const isNextStep = index === activeStep + 1; // Faqat keyingi qadamga bosish mumkin
                                    const isPreviousStep = index < activeStep; // Orqaga qaytish uchun
                                    
                                    return (
                                        <Step key={label} completed={isCompleted}>
                                            <StepButton
                                                onClick={() => {
                                                    // Oldinga: faqat bitta keyingi qadamga o'tish mumkin
                                                    // Orqaga: har qanday o'tilgan qadamga qaytish mumkin
                                                    if (isNextStep || isPreviousStep) {
                                                        setActiveStep(index);
                                                    }
                                                }}
                                                disabled={!isNextStep && !isPreviousStep}
                                                sx={{
                                                    '& .MuiStepLabel-root': {
                                                        fontSize: '1.2rem',
                                                    },
                                                }}
                                            >
                                                <StepLabel
                                                    StepIconComponent={({ active, completed }) => {
                                                        if (completed) {
                                                            return (
                                                                <Box
                                                                    sx={{
                                                                        width: 32,
                                                                        height: 32,
                                                                        borderRadius: '50%',
                                                                        backgroundColor: 'success.main',
                                                                        color: 'white',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        fontSize: '1rem',
                                                                        fontWeight: 'bold',
                                                                    }}
                                                                >
                                                                    ✓
                                                                </Box>
                                                            );
                                                        }
                                                        return (
                                                            <Box
                                                                sx={{
                                                                    width: 32,
                                                                    height: 32,
                                                                    borderRadius: '50%',
                                                                    backgroundColor: active ? 'primary.main' : 'grey.300',
                                                                    color: active ? 'white' : 'grey.600',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontSize: '1rem',
                                                                    fontWeight: 'bold',
                                                                }}
                                                            >
                                                                {index + 1}
                                                            </Box>
                                                        );
                                                    }}
                                                >
                                                    {label}
                                                </StepLabel>
                                            </StepButton>
                                        </Step>
                                    );
                                })}
                            </Stepper>
                        </Box>

                        {/* Content */}
                        <Box sx={{ flex: 1, p: 3, overflow: 'auto' }}>
                            {activeStep === 0 && (
                                <Box>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                                        {t('wizard_step_questionnaire') || 'So\'rovnoma'}
                                    </Typography>
                                    
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        {/* Shikoyalar */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '8px',
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: 'text.primary'
                                                        }}
                                                    >
                                                        {t('complaints') || 'Shikoyalar'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={questionnaireData.complaints}
                                                        onChange={(e) => setQuestionnaireData({
                                                            ...questionnaireData,
                                                            complaints: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: '#fff',
                                                                '&:hover': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Anamnesis Morbi */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '8px',
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: 'text.primary'
                                                        }}
                                                    >
                                                        Anamnesis Morbi
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={questionnaireData.anamnesisMorbi}
                                                        onChange={(e) => setQuestionnaireData({
                                                            ...questionnaireData,
                                                            anamnesisMorbi: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: '#fff',
                                                                '&:hover': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Anamnesis Vitae */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '8px',
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: 'text.primary'
                                                        }}
                                                    >
                                                        Anamnesis Vitae
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={questionnaireData.anamnesisVitae}
                                                        onChange={(e) => setQuestionnaireData({
                                                            ...questionnaireData,
                                                            anamnesisVitae: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: '#fff',
                                                                '&:hover': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                    </Box>
                                </Box>
                            )}
                            {activeStep === 1 && (
                                <Box>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                                        {t('examination') || 'Ko\'rik'}
                                    </Typography>
                                    
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        {/* Status praesens objectivus */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '8px',
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: 'text.primary'
                                                        }}
                                                    >
                                                        {t('status_praesens_objectivus') || 'Status praesens objectivus'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={examinationData.statusPraesensObjectivus}
                                                        onChange={(e) => setExaminationData({
                                                            ...examinationData,
                                                            statusPraesensObjectivus: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: '#fff',
                                                                '&:hover': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Status localls */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '8px',
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: 'text.primary'
                                                        }}
                                                    >
                                                        {t('status_localls') || 'Status localls'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <TextField
                                                        multiline
                                                        rows={4}
                                                        variant="outlined"
                                                        fullWidth
                                                        value={examinationData.statusLocalls}
                                                        onChange={(e) => setExaminationData({
                                                            ...examinationData,
                                                            statusLocalls: e.target.value
                                                        })}
                                                        sx={{
                                                            '& .MuiOutlinedInput-root': {
                                                                borderRadius: '8px',
                                                                backgroundColor: '#fff',
                                                                '&:hover': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                                '&.Mui-focused': {
                                                                    backgroundColor: '#fff',
                                                                },
                                                            },
                                                            '& .MuiOutlinedInput-input': {
                                                                padding: '12px 14px',
                                                            },
                                                        }}
                                                    />
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                        
                                        {/* Ko'rik - Rich Text Editor */}
                                        <Paper 
                                            elevation={0}
                                            sx={{
                                                p: 2,
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '8px',
                                            }}
                                        >
                                            <Grid container spacing={2} alignItems="flex-start">
                                                <Grid item xs={12} sm={3}>
                                                    <Typography 
                                                        variant="body1" 
                                                        sx={{ 
                                                            fontWeight: 500,
                                                            pt: 1.5,
                                                            color: 'text.primary'
                                                        }}
                                                    >
                                                        {t('examination') || 'Ko\'rik'}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={12} sm={9}>
                                                    <Box sx={{ 
                                                        backgroundColor: '#fff', 
                                                        borderRadius: '8px',
                                                        minHeight: '400px',
                                                        '& .ql-container': {
                                                            minHeight: '400px',
                                                            fontSize: '14px',
                                                        },
                                                        '& .ql-editor': {
                                                            minHeight: '400px',
                                                        }
                                                    }}>
                                                        <ReactQuill
                                                            theme="snow"
                                                            value={examinationData.examination}
                                                            onChange={(value) => setExaminationData({
                                                                ...examinationData,
                                                                examination: value
                                                            })}
                                                            modules={{
                                                                toolbar: [
                                                                    [{ 'header': [1, 2, 3, false] }],
                                                                    ['bold', 'italic', 'underline', 'strike'],
                                                                    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                                                                    [{ 'script': 'sub'}, { 'script': 'super' }],
                                                                    [{ 'indent': '-1'}, { 'indent': '+1' }],
                                                                    [{ 'color': [] }, { 'background': [] }],
                                                                    [{ 'align': [] }],
                                                                    ['link', 'image'],
                                                                    ['clean']
                                                                ],
                                                            }}
                                                            formats={[
                                                                'header',
                                                                'bold', 'italic', 'underline', 'strike',
                                                                'list', 'bullet',
                                                                'script',
                                                                'indent',
                                                                'color', 'background',
                                                                'align',
                                                                'link', 'image'
                                                            ]}
                                                        />
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Paper>
                                    </Box>
                                </Box>
                            )}
                            {activeStep === 2 && (
                                <Box>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                                        {t('wizard_step_diagnosis') || 'Tashxis'}
                                    </Typography>
                                    
                                    <Paper 
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '8px',
                                        }}
                                    >
                                        <Grid container spacing={2} alignItems="flex-start">
                                            <Grid item xs={12} sm={3}>
                                                <Typography 
                                                    variant="body1" 
                                                    sx={{ 
                                                        fontWeight: 500,
                                                        pt: 1.5,
                                                        color: 'text.primary'
                                                    }}
                                                >
                                                    {t('wizard_step_diagnosis') || 'Tashxis'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12} sm={9}>
                                                <TextField
                                                    multiline
                                                    rows={4}
                                                    variant="outlined"
                                                    fullWidth
                                                    value={diagnosisData}
                                                    onChange={(e) => setDiagnosisData(e.target.value)}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: '8px',
                                                            backgroundColor: '#fff',
                                                            '&:hover': {
                                                                backgroundColor: '#fff',
                                                            },
                                                            '&.Mui-focused': {
                                                                backgroundColor: '#fff',
                                                            },
                                                        },
                                                        '& .MuiOutlinedInput-input': {
                                                            padding: '12px 14px',
                                                        },
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </Box>
                            )}
                            {activeStep === 3 && (
                                <Box>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
                                        {t('wizard_step_recommendation') || 'Tavsiya'}
                                    </Typography>
                                    
                                    <Paper 
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            backgroundColor: '#f5f5f5',
                                            borderRadius: '8px',
                                        }}
                                    >
                                        <Grid container spacing={2} alignItems="flex-start">
                                            <Grid item xs={12} sm={3}>
                                                <Typography 
                                                    variant="body1" 
                                                    sx={{ 
                                                        fontWeight: 500,
                                                        pt: 1.5,
                                                        color: 'text.primary'
                                                    }}
                                                >
                                                    {t('wizard_step_recommendation') || 'Tavsiya'}
                                                </Typography>
                                            </Grid>
                                            <Grid item xs={12} sm={9}>
                                                <Box sx={{ 
                                                    backgroundColor: '#fff', 
                                                    borderRadius: '8px',
                                                    minHeight: '500px',
                                                    '& .ql-container': {
                                                        minHeight: '500px',
                                                        fontSize: '14px',
                                                    },
                                                    '& .ql-editor': {
                                                        minHeight: '500px',
                                                    }
                                                }}>
                                                    <ReactQuill
                                                        theme="snow"
                                                        value={recommendationData}
                                                        onChange={setRecommendationData}
                                                        modules={{
                                                            toolbar: [
                                                                [{ 'header': [1, 2, 3, false] }],
                                                                ['bold', 'italic', 'underline', 'strike'],
                                                                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                                                                [{ 'script': 'sub'}, { 'script': 'super' }],
                                                                [{ 'indent': '-1'}, { 'indent': '+1' }],
                                                                [{ 'color': [] }, { 'background': [] }],
                                                                [{ 'align': [] }],
                                                                ['link', 'image'],
                                                                ['clean']
                                                            ],
                                                        }}
                                                        formats={[
                                                            'header',
                                                            'bold', 'italic', 'underline', 'strike',
                                                            'list', 'bullet',
                                                            'script',
                                                            'indent',
                                                            'color', 'background',
                                                            'align',
                                                            'link', 'image'
                                                        ]}
                                                    />
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Paper>
                                </Box>
                            )}
                            {activeStep === 4 && (
                                <Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                                            {t('wizard_step_generation') || 'Generatsiya'}
                                        </Typography>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <Button
                                                variant="outlined"
                                                color="primary"
                                                onClick={generatePDF}
                                                sx={{
                                                    borderRadius: '8px',
                                                    textTransform: 'none',
                                                }}
                                            >
                                                {t('download_pdf') || 'PDF yuklab olish'}
                                            </Button>
                                        </Box>
                                    </Box>
                                    
                                    {/* Tashxis Fayli */}
                                    <Paper 
                                        elevation={3}
                                        sx={{
                                            p: 4,
                                            backgroundColor: '#fff',
                                            borderRadius: '12px',
                                            maxWidth: '210mm',
                                            margin: '0 auto',
                                            minHeight: '297mm',
                                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                        }}
                                    >
                                        {/* Header Section */}
                                        <Box sx={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'flex-start',
                                            mb: 3,
                                            pb: 2,
                                            borderBottom: '2px solid #e0e0e0'
                                        }}>
                                            {/* Left - Address and Phone */}
                                            <Box sx={{ flex: 1, pr: 2 }}>
                                                <Typography variant="body2" sx={{ fontSize: '10px', color: '#666', mb: 0.5 }}>
                                                    Адрес: г. Ташкент, Учтепинский район,
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '10px', color: '#666', mb: 1 }}>
                                                    ул. Ковунчи, 31 квартал
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '10px', color: '#666', mb: 0.5 }}>
                                                    Телефоны:
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '10px', color: '#666' }}>
                                                    (55)506 03 03
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '10px', color: '#666' }}>
                                                    (99)050 03 03
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '10px', color: '#666' }}>
                                                    (55)510 03 03
                                                </Typography>
                                            </Box>

                                            {/* Center - Logo and Clinic Name */}
                                            <Box sx={{ 
                                                display: 'flex', 
                                                flexDirection: 'column', 
                                                alignItems: 'center',
                                                flex: 1
                                            }}>
                                                <Box
                                                    component="img"
                                                    src={logoImage}
                                                    alt="Hadicha Medical Logo"
                                                    sx={{
                                                        width: 60,
                                                        height: 60,
                                                        objectFit: 'contain',
                                                        mb: 1
                                                    }}
                                                />
                                                <Typography 
                                                    variant="h5" 
                                                    sx={{ 
                                                        fontWeight: 'bold',
                                                        color: '#003366',
                                                        fontSize: '18px',
                                                        textAlign: 'center'
                                                    }}
                                                >
                                                    Hadicha Medical
                                                </Typography>
                                            </Box>

                                            {/* Right - QR Code */}
                                            <Box sx={{ 
                                                display: 'flex', 
                                                flexDirection: 'column', 
                                                alignItems: 'center',
                                                flex: 1,
                                                pl: 2
                                            }}>
                                                <Box sx={{ 
                                                    p: 1, 
                                                    backgroundColor: '#fff',
                                                    borderRadius: '4px',
                                                    border: '1px solid #e0e0e0',
                                                    display: 'flex',
                                                    justifyContent: 'center',
                                                    alignItems: 'center'
                                                }}>
                                                    {qrCodeDataUrl ? (
                                                        <Box
                                                            component="img"
                                                            src={qrCodeDataUrl}
                                                            alt="QR Code"
                                                            sx={{
                                                                width: 80,
                                                                height: 80,
                                                                objectFit: 'contain'
                                                            }}
                                                        />
                                                    ) : (
                                                        <CircularProgress size={40} />
                                                    )}
                                                </Box>
                                            </Box>
                                        </Box>

                                        {/* Patient Information */}
                                        <Box sx={{ mb: 3 }}>
                                            <Typography 
                                                variant="h6" 
                                                sx={{ 
                                                    fontSize: '14px',
                                                    fontWeight: 'bold',
                                                    mb: 2,
                                                    color: '#003366'
                                                }}
                                            >
                                                {reportBooking?.patientId ? `Код пациента: ${reportBooking.patientId}` : 'Код пациента: N/A'}
                                            </Typography>
                                            
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant="body2" sx={{ fontSize: '11px', mb: 1 }}>
                                                    <strong>1. Ф.И.О:</strong> {reportBooking?.patient ? [
                                                        reportBooking.patient.lastname || '',
                                                        reportBooking.patient.firstname || '',
                                                        reportBooking.patient.middlename || ''
                                                    ].filter(Boolean).join(' ') : 'Noma\'lum'}
                                                </Typography>
                                                
                                                {reportBooking?.patient?.birthday && (
                                                    <Typography variant="body2" sx={{ fontSize: '11px', mb: 1 }}>
                                                        <strong>2. Дата рождения:</strong> {new Date(reportBooking.patient.birthday).toLocaleDateString('ru-RU', {
                                                            day: '2-digit',
                                                            month: '2-digit',
                                                            year: 'numeric'
                                                        })}
                                                    </Typography>
                                                )}
                                                
                                                <Typography variant="body2" sx={{ fontSize: '11px', mb: 1 }}>
                                                    <strong>3. Телефон:</strong> {reportBooking?.patient?.phone || reportBooking?.patient?.phone1 || 'N/A'}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        {/* Questionnaire Section */}
                                        {(() => {
                                            const sampleData = getRandomSampleData();
                                            const displayData = {
                                                complaints: questionnaireData.complaints || sampleData.complaints,
                                                anamnesisMorbi: questionnaireData.anamnesisMorbi || sampleData.anamnesisMorbi,
                                                anamnesisVitae: questionnaireData.anamnesisVitae || sampleData.anamnesisVitae,
                                                statusPraesensObjectivus: examinationData.statusPraesensObjectivus || sampleData.statusPraesensObjectivus,
                                                statusLocalls: examinationData.statusLocalls || sampleData.statusLocalls,
                                                examination: examinationData.examination || sampleData.examination,
                                                diagnosis: diagnosisData || sampleData.diagnosis,
                                                recommendation: recommendationData || sampleData.recommendation
                                            };
                                            
                                            return (
                                                <>
                                                    {displayData.complaints && (
                                                        <Box sx={{ mb: 3 }}>
                                                            <Typography 
                                                                variant="subtitle2" 
                                                                sx={{ 
                                                                    fontSize: '12px',
                                                                    fontWeight: 'bold',
                                                                    mb: 1,
                                                                    color: '#003366'
                                                                }}
                                                            >
                                                                {t('complaints') || 'Shikoyalar'}
                                                            </Typography>
                                                            <Typography 
                                                                variant="body2" 
                                                                sx={{ 
                                                                    fontSize: '11px',
                                                                    lineHeight: 1.6,
                                                                    whiteSpace: 'pre-wrap',
                                                                    pl: 2
                                                                }}
                                                            >
                                                                {displayData.complaints}
                                                            </Typography>
                                                        </Box>
                                                    )}

                                                    {displayData.anamnesisMorbi && (
                                                        <Box sx={{ mb: 3 }}>
                                                            <Typography 
                                                                variant="subtitle2" 
                                                                sx={{ 
                                                                    fontSize: '12px',
                                                                    fontWeight: 'bold',
                                                                    mb: 1,
                                                                    color: '#003366'
                                                                }}
                                                            >
                                                                Anamnesis Morbi
                                                            </Typography>
                                                            <Typography 
                                                                variant="body2" 
                                                                sx={{ 
                                                                    fontSize: '11px',
                                                                    lineHeight: 1.6,
                                                                    whiteSpace: 'pre-wrap',
                                                                    pl: 2
                                                                }}
                                                            >
                                                                {displayData.anamnesisMorbi}
                                                            </Typography>
                                                        </Box>
                                                    )}

                                                    {displayData.anamnesisVitae && (
                                                        <Box sx={{ mb: 3 }}>
                                                            <Typography 
                                                                variant="subtitle2" 
                                                                sx={{ 
                                                                    fontSize: '12px',
                                                                    fontWeight: 'bold',
                                                                    mb: 1,
                                                                    color: '#003366'
                                                                }}
                                                            >
                                                                Anamnesis Vitae
                                                            </Typography>
                                                            <Typography 
                                                                variant="body2" 
                                                                sx={{ 
                                                                    fontSize: '11px',
                                                                    lineHeight: 1.6,
                                                                    whiteSpace: 'pre-wrap',
                                                                    pl: 2
                                                                }}
                                                            >
                                                                {displayData.anamnesisVitae}
                                                            </Typography>
                                                        </Box>
                                                    )}

                                                    {/* Examination Section */}
                                                    {(displayData.statusPraesensObjectivus || displayData.statusLocalls || displayData.examination) && (
                                                        <Box sx={{ mb: 3 }}>
                                                            <Typography 
                                                                variant="subtitle2" 
                                                                sx={{ 
                                                                    fontSize: '12px',
                                                                    fontWeight: 'bold',
                                                                    mb: 1,
                                                                    color: '#003366'
                                                                }}
                                                            >
                                                                {t('examination') || 'Ko\'rik'}
                                                            </Typography>
                                                            
                                                            {displayData.statusPraesensObjectivus && (
                                                                <Box sx={{ mb: 2 }}>
                                                                    <Typography variant="body2" sx={{ fontSize: '11px', fontWeight: 'bold', mb: 0.5 }}>
                                                                        Status praesens objectivus:
                                                                    </Typography>
                                                                    <Typography 
                                                                        variant="body2" 
                                                                        sx={{ 
                                                                            fontSize: '11px',
                                                                            lineHeight: 1.6,
                                                                            whiteSpace: 'pre-wrap',
                                                                            pl: 2
                                                                        }}
                                                                    >
                                                                        {displayData.statusPraesensObjectivus}
                                                                    </Typography>
                                                                </Box>
                                                            )}

                                                            {displayData.statusLocalls && (
                                                                <Box sx={{ mb: 2 }}>
                                                                    <Typography variant="body2" sx={{ fontSize: '11px', fontWeight: 'bold', mb: 0.5 }}>
                                                                        Status localls:
                                                                    </Typography>
                                                                    <Typography 
                                                                        variant="body2" 
                                                                        sx={{ 
                                                                            fontSize: '11px',
                                                                            lineHeight: 1.6,
                                                                            whiteSpace: 'pre-wrap',
                                                                            pl: 2
                                                                        }}
                                                                    >
                                                                        {displayData.statusLocalls}
                                                                    </Typography>
                                                                </Box>
                                                            )}

                                                            {displayData.examination && (
                                                                <Box sx={{ mb: 2 }}>
                                                                    <Typography variant="body2" sx={{ fontSize: '11px', fontWeight: 'bold', mb: 0.5 }}>
                                                                        {t('examination') || 'Ko\'rik'}:
                                                                    </Typography>
                                                                    <Box 
                                                                        sx={{ 
                                                                            fontSize: '11px',
                                                                            lineHeight: 1.6,
                                                                            pl: 2,
                                                                            '& p': { margin: 0, marginBottom: '8px' },
                                                                            '& ul, & ol': { marginLeft: '20px', marginBottom: '8px' }
                                                                        }}
                                                                        dangerouslySetInnerHTML={{ __html: displayData.examination }}
                                                                    />
                                                                </Box>
                                                            )}
                                                        </Box>
                                                    )}

                                                    {/* Diagnosis Section */}
                                                    {displayData.diagnosis && (
                                                        <Box sx={{ mb: 3 }}>
                                                            <Typography 
                                                                variant="subtitle2" 
                                                                sx={{ 
                                                                    fontSize: '12px',
                                                                    fontWeight: 'bold',
                                                                    mb: 1,
                                                                    color: '#003366'
                                                                }}
                                                            >
                                                                {t('wizard_step_diagnosis') || 'Tashxis'}
                                                            </Typography>
                                                            <Typography 
                                                                variant="body2" 
                                                                sx={{ 
                                                                    fontSize: '11px',
                                                                    lineHeight: 1.6,
                                                                    whiteSpace: 'pre-wrap',
                                                                    pl: 2
                                                                }}
                                                            >
                                                                {displayData.diagnosis}
                                                            </Typography>
                                                        </Box>
                                                    )}

                                                    {/* Recommendation Section */}
                                                    {displayData.recommendation && (
                                                        <Box sx={{ mb: 3 }}>
                                                            <Typography 
                                                                variant="subtitle2" 
                                                                sx={{ 
                                                                    fontSize: '12px',
                                                                    fontWeight: 'bold',
                                                                    mb: 1,
                                                                    color: '#003366'
                                                                }}
                                                            >
                                                                {t('wizard_step_recommendation') || 'Tavsiya'}
                                                            </Typography>
                                                            <Box 
                                                                sx={{ 
                                                                    fontSize: '11px',
                                                                    lineHeight: 1.6,
                                                                    pl: 2,
                                                                    '& p': { margin: 0, marginBottom: '8px' },
                                                                    '& ul, & ol': { marginLeft: '20px', marginBottom: '8px' }
                                                                }}
                                                                dangerouslySetInnerHTML={{ __html: displayData.recommendation }}
                                                            />
                                                        </Box>
                                                    )}
                                                </>
                                            );
                                        })()}

                                        {/* Footer - Date and Signature */}
                                        <Box sx={{ 
                                            mt: 4,
                                            pt: 3,
                                            borderTop: '2px solid #e0e0e0',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-end'
                                        }}>
                                            <Box>
                                                <Typography variant="body2" sx={{ fontSize: '11px', mb: 2 }}>
                                                    <strong>Дата:</strong> {new Date().toLocaleDateString('ru-RU', {
                                                        day: '2-digit',
                                                        month: '2-digit',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </Typography>
                                                <Typography variant="body2" sx={{ fontSize: '11px' }}>
                                                    <strong>Врач:</strong> _________________
                                                </Typography>
                                                {userData && (
                                                    <Typography variant="body2" sx={{ fontSize: '11px', mt: 1, ml: 5 }}>
                                                        {[
                                                            userData.lastname || '',
                                                            userData.firstname || '',
                                                            userData.middlename || ''
                                                        ].filter(Boolean).join(' ')}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Box>
                                    </Paper>
                                </Box>
                            )}
                        </Box>

                        {/* Footer Actions */}
                        <Box
                            sx={{
                                p: 3,
                                borderTop: '1px solid #e0e0e0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                backgroundColor: '#f5f5f5',
                            }}
                        >
                            <Button
                                onClick={handleBackStep}
                                disabled={activeStep === 0}
                                variant="outlined"
                            >
                                {t('back') || 'Orqaga'}
                            </Button>
                            <Box sx={{ display: 'flex', gap: 2 }}>
                                {activeStep < steps.length - 1 ? (
                                    <Button
                                        onClick={handleNextStep}
                                        variant="contained"
                                        color="primary"
                                    >
                                        {t('next') || 'Keyingi'}
                                    </Button>
                                ) : (
                                    <Button
                                        onClick={() => {
                                            // Here you can save all the data
                                            console.log('Questionnaire Data:', questionnaireData);
                                            console.log('Examination Data:', examinationData);
                                            console.log('Diagnosis Data:', diagnosisData);
                                            console.log('Recommendation Data:', recommendationData);
                                            handleCloseReport();
                                        }}
                                        variant="contained"
                                        color="success"
                                    >
                                        {t('save') || 'Saqlash'}
                                    </Button>
                                )}
                            </Box>
                        </Box>
                    </Box>
                </Drawer>
            </Box>
        </Box>
    );
}

