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
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
    Description as DescriptionIcon,
    BarChart as StatisticsIcon,
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import Sidebar from '../components/Sidebar';
import api from '../api/axios';
import { setFavicon } from '../utils/favicon';

export default function DoctorReports() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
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

    const handleSidebarToggle = () => {
        setSidebarOpen(!sidebarOpen);
    };

    if (loading) {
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
                        p: 3,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <CircularProgress />
                </Box>
            </Box>
        );
    }

    return (
        <>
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
                        width: '100%',
                        maxWidth: '100%',
                        overflow: 'auto',
                        backgroundColor: '#f8f9fa',
                        minHeight: '100vh',
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            p: 2.5,
                            mx: 2,
                            mt: 2,
                            borderRadius: '12px',
                            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.15)',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box sx={{ 
                                bgcolor: 'rgba(255,255,255,0.2)', 
                                borderRadius: '12px', 
                                p: 1.5, 
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <DescriptionIcon sx={{ fontSize: 28 }} />
                            </Box>
                            <Box>
                                <Typography variant="h6" fontWeight="600">
                                    {userData ? [
                                        userData.lastname || '',
                                        userData.firstname || '',
                                        userData.middlename || ''
                                    ].filter(Boolean).join(' ') : 'Doctor'} - {t('hisobot')}
                                </Typography>
                                <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
                                    {t('hisobotlar')}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>

                    {/* Content */}
                    <Box sx={{ 
                        p: 3, 
                        pt: 2, 
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3
                    }}>
                        {/* Statistics Summary */}
                        {filteredReports.length > 0 && (
                            <Box>
                                <Grid container spacing={3}>
                                    <Grid item xs={12} sm={4}>
                                        <Paper sx={{ 
                                            p: 3, 
                                            textAlign: 'center', 
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
                                            color: 'white',
                                            borderRadius: '16px',
                                            boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)',
                                            transition: 'transform 0.2s ease',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: '0 12px 32px rgba(102, 126, 234, 0.4)',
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
                                            background: 'linear-gradient(135deg, #56ab2f 0%, #a8e6cf 100%)', 
                                            color: 'white',
                                            borderRadius: '16px',
                                            boxShadow: '0 8px 24px rgba(86, 171, 47, 0.3)',
                                            transition: 'transform 0.2s ease',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: '0 12px 32px rgba(86, 171, 47, 0.4)',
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
                                            background: 'linear-gradient(135deg, #3498db 0%, #85c1e9 100%)', 
                                            color: 'white',
                                            borderRadius: '16px',
                                            boxShadow: '0 8px 24px rgba(52, 152, 219, 0.3)',
                                            transition: 'transform 0.2s ease',
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                boxShadow: '0 12px 32px rgba(52, 152, 219, 0.4)',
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
                            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                            background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
                            border: '1px solid rgba(102, 126, 234, 0.1)'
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
                                            backgroundColor: '#fff',
                                            borderRadius: '12px',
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
                                            backgroundColor: '#fff',
                                            borderRadius: '12px',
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
                                        borderColor: '#667eea',
                                        color: '#667eea',
                                        '&:hover': {
                                            borderColor: '#764ba2',
                                            backgroundColor: 'rgba(102, 126, 234, 0.04)'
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
                            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                            border: '1px solid rgba(0,0,0,0.05)',
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                            <Box sx={{ 
                                px: 3, 
                                py: 2,
                                borderBottom: '1px solid rgba(0,0,0,0.06)',
                                backgroundColor: '#f8f9fa',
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
                                    <CircularProgress />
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
                                                    <Typography sx={{ fontWeight: 500 }}>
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
                                                        color={params.value === 'naqd' ? 'success' : 'primary'}
                                                        size="small"
                                                        sx={{ fontWeight: 600 }}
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
                                                    return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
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
                                                        whiteSpace: 'nowrap'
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
                                                borderBottom: '1px solid rgba(0,0,0,0.06)',
                                                py: 1.5,
                                                px: 2,
                                            },
                                            '& .MuiDataGrid-columnHeaders': {
                                                backgroundColor: '#f8f9fa',
                                                borderBottom: '2px solid #e9ecef',
                                                fontWeight: 'bold',
                                                fontSize: '14px',
                                                color: 'text.primary',
                                                '& .MuiDataGrid-columnHeader': {
                                                    px: 2,
                                                },
                                            },
                                            '& .MuiDataGrid-row': {
                                                '&:hover': {
                                                    backgroundColor: 'rgba(102, 126, 234, 0.04)',
                                                },
                                                '&:nth-of-type(even)': {
                                                    backgroundColor: 'rgba(0,0,0,0.02)',
                                                },
                                            },
                                            '& .MuiDataGrid-footerContainer': {
                                                borderTop: '2px solid #e9ecef',
                                                backgroundColor: '#f8f9fa',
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
                </Box>
            </Box>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

