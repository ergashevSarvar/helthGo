// src/pages/DoctorReports.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    TextField,
    CircularProgress,
    Grid,
    Chip,
    InputAdornment,
    useTheme as useMuiTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Description as DescriptionIcon,
    BarChart as StatisticsIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';

// Helper function to convert hex to rgba
const hexToRgba = (hex, alpha) => {
    if (!hex || typeof hex !== 'string') {
        return `rgba(102, 126, 234, ${alpha || 1})`;
    }
    const cleanHex = hex.startsWith('#') ? hex : `#${hex}`;
    if (cleanHex.length !== 7) {
        return `rgba(102, 126, 234, ${alpha || 1})`;
    }
    const r = parseInt(cleanHex.slice(1, 3), 16);
    const g = parseInt(cleanHex.slice(3, 5), 16);
    const b = parseInt(cleanHex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha || 1})`;
};

export default function DoctorReports() {
    const [activeItem, setActiveItem] = useState('doctor_reports');
    const [loading, setLoading] = useState(true);
    const [userData, setUserData] = useState(null);
    const [doctorReports, setDoctorReports] = useState([]);
    const [reportLoading, setReportLoading] = useState(false);
    const [dateFilter, setDateFilter] = useState({
        startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days ago
        endDate: new Date().toISOString().split('T')[0] // today
    });
    const { t, i18n } = useTranslation();
    const { theme, actualMode } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = actualMode === 'dark';

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');
        
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            const parsed = JSON.parse(storedUserData);
            setUserData(parsed);
            // Fetch doctor reports for current user
            fetchDoctorReports(parsed.id);
        } else {
            setLoading(false);
            toast.error('Foydalanuvchi ma\'lumotlari topilmadi');
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const fetchDoctorReports = async (doctorId) => {
        if (!doctorId) {
            setLoading(false);
            return;
        }

        setReportLoading(true);
        try {
            // Convert doctorId to string as backend expects String type
            const doctorIdStr = String(doctorId);
            const startDate = dateFilter.startDate || new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            const endDate = dateFilter.endDate || new Date().toISOString().split('T')[0];
            
            const response = await api.post(`/api/doctor-report/by-doctor`, {
                doctorId: doctorIdStr,
                startDate: startDate,
                endDate: endDate
            });
            
            if (response.data.resultCode === 0) {
                setDoctorReports(response.data.data || []);
            } else {
                setDoctorReports([]);
                toast.error('Hisobotlarni olishda xatolik: ' + (response.data.resultNote || ''));
            }
        } catch (error) {
            console.error('Error fetching doctor reports:', error);
            setDoctorReports([]);
            if (error.response?.status === 403) {
                toast.error('Ruxsat berilmagan! Tizimga qayta kiring.');
            } else {
                toast.error('Hisobotlarni olishda xatolik: ' + (error.response?.data?.resultNote || error.message));
            }
        } finally {
            setReportLoading(false);
            setLoading(false);
        }
    };

    const handleDateFilterChange = async (event) => {
        const { name, value } = event.target;
        const newFilter = {
            ...dateFilter,
            [name]: value
        };
        setDateFilter(newFilter);
        
        // Refresh data when both dates are set
        if (userData?.id && newFilter.startDate && newFilter.endDate) {
            setReportLoading(true);
            try {
                const doctorIdStr = String(userData.id);
                const response = await api.post(`/api/doctor-report/by-doctor`, {
                    doctorId: doctorIdStr,
                    startDate: newFilter.startDate,
                    endDate: newFilter.endDate
                });
                if (response.data.resultCode === 0) {
                    setDoctorReports(response.data.data || []);
                }
            } catch (error) {
                console.error('Error refreshing reports:', error);
                toast.error('Hisobotlarni yangilashda xatolik');
            } finally {
                setReportLoading(false);
            }
        }
    };

    const handleClearFilter = async () => {
        const startDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const endDate = new Date().toISOString().split('T')[0];
        setDateFilter({ startDate, endDate });
        
        if (userData?.id) {
            setReportLoading(true);
            try {
                const doctorIdStr = String(userData.id);
                const response = await api.post(`/api/doctor-report/by-doctor`, {
                    doctorId: doctorIdStr,
                    startDate: startDate,
                    endDate: endDate
                });
                if (response.data.resultCode === 0) {
                    setDoctorReports(response.data.data || []);
                }
            } catch (error) {
                console.error('Error refreshing reports:', error);
                toast.error('Hisobotlarni yangilashda xatolik');
            } finally {
                setReportLoading(false);
            }
        }
    };

    // Sort reports by insTime descending (newest first)
    const filteredReports = [...doctorReports].sort((a, b) => {
        if (!a.insTime && !b.insTime) return 0;
        if (!a.insTime) return 1;
        if (!b.insTime) return -1;
        return new Date(b.insTime) - new Date(a.insTime);
    });

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    if (loading) {
        return (
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
                title={t('hisobot') || 'Hisobot'}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                    <CircularProgress sx={{ color: theme.colors.primary }} />
                </Box>
            </ModernLayout>
        );
    }

    return (
        <>
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
                title={t('hisobot') || 'Hisobot'}
            >
                {/* Content */}
                <Box sx={{ 
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2.5
                }}>
                    {/* Statistics Summary */}
                    {filteredReports.length > 0 && (
                        <Box>
                            <Grid container spacing={2.5}>
                                <Grid item xs={12} sm={4}>
                                    <Paper sx={{ 
                                        p: 3, 
                                        textAlign: 'center', 
                                        background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`, 
                                        color: 'white',
                                        borderRadius: '16px',
                                        boxShadow: isDark 
                                            ? `0 8px 24px ${hexToRgba(theme.colors.primary, 0.4)}` 
                                            : `0 8px 24px ${hexToRgba(theme.colors.primary, 0.3)}`,
                                        transition: 'transform 0.2s ease',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            boxShadow: isDark 
                                                ? `0 12px 32px ${hexToRgba(theme.colors.primary, 0.5)}` 
                                                : `0 12px 32px ${hexToRgba(theme.colors.primary, 0.4)}`,
                                        }
                                    }}>
                                        <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
                                            Jami Summa
                                        </Typography>
                                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                                            {filteredReports.reduce((sum, report) => sum + (report.summa || 0), 0).toLocaleString('uz-UZ')} so'm
                                        </Typography>
                                    </Paper>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <Paper sx={{ 
                                        p: 3, 
                                        textAlign: 'center', 
                                        background: isDark 
                                            ? `linear-gradient(135deg, ${theme.colors.success} 0%, ${hexToRgba(theme.colors.success, 0.8)} 100%)` 
                                            : 'linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%)', 
                                        color: 'white',
                                        borderRadius: '16px',
                                        boxShadow: isDark 
                                            ? `0 8px 24px ${hexToRgba(theme.colors.success, 0.4)}` 
                                            : '0 8px 24px rgba(86, 171, 47, 0.3)',
                                        transition: 'transform 0.2s ease',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            boxShadow: isDark 
                                                ? `0 12px 32px ${hexToRgba(theme.colors.success, 0.5)}` 
                                                : '0 12px 32px rgba(86, 171, 47, 0.4)',
                                        }
                                    }}>
                                        <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
                                            Naqd To'lovlar
                                        </Typography>
                                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                                            {filteredReports.filter(r => r.paidType === 'naqd').reduce((sum, report) => sum + (report.summa || 0), 0).toLocaleString('uz-UZ')} so'm
                                        </Typography>
                                    </Paper>
                                </Grid>
                                <Grid item xs={12} sm={4}>
                                    <Paper sx={{ 
                                        p: 3, 
                                        textAlign: 'center', 
                                        background: isDark 
                                            ? `linear-gradient(135deg, ${theme.colors.info} 0%, ${hexToRgba(theme.colors.info, 0.8)} 100%)` 
                                            : 'linear-gradient(135deg, #3498db 0%, #85c1e9 100%)', 
                                        color: 'white',
                                        borderRadius: '16px',
                                        boxShadow: isDark 
                                            ? `0 8px 24px ${hexToRgba(theme.colors.info, 0.4)}` 
                                            : '0 8px 24px rgba(52, 152, 219, 0.3)',
                                        transition: 'transform 0.2s ease',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            boxShadow: isDark 
                                                ? `0 12px 32px ${hexToRgba(theme.colors.info, 0.5)}` 
                                                : '0 12px 32px rgba(52, 152, 219, 0.4)',
                                        }
                                    }}>
                                        <Typography variant="body2" sx={{ mb: 1, opacity: 0.9 }}>
                                            Elektron To'lovlar
                                        </Typography>
                                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                                            {filteredReports.filter(r => r.paidType === 'electron').reduce((sum, report) => sum + (report.summa || 0), 0).toLocaleString('uz-UZ')} so'm
                                        </Typography>
                                    </Paper>
                                </Grid>
                            </Grid>
                        </Box>
                    )}

                    {/* Date Filter */}
                    <Paper sx={{ 
                        p: 3,
                        borderRadius: '16px',
                        boxShadow: isDark 
                            ? `0 4px 20px ${hexToRgba(theme.colors.primary, 0.1)}` 
                            : '0 4px 20px rgba(0,0,0,0.08)',
                        background: isDark 
                            ? hexToRgba(theme.colors.primary, 0.05) 
                            : 'rgba(255, 255, 255, 0.8)',
                        border: isDark 
                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                            : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    }}>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                            <TextField
                                size="small"
                                label="Дан"
                                type="date"
                                name="startDate"
                                value={dateFilter.startDate}
                                onChange={handleDateFilterChange}
                                InputLabelProps={{ shrink: true }}
                                sx={{ 
                                    width: 180,
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.05) 
                                            : 'rgba(255, 255, 255, 0.9)',
                                        borderRadius: '12px',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused': {
                                            borderColor: theme.colors.primary,
                                        },
                                    },
                                    '& .MuiInputLabel-root': {
                                        color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.2) 
                                            : hexToRgba(theme.colors.primary, 0.15),
                                    },
                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                }}
                            />
                            <TextField
                                size="small"
                                label="Гача"
                                type="date"
                                name="endDate"
                                value={dateFilter.endDate}
                                onChange={handleDateFilterChange}
                                InputLabelProps={{ shrink: true }}
                                sx={{ 
                                    width: 180,
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.05) 
                                            : 'rgba(255, 255, 255, 0.9)',
                                        borderRadius: '12px',
                                        color: isDark ? '#ffffff' : '#1a1a1a',
                                        '&:hover': {
                                            borderColor: theme.colors.primary,
                                        },
                                        '&.Mui-focused': {
                                            borderColor: theme.colors.primary,
                                        },
                                    },
                                    '& .MuiInputLabel-root': {
                                        color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: isDark 
                                            ? hexToRgba(theme.colors.primary, 0.2) 
                                            : hexToRgba(theme.colors.primary, 0.15),
                                    },
                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.colors.primary,
                                    },
                                }}
                            />
                            <Button
                                size="medium"
                                variant="outlined"
                                onClick={handleClearFilter}
                                sx={{ 
                                    height: '40px',
                                    borderRadius: '12px',
                                    textTransform: 'none',
                                    px: 3,
                                    borderColor: theme.colors.primary,
                                    color: theme.colors.primary,
                                    '&:hover': {
                                        borderColor: theme.colors.primaryDark,
                                        backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.15 : 0.04)
                                    }
                                }}
                            >
                                ТОЗАЛАШ
                            </Button>
                        </Box>
                    </Paper>

                    {/* Reports Table */}
                    <Paper elevation={0} sx={{ 
                        borderRadius: '20px', 
                        overflow: 'hidden',
                        boxShadow: isDark 
                            ? `0 8px 32px ${hexToRgba(theme.colors.primary, 0.1)}` 
                            : '0 8px 32px rgba(0,0,0,0.08)',
                        border: isDark 
                            ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                            : `1px solid ${hexToRgba(theme.colors.primary, 0.1)}`,
                        background: isDark 
                            ? hexToRgba(theme.colors.primary, 0.05) 
                            : 'rgba(255, 255, 255, 0.8)',
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        <Box sx={{ 
                            px: 3, 
                            py: 2,
                            borderBottom: isDark 
                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                : '1px solid rgba(0,0,0,0.06)',
                            backgroundColor: isDark 
                                ? hexToRgba(theme.colors.primary, 0.08) 
                                : '#f8f9fa',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                        }}>
                            <Typography variant="h6" fontWeight="600" color="text.primary">
                                {t('hisobotlar')}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {filteredReports.length} ta hisobot
                            </Typography>
                        </Box>

                        {reportLoading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: 4, flex: 1 }}>
                                <CircularProgress sx={{ color: theme.colors.primary }} />
                            </Box>
                        ) : (
                            <Box sx={{ 
                                height: 'auto',
                                minHeight: 400,
                                maxHeight: 'calc(100vh - 400px)',
                                width: '100%',
                                flex: 1
                            }}>
                                <DataGrid
                                    rows={filteredReports}
                                    columns={[
                                        {
                                            field: 'id',
                                            headerName: '№',
                                            width: 70,
                                            flex: 0,
                                            renderCell: (params) => {
                                                const rowIndex = filteredReports.findIndex(row => row.id === params.row.id);
                                                return rowIndex + 1;
                                            },
                                            sortable: false,
                                            filterable: false,
                                        },
                                        {
                                            field: 'summa',
                                            headerName: t('summa'),
                                            flex: 1,
                                            minWidth: 150,
                                            renderCell: (params) => (
                                                <Typography sx={{ fontWeight: 500, color: 'text.primary' }}>
                                                    {params.value ? `${params.value.toLocaleString('uz-UZ')} so'm` : '0 so\'m'}
                                                </Typography>
                                            ),
                                        },
                                        {
                                            field: 'paidType',
                                            headerName: t('tolov_turi'),
                                            width: 150,
                                            flex: 0,
                                            renderCell: (params) => (
                                                <Chip
                                                    label={params.value === 'naqd' ? t('naqd') : t('elektron')}
                                                    size="small"
                                                    sx={{ 
                                                        fontWeight: 600,
                                                        backgroundColor: params.value === 'naqd' 
                                                            ? (isDark ? hexToRgba(theme.colors.success, 0.3) : hexToRgba(theme.colors.success, 0.2))
                                                            : (isDark ? hexToRgba(theme.colors.primary, 0.3) : hexToRgba(theme.colors.primary, 0.2)),
                                                        color: params.value === 'naqd' 
                                                            ? (isDark ? '#a5d6a7' : theme.colors.success)
                                                            : (isDark ? '#ffffff' : theme.colors.primary),
                                                        border: params.value === 'naqd' 
                                                            ? `1px solid ${hexToRgba(theme.colors.success, isDark ? 0.4 : 0.3)}`
                                                            : `1px solid ${hexToRgba(theme.colors.primary, isDark ? 0.4 : 0.3)}`,
                                                    }}
                                                />
                                            ),
                                        },
                                        {
                                            field: 'insTime',
                                            headerName: t('yaratilgan_sana'),
                                            width: 200,
                                            flex: 0,
                                            renderCell: (params) => {
                                                if (!params.value) return '-';
                                                const date = new Date(params.value);
                                                const day = date.getDate().toString().padStart(2, '0');
                                                const month = (date.getMonth() + 1).toString().padStart(2, '0');
                                                const year = date.getFullYear();
                                                const hours = date.getHours().toString().padStart(2, '0');
                                                const minutes = date.getMinutes().toString().padStart(2, '0');
                                                const seconds = date.getSeconds().toString().padStart(2, '0');
                                                return (
                                                    <Typography sx={{ color: 'text.primary' }}>
                                                        {`${day}.${month}.${year} ${hours}:${minutes}:${seconds}`}
                                                    </Typography>
                                                );
                                            },
                                        },
                                        {
                                            field: 'description',
                                            headerName: t('tavsif'),
                                            flex: 2,
                                            minWidth: 200,
                                            renderCell: (params) => (
                                                <Typography sx={{ 
                                                    overflow: 'hidden', 
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                    color: 'text.primary'
                                                }}>
                                                    {params.value || '-'}
                                                </Typography>
                                            ),
                                        },
                                    ]}
                                    pageSizeOptions={[10, 25, 50, 100]}
                                    initialState={{
                                        pagination: {
                                            paginationModel: { page: 0, pageSize: 10 },
                                        },
                                    }}
                                    disableRowSelectionOnClick
                                    disableColumnMenu={false}
                                    sx={{
                                        border: 'none',
                                        '& .MuiDataGrid-main': {
                                            borderRadius: 0,
                                        },
                                        '& .MuiDataGrid-cell': {
                                            borderBottom: isDark 
                                                ? `1px solid ${hexToRgba(theme.colors.primary, 0.15)}` 
                                                : '1px solid rgba(0,0,0,0.06)',
                                            py: 1.5,
                                            px: 2,
                                            color: 'text.primary',
                                        },
                                        '& .MuiDataGrid-columnHeaders': {
                                            backgroundColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.08) 
                                                : '#f8f9fa',
                                            borderBottom: isDark 
                                                ? `2px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                : '2px solid #e9ecef',
                                            fontWeight: 'bold',
                                            fontSize: '14px',
                                            color: 'text.primary',
                                            '& .MuiDataGrid-columnHeader': {
                                                px: 2,
                                            },
                                        },
                                        '& .MuiDataGrid-row': {
                                            '&:hover': {
                                                backgroundColor: hexToRgba(theme.colors.primary, isDark ? 0.05 : 0.04),
                                            },
                                            '&:nth-of-type(even)': {
                                                backgroundColor: isDark 
                                                    ? hexToRgba(theme.colors.primary, 0.02) 
                                                    : 'rgba(0,0,0,0.02)',
                                            },
                                        },
                                        '& .MuiDataGrid-footerContainer': {
                                            borderTop: isDark 
                                                ? `2px solid ${hexToRgba(theme.colors.primary, 0.2)}` 
                                                : '2px solid #e9ecef',
                                            backgroundColor: isDark 
                                                ? hexToRgba(theme.colors.primary, 0.08) 
                                                : '#f8f9fa',
                                        },
                                    }}
                                    localeText={{
                                        noRowsLabel: t('no_rows') || 'Ma\'lumot yo\'q',
                                        footerRowSelected: (count) => `${count} ta tanlangan`,
                                        footerTotalRows: 'Jami qatorlar:',
                                        MuiTablePagination: {
                                            labelRowsPerPage: 'Sahifada:',
                                            labelDisplayedRows: ({ from, to, count }) => 
                                                `${from}–${to} / ${count !== -1 ? count : `${to} dan ko'p`}`,
                                        },
                                    }}
                                />
                            </Box>
                        )}
                    </Paper>
                </Box>
            </ModernLayout>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

