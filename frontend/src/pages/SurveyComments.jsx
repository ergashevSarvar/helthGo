import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Autocomplete,
    Box,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Grid,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
    Button,
    Divider,
    useTheme as useMuiTheme,
} from '@mui/material';
import {
    AccessTime as AccessTimeIcon,
    Search as SearchIcon,
    Refresh as RefreshIcon,
    FilterList as FilterListIcon,
    ThumbUpAlt as ThumbUpIcon,
    ThumbDownAlt as ThumbDownIcon,
    Send as SendIcon,
    Message as MessageIcon,
    DateRange as DateRangeIcon,
    Person as PersonIcon,
    Reply as ReplyIcon,
    Close as CloseIcon
} from '@mui/icons-material';
import ModernLayout from '../components/ModernLayout';
import { useTheme } from '../context/ThemeContext';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

const formatDateTime = (value) => {
    if (!value) return '-';
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
        const day = String(parsed.getDate()).padStart(2, '0');
        const month = String(parsed.getMonth() + 1).padStart(2, '0');
        const year = parsed.getFullYear();
        const hours = String(parsed.getHours()).padStart(2, '0');
        const minutes = String(parsed.getMinutes()).padStart(2, '0');
        return `${day}.${month}.${year} ${hours}:${minutes}`;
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

const StatCard = ({ title, value, icon, color, isDark }) => (
    <Card
        sx={{
            height: '100%',
            borderRadius: '16px',
            background: isDark
                ? 'linear-gradient(145deg, rgba(30,41,59,0.7) 0%, rgba(15,23,42,0.6) 100%)'
                : 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.2)' : '0 4px 20px rgba(148,163,184,0.1)',
            border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(226,232,240,0.8)',
            transition: 'transform 0.2s',
            '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: isDark ? '0 8px 25px rgba(0,0,0,0.3)' : '0 8px 25px rgba(148,163,184,0.15)',
            }
        }}
    >
        <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Stack direction="row" alignItems="center" spacing={2}>
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: '12px',
                        display: 'flex',
                        background: color + (isDark ? '22' : '15'),
                        color: color,
                    }}
                >
                    {icon}
                </Box>
                <Box>
                    <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        {title}
                    </Typography>
                    <Typography variant="h5" fontWeight={700} sx={{ color: isDark ? '#fff' : '#1e293b' }}>
                        {typeof value === 'number' ? value.toLocaleString() : value}
                    </Typography>
                </Box>
            </Stack>
        </CardContent>
    </Card>
);

