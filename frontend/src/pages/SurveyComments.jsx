import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Grid,
    InputAdornment,
    Paper,
    TextField,
    Typography,
    useTheme as useMuiTheme,
} from '@mui/material';
import {
    AccessTime as AccessTimeIcon,
    CheckCircle as CheckCircleIcon,
    MedicalServices as MedicalServicesIcon,
    Person as PersonIcon,
    Refresh as RefreshIcon,
    Search as SearchIcon,
    Textsms as TextsmsIcon,
} from '@mui/icons-material';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const formatDateTime = (value) => {
    if (!value) return '-';
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleString('uz-UZ', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    }
    return String(value).replace('T', ' ');
};

const getUserData = () => {
    try {
        const raw = localStorage.getItem('userData');
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
};

export default function SurveyComments() {
    const navigate = useNavigate();
    const { theme } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';

    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [rows, setRows] = useState([]);

    const fetchData = useCallback(async (silent = false) => {
        try {
            if (silent) setRefreshing(true);
            else setLoading(true);
            setError('');

            const response = await api.get('/api/booking-survey/getAcceptedComments');
            if (response?.data?.resultCode === 0) {
                setRows(Array.isArray(response?.data?.data) ? response.data.data : []);
            } else {
                setError(response?.data?.resultNote || "Ma'lumotlarni olishda xatolik");
            }
        } catch (e) {
            setError("Ma'lumotlarni olishda xatolik yuz berdi");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        const user = getUserData();
        if (!user) {
            navigate('/login', { replace: true });
            return;
        }
        if (user?.login !== 'Sarvar') {
            navigate('/dashboard', { replace: true });
            return;
        }
        setUserData(user);
        fetchData();
    }, [fetchData, navigate]);

    const filteredRows = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return rows;
        return rows.filter((item) => {
            const haystack = [
                item?.doctorFio,
                item?.patientFio,
                item?.description,
                item?.bookingId,
                formatDateTime(item?.startTime),
            ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return haystack.includes(term);
        });
    }, [rows, search]);

    const totalComments = filteredRows.length;

    if (!userData) return null;

    return (
        <ModernLayout
            user={userData}
            activeItem="survey_comments"
            onMenuItemClick={() => { }}
            title="So'rovnomalar"
        >
            <Box sx={{ px: { xs: 1, md: 2 }, pb: 2 }}>
                <Paper
                    sx={{
                        p: { xs: 2, md: 2.5 },
                        borderRadius: '18px',
                        background: isDark
                            ? 'linear-gradient(145deg, rgba(28,30,45,0.9) 0%, rgba(18,20,33,0.85) 100%)'
                            : 'linear-gradient(145deg, #ffffff 0%, #f4f9ff 100%)',
                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(14,116,144,0.12)',
                        boxShadow: isDark ? '0 10px 28px rgba(0,0,0,0.35)' : '0 10px 28px rgba(14,116,144,0.12)',
                    }}
                >
                    <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <TextsmsIcon sx={{ color: theme.colors.primary }} />
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                So'rovnoma izohlari
                            </Typography>
                        </Box>
                        <Button
                            variant="outlined"
                            startIcon={refreshing ? <CircularProgress size={16} /> : <RefreshIcon />}
                            onClick={() => fetchData(true)}
                            disabled={refreshing}
                            sx={{ borderRadius: '10px' }}
                        >
                            Yangilash
                        </Button>
                    </Box>

                    <Grid container spacing={1.5} sx={{ mt: 1 }}>
                        <Grid item xs={12} md={6}>
                            <Paper
                                sx={{
                                    p: 1.5,
                                    borderRadius: '14px',
                                    background: isDark
                                        ? 'linear-gradient(135deg, rgba(21,101,192,0.22) 0%, rgba(30,136,229,0.14) 100%)'
                                        : 'linear-gradient(135deg, rgba(21,101,192,0.1) 0%, rgba(30,136,229,0.05) 100%)',
                                    border: '1px solid rgba(21,101,192,0.2)',
                                }}
                            >
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                    Jami izohlar (XA bosilgan)
                                </Typography>
                                <Typography variant="h5" sx={{ fontWeight: 800 }}>
                                    {totalComments}
                                </Typography>
                            </Paper>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                size="small"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Doctor, bemor, izoh, booking ID bo'yicha qidirish..."
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mt: { xs: 0, md: 1.2 },
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: '12px',
                                        background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.9)',
                                    },
                                }}
                            />
                        </Grid>
                    </Grid>
                </Paper>

                {error && (
                    <Alert severity="error" sx={{ mt: 2, borderRadius: '12px' }}>
                        {error}
                    </Alert>
                )}

                {loading ? (
                    <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
                        <CircularProgress />
                    </Box>
                ) : filteredRows.length === 0 ? (
                    <Paper sx={{ mt: 2, p: 4, borderRadius: '16px', textAlign: 'center' }}>
                        <Typography variant="body1" sx={{ opacity: 0.8 }}>
                            Hozircha ko'rsatishga izoh topilmadi.
                        </Typography>
                    </Paper>
                ) : (
                    <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        {filteredRows.map((row, index) => (
                            <Grid item xs={12} key={row?.surveyId || `${row?.bookingId}-${index}`}>
                                <Paper
                                    sx={{
                                        p: { xs: 1.75, md: 2.25 },
                                        borderRadius: '16px',
                                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(2,132,199,0.12)',
                                        background: isDark
                                            ? 'linear-gradient(140deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)'
                                            : 'linear-gradient(140deg, rgba(248,252,255,0.95) 0%, #ffffff 100%)',
                                        boxShadow: isDark
                                            ? '0 8px 24px rgba(0,0,0,0.25)'
                                            : '0 8px 24px rgba(2,132,199,0.08)',
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                                            <Chip
                                                icon={<CheckCircleIcon />}
                                                label="XA (accepted=1)"
                                                size="small"
                                                sx={{
                                                    fontWeight: 700,
                                                    backgroundColor: 'rgba(22,163,74,0.15)',
                                                    color: '#15803d',
                                                    border: '1px solid rgba(22,163,74,0.35)',
                                                }}
                                            />
                                            <Chip
                                                size="small"
                                                label={`Booking ID: ${row?.bookingId || '-'}`}
                                                variant="outlined"
                                            />
                                        </Box>
                                        <Chip
                                            icon={<AccessTimeIcon />}
                                            size="small"
                                            label={`Izoh vaqti: ${formatDateTime(row?.surveyTime)}`}
                                            variant="outlined"
                                        />
                                    </Box>

                                    <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
                                        <Grid item xs={12} md={4}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <MedicalServicesIcon fontSize="small" sx={{ color: theme.colors.primary }} />
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>Doktor FIO:</Typography>
                                            </Box>
                                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                                                {row?.doctorFio || '-'}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={4}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <PersonIcon fontSize="small" sx={{ color: theme.colors.primary }} />
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>Bemor FIO:</Typography>
                                            </Box>
                                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                                                {row?.patientFio || '-'}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} md={4}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <AccessTimeIcon fontSize="small" sx={{ color: theme.colors.primary }} />
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>Qabul vaqti:</Typography>
                                            </Box>
                                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                                                {formatDateTime(row?.startTime)}
                                            </Typography>
                                        </Grid>
                                    </Grid>

                                    <Paper
                                        sx={{
                                            mt: 1.5,
                                            p: 1.5,
                                            borderRadius: '12px',
                                            background: isDark ? 'rgba(15,23,42,0.55)' : 'rgba(240,249,255,0.9)',
                                            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(2,132,199,0.12)',
                                        }}
                                    >
                                        <Typography variant="caption" sx={{ opacity: 0.8, fontWeight: 700 }}>
                                            Izoh
                                        </Typography>
                                        <Typography variant="body2" sx={{ mt: 0.5, lineHeight: 1.6 }}>
                                            {row?.description || '-'}
                                        </Typography>
                                    </Paper>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Box>
        </ModernLayout>
    );
}