export default function SurveyComments() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { theme } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';

    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    // Filters
    const [startDate, setStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 3);
        return d;
    });
    const [endDate, setEndDate] = useState(() => new Date());
    const [selectedDoctor, setSelectedDoctor] = useState(null); // { id, fio }
    const [search, setSearch] = useState('');

    // Reply state
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [sendingReply, setSendingReply] = useState(false);

    // Data
    const [comments, setComments] = useState([]);
    const [stats, setStats] = useState({ sent: 0, responses: 0, accepted: 0, rejected: 0 });
    const [doctorsList, setDoctorsList] = useState([]);

    const handleReplyClick = (bookingId, currentResponse) => {
        setReplyingTo(bookingId);
        setReplyText(currentResponse || '');
    };

    const handleCancelReply = () => {
        setReplyingTo(null);
        setReplyText('');
    };

    const handleSendReply = async (bookingId) => {
        if (!replyText.trim()) {
            toast.warn(t('reply_placeholder'));
            return;
        }

        setSendingReply(true);
        try {
            const res = await api.post('/api/booking-survey/reply', {
                bookingId,
                text: replyText
            });

            if (res.data.success) {
                toast.success(t('reply_success'));
                setReplyingTo(null);
                setReplyText('');

                // Update local state to show response immediately
                setComments(prev => prev.map(c => {
                    if (c.bookingId === bookingId) {
                        return { ...c, response: replyText };
                    }
                    return c;
                }));
            } else {
                toast.error(res.data.message || t('reply_error'));
            }
        } catch (err) {
            console.error(err);
            toast.error(t('reply_error'));
        } finally {
            setSendingReply(false);
        }
    };

    const fetchData = useCallback(async (silent = false) => {
        try {
            if (silent) setRefreshing(true);
            else setLoading(true);
            setError('');

            const params = {};
            if (startDate) params.start = startDate.getTime();
            if (endDate) params.end = endDate.getTime();
            if (selectedDoctor) params.doctorId = selectedDoctor.id;

            const response = await api.get('/api/booking-survey/getAcceptedComments', { params });
            if (response?.data?.resultCode === 0) {
                const data = response.data.data || {};
                setComments(Array.isArray(data.comments) ? data.comments : []);
                setStats(data.stats || { sent: 0, responses: 0, accepted: 0, rejected: 0 });
                setDoctorsList(Array.isArray(data.doctors) ? data.doctors : []);
            } else {
                setError(response?.data?.resultNote || t('survey_error_fetch'));
            }
        } catch (e) {
            setError(t('survey_error_fetch'));
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [startDate, endDate, selectedDoctor, t]);

    useEffect(() => {
        const user = getUserData();
        if (!user) {
            navigate('/login', { replace: true });
            return;
        }
        // Access control: Superadmin or Sarvar
        // Check both userType and user_type, and handle case-insensitivity
        const userType = (user.userType || user.user_type || '').toLowerCase();
        const hasAccess = user.login === 'Sarvar' || userType === 'superadmin';

        if (!hasAccess) {
            navigate('/dashboard', { replace: true });
            return;
        }
        setUserData(user);
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigate]);

    useEffect(() => {
        if (userData) {
            fetchData(true);
        }
    }, [startDate, endDate, selectedDoctor, fetchData]);


    const filteredComments = comments.filter((item) => {
        const term = search.trim().toLowerCase();
        if (!term) return true;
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

    if (!userData) return null;

    return (
        <ModernLayout
            user={userData}
            activeItem="survey_comments"
            onMenuItemClick={() => { }}
            title={t('survey_comments_title')}
        >
            <Box sx={{ px: { xs: 1, md: 3 }, pb: 3 }}>

                {/* Stats Section */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={6} md={3}>
                        <StatCard
                            title={t('survey_total_sent')}
                            value={stats.sent}
                            icon={<SendIcon />}
                            color="#3b82f6"
                            isDark={isDark}
                        />
                    </Grid>
                    <Grid item xs={6} md={3}>
                        <StatCard
                            title={t('survey_responses')}
                            value={stats.responses}
                            icon={<MessageIcon />}
                            color="#8b5cf6"
                            isDark={isDark}
                        />
                    </Grid>
                    <Grid item xs={6} md={3}>
                        <StatCard
                            title={t('survey_accepted')}
                            value={stats.accepted}
                            icon={<ThumbUpIcon />}
                            color="#10b981"
                            isDark={isDark}
                        />
                    </Grid>
                    <Grid item xs={6} md={3}>
                        <StatCard
                            title={t('survey_rejected')}
                            value={stats.rejected}
                            icon={<ThumbDownIcon />}
                            color="#ef4444"
                            isDark={isDark}
                        />
                    </Grid>
                </Grid>

                {/* Filters & Content */}
                <Paper
                    elevation={0}
                    sx={{
                        p: { xs: 2, md: 3 },
                        borderRadius: '24px',
                        background: isDark
                            ? 'linear-gradient(145deg, rgba(28,30,45,0.95) 0%, rgba(18,20,33,0.9) 100%)'
                            : 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(148,163,184,0.1)',
                        boxShadow: isDark ? '0 10px 30px rgba(0,0,0,0.35)' : '0 10px 30px rgba(148,163,184,0.1)',
                    }}
                >
                    {/* Filter Bar */}
                    <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
                        <Grid item xs={12} md={3}>
                            <TextField
                                label={t('survey_date_start')}
                                type="date"
                                value={startDate ? startDate.toISOString().split('T')[0] : ''}
                                onChange={(e) => setStartDate(e.target.value ? new Date(e.target.value) : null)}
                                size="small"
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    '& .MuiOutlinedInput-root': { borderRadius: '12px' }
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                label={t('survey_date_end')}
                                type="date"
                                value={endDate ? endDate.toISOString().split('T')[0] : ''}
                                onChange={(e) => setEndDate(e.target.value ? new Date(e.target.value) : null)}
                                size="small"
                                fullWidth
                                InputLabelProps={{ shrink: true }}
                                sx={{
                                    '& .MuiOutlinedInput-root': { borderRadius: '12px' }
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <Autocomplete
                                options={doctorsList}
                                getOptionLabel={(option) => option.fio || ''}
                                value={selectedDoctor}
                                onChange={(event, newValue) => setSelectedDoctor(newValue)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label={t('survey_filter_doctor')}
                                        size="small"
                                        fullWidth
                                        sx={{
                                            '& .MuiOutlinedInput-root': { borderRadius: '12px' }
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <Box component="li" {...props} key={option.id}>
                                        {option.fio}
                                    </Box>
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} md={3}>
                            <TextField
                                fullWidth
                                size="small"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={t('survey_filter_search')}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': { borderRadius: '12px' }
                                }}
                            />
                        </Grid>
                    </Grid>

                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                        <Typography variant="h6" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <FilterListIcon color="primary" /> {t('survey_comments_title')}
                            <Chip
                                label={filteredComments.length}
                                size="small"
                                color="primary"
                                sx={{ ml: 1, borderRadius: '8px', fontWeight: 600 }}
                            />
                        </Typography>
                        <IconButton
                            onClick={() => fetchData(true)}
                            disabled={refreshing}
                            sx={{
                                background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)',
                                borderRadius: '10px'
                            }}
                        >
                            {refreshing ? <CircularProgress size={20} /> : <RefreshIcon />}
                        </IconButton>
                    </Stack>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2, borderRadius: '12px' }}>
                            {error}
                        </Alert>
                    )}

                    {loading && !refreshing ? (
                        <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
                            <CircularProgress />
                        </Box>
                    ) : filteredComments.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: 'center', opacity: 0.6 }}>
                            <Typography variant="h6">{t('survey_no_comments')}</Typography>
                        </Box>
                    ) : (
                        <Stack spacing={2}>
                            {filteredComments.map((row, index) => (
                                <Paper
                                    key={row?.surveyId || `${row?.bookingId}-${index}`}
                                    sx={{
                                        p: 2,
                                        borderRadius: '16px',
                                        background: isDark ? 'rgba(30,41,59,0.4)' : '#fff',
                                        border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(226,232,240,0.8)',
                                        boxShadow: 'none',
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            background: isDark ? 'rgba(30,41,59,0.6)' : '#fafafa',
                                            boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.2)' : '0 4px 12px rgba(148,163,184,0.1)',
                                        }
                                    }}
                                >
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={4}>
                                            <Typography variant="subtitle2" fontWeight={600} noWrap>
                                                <Typography component="span" variant="caption" color="text.secondary" sx={{ mr: 1 }}>
                                                    {t('booking_doctor')}:
                                                </Typography>
                                                {row?.doctorFio || '-'}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} sm={4}>
                                            <Typography variant="subtitle2" fontWeight={600} noWrap>
                                                <Typography component="span" variant="caption" color="text.secondary" sx={{ mr: 1 }}>
                                                    {t('booking_patient')}:
                                                </Typography>
                                                {row?.patientFio || '-'}
                                                {row?.patientPhone && (
                                                    <Typography component="span" variant="caption" color="primary" sx={{ ml: 1, fontWeight: 500 }}>
                                                        {row.patientPhone}
                                                    </Typography>
                                                )}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12} sm={4}>
                                            <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600, textAlign: { sm: 'right' } }}>
                                                <Typography component="span" variant="caption" color="text.secondary" sx={{ mr: 1 }}>
                                                    {t('booking_start_time')}:
                                                </Typography>
                                                {formatDateTime(row?.startTime)}
                                            </Typography>
                                        </Grid>
                                        <Grid item xs={12}>
                                            <Box
                                                sx={{
                                                    mt: 1,
                                                    p: 1.5,
                                                    borderRadius: '12px',
                                                    background: isDark ? 'rgba(0,0,0,0.2)' : 'rgba(241,245,249,0.8)',
                                                    borderLeft: `4px solid ${theme.colors.primary}`,
                                                    position: 'relative'
                                                }}
                                            >
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleReplyClick(row.bookingId, row.response)}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: 4,
                                                        right: 4,
                                                        opacity: 0.6,
                                                        '&:hover': { opacity: 1, background: 'rgba(0,0,0,0.05)' }
                                                    }}
                                                    title={t('reply')}
                                                >
                                                    <ReplyIcon fontSize="small" />
                                                </IconButton>

                                                <Typography variant="body2" sx={{ fontStyle: 'italic', lineHeight: 1.6, pr: 4 }}>
                                                    "{row?.description || '-'}"
                                                </Typography>
                                            </Box>

                                            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1 }}>
                                                <Chip
                                                    label={`ID: ${row?.bookingId}`}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{ fontSize: '0.7rem', height: 20, opacity: 0.7 }}
                                                />
                                                <Typography variant="caption" color="text.secondary">
                                                    {formatDateTime(row?.surveyTime)}
                                                </Typography>
                                            </Stack>

                                            {row.response && (
                                                <Box
                                                    sx={{
                                                        mt: 2,
                                                        p: 2,
                                                        borderRadius: '12px',
                                                        background: isDark ? 'rgba(76, 175, 80, 0.1)' : '#f0fdf4',
                                                        border: `1px solid ${isDark ? 'rgba(76, 175, 80, 0.3)' : '#bbf7d0'}`,
                                                    }}
                                                >
                                                    <Typography variant="caption" color="success.main" fontWeight={600} sx={{ display: 'block', mb: 0.5 }}>
                                                        {t('admin_response')}:
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
                                                        {row.response}
                                                    </Typography>
                                                </Box>
                                            )}

                                            {replyingTo === row.bookingId && (
                                                <Box sx={{ mt: 2, p: 2, background: isDark ? 'rgba(0,0,0,0.2)' : '#f8fafc', borderRadius: '12px', border: '1px dashed rgba(148,163,184,0.4)' }}>
                                                    <TextField
                                                        fullWidth
                                                        multiline
                                                        rows={3}
                                                        placeholder={t('reply_placeholder')}
                                                        value={replyText}
                                                        onChange={(e) => setReplyText(e.target.value)}
                                                        sx={{ mb: 2 }}
                                                        disabled={sendingReply}
                                                        defaultValue={row.response || ''}
                                                    />
                                                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                        <Button
                                                            size="small"
                                                            onClick={handleCancelReply}
                                                            disabled={sendingReply}
                                                            color="inherit"
                                                        >
                                                            {t('cancel_reply')}
                                                        </Button>
                                                        <Button
                                                            variant="contained"
                                                            size="small"
                                                            onClick={() => handleSendReply(row.bookingId)}
                                                            disabled={sendingReply}
                                                            startIcon={sendingReply ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
                                                        >
                                                            {t('send_reply')}
                                                        </Button>
                                                    </Stack>
                                                </Box>
                                            )}
                                        </Grid>
                                    </Grid>
                                </Paper>
                            ))}
                        </Stack>
                    )}
                </Paper>
            </Box>
        </ModernLayout >
    );
}
