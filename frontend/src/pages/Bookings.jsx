// src/pages/Bookings.jsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Drawer,
    Divider,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Chip,
    Pagination,
    PaginationItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    CircularProgress,
    Popover,
    Grid,
    InputAdornment,
    Autocomplete,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormLabel,
    Switch,
    Tooltip,
    Popper,
} from '@mui/material';
import {
    DataGrid,
    useGridApiRef,
    gridPageCountSelector,
    gridPageSelector,
    useGridApiContext,
    useGridSelector
} from '@mui/x-data-grid';
import { useQuery } from '@tanstack/react-query';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Search as SearchIcon,
    FilterList as FilterIcon,
    QrCode2 as QrCodeIcon,
    AccessTime as AccessTimeIcon,
    OpenInNew as OpenInNewIcon,
    ContentCopy as ContentCopyIcon,
    Print as PrintIcon,
    Close as CloseIcon,
    NavigateBefore as NavigateBeforeIcon,
    NavigateNext as NavigateNextIcon,
    Visibility as VisibilityIcon,
    RestoreFromTrash as RestoreFromTrashIcon,
    DeleteOutline as DeleteOutlineIcon,
    Dns as DnsIcon,
    History as HistoryIcon,
    CalendarMonth as CalendarMonthIcon,
    InfoOutlined as InfoOutlinedIcon,
    MoreVert as MoreVertIcon,
    Handshake as HandshakeIcon
} from '@mui/icons-material';
import { toast, ToastContainer } from 'react-toastify';
import DoctorScheduleBoard from '../components/DoctorScheduleBoard';
import { useTranslation } from 'react-i18next';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import FileDownloadRoundedIcon from '@mui/icons-material/FileDownloadRounded';
import { QRCodeCanvas } from 'qrcode.react';

import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import ModernLayout from '../components/ModernLayout';
import DraggableFab from '../components/DraggableFab';
import BookingHistoryModal from '../components/BookingHistoryModal';
import api from '../api/axios';
import { topCategoryAPI, categoryAPI, lowCategoryAPI, roomAPI } from '../api/categories';
import { partnerAPI } from '../api/partners';
import { setFavicon } from '../utils/favicon';
import logoImage from '../assets/logo_main.png';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';

// Helper function to safely format dates using local time (avoid UTC shift)
const safeDateToISOString = (dateValue, format = 'full') => {
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (!(date instanceof Date) || isNaN(date)) return '';

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    if (format === 'date') {
        return `${year}-${month}-${day}`;
    }

    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hour}:${minute}`;
};

// dd.mm.yyyy hour:minute for patient history modal
const formatDateDdMmYyyyHhMm = (dateValue) => {
    if (!dateValue) return '';
    const date = new Date(dateValue);
    if (!(date instanceof Date) || isNaN(date)) return '';
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
};

const isInCustomInsTimeRange = (insTime, dateFrom, dateTo) => {
    if (!insTime || !dateFrom || !dateTo) return false;
    const createdAt = new Date(insTime);
    if (Number.isNaN(createdAt.getTime())) return false;
    const startBoundary = new Date(`${dateFrom}T03:00:00`);
    const endBoundaryExclusive = new Date(`${dateTo}T03:00:00`);
    endBoundaryExclusive.setDate(endBoundaryExclusive.getDate() + 1);
    return createdAt >= startBoundary && createdAt < endBoundaryExclusive;
};

// Custom Pagination Component for a more modern look
const CustomPagination = () => {
    const apiRef = useGridApiContext();
    const page = useGridSelector(apiRef, gridPageSelector);
    const pageCount = useGridSelector(apiRef, gridPageCountSelector);
    const { theme } = useTheme();
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { t } = useTranslation();

    // Get current page size from state
    const paginationModel = useGridSelector(apiRef, (state) => state.pagination.paginationModel);
    const pageSize = paginationModel?.pageSize || 10;
    const totalRows = useGridSelector(apiRef, (state) => state.rows.totalRowCount);

    // Helper function to safely convert hex to rgba in this scope
    const hexToRgbaLocal = (hex, alpha) => {
        if (!hex || typeof hex !== 'string') return `rgba(102, 126, 234, ${alpha || 1})`;
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    return (
        <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            p: 1.5,
            gap: 2,
            flexWrap: 'wrap',
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgbaLocal(theme.colors.primary, 0.1)}`,
        }}>
            {/* Rows per page selector */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {t('rows_per_page') || 'Ko\'rsatish:'}
                </Typography>
                <Select
                    value={pageSize}
                    onChange={(e) => apiRef.current.setPageSize(Number(e.target.value))}
                    size="small"
                    variant="outlined"
                    MenuProps={{
                        anchorOrigin: { vertical: 'top', horizontal: 'left' },
                        transformOrigin: { vertical: 'bottom', horizontal: 'left' },
                    }}
                    sx={{
                        borderRadius: '10px',
                        height: '34px',
                        minWidth: '75px',
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: theme.colors.primary,
                        },
                    }}
                >
                    {[5, 10, 25, 50, 100].map((size) => (
                        <MenuItem key={size} value={size} sx={{ fontWeight: 500 }}>{size}</MenuItem>
                    ))}
                </Select>
                <Typography variant="body2" sx={{ color: 'text.secondary', ml: 1, fontWeight: 500 }}>
                    {t('total') || 'Jami'}: <Box component="span" sx={{ color: 'text.primary', fontWeight: 700 }}>{totalRows}</Box>
                </Typography>
            </Box>

            {/* Pagination controls */}
            <Pagination
                color="primary"
                shape="rounded"
                variant="outlined"
                page={page + 1}
                count={pageCount}
                onChange={(event, value) => apiRef.current.setPage(value - 1)}
                renderItem={(item) => (
                    <PaginationItem
                        slots={{ previous: NavigateBeforeIcon, next: NavigateNextIcon }}
                        {...item}
                        sx={{
                            borderRadius: '10px',
                            fontWeight: 700,
                            minWidth: '36px',
                            height: '36px',
                            fontSize: '0.875rem',
                            border: '1px solid',
                            borderColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)',
                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                            '&.Mui-selected': {
                                background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%) !important`,
                                color: 'white',
                                border: 'none',
                                boxShadow: `0 4px 12px ${hexToRgbaLocal(theme.colors.primary, 0.4)}`,
                                '&:hover': {
                                    transform: 'translateY(-1px) scale(1.05)',
                                    boxShadow: `0 6px 16px ${hexToRgbaLocal(theme.colors.primary, 0.5)}`,
                                }
                            },
                            '&:hover': {
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)',
                                transform: 'translateY(-1px)',
                                borderColor: theme.colors.primary,
                            }
                        }}
                    />
                )}
            />
        </Box>
    );
};

// Cache Payme status per booking to avoid repeated requests
const paymeStatusCache = new Map();

// Helper component for Price Tooltip with Payme Status check
const PriceWithTooltip = ({ params, filters, t, i18n }) => {
    const [paymeStatus, setPaymeStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const priceElectron = params.row.priceElectron || 0;

    const handleOpen = async () => {
        setOpen(true);
        if (paymeStatus) return; // Already fetched

        // If Payme amount is 0, don't fetch status
        if (priceElectron <= 0) {
            setPaymeStatus('NOT_APPLICABLE');
            return;
        }

        try {
            setLoading(true);
            const res = await api.get(`/api/booking/payme-status/${params.row.id}`);
            if (res.data && res.data.resultCode === 0 && res.data.data) {
                setPaymeStatus(res.data.data.status); // "PAID" or "NOT_PAID"
            }
        } catch (e) {
            console.error("Error fetching payme status", e);
            setPaymeStatus("ERROR");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setOpen(false);
    };

    const total = (params.row.priceCash || 0) + (params.row.priceCard || 0) + (params.row.priceElectron || 0) + (params.row.priceClick || 0);

    // Dynamic Price Display based on Filter
    const paymentFilter = (filters.paymentType || '').toLowerCase();
    let displayPrice = 0;

    if (paymentFilter === 'cash') {
        displayPrice = params.row.priceCash || 0;
    } else if (paymentFilter === 'card') {
        displayPrice = params.row.priceCard || 0;
    } else if (paymentFilter === 'payme' || paymentFilter === 'electronic') {
        displayPrice = params.row.priceElectron || 0;
    } else if (paymentFilter === 'click') {
        displayPrice = params.row.priceClick || 0;
    } else {
        displayPrice = total > 0 ? total : (params.value || 0);
    }

    const isMixed = params.row.paymentType === 'mixed';

    // Content to display
    const content = (
        <Typography variant="body2" fontWeight="600"
            sx={{
                width: 'auto', // Allow it to fit content
                minWidth: '100%', // But at least fill the cell if possible
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isMixed ? '#FFE0B2' : 'transparent',
                color: 'inherit',
                borderRadius: '8px',
                padding: '0 8px', // Ensure padding
                boxSizing: 'border-box',
                whiteSpace: 'nowrap',
                cursor: 'pointer' // Indicate interactivity
            }}
        >
            {displayPrice.toLocaleString()} {t('sum')}
        </Typography>
    );

    const tooltipContent = (
        <Box sx={{ textAlign: 'left', p: 0.5, minWidth: 150 }}>
            <Typography variant="caption" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <span>{t('filter_cash') || 'Naqd'}:</span>
                <b>{(params.row.priceCash || 0).toLocaleString()}</b>
            </Typography>
            <Typography variant="caption" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <span>{t('filter_card') || 'Terminal'}:</span>
                <b>{(params.row.priceCard || 0).toLocaleString()}</b>
            </Typography>
            <Typography variant="caption" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <span>{t('filter_electronic') || 'Elektron'}:</span>
                <b>{(params.row.priceElectron || 0).toLocaleString()}</b>
            </Typography>
            <Typography variant="caption" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <span>{t('filter_click') || 'Click'}:</span>
                <b>{(params.row.priceClick || 0).toLocaleString()}</b>
            </Typography>
            <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.2)' }} />
            <Typography variant="caption" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <span>{t('check_total') || 'Jami'}:</span>
                <b>{total.toLocaleString()}</b>
            </Typography>

            <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.2)' }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                <Typography variant="caption">Payme:</Typography>
                {loading ? (
                    <CircularProgress size={10} color="inherit" />
                ) : (
                    <Chip
                        label={
                            paymeStatus === 'PAID' ? (i18n.language === 'ru' ? '\u041e\u043f\u043b\u0430\u0447\u0435\u043d\u043e' : "To'langan") :
                                paymeStatus === 'NOT_PAID' ? (i18n.language === 'ru' ? '\u041d\u0435 \u043e\u043f\u043b\u0430\u0447\u0435\u043d\u043e' : "To'lanmagan") :
                                    paymeStatus === 'NOT_APPLICABLE' ? (i18n.language === 'ru' ? '\u041d\u0435 \u0440\u0430\u0441\u0441\u0447\u0438\u0442\u0430\u043d\u043e' : 'Hisoblanmagan') :
                                        paymeStatus === 'ERROR' ? "Error" : "-"
                        }
                        size="small"
                        color={
                            paymeStatus === 'PAID' ? "success" :
                                paymeStatus === 'NOT_APPLICABLE' ? "warning" : "error"
                        }
                        sx={{ height: 18, fontSize: '0.65rem' }}
                    />
                )}
            </Box>
        </Box>
    );

    if (!isMixed) {
        return content;
    }

    return (
        <Tooltip
            title={tooltipContent}
            open={open}
            onOpen={handleOpen}
            onClose={handleClose}
            arrow
            placement="bottom"
            disableInteractive={false} // Allow interacting with tooltip content if needed
            enterTouchDelay={0} // Improve mobile experience
        >
            {content}
        </Tooltip>
    );
};

// Helper component for Payment Status (Payme-aware)
const PaymentStatusChip = ({ params, t, getPaymentStatusText, getPaymentStatusColor }) => {
    const [paymeStatus, setPaymeStatus] = useState(() => paymeStatusCache.get(params.row.id) || null);
    const [loading, setLoading] = useState(false);

    const paymentTypeRaw = params.row.paymentType || params.row.paymmentType || '';
    const paymentType = typeof paymentTypeRaw === 'string' ? paymentTypeRaw.trim().toLowerCase() : '';
    const isPayme = paymentType === 'payme' || paymentType === 'electronic';

    useEffect(() => {
        let mounted = true;
        if (!isPayme) return undefined;
        if (params.row.statusPayment === 1) {
            setPaymeStatus('PAID');
            paymeStatusCache.set(params.row.id, 'PAID');
            return undefined;
        }

        const cached = paymeStatusCache.get(params.row.id);
        if (cached) {
            setPaymeStatus(cached);
            return undefined;
        }

        setLoading(true);
        api.get(`/api/booking/payme-status/${params.row.id}`)
            .then((res) => {
                if (!mounted) return;
                if (res.data && res.data.resultCode === 0 && res.data.data) {
                    const status = res.data.data.status;
                    setPaymeStatus(status);
                    paymeStatusCache.set(params.row.id, status);
                }
            })
            .catch((e) => {
                console.error("Error fetching payme status", e);
                if (mounted) {
                    setPaymeStatus("ERROR");
                }
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [isPayme, params.row.id, params.row.statusPayment]);

    if (!isPayme) {
        return (
            <Chip
                label={getPaymentStatusText(params.value)}
                color={getPaymentStatusColor(params.value)}
                size="small"
                sx={{ fontWeight: 'bold' }}
            />
        );
    }

    if (loading && !paymeStatus) {
        return (
            <Chip
                label={t('loading') || 'Loading'}
                color="warning"
                size="small"
                sx={{ fontWeight: 'bold' }}
            />
        );
    }

    const paid = paymeStatus === 'PAID' || params.row.statusPayment === 1;
    const statusValue = paid ? 1 : 0;

    return (
        <Chip
            label={getPaymentStatusText(statusValue)}
            color={getPaymentStatusColor(statusValue)}
            size="small"
            sx={{ fontWeight: 'bold' }}
        />
    );
};

const HoverActions = ({ params, isSuperAdmin, handleQrCodeClick, handleHistoryClick, handleDeleteClick, handleRescheduleClick, handleEditPatientClick }) => {
    const [anchorEl, setAnchorEl] = useState(null);
    const timeoutRef = useRef(null);

    const handleMouseEnter = (event) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setAnchorEl(event.currentTarget);
    };

    const handleMouseLeave = () => {
        timeoutRef.current = setTimeout(() => {
            setAnchorEl(null);
        }, 150);
    };

    const open = Boolean(anchorEl);

    // Qabul vaqtini o'zgartirish qoidalari
    const startRaw = params.row.startTime || params.row.start_time;
    const isPast = startRaw ? new Date(startRaw).getTime() < Date.now() : false;
    const isTg = String(params.row.bookType ?? params.row.book_type ?? '').toUpperCase() === 'TG';
    const notCompleted = (params.row.status ?? 0) !== 1;
    const canReschedule = isTg && notCompleted; // TG orqali qilingan, hali yakunlanmagan (ham kelajakdagi, ham o'tib ketgan)

    // QR logic
    const priceElectronVal = params.row.priceElectron ?? params.row.price_electron ?? 0;
    const noElectronAmount = (priceElectronVal <= 0 || !priceElectronVal);
    const isQrDisabled = params.row.statusPayment === 1 || noElectronAmount;

    return (
        <Box
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            sx={{ display: 'inline-flex', alignItems: 'center', ml: 0.5 }}
        >
            <IconButton
                size="small"
                sx={{
                    color: 'grey.700',
                    bgcolor: 'rgba(158, 158, 158, 0.15)',
                    '&:hover': { bgcolor: 'rgba(158, 158, 158, 0.25)' }
                }}
            >
                <MoreVertIcon fontSize="small" />
            </IconButton>
            <Popper
                open={open}
                anchorEl={anchorEl}
                placement="bottom-end"
                style={{ zIndex: 1300 }}
                modifiers={[
                    {
                        name: 'offset',
                        options: {
                            offset: [0, 8],
                        },
                    },
                ]}
            >
                <Paper
                    elevation={4}
                    sx={{
                        minWidth: 220,
                        display: 'flex',
                        flexDirection: 'column',
                        py: 1,
                        borderRadius: '16px',
                        overflow: 'hidden',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.12)'
                    }}
                    onMouseEnter={() => { if (timeoutRef.current) clearTimeout(timeoutRef.current); }}
                    onMouseLeave={handleMouseLeave}
                >
                    <MenuItem onClick={() => { if (!isQrDisabled) handleQrCodeClick(params.row); }} disabled={isQrDisabled} sx={{ py: 1.2 }}>
                        <QrCodeIcon sx={{ mr: 1.5, fontSize: 20 }} color={isQrDisabled ? "disabled" : "success"} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>QR KOD</Typography>
                    </MenuItem>
                    {isSuperAdmin && (
                        <MenuItem onClick={() => handleHistoryClick(params.row)} sx={{ py: 1.2 }}>
                            <HistoryIcon sx={{ mr: 1.5, fontSize: 20, color: '#29B6F6' }} />
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>O'zgarishlar tarixi</Typography>
                        </MenuItem>
                    )}
                    <MenuItem onClick={() => { if (canReschedule) handleRescheduleClick(params.row); }} disabled={!canReschedule} sx={{ py: 1.2 }}>
                        <AccessTimeIcon sx={{ mr: 1.5, fontSize: 20 }} color={canReschedule ? "primary" : "disabled"} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>Qabul vaqtini o'zgartirish</Typography>
                    </MenuItem>
                    <MenuItem onClick={() => handleEditPatientClick(params.row)} sx={{ py: 1.2 }}>
                        <EditIcon sx={{ mr: 1.5, fontSize: 20 }} color="secondary" />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>Bemorni o'zgartirish</Typography>
                    </MenuItem>
                    <MenuItem onClick={() => { if (isSuperAdmin) handleDeleteClick(params.row); }} disabled={!isSuperAdmin} sx={{ py: 1.2 }}>
                        <DeleteIcon sx={{ mr: 1.5, fontSize: 20 }} color={isSuperAdmin ? "error" : "disabled"} />
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>O'chirish</Typography>
                    </MenuItem>
                </Paper>
            </Popper>
        </Box>
    );
};

const PartnerTooltipCell = ({ params, t, getPatientDisplayName }) => {
    const [partnerData, setPartnerData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const partnerId = params.row.partnerId || params.row.partner_id;

    const handleOpen = async () => {
        setOpen(true);
        if (partnerData || !partnerId) return;

        try {
            setLoading(true);
            const res = await api.get(`/api/partner/${partnerId}`);
            if (res.data && res.data.resultCode === 0 && res.data.data) {
                setPartnerData(res.data.data);
            }
        } catch (e) {
            console.error("Error fetching partner data", e);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setOpen(false);
    };

    const patientName = getPatientDisplayName(params.row.patientId, params.row);

    if (!partnerId) {
        return (
            <Box sx={{ width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <Typography variant="body2">{patientName}</Typography>
            </Box>
        );
    }

    const price = params.row.price || 0;
    const bonusPercent = partnerData ? partnerData.bonusPercent : 0;
    const calculatedAmount = (price * bonusPercent) / 100;

    const tooltipContent = (
        <Box sx={{ textAlign: 'left', p: 0.5, minWidth: 200 }}>
            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 1 }}>
                    <CircularProgress size={16} color="inherit" />
                </Box>
            ) : partnerData ? (
                <>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                        {partnerData.lastname} {partnerData.firstname} {partnerData.middlename || ''}
                    </Typography>
                    <Divider sx={{ my: 0.5, borderColor: 'rgba(255,255,255,0.2)' }} />
                    <Typography variant="caption" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <span>{t('partner_share_percentage')}</span>
                        <b>{bonusPercent}%</b>
                    </Typography>
                    <Typography variant="caption" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                        <span>{t('partner_current_amount')}</span>
                        <b>{calculatedAmount.toLocaleString()} {t('currency_sum')}</b>
                    </Typography>
                </>
            ) : (
                <Typography variant="caption">{t('data_not_found')}</Typography>
            )}
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', overflow: 'hidden' }}>
            <Typography variant="body2" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {patientName}
            </Typography>
            <Tooltip
                title={tooltipContent}
                open={open}
                onOpen={handleOpen}
                onClose={handleClose}
                arrow
                placement="right"
                enterDelay={200}
                leaveDelay={200}
            >
                <IconButton size="small" sx={{ p: 0.2, ml: 0.5, color: '#1976d2', flexShrink: 0 }}>
                    <HandshakeIcon sx={{ fontSize: '1.2rem' }} />
                </IconButton>
            </Tooltip>
        </Box>
    );
};

export default function Bookings() {
    const [scheduleBoardOpen, setScheduleBoardOpen] = useState(false);
    const [activeItem, setActiveItem] = useState('bookings');
    const [loading, setLoading] = useState(true);
    const [tableLoading, setTableLoading] = useState(false);
    const [dialogLoading, setDialogLoading] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);

    // Filters
    const [showDeleted, setShowDeleted] = useState(false);

    const [checkDialogOpen, setCheckDialogOpen] = useState(false);
    const [checkBooking, setCheckBooking] = useState(null);
    const [checkDataLoading, setCheckDataLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState({ id: null, type: null });
    const [userData, setUserData] = useState(null);

    // History Modal
    const [historyModalOpen, setHistoryModalOpen] = useState(false);
    const [historyBookingId, setHistoryBookingId] = useState(null);
    const [historyPatientName, setHistoryPatientName] = useState('');

    // Reschedule modal: bemor vaqtida kelmasa navbatni boshqa kunga ko'chirish
    const [rescheduleModalOpen, setRescheduleModalOpen] = useState(false);

    // Change Patient FIO Modal
    const [editPatientModalOpen, setEditPatientModalOpen] = useState(false);
    const [editPatientData, setEditPatientData] = useState({
        id: '', // Booking ID
        patientId: '', // Selected Patient ID
        firstname: '',
        lastname: '',
        middlename: '',
        phone: '',
        gender: 'Ayol',
        birthDate: ''
    });
    const [editPatientSearchValue, setEditPatientSearchValue] = useState('');
    const [editPatientLoading, setEditPatientLoading] = useState(false);

    const handleEditPatientClick = (row) => {
        const pName = row.patientName || '';
        const nameParts = pName.split(' ');

        let pPhone = row.patientPhone || row.patient?.phone || row.patient?.phone1 || row.patient?.login || '';
        if (pPhone && !pPhone.startsWith('+')) {
            pPhone = '+' + pPhone;
        }

        let pGender = row.patient?.gender || 'Ayol';
        if (pGender.toLowerCase() === 'erkak' || pGender.toLowerCase() === 'mujskoy' || pGender.toLowerCase() === 'mujskoy jins') pGender = 'Erkak';
        else if (pGender.toLowerCase() === 'ayol' || pGender.toLowerCase() === 'jenskiy' || pGender.toLowerCase() === 'jenskiy jins') pGender = 'Ayol';

        let pBirthDate = row.patient?.birthDate || row.patient?.birth_date || '';
        if (pBirthDate && pBirthDate.includes('-')) {
            const parts = pBirthDate.split('-');
            if (parts[0].length === 4) pBirthDate = `${parts[2]}.${parts[1]}.${parts[0]}`;
            else pBirthDate = pBirthDate.replace(/-/g, '.');
        }

        setEditPatientData({
            id: row.id,
            patientId: row.patientId || row.patient?.id || '',
            firstname: row.patient?.firstname || nameParts[1] || '',
            lastname: row.patient?.lastname || nameParts[0] || '',
            middlename: row.patient?.middlename || nameParts[2] || '',
            phone: pPhone,
            gender: pGender,
            birthDate: pBirthDate
        });
        setEditPatientSearchValue(pName);
        setEditPatientModalOpen(true);
    };

    const handleEditPatientSave = async () => {
        try {
            setEditPatientLoading(true);

            // Construct payload based on whether it's an existing patient or new
            const payload = {
                patientId: editPatientData.patientId || null,
                firstname: editPatientData.firstname,
                lastname: editPatientData.lastname,
                middlename: editPatientData.middlename,
                phone: editPatientData.phone,
                gender: editPatientData.gender,
                birthDate: editPatientData.birthDate
            };

            const res = await api.put(`/api/booking/${editPatientData.id}/change-patient`, payload);
            if (res.data.resultCode === 0) {
                toast.success("Bemor muvaffaqiyatli o'zgartirildi");
                setEditPatientModalOpen(false);
                fetchBookings(); // Refresh grid
            } else {
                toast.error(res.data.message || "Xatolik yuz berdi");
            }
        } catch (err) {
            toast.error("Xatolik: " + err.message);
        } finally {
            setEditPatientLoading(false);
        }
    };
    const [rescheduleBooking, setRescheduleBooking] = useState(null);
    const [rescheduleDoctors, setRescheduleDoctors] = useState([]);
    const [rescheduleSelectedDoctor, setRescheduleSelectedDoctor] = useState(null);
    const [rescheduleSelectedDate, setRescheduleSelectedDate] = useState('');
    const [rescheduleSelectedTime, setRescheduleSelectedTime] = useState('');
    const [rescheduleDays, setRescheduleDays] = useState([]);
    const [rescheduleTimeSlots, setRescheduleTimeSlots] = useState([]);
    const [rescheduleSlotsLoading, setRescheduleSlotsLoading] = useState(false);

    // Bemor tarixi (offcanvas): yakunlangan/to'langan qabullar, info icon va modal
    const [patientHistoryData, setPatientHistoryData] = useState({ patientName: '', rows: [] });
    const [patientHistoryLoading, setPatientHistoryLoading] = useState(false);
    const [patientHistoryModalOpen, setPatientHistoryModalOpen] = useState(false);
    const [patientHistoryPage, setPatientHistoryPage] = useState(0);
    const [patientHistoryRowsPerPage, setPatientHistoryRowsPerPage] = useState(10);
    const [rescheduleSaveLoading, setRescheduleSaveLoading] = useState(false);
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();

    // Helper function to convert hex to rgba
    const hexToRgba = (hex, alpha) => {
        if (!hex || typeof hex !== 'string') {
            // Fallback to default color if hex is undefined or invalid
            return `rgba(102, 126, 234, ${alpha || 1})`; // Default primary color
        }
        // Remove # if present
        const cleanHex = hex.startsWith('#') ? hex : `#${hex}`;
        if (cleanHex.length !== 7) {
            // Invalid hex format, return fallback
            return `rgba(102, 126, 234, ${alpha || 1})`;
        }
        const r = parseInt(cleanHex.slice(1, 3), 16);
        const g = parseInt(cleanHex.slice(3, 5), 16);
        const b = parseInt(cleanHex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha || 1})`;
    };
    const interfacePanelSx = {
        p: 2,
        borderRadius: '12px',
        background: isDark
            ? `linear-gradient(180deg, ${theme.colors.surface} 0%, rgba(26, 26, 26, 0.9) 100%)`
            : `linear-gradient(180deg, #ffffff 0%, ${theme.colors.primary}08 100%)`,
        border: isDark
            ? `1px solid ${theme.colors.primary}30`
            : `1px solid ${theme.colors.primary}20`,
        boxShadow: isDark
            ? '0 10px 28px rgba(0, 0, 0, 0.35)'
            : `0 10px 28px ${theme.colors.primary}20`,
    };
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);

    // Derived patients list from enriched bookings to avoid loading all users
    // const patients = useMemo(() => {
    //     const list = [];
    //     const seen = new Set();
    //     bookings.forEach(b => {
    //         if (b.patient && b.patient.id && !seen.has(b.patient.id)) {
    //             list.push(b.patient);
    //             seen.add(b.patient.id);
    //         }
    //     });
    //     return list;
    // }, [bookings]);

    const [allPatients, setAllPatients] = useState([]);
    const [loadingPatients, setLoadingPatients] = useState(false);

    const fetchAllPatients = async () => {
        setLoadingPatients(true);
        try {
            const response = await api.post('/api/user/all', {});
            if (response.data.resultCode === 0) {
                const users = response.data.data || [];
                // Filter only patients
                const patientsList = users.filter(u =>
                    (u.userType === 'patient' || u.user_type === 'patient')
                );
                setAllPatients(patientsList);
            }
        } catch (error) {
            console.error('Error fetching all patients:', error);
            // toast.error('Bemorlarni yuklashda xatolik'); // Optional: don't spam errors
        } finally {
            setLoadingPatients(false);
        }
    };

    // FETCH DOCTORS with React Query
    const { data: doctors = [] } = useQuery({
        queryKey: ['doctors', userData?.userType, userData?.id],
        queryFn: async () => {
            const user = userData;
            const isRefSuperAdmin = [user?.userType, user?.user_type, user?.role].some(
                (v) => {
                    const role = String(v || '').toLowerCase().replace(/^role[_-]?/, '').trim();
                    return role === 'superadmin' || role === 'admin';
                }
            );

            if (isRefSuperAdmin) {
                const response = await api.post('/api/user/all', {});
                if (response.data.resultCode === 0) {
                    return (response.data.data || []).filter(
                        u => {
                            const uType = (u.userType || u.user_type || '').toLowerCase();
                            return uType === 'doctor' || uType === 'nurse';
                        }
                    );
                }
            } else {
                const response = await api.post('/api/doctor/all', {});
                if (response.data.resultCode === 0) {
                    return response.data.data || [];
                }
            }
            return [];
        },
        enabled: !!userData, // Only run if user data is loaded
        staleTime: 1000 * 60 * 5, // 5 minutes fresh
    });

    const [partners, setPartners] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [topCategories, setTopCategories] = useState([]);
    const [categories, setCategories] = useState([]);
    const [lowCategories, setLowCategories] = useState([]);
    const [selectedServiceTopCategory, setSelectedServiceTopCategory] = useState(null);
    const [selectedServiceCategory, setSelectedServiceCategory] = useState(null);
    const [selectedServiceRows, setSelectedServiceRows] = useState([]);
    const [serviceSearchText, setServiceSearchText] = useState('');
    const [timeSlotAnchor, setTimeSlotAnchor] = useState(null);
    const [timeSlotRowId, setTimeSlotRowId] = useState(null);
    const [timeSlotOptions, setTimeSlotOptions] = useState([]);
    const [timeSlotLoading, setTimeSlotLoading] = useState(false);
    const [doctorIdsByLowCategory, setDoctorIdsByLowCategory] = useState({});
    const [servicePickerAnchor, setServicePickerAnchor] = useState(null);
    const [servicePickerRowId, setServicePickerRowId] = useState(null);
    const [servicePickerTimes, setServicePickerTimes] = useState([]);
    const [servicePickerLoading, setServicePickerLoading] = useState(false);
    const [summaryAnchor, setSummaryAnchor] = useState(null);
    const summaryBoxRef = useRef(null);
    const summaryDragging = useRef(false);
    const summaryDragOffset = useRef({ x: 0, y: 0 });
    const skipServiceRemoveOnCloseRef = useRef(false);
    const originalPaymentSnapshotRef = useRef({
        total: 0,
        cash: 0,
        card: 0,
        electronic: 0,
        click: 0,
        statusPayment: 0,
    });
    const [summaryPosition, setSummaryPosition] = useState({ x: 0, y: 0 });

    const resetSummaryPosition = useCallback(() => {
        if (typeof window !== 'undefined') {
            setSummaryPosition({
                x: window.innerWidth - 300,
                y: window.innerHeight - 200,
            });
        }
    }, []);

    // Initial position
    useEffect(() => {
        resetSummaryPosition();
    }, [resetSummaryPosition]);

    // Handle window resize
    useEffect(() => {
        const handleResize = () => {
            setSummaryPosition(prev => {
                const maxX = window.innerWidth - 250;
                const maxY = window.innerHeight - 180;
                return {
                    x: Math.min(prev.x, maxX),
                    y: Math.min(prev.y, maxY),
                };
            });
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState('create'); // create, edit, view
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [bookingToDelete, setBookingToDelete] = useState(null);
    const [deleteComment, setDeleteComment] = useState('');
    const [deleteCommentError, setDeleteCommentError] = useState('');
    const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
    const [bookingToRestore, setBookingToRestore] = useState(null);
    const [qrDialogOpen, setQrDialogOpen] = useState(false);
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [loadingQr, setLoadingQr] = useState(false);

    const [editOrderDialogOpen, setEditOrderDialogOpen] = useState(false);
    const [editingOrderBooking, setEditingOrderBooking] = useState(null);
    const [newOrderNumber, setNewOrderNumber] = useState('');
    const { t, i18n } = useTranslation();
    // Fix: Treat 'admin' like 'superadmin' for doctor filtering purposes
    const isSuperAdmin = [userData?.userType, userData?.user_type, userData?.role].some(
        (v) => {
            const role = String(v || '').toLowerCase().replace(/^role[_-]?/, '').trim();
            return role === 'superadmin' || role === 'admin';
        }
    );
    // Debug: tekshirish uchun console da userData va isSuperAdmin ni ko'ring
    console.log('[Bookings] userData:', userData, 'isSuperAdmin:', isSuperAdmin, 'userType:', userData?.userType, 'user_type:', userData?.user_type, 'role:', userData?.role);

    // New logic: Only actual SuperAdmin can change date filters
    const isRealSuperAdmin = [userData?.userType, userData?.user_type, userData?.role].some(
        (v) => String(v || '').toLowerCase().replace(/^role[_-]?/, '').trim() === 'superadmin'
    );
    const isViewMode = dialogMode === 'view';
    const checkLocale = i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ';

    const roomNumberById = useMemo(() => {
        const map = new Map();
        rooms.forEach((room) => {
            if (room?.id !== undefined && room?.id !== null) {
                map.set(String(room.id), room.roomNumber);
            }
        });
        return map;
    }, [rooms]);



    const checkItems = useMemo(() => {
        if (!checkBooking) return [];
        if (checkBooking.serviceItems?.length) return checkBooking.serviceItems;
        return [{
            id: checkBooking.id,
            lowCategoryId: checkBooking.lowCategoryId,
            price: checkBooking.price,
            startTime: checkBooking.startTime,
            doctorId: checkBooking.doctorId,
            partnerId: checkBooking.partnerId,
        }];
    }, [checkBooking]);

    /** TOP_CATEGORY_ID=2 Р В Р вЂ Р В РІР‚С™Р Р†Р вЂљРЎСљ Laboratoriya. Agar barcha xizmatlar Lab bo'lsa, bitta checkda ketma-ket ko'rsatamiz. */
    const TOP_CATEGORY_LAB = 2;
    const isLabOnlyCheck = useMemo(() => {
        const items = checkBooking?.serviceItems;
        if (!items?.length) return false;
        return items.every((it) => Number(it.topCategoryId) === TOP_CATEGORY_LAB);
    }, [checkBooking?.serviceItems]);

    const isSingleDoctorCheck = useMemo(() => {
        const items = checkBooking?.serviceItems;
        if (!items?.length) return false;
        const firstDoctorId = items[0]?.doctorId;
        if (!firstDoctorId) return false;
        return items.every((it) => String(it.doctorId) === String(firstDoctorId));
    }, [checkBooking?.serviceItems]);

    const checkGroups = useMemo(() => {
        if (!checkItems.length) return [];
        const map = new Map();
        const order = [];
        checkItems.forEach((item) => {
            const key = String(item.doctorId || '');
            if (!map.has(key)) {
                map.set(key, []);
                order.push(key);
            }
            map.get(key).push(item);
        });
        return order.map((key) => ({
            doctorId: key,
            items: map.get(key),
        }));
    }, [checkItems]);

    // Get current date in YYYY-MM-DD format (Local time)
    const getCurrentDate = () => {
        const d = new Date();
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const [formData, setFormData] = useState({
        patientId: '',
        patientName: '',
        patientPhone: '',
        patientGender: 'Ayol',
        patientBirthDate: '',
        doctorId: '',
        lowCategoryId: null,
        topCategoryId: null,
        categoryId: null,
        status: 0,
        statusPayment: 0,
        description: '',
        price: 0,
        priceCash: 0,
        priceCard: 0,
        priceElectronic: 0,
        priceClick: 0,
        paymentMethod: 'cash',
        clickCheckFile: '',
        partnerId: '',
        selectedTimeSlot: '',
        startTime: '',
        finishedTime: '',
    });

    const isPaymentPaidForEdit = dialogMode === 'edit' && formData.statusPayment === 1;
    // Superadmin uchun to'langan bo'lsa ham xizmatlar readonly bo'lmasligi kerak
    const isServicesReadOnly = isViewMode || (isPaymentPaidForEdit && !isSuperAdmin);
    // Superadmin edit rejimida to'lov usulini ham o'zgartira oladi
    const isPaymentMethodEditable = !isViewMode && (isSuperAdmin || !isPaymentPaidForEdit);

    const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
    const [loadingTimeSlots, setLoadingTimeSlots] = useState(false);
    const [patientSearchValue, setPatientSearchValue] = useState('');
    const [doctorCategories, setDoctorCategories] = useState({
        topCategoryIds: new Set(),
        categoryIds: new Set(),
        lowCategoryIds: new Set(),
    });

    const [filters, setFilters] = useState(() => {
        const savedFilters = localStorage.getItem('bookingsFilters');
        const today = getCurrentDate();
        const defaultFilters = {
            status: 'all',
            dateFrom: today,
            dateTo: today,
            paymentType: 'all',
            statusPayment: 'all',
            doctor: 'all',
            bookingType: 'all',
        };

        // Check user role from localStorage immediately to enforce restrictions on initial load
        let isSuper = false;
        try {
            const storedUserData = localStorage.getItem('userData');
            if (storedUserData) {
                const u = JSON.parse(storedUserData);
                isSuper = [u.userType, u.user_type, u.role].some(
                    v => String(v || '').toLowerCase().replace(/^role[_-]?/, '').trim() === 'superadmin'
                );
            }
        } catch (e) {
            console.error('Error parsing userData for filter initialization:', e);
        }

        if (savedFilters) {
            try {
                const parsed = JSON.parse(savedFilters);
                // Force dateTo to current local date on refresh for everyone else (optional, kept from previous logic)
                return { ...defaultFilters, ...parsed, dateTo: today };
            } catch (e) {
                console.error('Error parsing saved filters:', e);
            }
        }
        return defaultFilters;
    });

    const [validationErrors, setValidationErrors] = useState({});
    const [clickCheckFileObject, setClickCheckFileObject] = useState(null);
    const [clickCheckPreviewOpen, setClickCheckPreviewOpen] = useState(false);
    const [clickCheckObjectUrl, setClickCheckObjectUrl] = useState('');
    const [searchText, setSearchText] = useState('');
    const [paginationModel, setPaginationModel] = useState(() => {
        const savedPageSize = localStorage.getItem('bookingsPageSize');
        return {
            page: 0,
            pageSize: savedPageSize ? parseInt(savedPageSize, 10) : 10,
        };
    });

    // Save pageSize to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('bookingsPageSize', paginationModel.pageSize);
    }, [paginationModel.pageSize]);
    const apiRef = useGridApiRef();
    const bookingsFetchRef = useRef(null);
    const showDeletedRef = useRef(showDeleted);
    const initialFetchDoneRef = useRef(false);
    const wsRefreshTimeoutRef = useRef(null);
    const lastWsRefreshRef = useRef(0);
    const servicePanelRef = useRef(null);
    const stompClientRef = useRef(null);

    useEffect(() => {
        if (!clickCheckFileObject) {
            setClickCheckObjectUrl('');
            return undefined;
        }
        const objectUrl = URL.createObjectURL(clickCheckFileObject);
        setClickCheckObjectUrl(objectUrl);
        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [clickCheckFileObject]);

    const clickCheckPreviewUrl = useMemo(() => {
        if (clickCheckObjectUrl) return clickCheckObjectUrl;
        if (formData.clickCheckFile) {
            const base = (api.defaults.baseURL || '').replace(/\/+$/, '');
            return `${base}/check/${formData.clickCheckFile}`;
        }
        return '';
    }, [clickCheckObjectUrl, formData.clickCheckFile]);

    const scrollServicePanelToBottom = () => {
        requestAnimationFrame(() => {
            const panel = servicePanelRef.current;
            if (panel) {
                panel.scrollTop = panel.scrollHeight;
            }
        });
    };

    useEffect(() => {
        // Set favicon
        setFavicon('/logo_main.png');

        const storedUserData = localStorage.getItem('userData');
        let user = null;
        if (storedUserData) {
            try {
                user = JSON.parse(storedUserData);
                setUserData(user);
            } catch (e) {
                console.error('Error parsing userData from localStorage:', e);
            }
        }
        fetchBookings(user);
        // fetchDoctors(user); // Replaced by useQuery
        // fetchPatients(); // Replaced by useQuery
        fetchAllPatients();
        fetchPartners();
        fetchRooms();
        fetchCategories();
    }, []);

    const prevSelectedRowsCountRef = useRef(0);
    const shouldAutoScrollRef = useRef(false);

    useEffect(() => {
        if (!openDialog || !shouldAutoScrollRef.current) return;
        const currentCount = selectedServiceRows.length;
        if (currentCount !== prevSelectedRowsCountRef.current) {
            scrollServicePanelToBottom();
            prevSelectedRowsCountRef.current = currentCount;
        }
        shouldAutoScrollRef.current = false;
    }, [openDialog, selectedServiceRows.length]);

    useEffect(() => {
        if (!openDialog) {
            setSummaryAnchor(null);
        }
    }, [openDialog]);

    useEffect(() => {
        applyFilters();
    }, [bookings, filters, searchText, showDeleted]); // Added showDeleted here

    // Auto-select categories if only one option available
    useEffect(() => {
        if (!formData.doctorId || dialogMode === 'view' || doctorCategories.topCategoryIds.size === 0) return;

        // Auto-select top category if only one
        const availableTopCats = topCategories.filter(cat => {
            const catIdStr = String(cat.id);
            return doctorCategories.topCategoryIds.has(catIdStr);
        });
        if (availableTopCats.length === 1 && !formData.topCategoryId) {
            setFormData(prev => ({ ...prev, topCategoryId: availableTopCats[0].id }));
        }
    }, [formData.doctorId, doctorCategories, topCategories, dialogMode]);

    useEffect(() => {
        if (!formData.topCategoryId || dialogMode === 'view' || doctorCategories.categoryIds.size === 0) return;

        // Auto-select category if only one
        const availableCats = categories.filter(cat => {
            const catIdStr = String(cat.id);
            if (!doctorCategories.categoryIds.has(catIdStr)) return false;
            // Check if category belongs to selected top category by checking LowCategory
            const hasMatchingLowCategory = lowCategories.some(lowCat =>
                String(lowCat.categoryId) === catIdStr &&
                String(lowCat.topCategoryId) === String(formData.topCategoryId)
            );
            return hasMatchingLowCategory;
        });
        if (availableCats.length === 1 && !formData.categoryId) {
            setFormData(prev => ({ ...prev, categoryId: availableCats[0].id }));
        }
    }, [formData.topCategoryId, doctorCategories, categories, dialogMode]);

    useEffect(() => {
        if (!formData.categoryId || dialogMode === 'view' || doctorCategories.lowCategoryIds.size === 0) return;

        // Auto-select low category if only one
        const availableLowCats = lowCategories.filter(lowCat => {
            const lowCatIdStr = String(lowCat.id);
            if (!doctorCategories.lowCategoryIds.has(lowCatIdStr)) return false;
            if (String(lowCat.categoryId) !== String(formData.categoryId)) return false;
            return true;
        });
        if (availableLowCats.length === 1 && !formData.lowCategoryId) {
            setFormData(prev => ({ ...prev, lowCategoryId: availableLowCats[0].id }));
        }
    }, [formData.categoryId, doctorCategories, lowCategories, dialogMode]);

    // Fetch time slots when low category is selected (removed date dependency, using current date)
    useEffect(() => {
        if (formData.lowCategoryId && formData.doctorId) {
            fetchAvailableTimeSlots(formData.doctorId, formData.lowCategoryId);
        }
    }, [formData.lowCategoryId, formData.doctorId]);

    // Refetch bookings when date filters change (for doctors)
    useEffect(() => {
        const userType = userData?.userType || userData?.user_type;
        if (userType?.toLowerCase() === 'doctor') {
            fetchBookings();
        }
    }, [filters.dateFrom, filters.dateTo]);

    // Save filters to localStorage whenever they change
    useEffect(() => {
        localStorage.setItem('bookingsFilters', JSON.stringify(filters));
    }, [filters]);

    useEffect(() => {
        showDeletedRef.current = showDeleted;
    }, [showDeleted]);

    // Reschedule modal: load doctors by low_category_id when modal opens
    useEffect(() => {
        if (!rescheduleModalOpen || !rescheduleBooking) {
            setRescheduleDoctors([]);
            setRescheduleDays([]);
            return;
        }
        const lowId = rescheduleBooking.lowCategoryId ?? rescheduleBooking.low_category_id;
        if (!lowId) {
            setRescheduleDoctors([]);
            setRescheduleDays([]);
            return;
        }
        const today = new Date();
        const daysArr = Array.from({ length: 5 }, (_, i) => {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            return safeDateToISOString(d, 'date');
        }).filter(Boolean);
        setRescheduleDays(daysArr);
        if (!rescheduleSelectedDate && daysArr[0]) setRescheduleSelectedDate(daysArr[0]);
        (async () => {
            try {
                const res = await api.post('/api/doctor/byLowCategory', { lowCategoryId: lowId });
                if (res.data?.resultCode === 0 && Array.isArray(res.data.data)) {
                    const list = res.data.data;
                    setRescheduleDoctors(list);
                    const currentDoctorId = rescheduleBooking?.doctorId ?? rescheduleBooking?.doctor_id;
                    const defaultDoc = list.find(d => String(d?.id) === String(currentDoctorId));
                    if (defaultDoc) setRescheduleSelectedDoctor(defaultDoc);
                } else {
                    setRescheduleDoctors([]);
                }
            } catch (e) {
                console.error('Reschedule doctors load error', e);
                setRescheduleDoctors([]);
            }
        })();
    }, [rescheduleModalOpen, rescheduleBooking?.id, rescheduleBooking?.lowCategoryId, rescheduleBooking?.low_category_id, rescheduleBooking?.doctorId, rescheduleBooking?.doctor_id]);

    // Reschedule modal: load time slots when doctor and date selected
    useEffect(() => {
        if (!rescheduleSelectedDoctor?.id || !rescheduleSelectedDate || !rescheduleBooking) {
            setRescheduleTimeSlots([]);
            return;
        }
        const lowId = rescheduleBooking.lowCategoryId ?? rescheduleBooking.low_category_id;
        const topId = rescheduleBooking.topCategoryId ?? rescheduleBooking.top_category_id;
        const catId = rescheduleBooking.categoryId ?? rescheduleBooking.category_id;
        setRescheduleSlotsLoading(true);
        (async () => {
            try {
                const payload = {
                    date: rescheduleSelectedDate,
                    doctorId: rescheduleSelectedDoctor.id,
                    lowCategoryId: String(lowId),
                };
                if (topId != null) payload.topCategoryId = String(topId);
                if (catId != null) payload.categoryId = String(catId);
                const res = await api.post('/api/booking/getAvailableTimeSlotsV2', payload);
                if (res.data?.resultCode === 0 && res.data?.data) {
                    const data = res.data.data;
                    const dateKey = rescheduleSelectedDate;
                    const dayData = data[dateKey];
                    const entry = Array.isArray(dayData) ? dayData.find(e => String(e?.doctorId) === String(rescheduleSelectedDoctor?.id)) : null;
                    const times = entry?.availableTimes || [];
                    const unique = [...new Set(times)].filter(Boolean).sort((a, b) => {
                        const toM = (s) => { const [h, m] = (s || '0:0').split(':').map(Number); return h * 60 + m; };
                        return toM(a) - toM(b);
                    });
                    setRescheduleTimeSlots(unique);
                } else {
                    setRescheduleTimeSlots([]);
                }
            } catch (e) {
                console.error('Reschedule slots load error', e);
                setRescheduleTimeSlots([]);
            } finally {
                setRescheduleSlotsLoading(false);
            }
        })();
    }, [rescheduleSelectedDoctor?.id, rescheduleSelectedDate, rescheduleBooking?.id]);

    const fetchBookings = async (
        currentUser = null,
        isDeletedOverride = showDeletedRef.current,
        options = {}
    ) => {
        const shouldUsePageLoader = options?.forcePageLoader || !initialFetchDoneRef.current;
        try {
            if (shouldUsePageLoader) {
                setLoading(true);
            } else {
                setTableLoading(true);
            }
            const user = currentUser || userData;

            // Comprehensive role check
            const isDoctor = [user?.userType, user?.user_type, user?.role].some(
                v => String(v || '').toLowerCase().replace(/^role[_-]?/, '').trim() === 'doctor'
            );
            const isRefSuperAdmin = [user?.userType, user?.user_type, user?.role].some(
                v => {
                    const role = String(v || '').toLowerCase().replace(/^role[_-]?/, '').trim();
                    return role === 'superadmin' || role === 'admin';
                }
            );

            let response;
            // If user is a doctor, fetch only their bookings
            if (isDoctor && user?.id) {
                response = await api.post('/api/booking/getAllByDoctorId', {
                    doctorId: user.id,
                    isDeleted: isDeletedOverride, // Added isDeleted filter
                    dateFrom: filters.dateFrom,
                    dateTo: filters.dateTo,
                });
            } else {
                // For admin/superadmin, fetch all bookings with date filter
                response = await api.post('/api/booking/getAll', {
                    dateFrom: filters.dateFrom,
                    dateTo: filters.dateTo,
                    isDeleted: isDeletedOverride, // Added isDeleted filter
                });
            }

            if (response.data.resultCode === 0) {
                let bookingsData = response.data.data || [];

                // For doctors, also filter by date range if provided
                // Client-side filtering removed: getAllByDoctorId now filters by startTime if dates provided
                //                 if (isDoctor && filters.dateFrom && filters.dateTo) {
                //                     bookingsData = bookingsData.filter((booking) =>
                //                         isInCustomInsTimeRange(booking.insTime, filters.dateFrom, filters.dateTo)
                //                     );
                //                 }

                setBookings(bookingsData);
            } else {
                toast.error(response.data.resultNote || t('booking_load_error'));
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
            toast.error(t('booking_load_error'));
        } finally {
            if (shouldUsePageLoader) {
                setLoading(false);
                initialFetchDoneRef.current = true;
            } else {
                setTableLoading(false);
            }
        }
    };

    useEffect(() => {
        bookingsFetchRef.current = fetchBookings;
    }, [fetchBookings]);

    useEffect(() => {
        const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
        const baseUrl = isLocalhost && api.defaults?.baseURL ? api.defaults.baseURL : window.location.origin;
        const socketUrl = `${String(baseUrl).replace(/\/$/, '')}/ws`;
        const WS_REFRESH_DEBOUNCE_MS = 1200;
        const WS_MIN_REFRESH_INTERVAL_MS = 2000;
        const client = new Client({
            webSocketFactory: () => new SockJS(socketUrl, null, { withCredentials: false }),
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe('/topic/bookings', () => {
                    if (wsRefreshTimeoutRef.current) {
                        clearTimeout(wsRefreshTimeoutRef.current);
                    }

                    wsRefreshTimeoutRef.current = setTimeout(() => {
                        const now = Date.now();
                        if (now - lastWsRefreshRef.current < WS_MIN_REFRESH_INTERVAL_MS) {
                            return;
                        }
                        lastWsRefreshRef.current = now;

                        if (bookingsFetchRef.current) {
                            bookingsFetchRef.current(null, showDeletedRef.current, { forcePageLoader: false });
                        }
                    }, WS_REFRESH_DEBOUNCE_MS);
                });
            },
            onStompError: (frame) => {
                console.error('STOMP error:', frame.headers?.message || frame.body);
            },
        });

        client.activate();
        stompClientRef.current = client;

        return () => {
            if (wsRefreshTimeoutRef.current) {
                clearTimeout(wsRefreshTimeoutRef.current);
            }
            if (stompClientRef.current) {
                stompClientRef.current.deactivate();
            }
        };
    }, []);



    // fetchDoctors replaced by useQuery

    const fetchPartners = async () => {
        try {
            const response = await partnerAPI.getAll();
            if (response.data.resultCode === 0) {
                setPartners(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching partners:', error);
        }
    };

    const fetchRooms = async () => {
        try {
            const response = await roomAPI.getAll();
            if (response.data.resultCode === 0) {
                setRooms(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching rooms:', error);
        }
    };

    // fetchPatients replaced by useQuery

    const fetchCategories = async () => {
        try {
            const [topRes, catRes, lowRes] = await Promise.all([
                topCategoryAPI.getAll(),
                categoryAPI.getAll(),
                lowCategoryAPI.getAll(),
            ]);

            if (topRes.data?.resultCode === 0) {
                setTopCategories(topRes.data.data || []);
            }
            if (catRes.data?.resultCode === 0) {
                setCategories(catRes.data.data || []);
            }
            if (lowRes.data?.resultCode === 0) {
                setLowCategories(lowRes.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchDoctorCategories = async (doctorId) => {
        if (!doctorId) return;
        try {
            // Use /api/doctorservices/byUserId to get all services for the doctor
            const response = await api.post('/api/doctorservices/byUserId', {
                userId: doctorId
            });
            if (response.data.resultCode === 0) {
                const services = response.data.data || [];

                // Extract distinct category IDs from services
                const topCategoryIdsSet = new Set();
                const categoryIdsSet = new Set();
                const lowCategoryIdsSet = new Set();

                services.forEach(service => {
                    if (service.topCategoryId && service.topCategoryId.trim()) {
                        topCategoryIdsSet.add(String(service.topCategoryId).trim());
                    }
                    if (service.categoryId && service.categoryId.trim()) {
                        categoryIdsSet.add(String(service.categoryId).trim());
                    }
                    if (service.lowCategoryId && service.lowCategoryId.trim()) {
                        lowCategoryIdsSet.add(String(service.lowCategoryId).trim());
                    }
                });

                console.log('Doctor services fetched:', services.length, 'services');
                console.log('Doctor categories extracted:', {
                    topCategoryIds: Array.from(topCategoryIdsSet),
                    categoryIds: Array.from(categoryIdsSet),
                    lowCategoryIds: Array.from(lowCategoryIdsSet)
                });

                setDoctorCategories({
                    topCategoryIds: topCategoryIdsSet,
                    categoryIds: categoryIdsSet,
                    lowCategoryIds: lowCategoryIdsSet,
                });
            }
        } catch (error) {
            console.error('Error fetching doctor categories:', error);
            // Reset categories on error
            setDoctorCategories({
                topCategoryIds: new Set(),
                categoryIds: new Set(),
                lowCategoryIds: new Set(),
            });
        }
    };

    const fetchAvailableTimeSlots = async (doctorId, lowCategoryId) => {
        if (!doctorId || !lowCategoryId) {
            setAvailableTimeSlots([]);
            return;
        }
        setLoadingTimeSlots(true);
        try {
            // Get current date in YYYY-MM-DD format (local timezone, not UTC)
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const currentDate = `${year}-${month}-${day}`;

            // Find low category to get topCategoryId and categoryId
            const lowCat = lowCategories.find(lc => lc.id === lowCategoryId || String(lc.id) === String(lowCategoryId));
            if (!lowCat) {
                setAvailableTimeSlots([]);
                setLoadingTimeSlots(false);
                return;
            }

            const response = await api.post('/api/booking/getAvailableTimeSlotsV2', {
                doctorId: doctorId || null,
                date: currentDate,
                topCategoryId: lowCat.topCategoryId ? String(lowCat.topCategoryId) : null,
                categoryId: lowCat.categoryId ? String(lowCat.categoryId) : null,
                lowCategoryId: String(lowCategoryId),
                lang: i18n.language || 'uz',
                isExtended: true
            }, {
                timeout: 30000 // 30 seconds timeout
            });
            if (response.data.resultCode === 0) {
                const data = response.data.data;
                let times = data.times || [];
                if (!Array.isArray(times) || times.length === 0) {
                    times = generateEmergencySlots(lowCategoryId);
                }
                setAvailableTimeSlots(times);

                // Doctor tanlanganda eng yaqin bosh vaqt avtomatik tanlansin (create rejimida)
                if (times.length > 0 && dialogMode === 'create') {
                    const futureSlots = filterSlotsFromCurrentTime(times);
                    const firstSlot = futureSlots.length > 0 ? futureSlots[0] : times[0];
                    if (firstSlot) {
                        const currentDate = `${year}-${month}-${day}`;
                        const [h, m] = String(firstSlot).split(':');
                        const hh = (h || '0').padStart(2, '0');
                        const mm = (m || '0').padStart(2, '0');
                        setFormData(prev => ({
                            ...prev,
                            selectedTimeSlot: `${hh}:${mm}`,
                            startTime: `${currentDate}T${hh}:${mm}`,
                        }));
                    }
                }

                // Extract price1 from lowCategories (now includes price information)
                const lowCategories = data.lowCategories || [];
                if (lowCategories.length > 0) {
                    const selectedLowCategory = lowCategories.find(
                        lc => lc.id === lowCategoryId || String(lc.id) === String(lowCategoryId)
                    );
                    if (selectedLowCategory && selectedLowCategory.price1 !== undefined && selectedLowCategory.price1 !== null) {
                        setFormData(prev => ({
                            ...prev,
                            price: selectedLowCategory.price1
                        }));
                    }
                } else {
                    // Fallback: Extract price1 from date-specific doctor slots
                    if (data[currentDate] && data[currentDate].length > 0) {
                        const firstDoctorSlot = data[currentDate][0];
                        if (firstDoctorSlot.price1 !== undefined && firstDoctorSlot.price1 !== null) {
                            setFormData(prev => ({
                                ...prev,
                                price: firstDoctorSlot.price1
                            }));
                        }
                    }
                }
            } else {
                setAvailableTimeSlots(generateEmergencySlots(lowCategoryId));
            }
        } catch (error) {
            console.error('Error fetching available time slots:', error);
            setAvailableTimeSlots(generateEmergencySlots(lowCategoryId));
        } finally {
            setLoadingTimeSlots(false);
        }
    };

    const fetchAvailableTimeSlotsForRow = async (doctorId, lowCategoryId) => {
        if (!doctorId || !lowCategoryId) return [];
        try {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const currentDate = `${year}-${month}-${day}`;

            const lowCat = lowCategories.find(
                (lc) => lc.id === lowCategoryId || String(lc.id) === String(lowCategoryId)
            );
            if (!lowCat) return [];

            const response = await api.post('/api/booking/getAvailableTimeSlotsV2', {
                doctorId: doctorId || null,
                date: currentDate,
                topCategoryId: lowCat.topCategoryId ? String(lowCat.topCategoryId) : null,
                categoryId: lowCat.categoryId ? String(lowCat.categoryId) : null,
                lowCategoryId: String(lowCategoryId),
                lang: i18n.language || 'uz',
                isExtended: true,
            }, { timeout: 30000 });

            if (response.data.resultCode === 0) {
                const data = response.data.data;
                const times = data.times || [];
                if (Array.isArray(times) && times.length > 0) {
                    return times;
                }
                return generateEmergencySlots(lowCategoryId);
            }
        } catch (error) {
            console.error('Error fetching row time slots:', error);
        }
        return generateEmergencySlots(lowCategoryId);
    };

    const ensureDoctorIdsForLowCategory = async (lowCategoryId) => {
        const key = String(lowCategoryId || '');
        if (!key || doctorIdsByLowCategory[key]) return;

        const lowCat = lowCategories.find(
            (lc) => lc.id === lowCategoryId || String(lc.id) === key
        );
        if (!lowCat) return;

        try {
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const currentDate = `${year}-${month}-${day}`;

            const response = await api.post('/api/booking/getAvailableTimeSlotsV2', {
                doctorId: null,
                date: currentDate,
                topCategoryId: lowCat.topCategoryId ? String(lowCat.topCategoryId) : null,
                categoryId: lowCat.categoryId ? String(lowCat.categoryId) : null,
                lowCategoryId: String(lowCategoryId),
                lang: i18n.language || 'uz',
                isExtended: true,
            }, { timeout: 30000 });

            if (response.data.resultCode === 0) {
                const data = response.data.data || {};
                const doctorsForDate = data[currentDate] || [];
                const ids = doctorsForDate.map((doctor) => String(doctor.doctorId));
                setDoctorIdsByLowCategory((prev) => ({
                    ...prev,
                    [key]: ids,
                }));
            }
        } catch (error) {
            console.error('Error fetching doctor services for low category:', error);
        }
    };

    const generateDefaultPhone = () => {
        // Generate a unique phone number for patients without phone
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `998${timestamp.toString().slice(-6)}${random.toString().padStart(3, '0')}`;
    };

    /** Har bir so'z bosh harfini katta qiladi, probellar o'zgarishsiz qoladi (nodirov komil o'g'li Р В Р вЂ Р Р†Р вЂљР’В Р Р†Р вЂљРІвЂћСћ Nodirov Komil O'g'li) */
    const capitalizeEachWord = (text) => {
        if (!text || typeof text !== 'string') return text;
        return text.replace(/(\S)(\S*)/g, (_, first, rest) => first.toUpperCase() + rest.toLowerCase());
    };

    const parseUzbekName = (fullName) => {
        if (!fullName || !fullName.trim()) {
            return { firstname: '', lastname: '', middlename: '' };
        }
        const parts = fullName.trim().split(/\s+/).filter(p => p.length > 0);

        if (parts.length === 0) {
            return { firstname: '', lastname: '', middlename: '' };
        } else if (parts.length === 1) {
            // Faqat bir so'z - ism deb hisoblaymiz
            return { firstname: parts[0], lastname: '', middlename: '' };
        } else if (parts.length === 2) {
            // Ikki so'z - birinchi familiya, ikkinchi ism
            return { firstname: parts[1], lastname: parts[0], middlename: '' };
        } else {
            // 3 yoki ko'proq so'z
            // Uzbek ismlarida odatda: Familiya Ism Otchestvo
            // Masalan: Ergashev Bobur Anvar o'g'li
            // Birinchi so'z - familiya (lastname)
            // Ikkinchi so'z - ism (firstname)
            // Qolganlari - otchestvo (middlename)
            return {
                firstname: parts[1] || '',
                lastname: parts[0] || '',
                middlename: parts.slice(2).join(' ') || ''
            };
        }
    };

    const normalizeGenderValue = (value) => {
        const normalized = (value || '').toString().trim().toLowerCase();
        if (['m', 'male', 'erkak', 'man', 'Р В Р’В Р РЋР’В', 'erkaklar'].includes(normalized)) return 'Erkak';
        if (['f', 'female', 'ayol', 'woman', 'Р В Р’В Р вЂ™Р’В¶', 'ayollar'].includes(normalized)) return 'Ayol';
        return value || '';
    };

    /** Bazadan kelayotgan har xil formatdagi tug'ilgan kunni YYYY-MM-DD formatiga o'tkazadi 
     *  Formatlar: DD/MM/YYYY, DD.MM.YYYY, YYYY-MM-DD */
    const normalizeBirthDate = (dateStr) => {
        if (!dateStr) return '';
        const s = String(dateStr).trim();
        if (!s) return '';

        // Case 1: YYYY-MM-DD (already correct)
        if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
            return s.substring(0, 10);
        }

        // Case 2: DD.MM.YYYY or DD/MM/YYYY
        const dmyMatch = s.match(/^(\d{1,2})[./\-\s](\d{1,2})[./\-\s](\d{4})/);
        if (dmyMatch) {
            const day = dmyMatch[1].padStart(2, '0');
            const month = dmyMatch[2].padStart(2, '0');
            const year = dmyMatch[3];
            return `${year}-${month}-${day}`;
        }

        // Case 3: YYYY.MM.DD or YYYY/MM/DD
        const ymdMatch = s.match(/^(\d{4})[./\-\s](\d{1,2})[./\-\s](\d{1,2})/);
        if (ymdMatch) {
            const year = ymdMatch[1];
            const month = ymdMatch[2].padStart(2, '0');
            const day = ymdMatch[3].padStart(2, '0');
            return `${year}-${month}-${day}`;
        }

        // Fallback: try standard Date parsing
        try {
            const date = new Date(s);
            if (!isNaN(date.getTime())) {
                const y = date.getFullYear();
                const m = String(date.getMonth() + 1).padStart(2, '0');
                const d = String(date.getDate()).padStart(2, '0');
                return `${y}-${m}-${d}`;
            }
        } catch (e) {
            console.error('Error parsing date:', s, e);
        }

        return '';
    };

    /** Qidiruv uchun matnni normalizatsiya qiladi (Kirill -> Lotin, H/X -> H va h.k.) */
    const normalizeForSearch = (text) => {
        if (!text) return '';
        let s = text.toString().toLowerCase().trim();

        const cyrillicToLatinMap = {
            'Р В Р’В Р вЂ™Р’В°': 'a', 'Р В Р’В Р вЂ™Р’В±': 'b', 'Р В Р’В Р В РІР‚В ': 'v', 'Р В Р’В Р РЋРІР‚вЂњ': 'g', 'Р В Р’В Р СћРІР‚В': 'd', 'Р В Р’В Р вЂ™Р’Вµ': 'e', 'Р В Р Р‹Р Р†Р вЂљР’В': 'yo', 'Р В Р’В Р вЂ™Р’В¶': 'j', 'Р В Р’В Р вЂ™Р’В·': 'z',
            'Р В Р’В Р РЋРІР‚В': 'i', 'Р В Р’В Р Р†РІР‚С›РІР‚вЂњ': 'y', 'Р В Р’В Р РЋРІР‚Сњ': 'k', 'Р В Р’В Р вЂ™Р’В»': 'l', 'Р В Р’В Р РЋР’В': 'm', 'Р В Р’В Р В РІР‚В¦': 'n', 'Р В Р’В Р РЋРІР‚Сћ': 'o', 'Р В Р’В Р РЋРІР‚вЂќ': 'p', 'Р В Р Р‹Р В РІР‚С™': 'r',
            'Р В Р Р‹Р В РЎвЂњ': 's', 'Р В Р Р‹Р Р†Р вЂљРЎв„ў': 't', 'Р В Р Р‹Р РЋРІР‚Сљ': 'u', 'Р В Р Р‹Р Р†Р вЂљРЎвЂє': 'f', 'Р В Р Р‹Р Р†Р вЂљР’В¦': 'h', 'Р В Р Р‹Р Р†Р вЂљР’В ': 'ts', 'Р В Р Р‹Р Р†Р вЂљР Р‹': 'ch', 'Р В Р Р‹Р Р†РІР‚С™Р’В¬': 'sh', 'Р В Р Р‹Р В РІР‚В°': '',
            'Р В Р Р‹Р Р†Р вЂљРІвЂћвЂ“': 'i', 'Р В Р Р‹Р В Р вЂ°': '', 'Р В Р Р‹Р В Р Р‰': 'e', 'Р В Р Р‹Р В РІР‚в„–': 'yu', 'Р В Р Р‹Р В Р РЏ': 'ya', 'Р В Р Р‹Р РЋРІР‚С”': 'o', 'Р В РЎС›Р Р†Р вЂљРЎвЂќ': 'q', 'Р В РЎС›Р Р†Р вЂљРЎС™': 'g', 'Р В РЎС›Р РЋРІР‚вЂњ': 'h'
        };

        let result = '';
        for (let char of s) {
            result += cyrillicToLatinMap[char] || char;
        }

        // H va X harflarini bir xil deb hisoblaymiz
        result = result.replace(/x/g, 'h');

        // Maxsus belgilarni olib tashlaymiz (o', g' va h.k.)
        result = result.replace(/['`Р В Р вЂ Р В РІР‚С™Р вЂ™Р’ВР В Р вЂ Р В РІР‚С™Р Р†РІР‚С›РЎС›Р В РЎв„ўР вЂ™Р’В»]/g, '');

        return result;
    };


    useEffect(() => {
        if (!formData.patientId && !formData.patientName) return;

        // Note: We removed the global 'patients' list for performance.
        // If we need to pre-fill form data when editing a booking, 
        // we should rely on the specific booking detail or assume it's set correctly.
        // For new bookings, we might search for patients via API if needed (not implemented globally here).

        // Existing logic tried to find patient in 'patients' array which is now removed.
        // If we are in 'edit' mode, 'formData' is usually populated from 'selectedBooking'.

    }, [formData.patientId]);

    const fetchPatientHistory = useCallback(async (pid) => {
        if (!pid || !pid.trim()) {
            setPatientHistoryData({ patientName: '', rows: [] });
            return;
        }
        setPatientHistoryLoading(true);
        try {
            const res = await api.get('/api/booking/patientHistory', { params: { patientId: pid.trim() } });
            if (res.data?.resultCode === 0 && res.data?.data) {
                const d = res.data.data;
                setPatientHistoryData({
                    patientName: d.patientName || '',
                    rows: Array.isArray(d.rows) ? d.rows : [],
                });
            } else {
                setPatientHistoryData({ patientName: '', rows: [] });
            }
        } catch (err) {
            console.error('Patient history fetch error:', err);
            setPatientHistoryData({ patientName: '', rows: [] });
        } finally {
            setPatientHistoryLoading(false);
        }
    }, []);

    useEffect(() => {
        if (formData.patientId && formData.patientId.trim()) {
            fetchPatientHistory(formData.patientId);
        } else {
            setPatientHistoryData({ patientName: '', rows: [] });
        }
    }, [formData.patientId, fetchPatientHistory]);

    const getLowCategoryDisplayName = (lowCat) => {
        if (!lowCat) return '';
        const isRu = i18n.language === 'ru';
        return isRu ? (lowCat.nameRu || lowCat.nameUz || '') : (lowCat.nameUz || lowCat.nameRu || '');
    };

    const getCategoryDisplayName = (category) => {
        if (!category) return '';
        const isRu = i18n.language === 'ru';
        return isRu ? (category.nameRu || category.nameUz || '') : (category.nameUz || category.nameRu || '');
    };

    const getTopCategoryDisplayName = (topCategory) => {
        if (!topCategory) return '';
        const isRu = i18n.language === 'ru';
        return isRu ? (topCategory.nameRu || topCategory.nameUz || '') : (topCategory.nameUz || topCategory.nameRu || '');
    };

    const getPatientDisplayName = (patientId, row = null) => {
        // First try to use the nested patient object from the row (Optimizatsiya)
        if (row && row.patient) {
            return row.patient.fullName || [row.patient.lastname, row.patient.firstname, row.patient.middlename].filter(Boolean).join(' ') || '--';
        }

        // Second fallback: Use patientName from the booking entity directly (populated by the backend)
        if (row && row.patientName) {
            return row.patientName;
        }

        if (!patientId) return '--';
        // Fallback: Try to find patient in allPatients list
        if (allPatients && allPatients.length > 0) {
            const patient = allPatients.find((p) => String(p.id) === String(patientId));
            if (patient) {
                return [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ') || patient.fullName || '--';
            }
        }
        return '--';
    };

    const getDoctorDisplayName = (doctorId, row = null) => {
        // First try to use the nested doctor object from the row (Optimizatsiya)
        if (row && row.doctor) {
            return row.doctor.fullName || [row.doctor.lastname, row.doctor.firstname, row.doctor.middlename].filter(Boolean).join(' ') || row.doctor.login || '--';
        }

        if (!doctorId) return '--';
        const doctor = doctors.find((doc) => String(doc.id) === String(doctorId));
        if (!doctor) return '--';
        return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || doctor.login || '--';
    };

    const getDoctorShortDisplayName = (doctorId, row = null) => {
        const firstInitial = (value) => (value && String(value).trim()
            ? `${String(value).trim().charAt(0).toUpperCase()}.`
            : '');

        let lastname = '';
        let firstname = '';
        let middlename = '';
        let fallback = '--';

        if (row && row.doctor) {
            lastname = row.doctor.lastname || '';
            firstname = row.doctor.firstname || '';
            middlename = row.doctor.middlename || '';
            fallback = row.doctor.fullName || row.doctor.login || '--';
        } else if (doctorId) {
            const doctor = doctors.find((doc) => String(doc.id) === String(doctorId));
            if (doctor) {
                lastname = doctor.lastname || '';
                firstname = doctor.firstname || '';
                middlename = doctor.middlename || '';
                fallback = [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ') || doctor.login || '--';
            }
        }

        const fi = firstInitial(firstname);
        const mi = firstInitial(middlename);
        const initials = `${fi}${mi}`.trim();

        if (lastname && initials) return `${lastname} ${initials}`;
        if (lastname) return lastname;
        return fallback;
    };

    const formatVisitDateTime = (value) => {
        if (!value) return '-';
        const date = new Date(value);
        if (isNaN(date)) return '-';
        const dd = String(date.getDate()).padStart(2, '0');
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const yyyy = date.getFullYear();
        const hh = String(date.getHours()).padStart(2, '0');
        const min = String(date.getMinutes()).padStart(2, '0');
        return `${dd}.${mm}.${yyyy} ${hh}:${min}`;
    };

    const getPartnerDisplayName = (partnerId, row = null) => {
        // First try to use the nested partner object from the row (Optimizatsiya)
        if (row && row.partner) {
            return row.partner.fullName || [row.partner.lastname, row.partner.firstname, row.partner.middlename].filter(Boolean).join(' ') || '--';
        }

        if (!partnerId) return '--';
        const partner = partners.find((p) => String(p.id) === String(partnerId));
        if (!partner) return '--';
        return [partner.lastname, partner.firstname, partner.middlename].filter(Boolean).join(' ') || '--';
    };

    const getLowCategoryPrice = (lowCat) => {
        if (!lowCat) return 0;
        return Number(lowCat.price1 || 0);
    };

    const formatTimeSlot = (value) => {
        if (!value) return '';
        const date = new Date(value);
        if (!isNaN(date)) {
            return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
        }
        return '';
    };

    /** "HH:mm" yoki "H:mm" formatidagi slotni daqiqaga (0Р В Р вЂ Р В РІР‚С™Р Р†Р вЂљРЎС™1439) aylantiradi */
    const slotToMinutes = (slot) => {
        if (!slot || typeof slot !== 'string') return null;
        const parts = slot.trim().split(':');
        if (parts.length < 2) return null;
        const h = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10);
        if (Number.isNaN(h) || Number.isNaN(m)) return null;
        return h * 60 + m;
    };

    const generateEmergencySlots = (lowCategoryId, minHoursAhead = 3) => {
        const lowCat = lowCategories.find(
            (lc) => lc.id === lowCategoryId || String(lc.id) === String(lowCategoryId)
        );
        const treatMinutes = Math.max(5, Number(lowCat?.treatTime) || 20);
        const breakMinutes = Math.max(0, Number(lowCat?.breakTime) || 5);
        const stepMinutes = Math.max(5, treatMinutes + breakMinutes);

        const now = new Date();
        const end = new Date(now.getTime() + (minHoursAhead * 60 * 60 * 1000));
        const cursor = new Date(now);
        cursor.setSeconds(0, 0);

        const remainder = cursor.getMinutes() % stepMinutes;
        if (remainder !== 0) {
            cursor.setMinutes(cursor.getMinutes() + (stepMinutes - remainder));
        }
        if (cursor <= now) {
            cursor.setMinutes(cursor.getMinutes() + stepMinutes);
        }

        const slots = [];
        while (cursor <= end) {
            slots.push(`${cursor.getHours()}:${String(cursor.getMinutes()).padStart(2, '0')}`);
            cursor.setMinutes(cursor.getMinutes() + stepMinutes);
        }

        if (slots.length === 0) {
            const fallback = new Date(now.getTime() + 15 * 60 * 1000);
            fallback.setSeconds(0, 0);
            slots.push(`${fallback.getHours()}:${String(fallback.getMinutes()).padStart(2, '0')}`);
        }

        return [...new Set(slots)];
    };

    /** Bugun uchun faqat hozirgi vaqtdan keyingi slotlarni qaytaradi 
     * 6 soatlik extension orqali midnightdan keyingi slotlar ham kelishi mumkin (masalan 01:00).
     * Agar slot vaqti hozirgi vaqtdan kichik bo'lsa (masalan hozir 22:00, slot 01:00),
     * va u keyingi yarim tungacha bo'lgan extension ga tegishli deb hisoblansa, uni filtrlamaymiz.
     */
    const filterSlotsFromCurrentTime = (slots) => {
        if (!Array.isArray(slots) || slots.length === 0) return [];
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const filtered = slots.filter((slot) => {
            const m = slotToMinutes(slot);
            if (m === null) return false;
            // Agar m < currentMinutes bo'lsa, u yoki o'tib ketgan vaqt, yoki yarim tundan keyingi vaqt.
            // Bizning extension 6 soat. Agar (m + 1440) - currentMinutes <= 360 (6 soat) bo'lsa, demak bu extension.
            if (m < currentMinutes) {
                return (m + 1440) - currentMinutes <= 360;
            }
            return m >= currentMinutes;
        });

        // Sort chronologically relative to current time
        return filtered.sort((a, b) => {
            const mA = slotToMinutes(a);
            const mB = slotToMinutes(b);

            // Adjust calculation for next-day slots
            const valA = (mA < currentMinutes) ? mA + 1440 : mA;
            const valB = (mB < currentMinutes) ? mB + 1440 : mB;

            return valA - valB;
        });
    };

    const buildServiceRow = (lowCat, overrides = {}) => ({
        id: String(lowCat.id),
        name: getLowCategoryDisplayName(lowCat),
        price: getLowCategoryPrice(lowCat),
        basePrice: getLowCategoryPrice(lowCat),
        topCategoryId: lowCat.topCategoryId || null,
        categoryId: lowCat.categoryId || null,
        doctorId: overrides.doctorId || '',
        partnerId: overrides.partnerId || '',
        timeSlot: overrides.timeSlot || '',
    });

    const buildServiceRowsFromItems = (items) => {
        if (!Array.isArray(items)) return [];
        return items.map((item) => {
            const lowCat = lowCategories.find((lc) => String(lc.id) === String(item.lowCategoryId));
            if (!lowCat) {
                return null;
            }
            const baseRow = buildServiceRow(lowCat, {
                doctorId: item.doctorId || '',
                partnerId: item.partnerId || '',
                timeSlot: formatTimeSlot(item.startTime),
            });
            return {
                ...baseRow,
                price: item.price !== undefined && item.price !== null ? item.price : baseRow.price,
                basePrice: item.price !== undefined && item.price !== null ? item.price : baseRow.price,
                isPersisted: true, // Mark as existing in DB
                isDeleted: item.isDeleted === 1 || item.deleted === 1,
            };
        }).filter(Boolean);
    };

    const toggleServiceRow = (lowCat) => {
        if (!lowCat) return;
        const rowId = String(lowCat.id);
        shouldAutoScrollRef.current = true;
        setSelectedServiceRows((prev) => {
            const exists = prev.some((row) => row.id === rowId);
            let overrides = { partnerId: formData.partnerId || '' };
            if (isPaymentPaidForEdit && prev.length > 0) {
                overrides.timeSlot = prev[0].timeSlot;
                overrides.doctorId = prev[0].doctorId;
            }

            let next;
            if (exists) {
                // If exists:
                // 1. If persisted (from DB) -> toggle soft delete
                // 2. If new (not persisted) -> remove physically
                const existingRow = prev.find(r => r.id === rowId);
                if (existingRow.isPersisted) {
                    next = prev.map((row) => row.id === rowId ? { ...row, isDeleted: !row.isDeleted } : row);
                } else {
                    next = prev.filter(row => row.id !== rowId);
                }
            } else {
                next = [...prev, buildServiceRow(lowCat, overrides)];
            }

            return next;
        });
    };

    const updateServiceRow = (rowId, updates) => {
        setSelectedServiceRows((prev) => {
            let next;
            if (updates?.remove) {
                const existingRow = prev.find(r => r.id === String(rowId));
                if (existingRow && existingRow.isPersisted) {
                    next = prev.map((row) => (row.id === String(rowId) ? { ...row, isDeleted: true } : row));
                } else {
                    next = prev.filter(row => row.id !== String(rowId));
                }
            } else {
                next = prev.map((row) => {
                    if (row.id === String(rowId)) {
                        const newRow = { ...row, ...updates };
                        // If price is updated manually, update basePrice too
                        if (updates.price !== undefined) {
                            newRow.basePrice = updates.price;
                        }
                        return newRow;
                    }
                    return row;
                });
            }
            return next;
        });
    };

    const handleServiceClick = async (lowCat, event) => {
        if (isServicesReadOnly) return;
        if (!lowCat) return;
        const rowId = String(lowCat.id);
        if (servicePickerRowId && servicePickerRowId !== rowId) {
            handleCloseServicePicker();
        }
        const alreadySelected = selectedServiceRows.some((row) => row.id === rowId);
        shouldAutoScrollRef.current = true;

        const isLab = String(lowCat.topCategoryId) === '2';
        const isPaidEdit = dialogMode === 'edit' && formData.statusPayment === 1;

        setSelectedServiceRows((prev) => {
            let next;
            if (alreadySelected) {
                const existingRow = prev.find(r => r.id === rowId);
                if (existingRow && existingRow.isPersisted) {
                    next = prev.map((row) => row.id === rowId ? { ...row, isDeleted: !row.isDeleted } : row);
                } else {
                    next = prev.filter(row => row.id !== rowId);
                }
            } else {
                const overrides = { partnerId: formData.partnerId || '' };

                // Priority: Reuse existing time if Paid Edit (even for Lab services)
                if (isPaidEdit && prev.length > 0) {
                    // Yangi xizmat qoshilsa va to'langan edit bo'lsa, 1-tanlangan xizmatdagi vaqt va shifokorni olamiz
                    overrides.timeSlot = prev[0].timeSlot;
                    overrides.doctorId = prev[0].doctorId;
                } else if (isLab) {
                    // ESA-777: Do not use hardcoded UUID. Use first doctor if none specified.
                    overrides.doctorId = formData.doctorId || (doctors.length > 0 ? doctors[0].id : '');
                    const now = new Date();
                    overrides.timeSlot = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
                }
                next = [...prev, buildServiceRow(lowCat, overrides)];
            }
            return next;
        });

        // Agar to'langan edit bo'lsa va allaqachon biror xizmat bo'lsa (vaqt avtomatik tushadi), servis pickerni ochmaymiz
        if (!alreadySelected && !isLab && (!isPaidEdit || selectedServiceRows.length === 0)) {
            setServicePickerAnchor(event.currentTarget);
            setServicePickerRowId(rowId);
            await ensureDoctorIdsForLowCategory(rowId);
        }
    };

    const handleCloseServicePicker = () => {
        if (skipServiceRemoveOnCloseRef.current) {
            skipServiceRemoveOnCloseRef.current = false;
        } else if (servicePickerRowId) {
            const row = selectedServiceRows.find((r) => r.id === String(servicePickerRowId));
            if (row && (!row.doctorId || !row.timeSlot)) {
                updateServiceRow(servicePickerRowId, { remove: true });
            }
        }
        setServicePickerAnchor(null);
        setServicePickerRowId(null);
        setServicePickerTimes([]);
        setServicePickerLoading(false);
    };

    const handleSelectDoctorForService = async (rowId, doctorId, autoSelect = true) => {
        const isPaidEdit = dialogMode === 'edit' && formData.statusPayment === 1;
        // 1-xizmatdagi vaqtni topamiz (agar u hozirgi qator bo'lmasa)
        const firstRowWithTime = selectedServiceRows.find(r => r.timeSlot && String(r.id) !== String(rowId));
        const inheritedTime = (isPaidEdit && firstRowWithTime) ? firstRowWithTime.timeSlot : '';

        if (inheritedTime) {
            // Agar to'langan bo'lsa, vaqtni 1-xizmatdan meros olamiz (faqat doctorId bo'lsa)
            updateServiceRow(rowId, {
                doctorId: doctorId || '',
                timeSlot: doctorId ? inheritedTime : ''
            });
            if (autoSelect && doctorId) {
                skipServiceRemoveOnCloseRef.current = true;
                handleCloseServicePicker();
            }
            // Agar vaqt meros olinsa, fetchAvailableTimeSlots ni chaqirishga hojat yo'q (vaqt baribir override bo'ladi)
            if (doctorId) return;
        }

        if (autoSelect) {
            updateServiceRow(rowId, { doctorId: doctorId || '', timeSlot: '' });
        }
        if (!doctorId) {
            if (!autoSelect) updateServiceRow(rowId, { doctorId: '', timeSlot: '' });
            setServicePickerTimes([]);
            return;
        }
        setServicePickerLoading(true);
        const slots = await fetchAvailableTimeSlotsForRow(doctorId, rowId);
        const futureSlots = filterSlotsFromCurrentTime(slots);
        const baseSlots = futureSlots.length > 0 ? futureSlots : generateEmergencySlots(rowId);
        const usedSlots = usedTimeSlotsByDoctor.get(String(doctorId)) || new Set();
        const filteredSlots = baseSlots.filter((slot) => !usedSlots.has(slot));
        const finalSlots = filteredSlots.length > 0 ? filteredSlots : baseSlots;
        setServicePickerTimes(finalSlots);
        setServicePickerLoading(false);

        // Doctor tanlanganda eng yaqin bosh vaqt avtomatik tanlansin (bitta doctorga bir vaqtda bitta bemor)
        if (finalSlots.length > 0) {
            updateServiceRow(rowId, { timeSlot: finalSlots[0] });
            if (autoSelect) {
                skipServiceRemoveOnCloseRef.current = true;
                handleCloseServicePicker();
            }
        }
    };

    const handleSummaryMouseDown = (event) => {
        const rect = summaryBoxRef.current?.getBoundingClientRect();
        if (!rect) return;
        summaryDragging.current = true;
        summaryDragOffset.current = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };
        event.preventDefault();
    };

    useEffect(() => {
        const handleMove = (event) => {
            if (!summaryDragging.current) return;
            const nextX = event.clientX - summaryDragOffset.current.x;
            const nextY = event.clientY - summaryDragOffset.current.y;
            const maxX = window.innerWidth - 250;
            const maxY = window.innerHeight - 180;
            setSummaryPosition({
                x: Math.max(0, Math.min(nextX, maxX)),
                y: Math.max(0, Math.min(nextY, maxY)),
            });
        };

        const handleUp = () => {
            summaryDragging.current = false;
        };

        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp);
        return () => {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleUp);
        };
    }, []);

    const handleOpenTimePicker = async (event, row) => {
        if (!row.doctorId) {
            toast.warn('Iltimos shifokorni tanlang');
            return;
        }
        setTimeSlotAnchor(event.currentTarget);
        setTimeSlotRowId(row.id);
        setTimeSlotLoading(true);
        const slots = await fetchAvailableTimeSlotsForRow(row.doctorId, row.id);
        const futureSlots = filterSlotsFromCurrentTime(slots);
        const baseSlots = futureSlots.length > 0 ? futureSlots : generateEmergencySlots(row.id);
        const usedSlots = usedTimeSlotsByDoctor.get(String(row.doctorId)) || new Set();
        const filteredSlots = baseSlots.filter((slot) => !usedSlots.has(slot) || slot === row.timeSlot);
        setTimeSlotOptions(filteredSlots.length > 0 ? filteredSlots : baseSlots);
        setTimeSlotLoading(false);
    };

    const handleCloseTimePicker = () => {
        setTimeSlotAnchor(null);
        setTimeSlotRowId(null);
        setTimeSlotOptions([]);
        setTimeSlotLoading(false);
    };

    const canonicalizeUzbek = (text) => {
        if (!text) return '';
        let str = text.toString().toLowerCase()
            .replace(/[Р В Р вЂ Р В РІР‚С™Р Р†РІР‚С›РЎС›`Р В РЎв„ўР вЂ™Р’В»]/g, "'")
            .replace(/Р В Р вЂ Р В РІР‚С™Р Р†РІР‚С›РЎС›/g, "'");

        // Common substitutions to unify scripts and phonetics
        const maps = [
            // Multi-char Latin to single char Cyrillic/Normalized
            ["o'", 'Р В РІР‚СљР вЂ™Р’В¶'], ["g'", 'Р В РІР‚СњР РЋРЎСџ'], ['sh', 'Р В РІР‚СћР РЋРЎСџ'], ['ch', 'Р В РІР‚СљР вЂ™Р’В§'], ['ng', 'Р В РІР‚СљР вЂ™Р’В±'],
            ['ya', 'Р В Р Р‹Р В Р РЏ'], ['yo', 'Р В Р Р‹Р Р†Р вЂљР’В'], ['yu', 'Р В Р Р‹Р В РІР‚в„–'], ['ye', 'Р В Р’В Р вЂ™Р’Вµ'],

            // Cyrillic to Normalized Latin/Simplified
            ['Р В Р Р‹Р РЋРІР‚С”', 'Р В РІР‚СљР вЂ™Р’В¶'], ['Р В РЎС›Р Р†Р вЂљРЎС™', 'Р В РІР‚СњР РЋРЎСџ'], ['Р В Р Р‹Р Р†РІР‚С™Р’В¬', 'Р В РІР‚СћР РЋРЎСџ'], ['Р В Р Р‹Р Р†Р вЂљР Р‹', 'Р В РІР‚СљР вЂ™Р’В§'], ['Р В Р Р‹Р В Р РЏ', 'Р В Р Р‹Р В Р РЏ'], ['Р В Р Р‹Р Р†Р вЂљР’В', 'Р В Р Р‹Р Р†Р вЂљР’В'], ['Р В Р Р‹Р В РІР‚в„–', 'Р В Р Р‹Р В РІР‚в„–'],
            ['Р В РЎС›Р РЋРІР‚вЂњ', 'h'], ['Р В Р Р‹Р Р†Р вЂљР’В¦', 'h'], ['Р В Р Р‹Р Р†Р вЂљРІвЂћвЂ“', 'i'], ['Р В Р’В Р вЂ™Р’Вµ', 'e'], ['Р В Р Р‹Р В Р Р‰', 'e'], ['Р В Р Р‹Р Р†Р вЂљРЎвЂє', 'f'], ['Р В Р Р‹Р Р†Р вЂљР’В ', 'ts'],
            ['Р В Р’В Р вЂ™Р’В°', 'a'], ['Р В Р’В Р вЂ™Р’В±', 'b'], ['Р В Р’В Р СћРІР‚В', 'd'], ['Р В Р’В Р РЋРІР‚вЂњ', 'g'], ['Р В Р’В Р РЋРІР‚В', 'i'], ['Р В Р’В Р вЂ™Р’В¶', 'j'], ['Р В Р’В Р РЋРІР‚Сњ', 'k'],
            ['Р В Р’В Р вЂ™Р’В»', 'l'], ['Р В Р’В Р РЋР’В', 'm'], ['Р В Р’В Р В РІР‚В¦', 'n'], ['Р В Р’В Р РЋРІР‚Сћ', 'o'], ['Р В Р’В Р РЋРІР‚вЂќ', 'p'], ['Р В Р Р‹Р В РІР‚С™', 'r'], ['Р В Р Р‹Р В РЎвЂњ', 's'],
            ['Р В Р Р‹Р Р†Р вЂљРЎв„ў', 't'], ['Р В Р Р‹Р РЋРІР‚Сљ', 'u'], ['Р В Р’В Р В РІР‚В ', 'v'], ['Р В Р’В Р Р†РІР‚С›РІР‚вЂњ', 'y'], ['Р В Р’В Р вЂ™Р’В·: ', 'z'], ['Р В РЎС›Р Р†Р вЂљРЎвЂќ', 'q'], ['Р В Р Р‹Р В РІР‚В°', ''], ['Р В Р Р‹Р В Р вЂ°', ''],

            // Phonetic equivalencies
            ['x', 'h'], // Treat x and h as same
        ];

        maps.forEach(([from, to]) => {
            str = str.replace(new RegExp(from, 'g'), to);
        });

        // Final cleanup: remove anything that's not a word character or a standard latin letter
        return str.replace(/[^a-z0-9Р В РІР‚СљР вЂ™Р’В¶Р В РІР‚СњР РЋРЎСџР В РІР‚СћР РЋРЎСџР В РІР‚СљР вЂ™Р’В§Р В РІР‚СљР вЂ™Р’В±Р В Р Р‹Р В Р РЏР В Р Р‹Р Р†Р вЂљР’ВР В Р Р‹Р В РІР‚в„–Р В Р’В Р вЂ™Р’Вµ]/g, '');
    };

    const matchesServiceSearch = (value, query) => {
        if (!query) return true;
        const q = canonicalizeUzbek(query);
        if (!q) return true;

        // If value is a string, canonicalize and check
        if (typeof value === 'string') {
            return canonicalizeUzbek(value).includes(q);
        }

        // If value is an object (like a service item), check both names
        if (value && typeof value === 'object') {
            const nameUz = canonicalizeUzbek(value.nameUz || '');
            const nameRu = canonicalizeUzbek(value.nameRu || '');
            return nameUz.includes(q) || nameRu.includes(q);
        }

        return false;
    };

    const getLowCategoryIdsByTopCategory = (topCategoryId) =>
        lowCategories
            .filter((lowCat) => String(lowCat.topCategoryId) === String(topCategoryId))
            .map((lowCat) => String(lowCat.id));

    const getLowCategoryIdsByCategory = (categoryId) =>
        lowCategories
            .filter((lowCat) => String(lowCat.categoryId) === String(categoryId))
            .map((lowCat) => String(lowCat.id));

    const getOriginalPaidTotal = (bookingLike) => {
        const serviceItems = Array.isArray(bookingLike?.serviceItems) ? bookingLike.serviceItems : [];
        const deletedItemsTotal = serviceItems.reduce((sum, item) => {
            const isDeletedItem = Number(item?.isDeleted ?? item?.deleted ?? 0) === 1;
            if (!isDeletedItem) return sum;
            return sum + (Number(item?.price ?? 0) || 0);
        }, 0);
        // If history has deleted service items, those represent already-paid old services.
        if (deletedItemsTotal > 0) return deletedItemsTotal;

        const cash = Number(bookingLike?.priceCash ?? 0) || 0;
        const card = Number(bookingLike?.priceCard ?? 0) || 0;
        const electronic = Number(bookingLike?.priceElectron ?? 0) || 0;
        const click = Number(bookingLike?.priceClick ?? 0) || 0;
        const splitTotal = cash + card + electronic + click;
        if (splitTotal > 0) return splitTotal;

        const priceTotal = Number(bookingLike?.price ?? 0) || 0;
        if (priceTotal > 0) return priceTotal;

        const itemsTotal = serviceItems.reduce((sum, item) => {
            if (Number(item?.isDeleted || 0) === 1) return sum;
            return sum + (Number(item?.price ?? 0) || 0);
        }, 0);
        return itemsTotal > 0 ? itemsTotal : 0;
    };

    const selectedServicesTotal = useMemo(() => (
        selectedServiceRows
            .filter((row) => !row.isDeleted)
            .reduce((sum, row) => sum + (Number(row.price) || 0), 0)
    ), [selectedServiceRows]);

    const paidEditPriceDiff = useMemo(() => {
        if (dialogMode !== 'edit') {
            return 0;
        }
        const originalTotal = Number(originalPaymentSnapshotRef.current.total || 0);
        if (originalTotal <= 0) {
            return 0;
        }
        return selectedServicesTotal - originalTotal;
    }, [dialogMode, selectedServicesTotal]);

    const hasClickPaymentSelected = useMemo(
        () => formData.paymentMethod === 'click' || (formData.paymentMethod === 'mixed' && (Number(formData.priceClick) || 0) > 0),
        [formData.paymentMethod, formData.priceClick]
    );
    const shouldShowPaymentInfoBox = useMemo(
        () => paidEditPriceDiff !== 0 || (dialogMode === 'edit' && hasClickPaymentSelected && selectedServicesTotal > 0),
        [paidEditPriceDiff, dialogMode, hasClickPaymentSelected, selectedServicesTotal]
    );
    const paymentInfoAmount = useMemo(
        () => (paidEditPriceDiff !== 0 ? Math.abs(paidEditPriceDiff) : selectedServicesTotal),
        [paidEditPriceDiff, selectedServicesTotal]
    );

    const usedTimeSlotsByDoctor = useMemo(() => {
        const map = new Map();
        selectedServiceRows.forEach((row) => {
            if (!row.doctorId || !row.timeSlot) return;
            const key = String(row.doctorId);
            if (!map.has(key)) {
                map.set(key, new Set());
            }
            map.get(key).add(row.timeSlot);
        });
        return map;
    }, [selectedServiceRows]);

    useEffect(() => {
        if (selectedServiceRows.length === 0) return;
        selectedServiceRows.forEach((row) => {
            ensureDoctorIdsForLowCategory(row.id);
        });

        // If total price is negative (refund), force payment method to 'cash'
        const total = selectedServiceRows.reduce((sum, row) => sum + (Number(row.price) || 0), 0);
        if (total < 0 && formData.paymentMethod !== 'cash') {
            setFormData(prev => ({ ...prev, paymentMethod: 'cash' }));
        }
    }, [selectedServiceRows, lowCategories, i18n.language, formData.paymentMethod]);

    const filteredLowCategoriesForServices = useMemo(() => {
        let list = [...lowCategories];
        if (selectedServiceTopCategory) {
            list = list.filter((lowCat) => String(lowCat.topCategoryId) === String(selectedServiceTopCategory));
        }
        if (selectedServiceCategory) {
            list = list.filter((lowCat) => String(lowCat.categoryId) === String(selectedServiceCategory));
        }
        if (serviceSearchText) {
            list = list.filter((lowCat) => {
                const lowName = getLowCategoryDisplayName(lowCat);
                const categoryName = getCategoryDisplayName(categories.find((cat) => String(cat.id) === String(lowCat.categoryId)));
                const topName = getTopCategoryDisplayName(topCategories.find((tc) => String(tc.id) === String(lowCat.topCategoryId)));
                return (
                    matchesServiceSearch(lowCat, serviceSearchText) ||
                    matchesServiceSearch(categoryName, serviceSearchText) ||
                    matchesServiceSearch(topName, serviceSearchText)
                );
            });
        }
        return list;
    }, [lowCategories, selectedServiceTopCategory, selectedServiceCategory, serviceSearchText, categories, topCategories, i18n.language]);

    const filteredTopCategoriesForServices = useMemo(() => {
        if (!serviceSearchText) return topCategories;
        return topCategories.filter((topCat) => {
            const topName = getTopCategoryDisplayName(topCat);
            return (
                matchesServiceSearch(topName, serviceSearchText) ||
                filteredLowCategoriesForServices.some((lowCat) => String(lowCat.topCategoryId) === String(topCat.id))
            );
        });
    }, [topCategories, serviceSearchText, filteredLowCategoriesForServices, i18n.language]);

    const filteredCategoriesForServices = useMemo(() => {
        if (!serviceSearchText) return categories;
        return categories.filter((cat) => {
            const catName = getCategoryDisplayName(cat);
            return (
                matchesServiceSearch(catName, serviceSearchText) ||
                filteredLowCategoriesForServices.some((lowCat) => String(lowCat.categoryId) === String(cat.id))
            );
        });
    }, [categories, serviceSearchText, filteredLowCategoriesForServices, i18n.language]);

    useEffect(() => {
        if (!openDialog || dialogMode !== 'create') return;
        if (selectedServiceTopCategory || topCategories.length === 0) return;

        const defaultTopCategory = topCategories.find((topCat) => {
            const name = getTopCategoryDisplayName(topCat).toLowerCase();
            return name.includes('labarator') || name.includes('laborator');
        });

        const targetTopCategory = defaultTopCategory || topCategories[0];
        if (targetTopCategory) {
            setSelectedServiceTopCategory(targetTopCategory.id);
            setSelectedServiceCategory(null);
        }
    }, [openDialog, dialogMode, topCategories, selectedServiceTopCategory, i18n.language]);

    useEffect(() => {
        if (!selectedServiceTopCategory || selectedServiceCategory) return;
        const firstCategory = filteredCategoriesForServices.find((cat) =>
            lowCategories.some(
                (lowCat) =>
                    String(lowCat.topCategoryId) === String(selectedServiceTopCategory) &&
                    String(lowCat.categoryId) === String(cat.id)
            )
        );
        if (firstCategory) {
            setSelectedServiceCategory(firstCategory.id);
        }
    }, [selectedServiceTopCategory, filteredCategoriesForServices, lowCategories, selectedServiceCategory]);

    useEffect(() => {
        if (selectedServiceRows.length === 0) return;
        selectedServiceRows.forEach((row) => {
            ensureDoctorIdsForLowCategory(row.id);
        });
    }, [selectedServiceRows, lowCategories, i18n.language]);

    // Calculate statistics based on FILTERED bookings
    // Only count bookings with statusPayment === 1 (Paid)
    const statistics = useMemo(() => {
        const paidBookings = filteredBookings.filter(b => b.statusPayment === 1);
        return {
            total: paidBookings.reduce((sum, b) => sum + (b.price || 0), 0),
            cash: paidBookings.reduce((sum, b) => sum + (b.priceCash || 0), 0),
            card: paidBookings.reduce((sum, b) => sum + (b.priceCard || 0), 0),
            electronic: paidBookings.reduce((sum, b) => sum + (b.priceElectron || 0), 0),
            click: paidBookings.reduce((sum, b) => sum + (b.priceClick || 0), 0),
        };
    }, [filteredBookings]);

    const fetchPatientDetails = async (userId) => {
        if (!userId) return null;
        try {
            const response = await api.post('/api/user/userById', { userId });
            if (response.data.success) {
                return response.data.data;
            }
            return null;
        } catch (error) {
            console.error('Error fetching patient details:', error);
            return null;
        }
    };

    const createPatientIfNotExists = async (name, phone, gender = '', birthDate = '') => {
        if (!name || !name.trim()) {
            return null;
        }

        // If phone is not provided, generate a default phone number
        let finalPhone = phone && phone.trim() ? phone.trim() : generateDefaultPhone();

        // Remove + sign from phone for login (database doesn't need + prefix)
        const loginPhone = finalPhone.replace(/^\+/, '');

        try {
            const nameParts = parseUzbekName(name);
            const userData = {
                login: loginPhone,
                password: loginPhone + '*',
                passwordOpen: loginPhone + '*',
                firstname: nameParts.firstname,
                lastname: nameParts.lastname,
                middlename: nameParts.middlename,
                phone: finalPhone,
                gender: gender || '',
                birthDate: birthDate || '',
                userType: 'patient',
                state: 1,
                emailConfirmed: 0,
                lang: i18n.language || 'uz'
            };

            // Create FormData for multipart/form-data
            const formData = new FormData();
            formData.append('user', JSON.stringify(userData));

            const response = await api.post('/api/user/saveUser', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.resultCode === 0) {
                return response.data.data.id;
            }
            return null;
        } catch (error) {
            console.error('Error creating patient:', error);
            return null;
        }
    };

    const applyFilters = () => {
        let filtered = [...bookings];

        if (filters.status && filters.status !== 'all') {
            filtered = filtered.filter(booking => booking.status === parseInt(filters.status));
        }

        if (filters.statusPayment && filters.statusPayment !== 'all') {
            filtered = filtered.filter(booking => booking.statusPayment === parseInt(filters.statusPayment));
        }

        // Filter by payment type (paymentType)
        if (filters.paymentType && filters.paymentType !== 'all') {
            filtered = filtered.filter(booking => {
                const pType = (booking.paymentType || '').toLowerCase();
                const fType = filters.paymentType.toLowerCase();

                if (fType === 'cash') {
                    return pType === 'cash' || (pType === 'mixed' && (booking.priceCash || 0) > 0);
                }
                if (fType === 'card') {
                    return pType === 'card' || (pType === 'mixed' && (booking.priceCard || 0) > 0);
                }
                if (fType === 'payme' || fType === 'electronic') {
                    return pType === 'payme' || pType === 'electronic' || (pType === 'mixed' && (booking.priceElectron || 0) > 0);
                }
                if (fType === 'click') {
                    return pType === 'click' || (pType === 'mixed' && (booking.priceClick || 0) > 0);
                }
                if (fType === 'mixed') {
                    return pType === 'mixed';
                }
                return pType === fType;
            });
        }

        // Filter by Doctor
        if (filters.doctor && filters.doctor !== 'all') {
            filtered = filtered.filter(booking => String(booking.doctorId) === String(filters.doctor));
        }

        // Filter by Booking Type (Bron turi)
        if (filters.bookingType && filters.bookingType !== 'all') {
            if (filters.bookingType === 'online') {
                filtered = filtered.filter(booking => String(booking.bookType).toUpperCase() === 'TG');
            } else if (filters.bookingType === 'offline') {
                filtered = filtered.filter(booking => String(booking.bookType).toUpperCase() !== 'TG');
            }
        }

        // Date range filtering is now handled server-side by fetchBookings
        // if (filters.dateFrom && filters.dateTo) {
        //     filtered = filtered.filter((booking) =>
        //         isInCustomInsTimeRange(booking.insTime, filters.dateFrom, filters.dateTo)
        //     );
        // }

        // Filter by search text
        if (searchText) {
            const searchLower = searchText.toLowerCase();
            filtered = filtered.filter(booking => {
                // Use nested objects for filtering
                const patientName = (booking.patient?.fullName || getPatientName(booking.patientId, booking)).toLowerCase();
                const doctorName = (booking.doctor?.fullName || getDoctorName(booking.doctorId, booking)).toLowerCase();
                const bookingId = (booking.id || '').toLowerCase();
                return (
                    patientName.includes(searchLower) ||
                    doctorName.includes(searchLower) ||
                    bookingId.includes(searchLower)
                );
            });
        }

        // Sort by insTime descending (newest first)
        filtered.sort((a, b) => {
            const timeA = a.insTime ? new Date(a.insTime).getTime() : 0;
            const timeB = b.insTime ? new Date(b.insTime).getTime() : 0;
            return timeB - timeA;
        });

        setFilteredBookings(filtered);
    };

    const getPatientName = (patientId, row = null) => {
        // Optimizatsiya: Use nested patient object if available
        if (row && row.patient) {
            return row.patient.fullName || `${row.patient.firstname || ''} ${row.patient.lastname || ''}`.trim() || 'Noma\'lum';
        }
        // Fallback: Try to find patient in allPatients list
        if (patientId && allPatients && allPatients.length > 0) {
            const patient = allPatients.find(p => String(p.id) === String(patientId));
            if (patient) {
                return patient.fullName || `${patient.firstname || ''} ${patient.lastname || ''}`.trim() || 'Noma\'lum';
            }
        }
        return 'Noma\'lum';
    };

    const getDoctorName = (doctorId, row = null) => {
        // Optimizatsiya: Use nested doctor object if available
        if (row && row.doctor) {
            return row.doctor.fullName || `${row.doctor.firstname || ''} ${row.doctor.lastname || ''}`.trim() || 'Noma\'lum';
        }

        const doctor = doctors.find(d => d.id === doctorId);
        return doctor ? `${doctor.firstname || ''} ${doctor.lastname || ''}`.trim() : 'Noma\'lum';
    };

    const getDoctorFullName = (doctorId, row = null) => {
        if (row && row.doctor) {
            return row.doctor.fullName || [row.doctor.lastname, row.doctor.firstname, row.doctor.middlename].filter(Boolean).join(' ') || 'Noma\'lum';
        }

        const doctor = doctors.find(d => d.id === doctorId);
        if (!doctor) return 'Noma\'lum';
        const parts = [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean);
        return parts.join(' ') || 'Noma\'lum';
    };

    /** Check da shifokor: Familiya I.O. (masalan Р В Р’В Р вЂ™Р’В®Р В Р’В Р вЂ™Р’В»Р В Р’В Р СћРІР‚ВР В Р’В Р вЂ™Р’В°Р В Р Р‹Р Р†РІР‚С™Р’В¬Р В Р’В Р вЂ™Р’ВµР В Р’В Р В РІР‚В Р В Р’В Р вЂ™Р’В° Р В Р’В Р вЂ™Р’В¤.Р В Р’В Р РЋРЎв„ў.) */
    const getDoctorShortNameForCheck = (doctorId) => {
        const doctor = doctors.find(d => d.id === doctorId);
        if (!doctor) return 'Noma\'lum';
        const ln = (doctor.lastname || '').trim();
        const fn = (doctor.firstname || '').trim();
        const mn = (doctor.middlename || '').trim();
        if (!ln && !fn) return 'Noma\'lum';
        const fi = fn ? fn.charAt(0).toUpperCase() + '.' : '';
        const mi = mn ? mn.charAt(0).toUpperCase() + '.' : '';
        const inits = [fi, mi].filter(Boolean).join('');
        return inits ? `${ln} ${inits}`.trim() : ln || fn;
    };

    /** Check da registrator: Familiya I.O. (shifokor kabi) yoki online */
    const getRegistrarShortNameForCheck = (registrar) => {
        if (!registrar) return '---';
        if (registrar.userType === 'patient') return 'online';
        const ln = (registrar.lastname || '').trim();
        const fn = (registrar.firstname || '').trim();
        const mn = (registrar.middlename || '').trim();
        if (!ln && !fn) return registrar.fullName || '---';
        const fi = fn ? fn.charAt(0).toUpperCase() + '.' : '';
        const mi = mn ? mn.charAt(0).toUpperCase() + '.' : '';
        const inits = [fi, mi].filter(Boolean).join('');
        return inits ? `${ln} ${inits}`.trim() : ln || fn;
    };

    const getPatientFullName = (patientId, row = null) => {
        if (row && row.patient) {
            return row.patient.fullName || [row.patient.lastname, row.patient.firstname, row.patient.middlename].filter(Boolean).join(' ') || 'Noma\'lum';
        }
        return 'Noma\'lum';
    };

    const getLowCategoryName = (lowCategoryId) => {
        if (!lowCategoryId) return 'Noma\'lum';
        const lowCat = lowCategories.find(lc => lc.id === lowCategoryId || String(lc.id) === String(lowCategoryId));
        if (!lowCat) return 'Noma\'lum';
        const isRu = i18n.language === 'ru';
        return isRu ? (lowCat.nameRu || lowCat.nameUz || 'Noma\'lum') : (lowCat.nameUz || lowCat.nameRu || 'Noma\'lum');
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
            case 0: return 'warning'; // created - sariq
            case 1: return 'success'; // completed - yashil
            case 2: return 'error'; // cancelled - qizil
            case 3: return 'info'; // arrived - ko'k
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

    const getPaymentTypeText = (paymentType, bookType) => {
        // book_type=TG (Telegram) Р В Р вЂ Р В РІР‚С™Р Р†Р вЂљРЎСљ avtomatik Elektron
        if (bookType && String(bookType).toUpperCase() === 'TG') {
            return t('payment_method_electronic');
        }
        if (!paymentType || typeof paymentType !== 'string' || !paymentType.trim()) {
            return t('payment_not_selected') || 'Tanlanmagan';
        }
        const v = paymentType.trim().toLowerCase();
        if (v === 'cash') return t('payment_method_cash');
        if (v === 'card') return t('payment_method_card');
        if (v === 'electronic' || v === 'payme') return t('payment_method_electronic');
        if (v === 'click') return t('payment_method_click') || 'Click';
        if (v === 'mixed') return t('payment_method_mixed');
        return paymentType;
    };

    // Booking.paymentType / paymmentType -> form paymentMethod (edit uchun)
    const bookingPaymentToFormMethod = (raw) => {
        if (!raw || typeof raw !== 'string') return 'cash';
        const v = raw.trim().toLowerCase();
        if (v === 'cash') return 'cash';
        if (v === 'card') return 'card';
        if (v === 'payme' || v === 'electronic') return 'electronic';
        if (v === 'click') return 'click';
        if (v === 'mixed') return 'mixed';
        return 'cash';
    };

    const isClickAttachmentRequired = (data = formData) => {
        if (data.paymentMethod === 'click') return true;
        if (data.paymentMethod === 'mixed' && (Number(data.priceClick) || 0) > 0) return true;
        return false;
    };

    const validateForm = () => {
        const errors = {};

        // Patient validation - either patientId or patientName
        if (!formData.patientId && (!formData.patientName || !formData.patientName.trim())) {
            errors.patientId = 'Bemor tanlanishi yoki FISH kiritilishi kerak';
        }
        // Phone number validation - must be +998XXXXXXXXX format (13 characters total)
        if (formData.patientPhone) {
            if (!formData.patientPhone.startsWith('+998') || formData.patientPhone.length !== 13) {
                errors.patientPhone = 'Telefon raqami +998XXXXXXXXX formatida bo\'lishi kerak (12 ta raqam)';
            } else {
                // Check if all characters after +998 are digits
                const digits = formData.patientPhone.substring(4);
                if (!/^\d{9}$/.test(digits)) {
                    errors.patientPhone = 'Telefon raqami +998XXXXXXXXX formatida bo\'lishi kerak (12 ta raqam)';
                }
            }
        } else if (!formData.patientId) {
            errors.patientPhone = 'Telefon raqami kiritilishi shart';
        }
        // Yangi bemor uchun jinsi va tug'ilgan kuni majburiy
        if (!formData.patientId) {
            if (!formData.patientGender || !String(formData.patientGender).trim()) {
                errors.patientGender = 'Bemor jinsi tanlanishi kerak';
            }
            if (!formData.patientBirthDate || !String(formData.patientBirthDate).trim()) {
                errors.patientBirthDate = 'Tug\'ilgan kuni kiritilishi kerak';
            }
        }
        if (selectedServiceRows.length === 0) {
            errors.services = 'Kamida bitta xizmat tanlanishi kerak';
        }
        const invalidRow = selectedServiceRows.find((row) => !row.doctorId || !row.timeSlot);
        if (invalidRow) {
            errors.services = 'Har bir xizmat uchun shifokor va vaqt tanlanishi shart';
        }
        // Payment validation for mixed payment
        if (formData.paymentMethod === 'mixed') {
            if (!formData.priceCash && !formData.priceCard && !formData.priceElectronic && !formData.priceClick) {
                errors.paymentMethod = 'Aralash to\'lov uchun kamida bitta narx kiritilishi shart';
            }
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleClickCheckFileChange = (e) => {
        const file = e.target.files && e.target.files[0] ? e.target.files[0] : null;
        if (!file) {
            setClickCheckFileObject(null);
            return;
        }

        const maxSize = 5 * 1024 * 1024;
        const allowed = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowed.includes((file.type || '').toLowerCase())) {
            toast.error(t('click_check_file_hint'));
            return;
        }
        if (file.size > maxSize) {
            toast.error(t('click_check_file_hint'));
            return;
        }

        setClickCheckFileObject(file);
        setValidationErrors(prev => ({ ...prev, clickCheckFile: undefined }));
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleOpenDialog = async (mode, booking = null) => {
        resetSummaryPosition();
        // Prevent edit dialog based on permissions
        if (mode === 'edit' && booking) {
            // userData is already used to define isSuperAdmin at the component top level
            // Superadmin/Admin can edit everything
            if (isSuperAdmin) {
                // Allow edit
            } else {
                // Non-admin: can edit only PC bookings that are unpaid
                if (booking.bookType === 'TG' || booking.statusPayment === 1) {
                    return; // Don't open dialog
                }
            }
        }

        setDialogMode(mode);
        setSelectedBooking(booking);

        if (mode === 'create') {
            // Fetch all patients when opening create dialog
            fetchAllPatients();

            setFormData({
                patientId: '',
                patientName: '',
                patientPhone: '',
                patientGender: 'Ayol',
                patientBirthDate: '',
                doctorId: '',
                lowCategoryId: null,
                topCategoryId: null,
                categoryId: null,
                status: 0,
                statusPayment: 0,
                description: '',
                price: 0,
                priceCash: 0,
                priceCard: 0,
                priceElectronic: 0,
                priceClick: 0,
                paymentMethod: 'cash',
                clickCheckFile: '',
                partnerId: '',
                selectedTimeSlot: '',
                startTime: '',
                finishedTime: '',
            });
            setClickCheckFileObject(null);
            setPatientSearchValue('');
            setAvailableTimeSlots([]);
            setDoctorCategories({
                topCategoryIds: new Set(),
                categoryIds: new Set(),
                lowCategoryIds: new Set(),
            });
            setSelectedServiceRows([]);
            setSelectedServiceTopCategory(null);
            setSelectedServiceCategory(null);
            originalPaymentSnapshotRef.current = {
                total: 0,
                cash: 0,
                card: 0,
                electronic: 0,
                statusPayment: 0,
            };
        } else if ((mode === 'edit' || mode === 'view') && booking) {
            setDialogLoading(true);
            // Fetch all patients when opening edit dialog too, so we can change patient if needed or see correct name
            fetchAllPatients();
            try {
                const response = await api.post('/api/booking/getById', { id: booking.id });

                if (response.data.resultCode === 0 && response.data.data) {
                    const bookingData = response.data.data;
                    const startTime = safeDateToISOString(bookingData.startTime);
                    const finishedTime = safeDateToISOString(bookingData.finishedTime);

                    // Get patient details from bookingData
                    // Fallback to nested patient object if available
                    const patient = bookingData.patient;
                    const patientName = patient
                        ? [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ')
                        : '';
                    const patientPhone = patient ? (patient.phone || patient.phone1 || patient.login || '') : '';
                    const patientGender = patient ? normalizeGenderValue(patient.gender || '') : '';
                    const patientBirthDateRaw = patient ? (patient.birthDate || patient.birth_date || '') : '';
                    const patientBirthDate = normalizeBirthDate(patientBirthDateRaw);

                    setFormData({
                        patientId: bookingData.patientId || '',
                        patientName: patientName,
                        patientPhone: patientPhone,
                        patientGender: patientGender,
                        patientBirthDate: patientBirthDate,
                        doctorId: bookingData.doctorId || '',
                        lowCategoryId: bookingData.lowCategoryId || null,
                        topCategoryId: bookingData.topCategoryId || null,
                        categoryId: bookingData.categoryId || null,
                        status: bookingData.status !== undefined ? bookingData.status : 0,
                        statusPayment: bookingData.statusPayment !== undefined ? bookingData.statusPayment : 0,
                        description: bookingData.description || '',
                        price: bookingData.price || 0,
                        priceCash: bookingData.priceCash ?? 0,
                        priceCard: bookingData.priceCard ?? 0,
                        priceElectronic: bookingData.priceElectron ?? 0,
                        priceClick: bookingData.priceClick ?? 0,
                        paymentMethod: bookingPaymentToFormMethod(bookingData.paymentType || bookingData.paymmentType),
                        clickCheckFile: bookingData.clickCheckFile || '',
                        notes: bookingData.notes || '',
                        partnerId: bookingData.partnerId || '',
                        startTime: startTime,
                        finishedTime: finishedTime,
                    });
                    originalPaymentSnapshotRef.current = {
                        total: getOriginalPaidTotal(bookingData),
                        cash: Number(bookingData.priceCash || 0),
                        card: Number(bookingData.priceCard || 0),
                        electronic: Number(bookingData.priceElectron || 0),
                        click: Number(bookingData.priceClick || 0),
                        statusPayment: Number(bookingData.statusPayment || 0),
                    };
                    setClickCheckFileObject(null);
                    setPatientSearchValue(patientName || '');
                    setSelectedBooking(bookingData);
                    if (bookingData.serviceItems && bookingData.serviceItems.length) {
                        const rows = buildServiceRowsFromItems(bookingData.serviceItems);
                        setSelectedServiceRows(rows);
                        const firstRow = rows[0];
                        setSelectedServiceTopCategory(firstRow?.topCategoryId ?? null);
                        setSelectedServiceCategory(firstRow?.categoryId ?? null);
                    } else if (bookingData.lowCategoryId) {
                        const lowCat = lowCategories.find(
                            (lc) => String(lc.id) === String(bookingData.lowCategoryId)
                        );
                        if (lowCat) {
                            setSelectedServiceRows([
                                {
                                    ...buildServiceRow(lowCat, {
                                        doctorId: bookingData.doctorId || '',
                                        partnerId: bookingData.partnerId || '',
                                        timeSlot: formatTimeSlot(bookingData.startTime),
                                    }),
                                    price: bookingData.price || getLowCategoryPrice(lowCat),
                                    isPersisted: true, // Mark as existing
                                }
                            ]);
                            setSelectedServiceTopCategory(lowCat.topCategoryId || null);
                            setSelectedServiceCategory(lowCat.categoryId || null);
                        } else {
                            setSelectedServiceRows([]);
                        }
                    } else {
                        setSelectedServiceRows([]);
                    }
                } else {
                    // Fallback to using the data from the table
                    const startTime = safeDateToISOString(booking.startTime);
                    const finishedTime = safeDateToISOString(booking.finishedTime);
                    setFormData({
                        patientId: booking.patientId || '',
                        doctorId: booking.doctorId || '',
                        lowCategoryId: booking.lowCategoryId || null,
                        topCategoryId: booking.topCategoryId || null,
                        categoryId: booking.categoryId || null,
                        status: booking.status !== undefined ? booking.status : 0,
                        statusPayment: booking.statusPayment !== undefined ? booking.statusPayment : 0,
                        description: booking.description || '',
                        price: booking.price || 0,
                        priceCash: booking.priceCash ?? 0,
                        priceCard: booking.priceCard ?? 0,
                        priceElectronic: booking.priceElectron ?? 0,
                        priceClick: booking.priceClick ?? 0,
                        paymentMethod: bookingPaymentToFormMethod(booking.paymentType || booking.paymmentType),
                        clickCheckFile: booking.clickCheckFile || '',
                        notes: booking.notes || '',
                        partnerId: booking.partnerId || '',
                        startTime: startTime,
                        finishedTime: finishedTime,
                    });
                    originalPaymentSnapshotRef.current = {
                        total: getOriginalPaidTotal(booking),
                        cash: Number(booking.priceCash || 0),
                        card: Number(booking.priceCard || 0),
                        electronic: Number(booking.priceElectron || 0),
                        click: Number(booking.priceClick || 0),
                        statusPayment: Number(booking.statusPayment || 0),
                    };
                    setClickCheckFileObject(null);

                    // Also set patient details in fallback
                    const patientFull = booking.patient;
                    const pName = patientFull
                        ? [patientFull.lastname, patientFull.firstname, patientFull.middlename].filter(Boolean).join(' ')
                        : '';
                    const pPhone = patientFull ? (patientFull.phone || patientFull.phone1 || patientFull.login || '') : '';
                    const pGender = patientFull ? normalizeGenderValue(patientFull.gender || '') : '';
                    const pBirthDateRaw = patientFull ? (patientFull.birthDate || patientFull.birth_date || '') : '';
                    const pBirthDate = normalizeBirthDate(pBirthDateRaw);

                    setFormData(prev => ({
                        ...prev,
                        patientName: pName,
                        patientPhone: pPhone,
                        patientGender: pGender,
                        patientBirthDate: pBirthDate
                    }));
                    setPatientSearchValue(pName || '');
                    if (booking.serviceItems && booking.serviceItems.length) {
                        const rows = buildServiceRowsFromItems(booking.serviceItems);
                        setSelectedServiceRows(rows);
                        const firstRow = rows[0];
                        setSelectedServiceTopCategory(firstRow?.topCategoryId ?? null);
                        setSelectedServiceCategory(firstRow?.categoryId ?? null);
                    } else if (booking.lowCategoryId) {
                        const lowCat = lowCategories.find(
                            (lc) => String(lc.id) === String(booking.lowCategoryId)
                        );
                        if (lowCat) {
                            setSelectedServiceRows([
                                {
                                    ...buildServiceRow(lowCat, {
                                        doctorId: booking.doctorId || '',
                                        partnerId: booking.partnerId || '',
                                        timeSlot: formatTimeSlot(booking.startTime),
                                    }),
                                    price: booking.price || getLowCategoryPrice(lowCat),
                                    isPersisted: true, // Mark as existing
                                }
                            ]);
                            setSelectedServiceTopCategory(lowCat.topCategoryId || null);
                            setSelectedServiceCategory(lowCat.categoryId || null);
                        } else {
                            setSelectedServiceRows([]);
                        }
                    } else {
                        setSelectedServiceRows([]);
                    }
                }
            } catch (error) {
                console.error('Error fetching booking details:', error);
                toast.error(t('booking_load_error'));

                // Fallback to using the data from the table
                const startTime = safeDateToISOString(booking.startTime);
                const finishedTime = safeDateToISOString(booking.finishedTime);

                // Get patient details from booking object (if populated) or rely on what we have
                const patient = booking.patient;
                const patientName = patient
                    ? [patient.lastname, patient.firstname, patient.middlename].filter(Boolean).join(' ')
                    : '';
                const patientPhone = patient ? (patient.phone || patient.phone1 || patient.login || '') : '';
                const patientGender = patient ? normalizeGenderValue(patient.gender || '') : '';
                const patientBirthDateRaw = patient ? (patient.birthDate || patient.birth_date || '') : '';
                const patientBirthDate = normalizeBirthDate(patientBirthDateRaw);

                setFormData({
                    patientId: booking.patientId || '',
                    patientName: patientName,
                    patientPhone: patientPhone,
                    patientGender: patientGender,
                    patientBirthDate: patientBirthDate,
                    doctorId: booking.doctorId || '',
                    lowCategoryId: booking.lowCategoryId || null,
                    topCategoryId: booking.topCategoryId || null,
                    categoryId: booking.categoryId || null,
                    status: booking.status !== undefined ? booking.status : 0,
                    statusPayment: booking.statusPayment !== undefined ? booking.statusPayment : 0,
                    description: booking.description || '',
                    price: booking.price || 0,
                    priceCash: booking.priceCash ?? 0,
                    priceCard: booking.priceCard ?? 0,
                    priceElectronic: booking.priceElectron ?? 0,
                    priceClick: booking.priceClick ?? 0,
                    paymentMethod: bookingPaymentToFormMethod(booking.paymentType || booking.paymmentType),
                    clickCheckFile: booking.clickCheckFile || '',
                    notes: booking.notes || '',
                    partnerId: booking.partnerId || '',
                    startTime: startTime,
                    finishedTime: finishedTime,
                });
                originalPaymentSnapshotRef.current = {
                    total: getOriginalPaidTotal(booking),
                    cash: Number(booking.priceCash || 0),
                    card: Number(booking.priceCard || 0),
                    electronic: Number(booking.priceElectron || 0),
                    click: Number(booking.priceClick || 0),
                    statusPayment: Number(booking.statusPayment || 0),
                };
                setClickCheckFileObject(null);
                setPatientSearchValue(patientName || '');
                if (booking.lowCategoryId) {
                    const lowCat = lowCategories.find(
                        (lc) => String(lc.id) === String(booking.lowCategoryId)
                    );
                    if (lowCat) {
                        setSelectedServiceRows([
                            {
                                ...buildServiceRow(lowCat, {
                                    doctorId: booking.doctorId || '',
                                    partnerId: booking.partnerId || '',
                                }),
                                isPersisted: true, // Mark as existing
                            }
                        ]);
                        setSelectedServiceTopCategory(lowCat.topCategoryId || null);
                        setSelectedServiceCategory(lowCat.categoryId || null);
                    } else {
                        setSelectedServiceRows([]);
                    }
                } else {
                    setSelectedServiceRows([]);
                }
            } finally {
                setDialogLoading(false);
            }
        }
        setValidationErrors({});
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedBooking(null);
        setFormData({
            patientId: '',
            patientName: '',
            patientPhone: '',
            patientGender: '',
            patientBirthDate: '',
            doctorId: '',
            lowCategoryId: null,
            topCategoryId: null,
            categoryId: null,
            status: 0,
            statusPayment: 0,
            description: '',
            price: 0,
            priceCash: 0,
            priceCard: 0,
            priceElectronic: 0,
            priceClick: 0,
            paymentMethod: 'cash',
            clickCheckFile: '',
            partnerId: '',
            selectedTimeSlot: '',
            startTime: '',
            finishedTime: '',
        });
        setClickCheckFileObject(null);
        setPatientSearchValue('');
        setAvailableTimeSlots([]);
        setDoctorCategories({
            topCategoryIds: new Set(),
            categoryIds: new Set(),
            lowCategoryIds: new Set(),
        });
        setSelectedServiceRows([]);
        setSelectedServiceTopCategory(null);
        setSelectedServiceCategory(null);
        setValidationErrors({});
        originalPaymentSnapshotRef.current = {
            total: 0,
            cash: 0,
            card: 0,
            electronic: 0,
            click: 0,
            statusPayment: 0,
        };
    };

    const handleInputChange = async (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const newData = {
                ...prev,
                [name]: name === 'lowCategoryId' || name === 'topCategoryId' || name === 'categoryId' || name === 'status' || name === 'statusPayment' || name === 'price' || name === 'priceCash' || name === 'priceCard' || name === 'priceElectronic' || name === 'priceClick'
                    ? (value === '' ? null : (isNaN(value) ? value : parseInt(value)))
                    : value
            };

            // Reset dependent categories when parent changes
            if (name === 'topCategoryId') {
                newData.categoryId = null;
                newData.lowCategoryId = null;
            } else if (name === 'categoryId') {
                newData.lowCategoryId = null;
            }

            // Calculate total price when in mixed mode
            if (newData.paymentMethod === 'mixed') {
                if (name === 'priceCash' || name === 'priceCard' || name === 'priceElectronic' || name === 'priceClick') {
                    newData.price = (newData.priceCash || 0) + (newData.priceCard || 0) + (newData.priceElectronic || 0) + (newData.priceClick || 0);
                }
            }

            // When doctor is selected, fetch doctor's categories
            if (name === 'doctorId' && value) {
                fetchDoctorCategories(value);
                // Reset categories
                newData.topCategoryId = null;
                newData.categoryId = null;
                newData.lowCategoryId = null;
            }

            // When low category is selected, fetch price and time slots
            if (name === 'lowCategoryId' && value && newData.doctorId) {
                const lowCat = lowCategories.find(lc => lc.id === value || String(lc.id) === String(value));
                if (lowCat && lowCat.price1) {
                    newData.price = lowCat.price1;
                }
                // Fetch available time slots with current date
                fetchAvailableTimeSlots(newData.doctorId, value);
            }

            // When payment method changes, update statusPayment
            if (name === 'paymentMethod') {
                if (value === 'electronic') {
                    newData.statusPayment = 0; // Elektron to'lov har doim to'lanmagan
                } else if (value === 'click') {
                    newData.statusPayment = 1;
                } else if (value === 'cash' || value === 'card') {
                    newData.statusPayment = 1; // Naqd yoki Bank kartasi har doim to'langan
                } else if (value === 'mixed') {
                    // Aralash to'lovda faqat Payme (priceElectronic) bo'lsa to'lanmagan
                    newData.statusPayment = (newData.priceElectronic || 0) > 0 ? 0 : 1;
                }
            }

            // When electronic/click price changes in mixed mode, update statusPayment
            if ((name === 'priceElectronic' || name === 'priceClick') && prev.paymentMethod === 'mixed') {
                newData.statusPayment = (newData.priceElectronic || 0) > 0 ? 0 : 1;
            }

            return newData;
        });
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handlePaymentMethodChange = (e) => {
        const value = e.target.value;
        setFormData(prev => {
            const newData = {
                ...prev,
                paymentMethod: value,
            };

            // Reset other payment fields if switching from Mixed to Single
            if (prev.paymentMethod === 'mixed' && value !== 'mixed') {
                if (value === 'cash') {
                    newData.priceCash = prev.price;
                    newData.priceCard = 0;
                    newData.priceElectronic = 0;
                    newData.priceClick = 0;
                } else if (value === 'card') {
                    newData.priceCash = 0;
                    newData.priceCard = prev.price;
                    newData.priceElectronic = 0;
                    newData.priceClick = 0;
                } else if (value === 'electronic') {
                    newData.priceCash = 0;
                    newData.priceCard = 0;
                    newData.priceElectronic = prev.price;
                    newData.priceClick = 0;
                } else if (value === 'click') {
                    newData.priceCash = 0;
                    newData.priceCard = 0;
                    newData.priceElectronic = 0;
                    newData.priceClick = prev.price;
                }
            }

            // Update statusPayment based on payment method
            if (value === 'electronic') {
                newData.statusPayment = 0; // Elektron to'lov har doim to'lanmagan
            } else if (value === 'click') {
                newData.statusPayment = 1;
            } else if (value === 'cash' || value === 'card') {
                newData.statusPayment = 1; // Naqd yoki Bank kartasi har doim to'langan
            } else if (value === 'mixed') {
                // Aralash to'lovda faqat Payme (priceElectronic) bo'lsa to'lanmagan
                newData.statusPayment = (newData.priceElectronic || 0) > 0 ? 0 : 1;
            } else {
                newData.statusPayment = 0;
            }

            return newData;
        });
    };

    const handleDateFilterChange = () => {
        fetchBookings();
    };

    const handleSave = async () => {
        if (saveLoading) return;
        setSaveLoading(true);
        try {
            if (!validateForm()) {
                toast.error(t('booking_validation_error'));
                return;
            }

            // Validate Mixed Payment Total
            // Validate Mixed Payment Total
            // Calculate total expected price from selected services (Global for function)
            let totalExpected = 0;
            if (selectedServiceRows.length > 0) {
                totalExpected = selectedServiceRows
                    .filter(row => !row.isDeleted) // Exclude deleted from total
                    .reduce((sum, row) => sum + (row.price || 0), 0);
            } else {
                totalExpected = formData.price || 0;
            }

            if (formData.paymentMethod === 'mixed') {
                const totalEntered = (parseInt(formData.priceCash) || 0) + (parseInt(formData.priceCard) || 0) + (parseInt(formData.priceElectronic) || 0) + (parseInt(formData.priceClick) || 0);

                if (totalEntered !== totalExpected) {
                    toast.error(t('mixed_payment_mismatch', { total: totalExpected, entered: totalEntered }));
                    return;
                }
            }

            let uploadedClickFileName = formData.clickCheckFile || '';
            if (isClickAttachmentRequired(formData)) {
                if (clickCheckFileObject) {
                    const uploadFormData = new FormData();
                    uploadFormData.append('file', clickCheckFileObject);
                    const uploadRes = await api.post('/api/booking/upload-check', uploadFormData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });
                    if (uploadRes.data?.resultCode !== 0 || !uploadRes.data?.data?.fileName) {
                        toast.error(uploadRes.data?.resultNote || t('save_error') || 'Fayl yuklashda xatolik');
                        return;
                    }
                    uploadedClickFileName = uploadRes.data.data.fileName;
                }
            } else {
                uploadedClickFileName = '';
            }

            // Check if patient exists, if not create new patient
            let patientId = formData.patientId;
            if (!patientId && formData.patientName && formData.patientName.trim()) {
                // Patient not found, create new one (phone is optional, will be generated if not provided)
                const newPatientId = await createPatientIfNotExists(
                    formData.patientName,
                    formData.patientPhone,
                    formData.patientGender,
                    formData.patientBirthDate
                );
                if (newPatientId) {
                    patientId = newPatientId;
                    // Refresh patients list not needed as we reload bookings
                    // fetchPatients();
                } else {
                    toast.error('Bemor yaratishda xatolik yuz berdi');
                    return;
                }
            }

            if (!patientId) {
                toast.error('Bemor tanlanishi yoki FISH kiritilishi shart');
                return;
            }

            // Prepare booking data
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            const currentDate = `${year}-${month}-${day}`;

            if (selectedServiceRows.length === 0) {
                toast.error('Kamida bitta xizmat tanlanishi kerak');
                return;
            }

            const invalidRow = selectedServiceRows.find((row) => !row.doctorId || !row.timeSlot);
            if (invalidRow) {
                toast.error('Har bir xizmat uchun shifokor va vaqt tanlanishi shart');
                return;
            }

            const normalizeTimeSlot = (slot) => {
                const parts = String(slot || '').split(':');
                const hour = (parts[0] || '0').padStart(2, '0');
                const minute = (parts[1] || '0').padStart(2, '0');
                return `${hour}:${minute}`;
            };

            const serviceItems = selectedServiceRows.map((row) => ({
                doctorId: row.doctorId,
                partnerId: row.partnerId || formData.partnerId || null,
                topCategoryId: row.topCategoryId || null,
                categoryId: row.categoryId || null,
                lowCategoryId: Number(row.id),
                price: row.price || 0,
                // Pass isDeleted flag to backend
                isDeleted: row.isDeleted ? 1 : 0,
                startTime: `${currentDate}T${normalizeTimeSlot(row.timeSlot)}`,
            }));

            const startTimeValue = serviceItems[0]?.startTime || formData.selectedTimeSlot || formData.startTime;
            if (!startTimeValue) {
                toast.error('Vaqt tanlanishi shart');
                return;
            }

            // Fix for "Quyi kategoriya ID kiritilishi shart" error:
            // Also populate category IDs from service items if missing
            let mainLowCategoryId = formData.lowCategoryId;
            let mainTopCategoryId = formData.topCategoryId;
            let mainCategoryId = formData.categoryId;
            let mainDoctorId = formData.doctorId;

            // Determine doctorId and category IDs from first service item if missing
            if (serviceItems.length > 0) {
                const firstItem = serviceItems[0];

                // Doctor ID logic (already added)
                if (!mainDoctorId || !mainDoctorId.trim()) {
                    if (firstItem.doctorId) {
                        mainDoctorId = firstItem.doctorId;
                    }
                }

                // Category IDs logic
                if (!mainLowCategoryId) {
                    mainLowCategoryId = firstItem.lowCategoryId;
                }
                if (!mainTopCategoryId) {
                    mainTopCategoryId = firstItem.topCategoryId;
                }
                if (!mainCategoryId) {
                    mainCategoryId = firstItem.categoryId;
                }
            }

            const bookingData = {
                patientId: patientId,
                doctorId: mainDoctorId,
                lowCategoryId: mainLowCategoryId,
                topCategoryId: mainTopCategoryId,
                categoryId: mainCategoryId,
                bookType: 'PC', // Always set to PC for frontend-created bookings
                status: (() => {
                    // Check logic for Nurse or Laboratory
                    const isNurse = doctors.some(d => (d.id === mainDoctorId || String(d.id) === String(mainDoctorId)) && d.userType === 'nurse');
                    // Check if Top Category is Laboratory (ID 2 is standard for Lab, or check name if safer but ID is consistent here)
                    const isLaboratory = String(mainTopCategoryId) === '2';

                    if (isNurse || isLaboratory) {
                        return 1; // Completed
                    }
                    return 0; // Default status
                })(),
                statusPayment: (() => {
                    // price_electron=0 -> to'langan (1), price_electron>0 (Payme qo'shilgan) -> to'lanmadi (0)
                    const priceElectronVal = formData.priceElectronic ?? 0;
                    return (priceElectronVal <= 0) ? 1 : 0;
                })(),
                description: formData.description || '',
                price: totalExpected,
                priceCash: formData.priceCash || 0,
                priceCard: formData.priceCard || 0,
                priceElectron: formData.priceElectronic || 0, // Frontend uses priceElectronic, backend priceElectron
                priceClick: formData.priceClick || 0,
                paymentType: formData.paymentMethod,
                paymmentType: formData.paymentMethod, // Support legacy typo if needed
                clickCheckFile: uploadedClickFileName,
                notes: formData.notes || '',
                startTime: startTimeValue,
                finishedTime: formData.finishedTime,
                serviceItems: serviceItems,
                patientName: formData.patientName || '',
                patientPhone: formData.patientPhone || '',
                patientBirthDate: formData.patientBirthDate || '',
                patientGender: formData.patientGender || '',
                partnerId: formData.partnerId || null,
                // Add insUser/updUser if needed, usually handled by backend
            };

            const splitAmount = (amount, totals) => {
                const total = totals.reduce((s, v) => s + v, 0);
                if (!total || !amount) return totals.map(() => 0);
                let remaining = amount;
                return totals.map((g, idx) => {
                    if (idx === totals.length - 1) return remaining;
                    const value = Math.round((amount * g) / total);
                    remaining -= value;
                    return value;
                });
            };

            const groupsMap = new Map();
            serviceItems.forEach((item) => {
                const key = String(item.doctorId || '');
                if (!groupsMap.has(key)) groupsMap.set(key, []);
                groupsMap.get(key).push(item);
            });

            if (dialogMode !== 'edit' && groupsMap.size > 1) {
                const groups = Array.from(groupsMap.values());
                const groupTotals = groups.map((items) =>
                    items.reduce((sum, item) => sum + (Number(item.price) || 0), 0)
                );

                const cashSplit = splitAmount(formData.priceCash || 0, groupTotals);
                const cardSplit = splitAmount(formData.priceCard || 0, groupTotals);
                const electronicSplit = splitAmount(formData.priceElectronic || 0, groupTotals);
                const clickSplit = splitAmount(formData.priceClick || 0, groupTotals);

                const payloads = groups.map((items, idx) => {
                    const firstItem = items[0];
                    const groupTotal = groupTotals[idx];
                    let paymentType = formData.paymentMethod;
                    if (paymentType === 'electronic') paymentType = 'payme';

                    let priceCash = 0;
                    let priceCard = 0;
                    let priceElectron = 0;
                    let priceClick = 0;

                    if (formData.paymentMethod === 'mixed') {
                        priceCash = cashSplit[idx] || 0;
                        priceCard = cardSplit[idx] || 0;
                        priceElectron = electronicSplit[idx] || 0;
                        priceClick = clickSplit[idx] || 0;
                    } else if (formData.paymentMethod === 'cash') {
                        priceCash = groupTotal;
                    } else if (formData.paymentMethod === 'card') {
                        priceCard = groupTotal;
                    } else if (formData.paymentMethod === 'electronic') {
                        priceElectron = groupTotal;
                    } else if (formData.paymentMethod === 'click') {
                        priceClick = groupTotal;
                    }

                    return {
                        ...bookingData,
                        doctorId: firstItem.doctorId,
                        lowCategoryId: firstItem.lowCategoryId,
                        topCategoryId: firstItem.topCategoryId,
                        categoryId: firstItem.categoryId,
                        startTime: firstItem.startTime,
                        price: groupTotal,
                        priceCash,
                        priceCard,
                        priceElectron,
                        priceClick,
                        clickCheckFile: uploadedClickFileName,
                        paymentType: formData.paymentMethod === 'mixed' ? 'mixed' : paymentType,
                        paymmentType: formData.paymentMethod === 'mixed' ? 'mixed' : paymentType,
                        statusPayment: (priceElectron <= 0) ? 1 : 0,
                        serviceItems: items,
                    };
                });

                for (const payload of payloads) {
                    const response = await api.post('/api/booking/save', payload);
                    if (response.data?.resultCode !== 0) {
                        throw new Error(response.data?.resultNote || t('booking_save_error'));
                    }
                }

                toast.success(t('booking_save_success'));
                handleCloseDialog();
                fetchBookings();
                return;
            }

            // Set payment type based on payment method
            if (formData.paymentMethod === 'cash') {
                bookingData.paymentType = 'cash';
                bookingData.paymmentType = 'cash';
                bookingData.priceCash = totalExpected;
                bookingData.priceCard = 0;
                bookingData.priceElectron = 0;
                bookingData.priceClick = 0;
            } else if (formData.paymentMethod === 'card') {
                bookingData.paymentType = 'card';
                bookingData.paymmentType = 'card';
                bookingData.priceCash = 0;
                bookingData.priceCard = totalExpected;
                bookingData.priceElectron = 0;
                bookingData.priceClick = 0;
            } else if (formData.paymentMethod === 'electronic') {
                bookingData.paymentType = 'payme';
                bookingData.paymmentType = 'payme';
                bookingData.priceCash = 0;
                bookingData.priceCard = 0;
                bookingData.priceElectron = totalExpected;
                bookingData.priceClick = 0;
            } else if (formData.paymentMethod === 'click') {
                bookingData.paymentType = 'click';
                bookingData.paymmentType = 'click';
                bookingData.priceCash = 0;
                bookingData.priceCard = 0;
                bookingData.priceElectron = 0;
                bookingData.priceClick = totalExpected;
            } else if (formData.paymentMethod === 'mixed') {
                bookingData.paymentType = 'mixed';
                bookingData.paymmentType = 'mixed';
                bookingData.price = (formData.priceCash || 0) + (formData.priceCard || 0) + (formData.priceElectronic || 0) + (formData.priceClick || 0);
                bookingData.priceCash = formData.priceCash || 0;
                bookingData.priceCard = formData.priceCard || 0;
                bookingData.priceElectron = formData.priceElectronic || 0;
                bookingData.priceClick = formData.priceClick || 0;
            }

            // price_electron=0 -> status_payment=1 (to'langan), price_electron>0 -> status_payment=0 (to'lanmadi / Payme qo'shilgan)
            const finalPriceElectron = bookingData.priceElectron ?? 0;
            bookingData.statusPayment = (finalPriceElectron <= 0) ? 1 : 0;

            if (dialogMode === 'edit') {
                bookingData.id = selectedBooking.id;
            }

            const response = await api.post('/api/booking/save', bookingData);

            if (response.data.resultCode === 0) {
                toast.success(t('booking_save_success'));
                handleCloseDialog();
                fetchBookings();
            } else {
                toast.error(response.data.resultNote || t('booking_save_error'));
            }
        } catch (error) {
            console.error('Error saving booking:', error);
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                t('booking_save_error');
            const isBandError = typeof errorMessage === 'string' && (errorMessage.includes('band') || errorMessage.includes('Bu vaqt shu shifokor uchun band'));
            if (isBandError) {
                const doctorId = formData.doctorId || selectedServiceRows[0]?.doctorId;
                const lowCategoryId = formData.lowCategoryId || selectedServiceRows[0]?.id;
                const currentDateStr = getCurrentDate();
                const lowCat = lowCategories.find(lc => lc.id === lowCategoryId || String(lc.id) === String(lowCategoryId));
                if (doctorId && lowCategoryId && lowCat) {
                    try {
                        const res = await api.post('/api/booking/getAvailableTimeSlotsV2', {
                            doctorId: doctorId,
                            date: currentDateStr,
                            topCategoryId: lowCat.topCategoryId ? String(lowCat.topCategoryId) : null,
                            categoryId: lowCat.categoryId ? String(lowCat.categoryId) : null,
                            lowCategoryId: String(lowCategoryId),
                            lang: i18n.language || 'uz',
                            isExtended: true,
                        }, { timeout: 15000 });
                        if (res.data.resultCode === 0 && res.data.data?.times?.length > 0) {
                            const times = res.data.data.times;
                            const futureSlots = filterSlotsFromCurrentTime(times);
                            const firstSlot = futureSlots.length > 0 ? futureSlots[0] : times[0];
                            if (firstSlot) {
                                const [h, m] = String(firstSlot).split(':');
                                const hh = (h || '0').padStart(2, '0');
                                const mm = (m || '0').padStart(2, '0');
                                const newTimeSlot = `${hh}:${mm}`;
                                const newStartTime = `${currentDateStr}T${newTimeSlot}`;
                                setFormData(prev => ({ ...prev, selectedTimeSlot: newTimeSlot, startTime: newStartTime }));
                                if (selectedServiceRows.length > 0) {
                                    setSelectedServiceRows(prev => prev.map((row, idx) => idx === 0 ? { ...row, timeSlot: newTimeSlot } : row));
                                }
                                setAvailableTimeSlots(times);
                                toast.info('Tanlangan vaqt band bo\'lib qoldi, eng yaqin bo\'sh vaqt tanlandi. Iltimos, qayta saqlang.');
                                return;
                            }
                        }
                    } catch (refetchErr) {
                        console.error('Refetch slots on band error:', refetchErr);
                    }
                }
            }
            toast.error(errorMessage);
        } finally {
            setSaveLoading(false);
        }
    };

    const handleCheckClick = async (booking, onOpened) => {
        // 30 daqiqalik ogohlantirish vaqtincha oР В Р вЂ Р В РІР‚С™Р вЂ™Р’Вchirilgan: TG bronlar uchun doim tartib raqam chiqariladi
        // // Online bron (TG) va to'langan: qabul vaqtiga 30 daqiqadan kam qolgan bo'lsa navbat raqam berilmasin, ogohlantirish
        // const isPaidTg = (booking.statusPayment === 1 || booking.status_payment === 1) && String(booking.bookType || booking.book_type || '').toUpperCase() === 'TG';
        // if (isPaidTg) {
        //     const startRaw = booking.startTime || booking.start_time;
        //     if (startRaw) {
        //         const startMs = new Date(startRaw).getTime();
        //         const nowMs = Date.now();
        //         const cutoffMs = nowMs + 30 * 60 * 1000; // hozir + 30 daqiqa
        //         if (startMs <= cutoffMs) {
        //             toast.warning(t('check_queue_30min_hint'));
        //             return;
        //         }
        //     }
        // }

        let currentBooking = booking;

        // Print bosilganda tartib raqam berish: start_time bo'yicha shu doctorga shu kun 1, 2, 3... yangilaydi
        setCheckDataLoading(true);
        try {
            const assignRes = await api.post('/api/booking/assignOrderNumberForPrint', { id: booking.id });
            if (assignRes.data?.resultCode === 0 && assignRes.data?.data) {
                currentBooking = assignRes.data.data;
                const newOrderNumber = currentBooking.orderNumber ?? 0;
                const newOrderDate = currentBooking.order_date ?? currentBooking.orderDate;
                const updatedRow = { orderNumber: newOrderNumber, order_number: newOrderNumber, order_date: newOrderDate, orderDate: newOrderDate };
                setBookings(prev =>
                    prev.map(b => b.id === booking.id ? { ...b, ...updatedRow } : b)
                );
                setFilteredBookings(prev =>
                    prev.map(b => b.id === booking.id ? { ...b, ...updatedRow } : b)
                );
                fetchBookings();
            }
        } catch (err) {
            console.error('Tartib raqam berishda xatolik:', err);
            toast.error(err.response?.data?.resultNote || err.response?.data?.message || 'Tartib raqam berishda xatolik');
            setCheckDataLoading(false);
            return;
        }

        // Check va jadvalda tartib raqam backenddan kelgan currentBooking da; getCheckData dan keyin ham saqlab qolamiz
        setCheckBooking(currentBooking);
        setCheckDialogOpen(true);
        if (typeof onOpened === 'function') {
            onOpened();
        }
        try {
            const res = await api.post('/api/booking/getCheckData', { id: currentBooking.id });
            if (res.data?.resultCode === 0 && res.data?.data) {
                const checkData = res.data.data;
                // Tartib raqam backenddan: getCheckData yangilangan bookingni qaytaradi; agar bo'lmasa assign javobidagi raqamni ishlatamiz
                const orderNumber = checkData.orderNumber != null && checkData.orderNumber !== 0
                    ? checkData.orderNumber
                    : (currentBooking.orderNumber ?? 0);
                setCheckBooking({ ...checkData, orderNumber });
            }
        } catch (err) {
            console.error('Check ma\'lumotlarini olishda xatolik:', err);
            toast.error(err.response?.data?.resultNote || t('error_loading') || 'Chek ma\'lumotlarini olishda xatolik');
        } finally {
            setCheckDataLoading(false);
        }
    };

    const handleCheckClickWithLoading = async (booking) => {
        if (!booking?.id) return;
        setActionLoading({ id: booking.id, type: 'print' });
        try {
            await handleCheckClick(booking, () => setActionLoading({ id: null, type: null }));
        } finally {
            // If dialog opened callback already cleared, this is a no-op.
            setActionLoading((prev) => (prev.id === booking.id && prev.type === 'print') ? { id: null, type: null } : prev);
        }
    };

    const handleEditClick = async (booking) => {
        if (!booking?.id) return;
        setActionLoading({ id: booking.id, type: 'edit' });
        try {
            await handleOpenDialog('edit', booking);
        } finally {
            setActionLoading({ id: null, type: null });
        }
    };

    const handleCheckDialogClose = () => {
        setCheckDialogOpen(false);
        setCheckBooking(null);
        setCheckDataLoading(false);
    };

    const handlePrintCheck = () => {
        window.print();
    };

    const handleDeleteClick = (booking) => {
        setBookingToDelete(booking);
        setDeleteComment('');
        setDeleteCommentError('');
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!bookingToDelete) return;

        const comment = (deleteComment || '').trim();
        if (comment.length < 10) {
            setDeleteCommentError(t('booking_delete_reason_error'));
            return;
        }
        setDeleteCommentError('');

        try {
            const response = await api.post('/api/booking/delete', {
                id: bookingToDelete.id,
                description: comment,
            });

            if (response.data.resultCode === 0) {
                toast.success(t('booking_delete_success'));
                fetchBookings();
                setDeleteDialogOpen(false);
                setBookingToDelete(null);
                setDeleteComment('');
            } else {
                toast.error(response.data.resultNote || t('booking_delete_error'));
            }
        } catch (error) {
            console.error('Error deleting booking:', error);
            toast.error(error.response?.data?.resultNote || t('booking_delete_error'));
        }
    };

    const handleDeleteCancel = () => {
        setDeleteDialogOpen(false);
        setDeleteComment('');
        setDeleteCommentError('');
        setBookingToDelete(null);
    };

    const handleRestoreClick = (booking) => {
        setBookingToRestore(booking);
        setRestoreDialogOpen(true);
    };

    const handleRestoreCancel = () => {
        setRestoreDialogOpen(false);
        setBookingToRestore(null);
    };

    const handleRestoreConfirm = async () => {
        if (!bookingToRestore) return;

        try {
            const response = await api.post('/api/booking/restore', {
                id: bookingToRestore.id,
            });

            if (response.data.resultCode === 0) {
                toast.success(t('booking_restore_success'));
                fetchBookings();
                setRestoreDialogOpen(false);
                setBookingToRestore(null);
            } else {
                toast.error(response.data.resultNote || t('booking_restore_error'));
            }
        } catch (error) {
            console.error('Error restoring booking:', error);
            toast.error(error.response?.data?.resultNote || t('booking_restore_error'));
        }
    };

    const handleQrCodeClick = async (booking) => {
        if (!booking || !booking.id) {
            toast.error('Bron ID topilmadi');
            return;
        }

        setLoadingQr(true);
        setQrDialogOpen(true);
        setQrCodeUrl('');

        try {
            const response = await api.post('/api/payme/generatePaymentUrl', {
                bookingId: booking.id
            });

            if (response.data.resultCode === 0) {
                const paymentUrl = response.data.data?.paymentUrl || response.data.data?.url || '';
                if (paymentUrl) {
                    setQrCodeUrl(paymentUrl);

                    // Broadcast to InfoDisplay
                    try {
                        await api.post('/api/booking/broadcast-qr', {
                            bookingId: booking.id,
                            qrUrl: paymentUrl
                        });
                    } catch (err) {
                        console.error("Error broadcasting to InfoDisplay", err);
                        toast.warning(t('broadcast_error') || 'InfoDisplay-ga ma\'lumot yuborishda xatolik (lekin QR kod yaratildi)');
                    }

                } else {
                    toast.error('Payment URL topilmadi');
                    setQrDialogOpen(false);
                }
            } else if (response.data.resultCode === -2) {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
                setQrDialogOpen(false);
            } else {
                toast.error(response.data.resultNote || 'QR code yaratishda xatolik yuz berdi');
                setQrDialogOpen(false);
            }
        } catch (error) {
            console.error('Error generating QR code:', error);
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                'QR code yaratishda xatolik yuz berdi';
            toast.error(errorMessage);
            setQrDialogOpen(false);
        } finally {
            setLoadingQr(false);
        }
    };

    const handleQrDialogClose = () => {
        setQrDialogOpen(false);
        setQrCodeUrl('');
    };



    const handleEditOrderClick = (booking) => {
        setEditingOrderBooking(booking);
        setNewOrderNumber(booking.orderNumber || '');
        setEditOrderDialogOpen(true);
    };

    const handleSaveOrderNumber = async () => {
        if (!editingOrderBooking || !newOrderNumber) return;

        try {
            const response = await api.post('/api/booking/updateOrderNumber', {
                id: editingOrderBooking.id,
                orderNumber: newOrderNumber
            });

            if (response.data.resultCode === 0) {
                toast.success('Navbat raqami yangilandi');
                setEditOrderDialogOpen(false);
                fetchBookings(); // Refresh data
            } else if (response.data.resultCode === 68) {
                toast.warning(response.data.resultNote || "Ushbu shifokor uchun bu tartib raqam allaqachon band qilingan");
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error updating order number:', error);
            const errorMessage = error.response?.data?.resultNote ||
                error.response?.data?.message ||
                error.message ||
                'Xatolik yuz berdi';
            toast.error(errorMessage);
        }
    };


    // DataGrid columns definition
    const handleHistoryClick = (row) => {
        const patientName = [row.patientLastname, row.patientFirstname].filter(Boolean).join(' ');
        setHistoryBookingId(row.id);
        setHistoryPatientName(patientName);
        setHistoryModalOpen(true);
    };

    const columns = useMemo(() => {
        const cols = [
            {
                field: 'id',
                headerName: t('col_no'),
                width: 70,
                flex: 0,
                align: 'center',
                headerAlign: 'center',
                sortable: false,
                filterable: false,
                renderCell: (params) => {
                    // Find index in filteredBookings array
                    const index = filteredBookings.findIndex(row => {
                        // Compare IDs (handle both string and number types)
                        return row.id === params.row.id ||
                            String(row.id) === String(params.row.id) ||
                            (row.id && params.row.id && String(row.id).trim() === String(params.row.id).trim());
                    });

                    if (index === -1) {
                        // If not found, try using API
                        try {
                            const relativeIndex = params.api.getRowIndexRelativeToVisibleRows(params.row.id);
                            if (relativeIndex !== undefined && relativeIndex !== null && !isNaN(relativeIndex)) {
                                const page = paginationModel.page;
                                const pageSize = paginationModel.pageSize;
                                const rowNumber = page * pageSize + relativeIndex + 1;
                                return (
                                    <Typography variant="body2" fontWeight="600" color="text.secondary">
                                        {rowNumber}
                                    </Typography>
                                );
                            }
                        } catch (error) {
                            // Ignore error
                        }
                        return (
                            <Typography variant="body2" fontWeight="600" color="text.secondary">
                                -
                            </Typography>
                        );
                    }

                    // Calculate row number (index is already absolute in filteredBookings)
                    const rowNumber = index + 1;

                    return (
                        <Typography variant="body2" fontWeight="600" color="text.secondary">
                            {rowNumber}
                        </Typography>
                    );
                },
            },
            {
                field: 'patientName',
                headerName: t('booking_patient'),
                flex: 1.2,
                minWidth: 150,
                valueGetter: (params) => getPatientDisplayName(params.row.patientId, params.row),
                renderCell: (params) => <PartnerTooltipCell params={params} t={t} getPatientDisplayName={getPatientDisplayName} />,
            },
            {
                field: 'doctorName',
                headerName: t('booking_doctor'),
                flex: 1.2,
                minWidth: 150,
                valueGetter: (params) => getDoctorShortDisplayName(params.row.doctorId, params.row),
            },
            {
                field: 'orderNumber',
                headerName: t('booking_order'),
                flex: 0.6,
                minWidth: 80,
                renderCell: (params) => {
                    const orderNum = params.row.orderNumber != null ? params.row.orderNumber : 0;
                    const isOnlinePlaceholder = orderNum === 999;
                    const isEmpty = orderNum == null || orderNum === 0;
                    return (
                        <Box
                            onClick={(e) => e.stopPropagation()}
                            onDoubleClick={(e) => {
                                e.stopPropagation();
                                handleEditOrderClick(params.row);
                            }}
                            sx={{
                                width: 40,
                                minWidth: 40,
                                height: 28,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '16px',
                                fontWeight: 'bold',
                                cursor: 'default',
                                bgcolor: isOnlinePlaceholder ? 'orange' : (isEmpty ? 'action.hover' : 'primary.main'),
                                color: isOnlinePlaceholder ? 'black' : (isEmpty ? 'text.secondary' : 'primary.contrastText'),
                            }}
                        >
                            {orderNum}
                        </Box>
                    );
                },
            },
            {
                field: 'visitDateTime',
                headerName: t('booking_visit_time') || 'Р В РЎС›Р РЋРІвЂћСћР В Р’В Р вЂ™Р’В°Р В Р’В Р вЂ™Р’В±Р В Р Р‹Р РЋРІР‚СљР В Р’В Р вЂ™Р’В» Р В Р’В Р В РІР‚В Р В Р’В Р вЂ™Р’В°Р В РЎС›Р Р†Р вЂљРЎвЂќР В Р Р‹Р Р†Р вЂљРЎв„ўР В Р’В Р РЋРІР‚В',
                flex: 1,
                minWidth: 170,
                renderCell: (params) => {
                    const startRaw = params.row.startTime || params.row.start_time;
                    const isPast = startRaw ? new Date(startRaw).getTime() < Date.now() : false;
                    const isTg = String(params.row.bookType ?? params.row.book_type ?? '').toUpperCase() === 'TG';
                    const notCompleted = (params.row.status ?? 0) !== 1;
                    const orderNum = params.row.orderNumber ?? params.row.order_number ?? 0;
                    const isOrder999 = orderNum === 999;
                    const showReschedule = isPast && isTg && notCompleted && isOrder999;
                    return (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, width: '100%' }}>
                            <Typography variant="body2">{formatVisitDateTime(params.row.startTime)}</Typography>
                        </Box>
                    );
                },
            },
            {
                field: 'insTime',
                headerName: t('booking_ins_time'),
                flex: 1,
                minWidth: 150,
                renderCell: (params) => (
                    <Typography variant="body2">
                        {params.value ? new Date(params.value).toLocaleString(i18n.language === 'ru' ? 'ru-RU' : (i18n.language === 'uz' ? 'uz-UZ' : 'uz-UZ')) : '-'}
                    </Typography>
                ),
            },
            {
                field: 'paymentType',
                headerName: t('booking_payment_method'),
                flex: 0.8,
                minWidth: 120,
                renderCell: (params) => (
                    <Typography variant="body2">
                        {getPaymentTypeText(params.value, params.row?.bookType)}
                    </Typography>
                ),
            },
        ];

        // Conditional Columns
        if (showDeleted) {
            cols.push({
                field: 'description',
                headerName: t('deletion_reason') || "O'chirish sababi",
                flex: 2,
                minWidth: 250,
                renderCell: (params) => (
                    <Box
                        sx={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            py: 0.5,
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <textarea
                            readOnly
                            style={{
                                width: '100%',
                                height: '100%',
                                resize: 'none', // Disable resize as we are using scroll
                                border: 'none', // Remove border as requested
                                borderRadius: '4px',
                                background: 'transparent',
                                padding: '4px',
                                fontFamily: 'inherit',
                                fontSize: '0.875rem',
                                color: '#d32f2f', // Error color
                                fontStyle: 'italic',
                                outline: 'none',
                                overflowY: 'auto', // Enable scrolling
                            }}
                            value={params.value || '-'}
                        />
                    </Box>
                ),
            });


            // Add Deleted User Column
            cols.push({
                field: 'deletedUserFullName',
                headerName: t('deleted_by') || "O'chirgan xodim",
                flex: 1,
                minWidth: 150,
                renderCell: (params) => (
                    <Tooltip title={params.value || '-'}>
                        <Typography variant="body2" noWrap>
                            {params.value || '-'}
                        </Typography>
                    </Tooltip>
                ),
                valueGetter: (params) => params.row.deletedUserFullName || params.row.deletedUser?.fullName || '-'
            });

        } else {
            cols.push({
                field: 'status',
                headerName: t('booking_status'),
                flex: 0.8,
                minWidth: 120,
                renderCell: (params) => (
                    <Chip
                        label={getStatusText(params.value)}
                        color={getStatusColor(params.value)}
                        size="small"
                        sx={{ fontWeight: 'bold' }}
                    />
                ),
            });
        }

        cols.push(
            {
                field: 'statusPayment',
                headerName: t('booking_status_payment'),
                flex: 0.8,
                minWidth: 120,
                renderCell: (params) => (
                    <PaymentStatusChip
                        params={params}
                        t={t}
                        getPaymentStatusText={getPaymentStatusText}
                        getPaymentStatusColor={getPaymentStatusColor}
                    />
                ),
            },
            {
                field: 'price',
                headerName: t('booking_price'),
                flex: 0.7,
                minWidth: 120, // Increased from 100
                renderCell: (params) => (
                    <PriceWithTooltip params={params} filters={filters} t={t} i18n={i18n} />
                ),
            },
            {
                field: 'bookType',
                headerName: t('booking_type'),
                flex: 0.6,
                minWidth: 100,
                renderCell: (params) => (
                    <Chip
                        label={params.value === 'TG' ? t('booking_online') : t('booking_live')}
                        color={params.value === 'TG' ? 'info' : 'success'}
                        size="small"
                        sx={{ fontWeight: 600 }}
                    />
                ),
            },
            {
                field: 'actions',
                renderHeader: () => (
                    showDeleted ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
                            <VisibilityIcon sx={{ color: '#000' }} fontSize="small" />
                        </Box>
                    ) : (
                        t('actions')
                    )
                ),
                headerName: showDeleted ? '' : t('actions'), // Hide text if showing icon, or use renderHeader
                width: 180,
                align: 'center',
                headerAlign: 'center',
                flex: 0,
                renderCell: (params) => (
                    <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                        {showDeleted ? (
                            <>
                                <IconButton
                                    size="small"
                                    onClick={() => handleOpenDialog('view', params.row)}
                                    sx={{
                                        color: 'info.main',
                                        bgcolor: 'rgba(2, 136, 209, 0.1)',
                                        '&:hover': {
                                            bgcolor: 'rgba(2, 136, 209, 0.2)',
                                        },
                                    }}
                                    title={t('view') || 'Ko\'rish'}
                                >
                                    <VisibilityIcon fontSize="small" />
                                </IconButton>
                                <IconButton
                                    size="small"
                                    onClick={() => {
                                        if (isSuperAdmin) handleRestoreClick(params.row);
                                    }}
                                    disabled={!isSuperAdmin}
                                    sx={{
                                        color: !isSuperAdmin ? 'grey.500' : 'success.main',
                                        bgcolor: !isSuperAdmin ? 'rgba(158, 158, 158, 0.1)' : 'rgba(76, 175, 80, 0.1)',
                                        '&:hover': {
                                            bgcolor: !isSuperAdmin ? 'rgba(158, 158, 158, 0.1)' : 'rgba(76, 175, 80, 0.2)',
                                        },
                                        '&.Mui-disabled': {
                                            color: 'grey.500',
                                            bgcolor: 'rgba(158, 158, 158, 0.1)',
                                        },
                                    }}
                                    title={!isSuperAdmin ? (t('restore_only_superadmin') || 'Tiklash faqat Admin/Super Admin uchun') : (t('booking_restore_action') || 'Tiklash')}
                                >
                                    <RestoreFromTrashIcon fontSize="small" />
                                </IconButton>
                            </>
                        ) : (
                            <>
                                <IconButton
                                    size="small"
                                    onClick={() => handleCheckClickWithLoading(params.row)}
                                    disabled={actionLoading.id === params.row.id}
                                    sx={{
                                        color: 'primary.main',
                                        bgcolor: 'rgba(102, 126, 234, 0.1)',
                                        '&:hover': {
                                            bgcolor: 'rgba(102, 126, 234, 0.2)',
                                        },
                                    }}
                                    title="Check/Navbat raqami"
                                >
                                    {actionLoading.id === params.row.id && actionLoading.type === 'print'
                                        ? <CircularProgress size={16} thickness={5} color="inherit" />
                                        : <PrintIcon fontSize="small" />}
                                </IconButton>
                                <IconButton
                                    size="small"
                                    onClick={() => handleEditClick(params.row)}
                                    disabled={
                                        (() => {
                                            // Superadmin/Admin can edit everything
                                            if (isSuperAdmin) return false;
                                            // Non-admin: can edit only PC bookings that are unpaid
                                            return params.row.bookType === 'TG' || params.row.statusPayment === 1;
                                        })()
                                    }
                                    sx={{
                                        color: isSuperAdmin ? 'warning.main'
                                            : (params.row.bookType === 'TG' || params.row.statusPayment === 1) ? 'grey.500' : 'warning.main',
                                        bgcolor: isSuperAdmin ? 'rgba(255, 152, 0, 0.1)'
                                            : (params.row.bookType === 'TG' || params.row.statusPayment === 1) ? 'rgba(158, 158, 158, 0.1)' : 'rgba(255, 152, 0, 0.1)',
                                        '&:hover': {
                                            bgcolor: isSuperAdmin ? 'rgba(255, 152, 0, 0.2)'
                                                : (params.row.bookType === 'TG' || params.row.statusPayment === 1) ? 'rgba(158, 158, 158, 0.1)' : 'rgba(255, 152, 0, 0.2)',
                                        },
                                        '&.Mui-disabled': {
                                            color: 'grey.500',
                                            bgcolor: 'rgba(158, 158, 158, 0.1)',
                                        },
                                    }}
                                    title={
                                        (() => {
                                            if (isSuperAdmin) return 'Tahrirlash (Barcha ruxsatlar)';
                                            if (params.row.bookType === 'TG') return 'Telegram orqali yaratilgan bronni tahrirlab bo\'lmaydi';
                                            if (params.row.statusPayment === 1) return 'To\'langan bronni tahrirlab bo\'lmaydi';
                                            return 'Tahrirlash';
                                        })()
                                    }
                                >
                                    {actionLoading.id === params.row.id && actionLoading.type === 'edit'
                                        ? <CircularProgress size={16} thickness={5} color="inherit" />
                                        : <EditIcon fontSize="small" />}
                                </IconButton>
                                <HoverActions
                                    params={params}
                                    isSuperAdmin={isSuperAdmin}
                                    handleQrCodeClick={handleQrCodeClick}
                                    handleHistoryClick={handleHistoryClick}
                                    handleDeleteClick={handleDeleteClick}
                                    handleRescheduleClick={(row) => {
                                        setRescheduleBooking(row);
                                        setRescheduleSelectedDoctor(null);
                                        setRescheduleSelectedDate('');
                                        setRescheduleSelectedTime('');
                                        setRescheduleModalOpen(true);
                                    }}
                                    handleEditPatientClick={handleEditPatientClick}
                                />
                            </>
                        )}
                    </Box>
                ),
                sortable: false,
                filterable: false,
            }
        );

        return cols;
    }, [filteredBookings, paginationModel, showDeleted, isSuperAdmin, t, i18n.language, filters]);

    // Excel Export Function
    const handleExportExcel = async () => {
        try {
            const startDateTitle = safeDateToISOString(filters.dateFrom || new Date(), 'date');
            const endDateTitle = safeDateToISOString(filters.dateTo || new Date(), 'date');
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Bookings');

            // Columns config
            worksheet.columns = [
                { header: t('col_no') || '\u2116', key: 'number', width: 5 },
                { header: 'Book ID', key: 'bookId', width: 18 },
                { header: t('booking_order') || 'Navbat', key: 'orderNumber', width: 10 },
                { header: t('booking_patient') || 'Bemor', key: 'patient', width: 25 },
                { header: t('booking_doctor') || 'Shifokor', key: 'doctor', width: 25 },
                { header: t('booking_category') || 'Kategoriya', key: 'category', width: 20 },
                { header: t('booking_price') || 'Summa', key: 'summa', width: 15 },
                { header: t('filter_cash') || 'Naqd', key: 'priceCash', width: 15 },
                { header: t('filter_card') || 'Terminal', key: 'priceCard', width: 15 },
                { header: t('filter_electronic') || 'Elektron', key: 'priceElectron', width: 15 },
                { header: t('filter_click') || 'Click', key: 'priceClick', width: 15 },
                { header: t('booking_status') || 'Status', key: 'status', width: 15 },
                { header: t('booking_status_payment') || 'To\'lov', key: 'paymentStatus', width: 15 },
                { header: t('booking_visit_time') || 'Qabul vaqti', key: 'startTime', width: 20 },
                { header: t('booking_ins_time') || 'Yaratilgan vaqt', key: 'insTime', width: 20 },
                { header: t('booking_date') || 'Sana', key: 'date', width: 15 },
            ];

            // Style Header
            const headerRow = worksheet.getRow(1);
            headerRow.height = 30;
            headerRow.eachCell((cell) => {
                cell.font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };
                cell.alignment = { vertical: 'middle', horizontal: 'center' };
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
            });

            // Add Data
            filteredBookings.forEach((booking, index) => {
                const statusMap = {
                    0: t('booking_status_created'),
                    1: t('booking_status_completed'),
                    2: t('booking_status_cancelled'),
                    3: t('booking_status_arrived'),
                    4: t('booking_status_in_clinic')
                };
                const paymentStatusMap = {
                    0: t('booking_payment_pending'),
                    1: t('booking_payment_paid')
                };

                const categoryName = booking.categories?.lowCategory?.[i18n.language === 'ru' ? 'nameRu' : 'nameUz'] || '';
                const doctorName = getDoctorDisplayName(booking.doctorId, booking);
                const patientName = getPatientDisplayName(booking.patientId, booking);

                const row = worksheet.addRow({
                    number: index + 1,
                    bookId: booking.id ?? '',
                    orderNumber: booking.orderNumber ?? 0,
                    patient: patientName,
                    doctor: doctorName,
                    category: categoryName,
                    summa: booking.price || 0,
                    priceCash: booking.priceCash || 0,
                    priceCard: booking.priceCard || 0,
                    priceElectron: booking.priceElectron || 0,
                    priceClick: booking.priceClick || 0,
                    status: statusMap[booking.status] || booking.status,
                    paymentStatus: paymentStatusMap[booking.statusPayment] || booking.statusPayment,
                    startTime: booking.startTime ? new Date(booking.startTime).toLocaleString('ru-RU') : '',
                    insTime: booking.insTime ? new Date(booking.insTime).toLocaleString('ru-RU') : '',
                    date: safeDateToISOString(booking.startTime, 'date')
                });

                // Style Data Row
                row.alignment = { vertical: 'middle', horizontal: 'center' };
                row.eachCell((cell) => {
                    cell.border = {
                        top: { style: 'thin' },
                        left: { style: 'thin' },
                        bottom: { style: 'thin' },
                        right: { style: 'thin' }
                    };
                });
                if (index % 2 === 0) {
                    row.eachCell((cell) => {
                        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };
                    });
                }
            });

            // Generate Buffer
            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, `Bookings_${startDateTitle}_${endDateTitle}.xlsx`);
        } catch (error) {
            console.error('Export Error:', error);
            toast.error(t('export_error') || 'Export xatolik');
        }
    };

    if (loading) {
        return (
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '400px',
                    }}
                >
                    <CircularProgress />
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
            >
                {/* Content */}
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                }}>
                    {/* Filters */}
                    <Paper elevation={0} sx={{
                        p: 2,
                        borderRadius: 3,
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                        background: isDark ? hexToRgba(theme.colors.surface, 0.8) : hexToRgba(theme.colors.surface, 0.6),
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                    }}>

                        <Grid container spacing={2} alignItems="center">
                            {/* Date From - Compact */}
                            <Grid item xs={6} sm={4} md={1}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label={t('booking_date_from')}
                                    type="date"
                                    name="dateFrom"
                                    value={filters.dateFrom}
                                    onChange={handleFilterChange}
                                    InputLabelProps={{ shrink: true }}
                                    inputProps={!isRealSuperAdmin ? {
                                        min: (() => {
                                            const d = new Date();
                                            d.setDate(d.getDate() - 5);
                                            return safeDateToISOString(d, 'date');
                                        })()
                                    } : {}}
                                    sx={{
                                        '& .MuiInputBase-input': { py: 1, fontSize: '0.875rem' },
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '10px',
                                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.colors.primary },
                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: theme.colors.primary },
                                        }
                                    }}
                                />
                            </Grid>
                            {/* Date To - Compact */}
                            <Grid item xs={6} sm={4} md={1}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    label={t('booking_date_to')}
                                    type="date"
                                    name="dateTo"
                                    value={filters.dateTo}
                                    onChange={handleFilterChange}
                                    InputLabelProps={{ shrink: true }}
                                    inputProps={!isRealSuperAdmin ? {
                                        min: (() => {
                                            const d = new Date();
                                            d.setDate(d.getDate() - 5);
                                            return safeDateToISOString(d, 'date');
                                        })()
                                    } : {}}
                                    sx={{
                                        '& .MuiInputBase-input': { py: 1, fontSize: '0.875rem' },
                                        '& .MuiOutlinedInput-root': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                            borderRadius: '10px',
                                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.colors.primary },
                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: theme.colors.primary },
                                        }
                                    }}
                                />
                            </Grid>

                            {/* Booking Type (Bron turi) */}
                            <Grid item xs={6} sm={4} md={1.25}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>{t('booking_type_label')}</InputLabel>
                                    <Select
                                        name="bookingType"
                                        value={filters.bookingType || 'all'}
                                        onChange={handleFilterChange}
                                        label={t('booking_type_label')}
                                        sx={{
                                            height: 40,
                                            borderRadius: '10px',
                                            backgroundColor: filters.bookingType && filters.bookingType !== 'all' ? '#FFE0B2' : (isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03)),
                                            fontSize: '0.875rem',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                                        }}
                                    >
                                        <MenuItem value="all">{t('filter_all')}</MenuItem>
                                        <MenuItem value="offline">{t('booking_live')}</MenuItem>
                                        <MenuItem value="online">{t('booking_online')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Doctor Filter */}
                            <Grid item xs={6} sm={4} md={2}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>{t('doctor')}</InputLabel>
                                    <Select
                                        name="doctor"
                                        value={filters.doctor || 'all'}
                                        onChange={handleFilterChange}
                                        label={t('doctor')}
                                        sx={{
                                            height: 40,
                                            borderRadius: '10px',
                                            backgroundColor: filters.doctor && filters.doctor !== 'all' ? '#FFE0B2' : (isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03)),
                                            fontSize: '0.875rem',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                                        }}
                                    >
                                        <MenuItem value="all">{t('filter_all')}</MenuItem>
                                        {doctors.map((doc) => (
                                            <MenuItem key={doc.id} value={doc.id}>
                                                {[doc.lastname, doc.firstname].filter(Boolean).join(' ')}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Status */}
                            <Grid item xs={6} sm={4} md={1.25}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>{t('booking_filter_status')}</InputLabel>
                                    <Select
                                        name="status"
                                        value={filters.status}
                                        onChange={handleFilterChange}
                                        label={t('booking_filter_status')}
                                        sx={{
                                            height: 40,
                                            borderRadius: '10px',
                                            backgroundColor: filters.status && filters.status !== 'all' ? '#FFE0B2' : (isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03)),
                                            fontSize: '0.875rem',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                                        }}
                                    >
                                        <MenuItem value="all">{t('booking_all_status')}</MenuItem>
                                        <MenuItem value="0">{t('booking_status_created')}</MenuItem>
                                        <MenuItem value="1">{t('booking_status_completed')}</MenuItem>
                                        <MenuItem value="2">{t('booking_status_cancelled')}</MenuItem>
                                        <MenuItem value="3">{t('booking_status_arrived')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Payment Status */}
                            <Grid item xs={6} sm={4} md={1.25}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>{t('booking_filter_payment')}</InputLabel>
                                    <Select
                                        name="statusPayment"
                                        value={filters.statusPayment}
                                        onChange={handleFilterChange}
                                        label={t('booking_filter_payment')}
                                        sx={{
                                            height: 40,
                                            borderRadius: '10px',
                                            backgroundColor: filters.statusPayment && filters.statusPayment !== 'all' ? '#FFE0B2' : (isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03)),
                                            fontSize: '0.875rem',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                                        }}
                                    >
                                        <MenuItem value="all">{t('booking_all_payment')}</MenuItem>
                                        <MenuItem value="0">{t('booking_payment_pending')}</MenuItem>
                                        <MenuItem value="1">{t('booking_payment_paid')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Payment Type */}
                            <Grid item xs={6} sm={4} md={1.25}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>{t('booking_payment_method')}</InputLabel>
                                    <Select
                                        name="paymentType"
                                        value={filters.paymentType || 'all'}
                                        onChange={handleFilterChange}
                                        label={t('booking_payment_method')}
                                        sx={{
                                            height: 40,
                                            borderRadius: '10px',
                                            backgroundColor: filters.paymentType && filters.paymentType !== 'all' ? '#FFE0B2' : (isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03)),
                                            fontSize: '0.875rem',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)' }
                                        }}
                                    >
                                        <MenuItem value="all">{t('filter_all')}</MenuItem>
                                        <MenuItem value="cash">{t('filter_cash')}</MenuItem>
                                        <MenuItem value="card">{t('filter_card')}</MenuItem>
                                        <MenuItem value="payme">{t('filter_electronic')}</MenuItem>
                                        <MenuItem value="click">{t('filter_click') || 'Click'}</MenuItem>
                                        <MenuItem value="mixed">{t('filter_mixed')}</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* Search Button (Icon) */}
                            <Grid item xs={6} sm={4} md={1}>
                                <IconButton
                                    onClick={handleDateFilterChange}
                                    sx={{
                                        backgroundColor: theme.colors.primary,
                                        color: '#fff',
                                        width: 40,
                                        height: 40,
                                        borderRadius: '12px',
                                        '&:hover': {
                                            backgroundColor: theme.colors.primaryDark,
                                            transform: 'scale(1.05)',
                                        },
                                        transition: 'all 0.2s',
                                        boxShadow: `0 4px 10px ${hexToRgba(theme.colors.primary, 0.4)}`
                                    }}
                                    title={t('search')}
                                >
                                    <SearchIcon />
                                </IconButton>
                            </Grid>

                            {/* Action Buttons: Schedule & Export */}
                            <Grid item xs={6} sm={4} md={1.5} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, ml: 'auto' }}>
                                <Tooltip title={t('doctor_schedule_btn')}>
                                    <IconButton
                                        onClick={() => setScheduleBoardOpen(true)}
                                        sx={{
                                            bgcolor: theme.colors.primary,
                                            color: '#fff',
                                            borderRadius: '12px',
                                            padding: '8px',
                                            transition: 'all 0.2s',
                                            border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : '#BBDEFB'}`,
                                            width: 40,
                                            height: 40,
                                            '&:hover': {
                                                bgcolor: theme.colors.primaryDark,
                                                transform: 'translateY(-2px)',
                                                boxShadow: `0 4px 8px ${hexToRgba(theme.colors.primary, 0.4)}`
                                            }
                                        }}
                                    >
                                        <CalendarMonthIcon />
                                    </IconButton>
                                </Tooltip>

                                <Tooltip title="Export Excel">
                                    <IconButton
                                        onClick={handleExportExcel}
                                        sx={{
                                            backgroundColor: '#10b981', // Emerald green for Excel
                                            color: '#fff',
                                            width: 40,
                                            height: 40,
                                            borderRadius: '12px',
                                            '&:hover': {
                                                backgroundColor: '#059669',
                                                transform: 'scale(1.05)',
                                            },
                                            transition: 'all 0.2s',
                                            boxShadow: `0 4px 10px rgba(16, 185, 129, 0.4)`
                                        }}
                                    >
                                        <FileDownloadRoundedIcon />
                                    </IconButton>
                                </Tooltip>
                            </Grid>
                        </Grid>
                    </Paper>

                    {/* Bookings DataGrid */}
                    <Paper elevation={0} sx={{
                        borderRadius: 3,
                        overflow: 'hidden',
                        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                        background: isDark ? hexToRgba(theme.colors.surface, 0.8) : hexToRgba(theme.colors.surface, 0.6),
                        backdropFilter: 'blur(20px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                        boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                    }}>
                        <Box sx={{
                            px: 3,
                            py: 1.5,
                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2
                        }}>
                            <Typography variant="h6" fontWeight="600" color="text.primary" sx={{ flexShrink: 0 }}>
                                {t('booking_list')} ( {filteredBookings.length} ta )
                            </Typography>

                            {/* Payment Statistics - Added as requested */}
                            <Box sx={{
                                display: 'flex',
                                gap: 1,
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                mx: 2,
                                // Removed fixed overflowX to allow wrapping and full width usage
                            }}>
                                {/* Total */}
                                <Box sx={{
                                    display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, borderRadius: '6px',
                                    backgroundColor: isDark ? hexToRgba(theme.colors.success, 0.15) : '#e8f5e9',
                                    border: `1px solid ${isDark ? theme.colors.success : '#4caf50'}`,
                                    whiteSpace: 'nowrap'
                                }}>
                                    <Typography variant="caption" sx={{ fontWeight: 600, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {t('total') || 'Total'}:
                                    </Typography>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {new Intl.NumberFormat('uz-UZ').format(statistics.total)} {t('currency_sum') || t('sum') || 'sum'}
                                    </Typography>
                                </Box>

                                {/* Cash */}
                                <Box sx={{
                                    display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, borderRadius: '6px',
                                    backgroundColor: isDark ? hexToRgba(theme.colors.success, 0.15) : '#e8f5e9',
                                    border: `1px solid ${isDark ? theme.colors.success : '#4caf50'}`,
                                    whiteSpace: 'nowrap'
                                }}>
                                    <Typography variant="caption" sx={{ fontWeight: 600, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {t('naqd') || 'Cash'}:
                                    </Typography>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {new Intl.NumberFormat('uz-UZ').format(statistics.cash)} {t('currency_sum') || t('sum') || 'sum'}
                                    </Typography>
                                </Box>

                                {/* Card */}
                                <Box sx={{
                                    display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, borderRadius: '6px',
                                    backgroundColor: isDark ? hexToRgba(theme.colors.success, 0.15) : '#e8f5e9',
                                    border: `1px solid ${isDark ? theme.colors.success : '#4caf50'}`,
                                    whiteSpace: 'nowrap'
                                }}>
                                    <Typography variant="caption" sx={{ fontWeight: 600, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {t('stats_terminal_short') || 'Р СћР ВµРЎР‚Р СР С‘Р Р…Р В°Р В»'}:
                                    </Typography>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {new Intl.NumberFormat('uz-UZ').format(statistics.card)} {t('currency_sum') || t('sum') || 'sum'}
                                    </Typography>
                                </Box>

                                {/* Electronic */}
                                <Box sx={{
                                    display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, borderRadius: '6px',
                                    backgroundColor: isDark ? hexToRgba(theme.colors.success, 0.15) : '#e8f5e9',
                                    border: `1px solid ${isDark ? theme.colors.success : '#4caf50'}`,
                                    whiteSpace: 'nowrap'
                                }}>
                                    <Typography variant="caption" sx={{ fontWeight: 600, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {t('stats_payme_short') || 'Payme'}:
                                    </Typography>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {new Intl.NumberFormat('uz-UZ').format(statistics.electronic)} {t('currency_sum') || t('sum') || 'sum'}
                                    </Typography>
                                </Box>

                                {/* Click */}
                                <Box sx={{
                                    display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, borderRadius: '6px',
                                    backgroundColor: isDark ? hexToRgba(theme.colors.success, 0.15) : '#e8f5e9',
                                    border: `1px solid ${isDark ? theme.colors.success : '#4caf50'}`,
                                    whiteSpace: 'nowrap'
                                }}>
                                    <Typography variant="caption" sx={{ fontWeight: 600, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {t('filter_click') || 'Click'}:
                                    </Typography>
                                    <Typography variant="caption" sx={{ fontWeight: 700, color: isDark ? theme.colors.success : '#2e7d32' }}>
                                        {new Intl.NumberFormat('uz-UZ').format(statistics.click)} {t('currency_sum') || t('sum') || 'sum'}
                                    </Typography>
                                </Box>
                            </Box>

                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, justifyContent: 'flex-end' }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={showDeleted}
                                            onChange={() => {
                                                const newValue = !showDeleted;
                                                setShowDeleted(newValue);
                                                fetchBookings(userData, newValue);
                                            }}
                                            color="error"
                                        />
                                    }
                                    label={
                                        <Typography color="error" fontWeight="600" sx={{ userSelect: 'none', fontSize: '0.875rem' }}>
                                            {t('deleted_bookings') || (i18n.language === 'ru' ? "Р В Р’В Р В РІвЂљВ¬Р В Р’В Р СћРІР‚ВР В Р’В Р вЂ™Р’В°Р В Р’В Р вЂ™Р’В»Р В Р’В Р вЂ™Р’ВµР В Р’В Р В РІР‚В¦Р В Р’В Р В РІР‚В¦Р В Р Р‹Р Р†Р вЂљРІвЂћвЂ“Р В Р’В Р вЂ™Р’Вµ" : "O'chirilganlar")}
                                        </Typography>
                                    }
                                    sx={{
                                        pr: 2,
                                        pl: 1,
                                        py: 0.5,
                                        mr: 1,
                                        '&:hover': {
                                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)'
                                        }
                                    }}
                                />
                                <TextField
                                    size="small"
                                    variant="outlined"
                                    placeholder={t('booking_search_placeholder')}
                                    value={searchText}
                                    onChange={(e) => setSearchText(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <SearchIcon fontSize="small" color="action" />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        maxWidth: '250px',
                                        width: '100%',
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '10px',
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : '#ffffff',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                            },
                                            '&.Mui-focused': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.18) : '#ffffff',
                                            },
                                        },
                                    }}
                                />
                            </Box>
                        </Box>

                        {/* DataGrid */}
                        <Box sx={{
                            height: 'calc(100vh - 260px)', // Increased height to utilize more screen space
                            width: '100%',
                            '& .MuiDataGrid-root': {
                                overflow: 'hidden', // Prevent double scrollbars
                            }
                        }}>
                            <DataGrid
                                apiRef={apiRef}
                                rows={filteredBookings}
                                columns={columns}
                                loading={tableLoading}
                                paginationModel={paginationModel}
                                onPaginationModelChange={setPaginationModel}
                                pageSizeOptions={[5, 10, 25, 50, 100]}
                                checkboxSelection={false}
                                disableRowSelectionOnClick
                                slots={{
                                    pagination: CustomPagination,
                                }}
                                sx={{
                                    border: 'none',
                                    height: '100%',
                                    '& .MuiDataGrid-main': {
                                        borderRadius: 0,
                                    },
                                    '& .MuiDataGrid-cell': {
                                        borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        py: 1.5,
                                        px: 2,
                                    },
                                    '& .MuiDataGrid-columnHeaders': {
                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                        fontWeight: 'bold',
                                        fontSize: '14px',
                                        color: 'text.primary',
                                        '& .MuiDataGrid-columnHeader': {
                                            px: 2,
                                        },
                                    },
                                    '& .MuiDataGrid-row': {
                                        '&:hover': {
                                            backgroundColor: isDark ? `${theme.colors.primary}1A` : hexToRgba(theme.colors.primary, 0.05),
                                        },
                                        '&:nth-of-type(even)': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.02),
                                        },
                                    },
                                    '& .MuiDataGrid-footerContainer': {
                                        borderTop: 'none', // Removed border as it's handled in CustomPagination
                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                        minHeight: '52px',
                                    },
                                    '& .MuiDataGrid-virtualScroller': {
                                        '&::-webkit-scrollbar': {
                                            width: '8px',
                                            height: '8px',
                                        },
                                        '&::-webkit-scrollbar-track': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.05) : hexToRgba(theme.colors.primary, 0.05),
                                            borderRadius: '4px',
                                        },
                                        '&::-webkit-scrollbar-thumb': {
                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.2) : hexToRgba(theme.colors.primary, 0.2),
                                            borderRadius: '4px',
                                            '&:hover': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.4) : hexToRgba(theme.colors.primary, 0.4),
                                            },
                                        },
                                    },
                                }}
                                localeText={{
                                    footerRowSelected: (count) => `${count} ta tanlangan`,
                                    footerTotalRows: 'Jami qatorlar:',
                                    noRowsLabel: t('booking_no_data'),
                                    errorOverlayDefaultLabel: 'Xatolik yuz berdi',
                                }}
                            />
                        </Box>
                    </Paper>
                </Box>

                {/* Floating Action Button - Show for admin and superadmin (create allowed, edit restricted) */}
                {(userData?.userType?.toLowerCase() === 'admin' || userData?.userType?.toLowerCase() === 'superadmin' || userData?.user_type?.toLowerCase() === 'admin' || userData?.user_type?.toLowerCase() === 'superadmin') && (
                    <DraggableFab
                        color="primary"
                        aria-label="add booking"
                        title={
                            isSuperAdmin
                                ? 'Yangi bron qo\'shish (Barcha ruxsatlar)'
                                : 'Yangi bron qo\'shish'
                        }
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            boxShadow: `0 8px 24px ${hexToRgba(theme.colors.primary, 0.4)}`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                                boxShadow: `0 12px 32px ${hexToRgba(theme.colors.primary, 0.6)}`,
                                transform: 'scale(1.1)',
                            },
                            transition: 'all 0.3s ease'
                        }}
                        onClick={() => handleOpenDialog('create')}
                    >
                        <AddIcon sx={{ fontSize: 20 }} />
                    </DraggableFab>
                )}
            </ModernLayout>

            {/* Dialog */}
            <Drawer
                anchor="right"
                open={openDialog}
                onClose={handleCloseDialog}
                sx={{
                    '& .MuiDrawer-paper': {
                        width: '100vw',
                        maxWidth: '100vw',
                        height: '100vh',
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                    },
                }}
            >
                <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{
                        px: 3,
                        py: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        color: 'text.primary',
                    }}>
                        <Typography variant="h6" fontWeight={600}>
                            {dialogMode === 'create' && t('booking_create_title')}
                            {dialogMode === 'edit' && t('booking_edit_title')}
                            {dialogMode === 'view' && t('booking_view_title')}
                        </Typography>
                        <IconButton onClick={handleCloseDialog} size="small">
                            <CloseIcon />
                        </IconButton>
                    </Box>
                    <Divider />
                    <Box ref={servicePanelRef} sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
                        {dialogLoading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                                <CircularProgress />
                                <Typography sx={{ ml: 2 }}>{t('loading')}</Typography>
                            </Box>
                        ) : (
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={12}>
                                    <Paper sx={{
                                        p: 2,
                                        borderRadius: '12px',
                                        background: isDark
                                            ? `linear-gradient(180deg, ${theme.colors.surface} 0%, rgba(26, 26, 26, 0.9) 100%)`
                                            : `linear-gradient(180deg, #ffffff 0%, ${theme.colors.primary}08 100%)`,
                                        border: isDark
                                            ? `1px solid ${theme.colors.primary}30`
                                            : `1px solid ${theme.colors.primary}20`,
                                        boxShadow: isDark
                                            ? '0 10px 28px rgba(0, 0, 0, 0.35)'
                                            : `0 10px 28px ${theme.colors.primary}20`,
                                    }}>
                                        <Grid container spacing={2}>
                                            {/* Row 1: Bemor FISH, Telefon, Bemor jinsi, Tug'ilgan kun */}
                                            <Grid item xs={12} sm={3}>
                                                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5 }}>
                                                    <Autocomplete
                                                        freeSolo
                                                        options={allPatients}
                                                        loading={loadingPatients}
                                                        sx={{ flex: 1 }}
                                                        getOptionLabel={(option) => {
                                                            if (typeof option === 'string') return option;
                                                            const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || option.login || '';
                                                            return name;
                                                        }}
                                                        filterOptions={(options, params) => {
                                                            const { inputValue } = params;
                                                            const searchTerm = (inputValue || '').toLowerCase().trim();

                                                            // If no search term, return all options
                                                            if (!searchTerm) {
                                                                return options;
                                                            }

                                                            // Filter options based on search term
                                                            return options.filter(option => {
                                                                const phone = (option.phone || option.phone1 || option.login || '').toLowerCase();
                                                                const fullName = [option.lastname, option.firstname, option.middlename]
                                                                    .filter(Boolean)
                                                                    .join(' ')
                                                                    .toLowerCase();

                                                                const normSearch = normalizeForSearch(searchTerm);
                                                                const normFullName = normalizeForSearch(fullName);
                                                                const normLastname = normalizeForSearch(option.lastname || '');
                                                                const normFirstname = normalizeForSearch(option.firstname || '');
                                                                const normMiddlename = normalizeForSearch(option.middlename || '');

                                                                // Search in phone, full name, or individual name parts (all normalized)
                                                                return phone.includes(searchTerm) ||
                                                                    normFullName.includes(normSearch) ||
                                                                    normLastname.includes(normSearch) ||
                                                                    normFirstname.includes(normSearch) ||
                                                                    normMiddlename.includes(normSearch);
                                                            });
                                                        }}

                                                        value={formData.patientId ? allPatients.find(p => p.id === formData.patientId || String(p.id) === String(formData.patientId)) : patientSearchValue}
                                                        inputValue={patientSearchValue}
                                                        onInputChange={(event, newInputValue, reason) => {
                                                            const capitalized = capitalizeEachWord(newInputValue);
                                                            setPatientSearchValue(capitalized);
                                                            // Always update patient name when user types, unless selecting from list
                                                            if (reason !== 'reset') {
                                                                if (newInputValue && newInputValue.trim()) {
                                                                    setFormData(prev => ({
                                                                        ...prev,
                                                                        // Only clear patientId if we are NOT in edit mode and user is typing something new
                                                                        // In edit mode, we assume user is editing the existing patient's details
                                                                        patientId: dialogMode === 'edit' ? prev.patientId : '',
                                                                        patientName: capitalized.trim()
                                                                    }));
                                                                } else {
                                                                    // If user clears the input, reset patient data
                                                                    setFormData(prev => ({ ...prev, patientId: '', patientName: '', patientPhone: '' }));
                                                                }
                                                            }
                                                        }}
                                                        onChange={(event, newValue, reason) => {
                                                            if (newValue && typeof newValue === 'object' && newValue.id) {
                                                                // Patient selected from list - fill phone, gender, and birthDate automatically
                                                                let patientPhone = newValue.phone || newValue.phone1 || newValue.login || '';
                                                                // Agar + belgisi bo'lmasa, qo'shish
                                                                if (patientPhone && !patientPhone.startsWith('+')) {
                                                                    patientPhone = '+' + patientPhone;
                                                                }
                                                                const patientName = [newValue.lastname, newValue.firstname, newValue.middlename].filter(Boolean).join(' ');
                                                                const patientGender = normalizeGenderValue(newValue.gender || '');
                                                                const patientBirthDate = normalizeBirthDate(newValue.birthDate || newValue.birth_date || '');

                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    patientId: newValue.id,
                                                                    patientName: patientName,
                                                                    patientPhone: patientPhone,
                                                                    patientGender: patientGender,
                                                                    patientBirthDate: patientBirthDate
                                                                }));
                                                                setPatientSearchValue(patientName || '');

                                                                // Fetch full details from backend to ensure accuracy
                                                                fetchPatientDetails(newValue.id).then(fullPatient => {
                                                                    if (fullPatient) {
                                                                        const fullPhone = fullPatient.phone || fullPatient.phone1 || fullPatient.login || '';
                                                                        const fullGender = normalizeGenderValue(fullPatient.gender || '');
                                                                        const fullBirthDate = normalizeBirthDate(fullPatient.birthDate || fullPatient.birth_date || '');

                                                                        setFormData(prev => ({
                                                                            ...prev,
                                                                            patientPhone: fullPhone && !fullPhone.startsWith('+') ? '+' + fullPhone : fullPhone,
                                                                            patientGender: fullGender,
                                                                            patientBirthDate: fullBirthDate
                                                                        }));
                                                                    }
                                                                });
                                                            } else if (typeof newValue === 'string') {
                                                                const capitalized = capitalizeEachWord(newValue);
                                                                // User typed a new name - keep it for creating new patient
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    patientId: '',
                                                                    patientName: capitalized,
                                                                    // Keep phone if already entered, otherwise leave empty
                                                                    patientPhone: prev.patientPhone || '',
                                                                    // Clear gender and birthDate for new patient
                                                                    patientGender: 'Ayol',
                                                                    patientBirthDate: ''
                                                                }));
                                                                setPatientSearchValue(capitalized);
                                                            } else {
                                                                // User cleared selection
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    patientId: '',
                                                                    patientName: '',
                                                                    patientPhone: '',
                                                                    patientGender: 'Ayol',
                                                                    patientBirthDate: ''
                                                                }));
                                                                setPatientSearchValue('');
                                                            }
                                                        }}
                                                        disabled={dialogMode === 'view'}
                                                        renderInput={(params) => (
                                                            <TextField
                                                                {...params}
                                                                label={t('patient_fullname')}
                                                                error={!!validationErrors.patientId}
                                                                helperText={validationErrors.patientId || t('patient_fullname_helper')}
                                                                placeholder={t('patient_fullname_placeholder')}
                                                                // Removed size="small" to make it larger
                                                                sx={{
                                                                    '& .MuiOutlinedInput-root': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                                        borderRadius: '10px',
                                                                        transition: 'all 0.3s ease',
                                                                        '&:hover': {
                                                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                                            '& .MuiOutlinedInput-notchedOutline': {
                                                                                borderColor: theme.colors.primary,
                                                                            },
                                                                        },
                                                                        '&.Mui-focused': {
                                                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                                            '& .MuiOutlinedInput-notchedOutline': {
                                                                                borderColor: theme.colors.primary,
                                                                                borderWidth: '2px',
                                                                            },
                                                                        },
                                                                    },
                                                                    '& .MuiInputLabel-root': {
                                                                        '&.Mui-focused': {
                                                                            color: theme.colors.primary,
                                                                        },
                                                                    },
                                                                }}
                                                            />
                                                        )}
                                                        renderOption={(props, option) => {
                                                            const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || option.login || '';
                                                            const phone = option.phone || option.phone1 || option.login || '';
                                                            return (
                                                                <li {...props} key={option.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '8px 16px' }}>
                                                                    <Typography variant="body1" sx={{ fontWeight: 600 }}>{name}</Typography>
                                                                    {phone && (
                                                                        <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                                                                            {phone}
                                                                        </Typography>
                                                                    )}
                                                                </li>
                                                            );
                                                        }}
                                                    />
                                                    {formData.patientId && (
                                                        <Tooltip title={t('patient_history_tooltip') || 'Bemor tarixi'}>
                                                            <span>
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={() => {
                                                                        if (patientHistoryData.rows?.length > 0) {
                                                                            setPatientHistoryPage(0);
                                                                            setPatientHistoryModalOpen(true);
                                                                        }
                                                                    }}
                                                                    disabled={patientHistoryLoading || !(patientHistoryData.rows?.length > 0)}
                                                                    sx={{
                                                                        mt: 1,
                                                                        color: patientHistoryData.rows?.length > 0 ? (isDark ? 'primary.light' : 'primary.main') : 'grey.500',
                                                                    }}
                                                                >
                                                                    {patientHistoryLoading ? <CircularProgress size={20} /> : <InfoOutlinedIcon />}
                                                                </IconButton>
                                                            </span>
                                                        </Tooltip>
                                                    )}
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} sm={3}>
                                                <TextField
                                                    fullWidth
                                                    label={t('phone_label')}
                                                    name="patientPhone"
                                                    value={formData.patientPhone}
                                                    onChange={(e) => {

                                                        let value = e.target.value;
                                                        // Remove all non-digit characters except +
                                                        value = value.replace(/[^\d+]/g, '');

                                                        // Ensure it starts with +998
                                                        if (!value.startsWith('+998')) {
                                                            if (value.startsWith('998')) {
                                                                value = '+' + value;
                                                            } else if (value.startsWith('+')) {
                                                                // If starts with + but not +998, keep only +
                                                                value = '+998';
                                                            } else {
                                                                value = '+998' + value;
                                                            }
                                                        }

                                                        // Limit to +998 + 9 digits = 13 characters total
                                                        if (value.length > 13) {
                                                            value = value.substring(0, 13);
                                                        }

                                                        setFormData(prev => ({ ...prev, patientPhone: value }));
                                                    }}
                                                    onBlur={(e) => {
                                                        const value = e.target.value;
                                                        // Validate on blur
                                                        if (value) {
                                                            if (!value.startsWith('+998') || value.length !== 13) {
                                                                setValidationErrors(prev => ({
                                                                    ...prev,
                                                                    patientPhone: t('phone_validation_error')
                                                                }));
                                                            } else {
                                                                // Check if all characters after +998 are digits
                                                                const digits = value.substring(4);
                                                                if (!/^\d{9}$/.test(digits)) {
                                                                    setValidationErrors(prev => ({
                                                                        ...prev,
                                                                        patientPhone: t('phone_validation_error')
                                                                    }));
                                                                } else {
                                                                    setValidationErrors(prev => {
                                                                        const newErrors = { ...prev };
                                                                        delete newErrors.patientPhone;
                                                                        return newErrors;
                                                                    });
                                                                }
                                                            }
                                                        } else {
                                                            // Phone is optional for new patients, remove any phone validation error
                                                            setValidationErrors(prev => {
                                                                const newErrors = { ...prev };
                                                                delete newErrors.patientPhone;
                                                                return newErrors;
                                                            });
                                                        }
                                                    }}
                                                    disabled={dialogMode === 'view'}
                                                    required
                                                    error={!!validationErrors.patientPhone}
                                                    helperText={
                                                        validationErrors.patientPhone ||
                                                        (formData.patientId ? t('phone_helper_existing') : t('phone_helper_new'))
                                                    }
                                                    placeholder="+998901234567"
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: formData.patientId
                                                                ? (isDark ? hexToRgba(theme.colors.success, 0.15) : '#e8f5e9')
                                                                : (isDark ? hexToRgba(theme.colors.primary, 0.08) : '#f5f5f5'),
                                                            borderRadius: '10px',
                                                            '&:hover': {
                                                                backgroundColor: formData.patientId
                                                                    ? (isDark ? hexToRgba(theme.colors.success, 0.2) : '#e8f5e9')
                                                                    : (isDark ? hexToRgba(theme.colors.primary, 0.12) : '#eeeeee'),
                                                            },
                                                            '&.Mui-focused': {
                                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={3}>
                                                <FormControl
                                                    fullWidth
                                                    error={!!validationErrors.patientGender}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : '#f5f5f5',
                                                            borderRadius: '10px',
                                                            '&:hover': {
                                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : '#eeeeee',
                                                            },
                                                            '&.Mui-focused': {
                                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                            },
                                                        },
                                                    }}
                                                >
                                                    <InputLabel>{t('patient_gender_label')}</InputLabel>
                                                    <Select
                                                        name="patientGender"
                                                        value={formData.patientGender}
                                                        onChange={handleInputChange}
                                                        disabled={dialogMode === 'view'}
                                                        label={t('patient_gender_label')}
                                                        sx={{
                                                            '& .MuiSelect-select': {
                                                                textAlign: 'center',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                minHeight: 48, // Increased for larger look
                                                            },
                                                        }}
                                                    >
                                                        <MenuItem value="Erkak">{t('gender_male')}</MenuItem>
                                                        <MenuItem value="Ayol">{t('gender_female')}</MenuItem>
                                                    </Select>
                                                    {validationErrors.patientGender && (
                                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.75 }}>{validationErrors.patientGender}</Typography>
                                                    )}
                                                </FormControl>
                                            </Grid>
                                            <Grid item xs={12} sm={3}>
                                                <TextField
                                                    fullWidth
                                                    required
                                                    label={t('birth_date_label')}
                                                    name="patientBirthDate"
                                                    type="date"
                                                    value={formData.patientBirthDate}
                                                    onChange={handleInputChange}
                                                    disabled={dialogMode === 'view'}
                                                    error={!!validationErrors.patientBirthDate}
                                                    InputLabelProps={{
                                                        shrink: true,
                                                    }}
                                                    helperText={validationErrors.patientBirthDate || (formData.patientId ? t('birth_date_helper_existing') : t('birth_date_helper_new'))}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: formData.patientId
                                                                ? (isDark ? hexToRgba(theme.colors.success, 0.15) : '#e8f5e9')
                                                                : (isDark ? hexToRgba(theme.colors.primary, 0.08) : '#f5f5f5'),
                                                            borderRadius: '10px',
                                                            '&:hover': {
                                                                backgroundColor: formData.patientId
                                                                    ? (isDark ? hexToRgba(theme.colors.success, 0.2) : '#e8f5e9')
                                                                    : (isDark ? hexToRgba(theme.colors.primary, 0.12) : '#eeeeee'),
                                                            },
                                                            '&.Mui-focused': {
                                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Grid>
                                            {/* Row 2: Payment method */}
                                            <Grid item xs={12} sm={6}>
                                                <FormControl component="fieldset" error={!!validationErrors.paymentMethod}>
                                                    <FormLabel component="legend" sx={{ mb: 1, fontWeight: 600 }}>
                                                        {t('payment_method_label')}
                                                    </FormLabel>
                                                    <RadioGroup
                                                        row
                                                        name="paymentMethod"
                                                        value={formData.paymentMethod}
                                                        onChange={handlePaymentMethodChange}
                                                        disabled={!isPaymentMethodEditable}
                                                    >
                                                        <FormControlLabel value="cash" control={<Radio />} label={t('payment_method_cash')} disabled={!isPaymentMethodEditable} />
                                                        <FormControlLabel value="card" control={<Radio />} label={t('payment_method_card')} disabled={!isPaymentMethodEditable || selectedServicesTotal < 0} />
                                                        <FormControlLabel value="electronic" control={<Radio />} label={t('payment_method_electronic')} disabled={!isPaymentMethodEditable || selectedServicesTotal < 0} />
                                                        <FormControlLabel value="click" control={<Radio />} label={t('payment_method_click') || 'Click'} disabled={!isPaymentMethodEditable || selectedServicesTotal < 0} />
                                                        <FormControlLabel value="mixed" control={<Radio />} label={t('payment_method_mixed')} disabled={!isPaymentMethodEditable || selectedServicesTotal < 0} />
                                                    </RadioGroup>
                                                    {validationErrors.paymentMethod && (
                                                        <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                                                            {validationErrors.paymentMethod}
                                                        </Typography>
                                                    )}
                                                </FormControl>
                                            </Grid>
                                            <Grid item xs={12} sm={3}>
                                                <TextField
                                                    fullWidth
                                                    label={t('booking_description')}
                                                    name="description"
                                                    value={formData.description}
                                                    onChange={handleInputChange}
                                                    disabled={dialogMode === 'view'}
                                                    sx={{
                                                        '& .MuiOutlinedInput-root': {
                                                            backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                            borderRadius: '10px',
                                                            transition: 'all 0.3s ease',
                                                            '&:hover': {
                                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                },
                                                            },
                                                            '&.Mui-focused': {
                                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.colors.primary,
                                                                    borderWidth: '2px',
                                                                },
                                                            },
                                                        },
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={3}>
                                                <Autocomplete
                                                    options={partners}
                                                    getOptionLabel={(option) => {
                                                        if (typeof option === 'string') return option;
                                                        return [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || '';
                                                    }}
                                                    value={formData.partnerId
                                                        ? partners.find((p) => String(p.id) === String(formData.partnerId)) || null
                                                        : null}
                                                    onChange={(event, newValue) => {
                                                        const nextPartnerId = newValue?.id || '';
                                                        setFormData((prev) => ({ ...prev, partnerId: nextPartnerId }));
                                                        setSelectedServiceRows((prev) =>
                                                            prev.map((row) => ({
                                                                ...row,
                                                                partnerId: nextPartnerId || row.partnerId,
                                                            }))
                                                        );
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            label={t('partner_label')}
                                                            placeholder={t('partner_placeholder')}
                                                        />
                                                    )}
                                                />
                                            </Grid>
                                            {(shouldShowPaymentInfoBox || hasClickPaymentSelected) && (
                                                <>
                                                    {shouldShowPaymentInfoBox && (
                                                        <Grid item xs={12} md={hasClickPaymentSelected ? 4 : 12}>
                                                            <Box
                                                                sx={{
                                                                    height: 56,
                                                                    px: 1.5,
                                                                    borderRadius: '10px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    textAlign: 'center',
                                                                    border: '1px solid',
                                                                    borderColor: '#ef5350',
                                                                    backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : '#fff',
                                                                    color: '#111',
                                                                    fontWeight: 500,
                                                                }}
                                                            >
                                                                <Box component="span">{paidEditPriceDiff < 0 ? t('payment_diff_refund_prefix') : t('payment_diff_pay_prefix')}</Box>
                                                                <Box component="span" sx={{ ml: 0.5, color: '#d32f2f', fontWeight: 800 }}>
                                                                    {paymentInfoAmount.toLocaleString('uz-UZ')}
                                                                </Box>
                                                                <Box component="span" sx={{ ml: 0.5 }}>
                                                                    {paidEditPriceDiff < 0 ? t('payment_diff_refund_suffix') : t('payment_diff_pay_suffix')}
                                                                </Box>
                                                            </Box>
                                                        </Grid>
                                                    )}

                                                    {hasClickPaymentSelected && (
                                                        <Grid item xs={12} md={shouldShowPaymentInfoBox ? 8 : 12}>
                                                            <Box
                                                                sx={{
                                                                    p: 1.5,
                                                                    borderRadius: '10px',
                                                                    border: '1px dashed',
                                                                    borderColor: validationErrors.clickCheckFile ? 'error.main' : (isDark ? 'rgba(255,255,255,0.2)' : '#b0bec5'),
                                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.05) : '#f8fbfd',
                                                                    display: 'flex',
                                                                    gap: 2,
                                                                    alignItems: 'center',
                                                                    justifyContent: 'space-between',
                                                                    width: '100%',
                                                                }}
                                                            >
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                                                                    <Typography sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                                                                        {t('click_check_file_label')}
                                                                    </Typography>
                                                                    <Button
                                                                        variant="outlined"
                                                                        component="label"
                                                                        disabled={dialogMode === 'view' || !isPaymentMethodEditable}
                                                                        size="small"
                                                                        sx={{ textTransform: 'none', minWidth: 120 }}
                                                                    >
                                                                        {t('upload_file') || 'Р В¤Р В°Р в„–Р В» РЎР‹Р С”Р В»Р В°РЎв‚¬'}
                                                                        <input
                                                                            hidden
                                                                            type="file"
                                                                            accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                                                                            onChange={handleClickCheckFileChange}
                                                                        />
                                                                    </Button>
                                                                    {(clickCheckFileObject?.name || formData.clickCheckFile) ? (
                                                                        <Typography
                                                                            variant="body2"
                                                                            onClick={() => clickCheckPreviewUrl && setClickCheckPreviewOpen(true)}
                                                                            sx={{
                                                                                color: theme.colors.primary,
                                                                                maxWidth: 280,
                                                                                overflow: 'hidden',
                                                                                textOverflow: 'ellipsis',
                                                                                whiteSpace: 'nowrap',
                                                                                textDecoration: 'underline',
                                                                                cursor: clickCheckPreviewUrl ? 'zoom-in' : 'default'
                                                                            }}
                                                                        >
                                                                            {clickCheckFileObject?.name || formData.clickCheckFile}
                                                                        </Typography>
                                                                    ) : (
                                                                        <Typography
                                                                            variant="body2"
                                                                            sx={{
                                                                                color: 'text.secondary',
                                                                                maxWidth: 280,
                                                                                overflow: 'hidden',
                                                                                textOverflow: 'ellipsis',
                                                                                whiteSpace: 'nowrap'
                                                                            }}
                                                                        >
                                                                            {t('click_check_file_hint')}
                                                                        </Typography>
                                                                    )}
                                                                </Box>
                                                                {clickCheckPreviewUrl && (
                                                                    <Box
                                                                        onClick={() => setClickCheckPreviewOpen(true)}
                                                                        sx={{
                                                                            width: 84,
                                                                            height: 56,
                                                                            borderRadius: '8px',
                                                                            border: '1px solid rgba(0,0,0,0.15)',
                                                                            overflow: 'hidden',
                                                                            cursor: 'zoom-in',
                                                                            flexShrink: 0,
                                                                            backgroundColor: '#fff'
                                                                        }}
                                                                    >
                                                                        <Box
                                                                            component="img"
                                                                            src={clickCheckPreviewUrl}
                                                                            alt="Click check"
                                                                            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                                        />
                                                                    </Box>
                                                                )}
                                                                {validationErrors.clickCheckFile && (
                                                                    <Typography variant="caption" color="error" sx={{ width: '100%' }}>
                                                                        {validationErrors.clickCheckFile}
                                                                    </Typography>
                                                                )}
                                                            </Box>
                                                        </Grid>
                                                    )}
                                                </>
                                            )}
                                            {/* Row 3: Mixed Payment - Show price inputs */}
                                            {formData.paymentMethod === 'mixed' && (
                                                <>
                                                    <Grid item xs={12} sm={3}>
                                                        <TextField
                                                            fullWidth
                                                            label={t('price_cash_label')}
                                                            type="number"
                                                            name="priceCash"
                                                            value={formData.priceCash}
                                                            onChange={handleInputChange}
                                                            disabled={dialogMode === 'view' || !isPaymentMethodEditable}
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                                    borderRadius: '10px',
                                                                    transition: 'all 0.3s ease',
                                                                    '&:hover': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                        },
                                                                    },
                                                                    '&.Mui-focused': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                            borderWidth: '2px',
                                                                        },
                                                                    },
                                                                },
                                                                '& .MuiInputLabel-root': {
                                                                    '&.Mui-focused': {
                                                                        color: theme.colors.primary,
                                                                    },
                                                                },
                                                            }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={3}>
                                                        <TextField
                                                            fullWidth
                                                            label={t('price_card_label')}
                                                            type="number"
                                                            name="priceCard"
                                                            value={formData.priceCard}
                                                            onChange={handleInputChange}
                                                            disabled={dialogMode === 'view' || !isPaymentMethodEditable}
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                                    borderRadius: '10px',
                                                                    transition: 'all 0.3s ease',
                                                                    '&:hover': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                        },
                                                                    },
                                                                    '&.Mui-focused': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                            borderWidth: '2px',
                                                                        },
                                                                    },
                                                                },
                                                                '& .MuiInputLabel-root': {
                                                                    '&.Mui-focused': {
                                                                        color: theme.colors.primary,
                                                                    },
                                                                },
                                                            }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={3}>
                                                        <TextField
                                                            fullWidth
                                                            label={t('price_electronic_label')}
                                                            type="number"
                                                            name="priceElectronic"
                                                            value={formData.priceElectronic}
                                                            onChange={handleInputChange}
                                                            disabled={dialogMode === 'view' || !isPaymentMethodEditable}
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                                    borderRadius: '10px',
                                                                    transition: 'all 0.3s ease',
                                                                    '&:hover': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                        },
                                                                    },
                                                                    '&.Mui-focused': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                            borderWidth: '2px',
                                                                        },
                                                                    },
                                                                },
                                                                '& .MuiInputLabel-root': {
                                                                    '&.Mui-focused': {
                                                                        color: theme.colors.primary,
                                                                    },
                                                                },
                                                            }}
                                                        />
                                                    </Grid>
                                                    <Grid item xs={12} sm={3}>
                                                        <TextField
                                                            fullWidth
                                                            label={t('price_click_label') || 'Click narx'}
                                                            type="number"
                                                            name="priceClick"
                                                            value={formData.priceClick}
                                                            onChange={handleInputChange}
                                                            disabled={dialogMode === 'view' || !isPaymentMethodEditable}
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                                                    borderRadius: '10px',
                                                                    transition: 'all 0.3s ease',
                                                                    '&:hover': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.12) : hexToRgba(theme.colors.primary, 0.08),
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                        },
                                                                    },
                                                                    '&.Mui-focused': {
                                                                        backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.15) : '#ffffff',
                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                            borderColor: theme.colors.primary,
                                                                            borderWidth: '2px',
                                                                        },
                                                                    },
                                                                },
                                                            }}
                                                        />
                                                    </Grid>
                                                </>
                                            )}
                                        </Grid>
                                    </Paper>
                                </Grid>
                                <Popover
                                    open={Boolean(servicePickerAnchor)}
                                    anchorEl={servicePickerAnchor}
                                    onClose={handleCloseServicePicker}
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                                    transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                                    marginThreshold={24}
                                    PaperProps={{
                                        sx: {
                                            p: 2,
                                            borderRadius: 2,
                                            minWidth: 420,
                                            maxWidth: 420,
                                        },
                                    }}
                                >
                                    {(() => {
                                        if (!servicePickerRowId) return null;
                                        const allowedDoctorIds = doctorIdsByLowCategory[String(servicePickerRowId)];
                                        const doctorOptions = (allowedDoctorIds && !isSuperAdmin)
                                            ? doctors.filter((doc) => allowedDoctorIds.includes(String(doc.id)))
                                            : doctors;
                                        const currentRow = selectedServiceRows.find((row) => row.id === String(servicePickerRowId));
                                        return (
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                <Autocomplete
                                                    size="small"
                                                    options={doctorOptions}
                                                    getOptionLabel={(option) => {
                                                        if (typeof option === 'string') return option;
                                                        return [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || option.login || '';
                                                    }}
                                                    value={currentRow?.doctorId
                                                        ? doctorOptions.find((d) => String(d.id) === String(currentRow.doctorId)) || null
                                                        : null}
                                                    onChange={(event, newValue) => {
                                                        handleSelectDoctorForService(servicePickerRowId, newValue?.id || '');
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            placeholder={t('select_doctor_placeholder')}
                                                            fullWidth
                                                        />
                                                    )}
                                                />
                                                {servicePickerLoading ? (
                                                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
                                                        <CircularProgress size={18} />
                                                    </Box>
                                                ) : (
                                                    <Box sx={{
                                                        display: 'flex',
                                                        flexWrap: 'wrap',
                                                        gap: 1,
                                                        maxHeight: 200,
                                                        overflowY: 'auto',
                                                        pr: 1, // spacing for scrollbar
                                                        '&::-webkit-scrollbar': {
                                                            width: '6px',
                                                        },
                                                        '&::-webkit-scrollbar-thumb': {
                                                            backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                                                            borderRadius: '3px',
                                                        },
                                                    }}>
                                                        {servicePickerTimes.length === 0 ? (
                                                            <Typography variant="body2" color="text.secondary">
                                                                {t('no_slots_found')}
                                                            </Typography>
                                                        ) : (
                                                            servicePickerTimes.map((slot) => (
                                                                <Button
                                                                    key={slot}
                                                                    size="small"
                                                                    variant={currentRow?.timeSlot === slot ? "contained" : "outlined"}
                                                                    onClick={() => {
                                                                        updateServiceRow(servicePickerRowId, { timeSlot: slot });
                                                                        skipServiceRemoveOnCloseRef.current = true;
                                                                        handleCloseServicePicker();
                                                                    }}
                                                                    sx={{ textTransform: 'none', fontWeight: 500, minWidth: 64 }}
                                                                >
                                                                    {slot}
                                                                </Button>
                                                            ))
                                                        )}
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })()}
                                </Popover>

                                <Grid item xs={12} />

                                {/* Row 5: Xizmatlar tanlash UI */}
                                <Grid item xs={12}>
                                    <Paper sx={{
                                        p: 2,
                                        borderRadius: '12px',
                                        background: isDark
                                            ? `linear-gradient(180deg, ${theme.colors.surface} 0%, rgba(26, 26, 26, 0.9) 100%)`
                                            : `linear-gradient(180deg, #ffffff 0%, ${theme.colors.primary}08 100%)`,
                                        border: isDark
                                            ? `1px solid ${theme.colors.primary}30`
                                            : `1px solid ${theme.colors.primary}20`,
                                        boxShadow: isDark
                                            ? '0 10px 28px rgba(0, 0, 0, 0.35)'
                                            : `0 10px 28px ${theme.colors.primary}20`,
                                    }}>
                                        <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                                            {t('services')}
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
                                                {filteredTopCategoriesForServices.map((topCat) => {
                                                    const isActive = String(selectedServiceTopCategory) === String(topCat.id);
                                                    return (
                                                        <Button
                                                            key={topCat.id}
                                                            size="small"
                                                            variant={isActive ? 'contained' : 'outlined'}
                                                            onClick={() => {
                                                                if (isServicesReadOnly) return;
                                                                setSelectedServiceTopCategory(topCat.id);
                                                                setSelectedServiceCategory(null);
                                                            }}
                                                            disabled={isServicesReadOnly}
                                                            sx={{ textTransform: 'none', fontWeight: 500 }}
                                                        >
                                                            {getTopCategoryDisplayName(topCat)}
                                                        </Button>
                                                    );
                                                })}
                                                <TextField
                                                    size="small"
                                                    placeholder={t('search_placeholder')}
                                                    value={serviceSearchText}
                                                    onChange={(e) => setServiceSearchText(e.target.value)}
                                                    disabled={isServicesReadOnly}
                                                    InputProps={{
                                                        startAdornment: (
                                                            <InputAdornment position="start">
                                                                <SearchIcon fontSize="small" />
                                                            </InputAdornment>
                                                        ),
                                                    }}
                                                    sx={{ minWidth: 320, ml: 'auto' }}
                                                />
                                            </Box>
                                            <Box>
                                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                    {filteredCategoriesForServices
                                                        .filter((cat) => {
                                                            if (selectedServiceTopCategory) {
                                                                return lowCategories.some(
                                                                    (lowCat) =>
                                                                        String(lowCat.topCategoryId) === String(selectedServiceTopCategory) &&
                                                                        String(lowCat.categoryId) === String(cat.id)
                                                                );
                                                            }
                                                            return lowCategories.some((lowCat) => String(lowCat.categoryId) === String(cat.id));
                                                        })
                                                        .map((cat) => {
                                                            const isActive = String(selectedServiceCategory) === String(cat.id);
                                                            return (
                                                                <Button
                                                                    key={cat.id}
                                                                    size="small"
                                                                    variant={isActive ? 'contained' : 'outlined'}
                                                                    onClick={() => !isServicesReadOnly && setSelectedServiceCategory(cat.id)}
                                                                    disabled={isServicesReadOnly}
                                                                    sx={{ textTransform: 'none', fontWeight: 500 }}
                                                                >
                                                                    {getCategoryDisplayName(cat)}
                                                                </Button>
                                                            );
                                                        })}
                                                </Box>
                                            </Box>
                                            <Box>
                                                <Box sx={{
                                                    display: 'grid',
                                                    gridTemplateColumns: {
                                                        xs: '1fr',
                                                        sm: 'repeat(2, 1fr)',
                                                        md: 'repeat(3, 1fr)',
                                                        lg: 'repeat(5, 1fr)'
                                                    },
                                                    gridAutoRows: 'max-content',
                                                    alignContent: 'flex-start',
                                                    alignItems: 'start',
                                                    justifyItems: 'start',
                                                    columnGap: 1.5,
                                                    rowGap: 0.75,
                                                }}>
                                                    {filteredLowCategoriesForServices.map((lowCat) => {
                                                        const isActive = selectedServiceRows.some((row) => row.id === String(lowCat.id));
                                                        return (
                                                            <Box
                                                                key={lowCat.id}
                                                                onClick={(event) => handleServiceClick(lowCat, event)}
                                                                sx={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.5,
                                                                    p: 0.2,
                                                                    minHeight: 26,
                                                                    pointerEvents: isServicesReadOnly ? 'none' : 'auto',
                                                                    opacity: isServicesReadOnly ? 0.85 : 1,
                                                                    cursor: isServicesReadOnly ? 'default' : 'pointer',
                                                                }}
                                                            >
                                                                <Box
                                                                    component="input"
                                                                    type="checkbox"
                                                                    checked={isActive}
                                                                    readOnly
                                                                    disabled={isServicesReadOnly}
                                                                    sx={{ width: 12, height: 12 }}
                                                                />
                                                                <Typography variant="body2" sx={{ fontSize: '0.72rem', fontWeight: 400 }}>
                                                                    {getLowCategoryDisplayName(lowCat)}
                                                                </Typography>
                                                                <Typography variant="body2" sx={{ fontSize: '0.7rem', fontWeight: 400, color: 'text.secondary' }}>
                                                                    {Number(lowCat.price1 || 0).toLocaleString('uz-UZ')}
                                                                </Typography>
                                                            </Box>
                                                        );
                                                    })}
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Paper>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                    <Divider />
                    <Box sx={{
                        p: 3,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 2,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    }}>
                        <Button onClick={handleCloseDialog}>
                            {dialogMode === 'view' ? t('close') : t('cancel')}
                        </Button>
                        {dialogMode !== 'view' && (
                            <Button
                                variant="contained"
                                onClick={handleSave}
                                disabled={saveLoading}
                                sx={{
                                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                    '&:hover': {
                                        background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                                    },
                                }}
                            >
                                {saveLoading ? <CircularProgress size={20} color="inherit" sx={{ mr: 1 }} /> : null}
                                {t('save')}
                            </Button>
                        )}
                    </Box>
                </Box>
            </Drawer>
            {openDialog && (
                <Box
                    ref={summaryBoxRef}
                    onMouseDown={handleSummaryMouseDown}
                    onClick={(event) => setSummaryAnchor(event.currentTarget)}
                    sx={{
                        position: 'fixed',
                        left: summaryPosition.x,
                        top: summaryPosition.y,
                        zIndex: 1300,
                        p: 1.5,
                        minWidth: 220,
                        borderRadius: 2,
                        cursor: 'grab',
                        background: isDark ? hexToRgba(theme.colors.surface, 0.9) : '#f6f7fb',
                        border: isDark ? '1px solid rgba(255,255,255,0.16)' : '1px solid rgba(0,0,0,0.08)',
                        boxShadow: isDark ? '0 8px 20px rgba(0,0,0,0.35)' : '0 8px 20px rgba(0,0,0,0.12)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {t('services_qty')}: {selectedServiceRows.length}
                            </Typography>
                            <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                                {t('total_amount')}: {selectedServicesTotal.toLocaleString('uz-UZ')} {t('summa')}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            )}
            <Popover
                open={Boolean(summaryAnchor)}
                anchorEl={summaryAnchor}
                onClose={() => setSummaryAnchor(null)}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                marginThreshold={24}
                PaperProps={{
                    sx: {
                        p: 2,
                        borderRadius: 2,
                        minWidth: 1120,
                        maxWidth: 1400,
                    },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {t('selected_services')}
                    </Typography>
                    <IconButton size="small" onClick={() => setSummaryAnchor(null)}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>
                <TableContainer sx={{
                    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.08)',
                    borderRadius: '10px',
                    overflow: 'hidden',
                }}>
                    <Table
                        size="small"
                        sx={{
                            borderCollapse: 'collapse',
                            '& th, & td': {
                                border: isDark
                                    ? '1px solid rgba(255,255,255,0.12)'
                                    : '1px solid rgba(0,0,0,0.08)',
                            },
                        }}
                    >
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600 }}>№</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>{t('queue_number')}</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>{t('service_type')}</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>{t('price_col')}</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>{t('doctor')}</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>{t('partner')}</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>{t('time_col')}</TableCell>
                                <TableCell sx={{ fontWeight: 600, textAlign: 'center' }}>
                                    {!isViewMode && (isSuperAdmin || !isPaymentPaidForEdit) && (
                                        <DeleteIcon fontSize="small" sx={{ color: 'text.primary' }} />
                                    )}
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {selectedServiceRows.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7}>
                                        <Typography variant="body2" color="text.secondary">
                                            Hozircha xizmat tanlanmagan
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                selectedServiceRows.map((row, index) => (
                                    <TableRow
                                        key={row.id}
                                        sx={{
                                            textDecoration: row.isDeleted ? 'line-through' : 'none',
                                            backgroundColor: row.isDeleted ? (isDark ? 'rgba(255, 0, 0, 0.1)' : 'rgba(255, 0, 0, 0.05)') : 'inherit',
                                            opacity: row.isDeleted ? 0.7 : 1
                                        }}
                                    >
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight="bold" color="primary">
                                                {selectedBooking?.orderNumber ?? 0}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{ minWidth: 300 }}>
                                            {isSuperAdmin && !isViewMode ? (
                                                <Autocomplete
                                                    size="small"
                                                    options={lowCategories}
                                                    getOptionLabel={(option) => {
                                                        if (typeof option === 'string') return option;
                                                        const isRu = i18n.language === 'ru';
                                                        return isRu
                                                            ? (option.nameRu || option.nameUz || '')
                                                            : (option.nameUz || option.nameRu || '');
                                                    }}
                                                    value={lowCategories.find(lc => String(lc.id) === String(row.id)) || null}
                                                    onChange={(event, newValue) => {
                                                        if (newValue) {
                                                            const isRu = i18n.language === 'ru';
                                                            const price = isRu ? (newValue.price2 || newValue.price1) : (newValue.price1 || newValue.price2);
                                                            updateServiceRow(row.id, {
                                                                id: String(newValue.id),
                                                                name: isRu ? (newValue.nameRu || newValue.nameUz) : (newValue.nameUz || newValue.nameRu),
                                                                price: Number(price || 0),
                                                                topCategoryId: newValue.topCategoryId,
                                                                categoryId: newValue.categoryId,
                                                            });
                                                        }
                                                    }}
                                                    renderInput={(params) => (
                                                        <TextField {...params} placeholder={t('select_service')} />
                                                    )}
                                                />
                                            ) : (
                                                <Typography variant="body2">{row.name}</Typography>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {isServicesReadOnly ? (
                                                <Typography variant="body2">
                                                    {Number(row.price || 0).toLocaleString('uz-UZ')}
                                                </Typography>
                                            ) : (
                                                <TextField
                                                    type="number"
                                                    size="small"
                                                    value={row.price !== undefined && row.price !== null ? row.price : ''}
                                                    onChange={(e) => {
                                                        const v = e.target.value;
                                                        if (v === '') {
                                                            updateServiceRow(row.id, { price: 0 });
                                                            return;
                                                        }
                                                        const num = Number(v);
                                                        if (!Number.isNaN(num) && num >= 0) {
                                                            updateServiceRow(row.id, { price: num });
                                                        }
                                                    }}
                                                    inputProps={{ min: 0, step: 1 }}
                                                    placeholder="0"
                                                    sx={{ width: 120 }}
                                                />
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ minWidth: 250 }}>
                                            {isSuperAdmin && !isViewMode ? (
                                                <Autocomplete
                                                    size="small"
                                                    options={doctors}
                                                    getOptionLabel={(option) => {
                                                        if (typeof option === 'string') return option;
                                                        return [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || '';
                                                    }}
                                                    value={row.doctorId
                                                        ? doctors.find((d) => String(d.id) === String(row.doctorId)) || null
                                                        : null}
                                                    onChange={(event, newValue) => {
                                                        const docId = newValue?.id || '';
                                                        // Update the row state directly
                                                        updateServiceRow(row.id, { doctorId: docId });
                                                        // Fetch slots but don't auto-close picker (autoSelect=false)
                                                        handleSelectDoctorForService(row.id, docId, false);

                                                        // Agar faqat 1 ta xizmat bo'lsa, asosiy bookingdagi shifokorni ham o'zgartiramiz
                                                        if (selectedServiceRows.length === 1) {
                                                            setFormData(prev => ({ ...prev, doctorId: docId }));
                                                        }
                                                    }}
                                                    clearOnEscape
                                                    clearIcon={<CloseIcon fontSize="small" />}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            placeholder={t('select_doctor')}
                                                        />
                                                    )}
                                                />
                                            ) : (
                                                <Button
                                                    size="small"
                                                    disabled={isServicesReadOnly}
                                                    onClick={(e) => {
                                                        if (isServicesReadOnly) return;
                                                        setServicePickerAnchor(e.currentTarget);
                                                        setServicePickerRowId(row.id);
                                                        ensureDoctorIdsForLowCategory(row.id);
                                                        if (row.doctorId) {
                                                            handleSelectDoctorForService(row.id, row.doctorId, false);
                                                        }
                                                    }}
                                                    sx={{
                                                        textTransform: 'none',
                                                        color: 'text.primary',
                                                        fontWeight: 500,
                                                        textAlign: 'left',
                                                        justifyContent: 'flex-start',
                                                        '&:hover': {
                                                            backgroundColor: 'rgba(0, 0, 0, 0.04)'
                                                        }
                                                    }}
                                                >
                                                    {getDoctorDisplayName(row.doctorId)}
                                                </Button>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ minWidth: 200 }}>
                                            <Autocomplete
                                                size="small"
                                                options={partners}
                                                getOptionLabel={(option) => {
                                                    if (typeof option === 'string') return option;
                                                    return [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || '';
                                                }}
                                                value={(row.partnerId || formData.partnerId)
                                                    ? partners.find((p) => String(p.id) === String(row.partnerId || formData.partnerId)) || null
                                                    : null}
                                                onChange={(event, newValue) => {
                                                    updateServiceRow(row.id, { partnerId: newValue?.id || '' });
                                                }}
                                                disabled={isServicesReadOnly}
                                                clearOnEscape
                                                clearIcon={<CloseIcon fontSize="small" />}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        placeholder={t('select_partner')}
                                                    />
                                                )}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                size="small"
                                                disabled={isServicesReadOnly}
                                                startIcon={<AccessTimeIcon sx={{ fontSize: '1rem' }} />}
                                                onClick={(e) => {
                                                    if (isServicesReadOnly) return;
                                                    setServicePickerAnchor(e.currentTarget);
                                                    setServicePickerRowId(row.id);
                                                    if (row.doctorId) {
                                                        handleSelectDoctorForService(row.id, row.doctorId, false);
                                                    }
                                                }}
                                                sx={{
                                                    textTransform: 'none',
                                                    color: 'primary.main',
                                                    fontWeight: 600,
                                                    '&:hover': {
                                                        textDecoration: 'underline',
                                                        backgroundColor: 'rgba(25, 118, 210, 0.04)'
                                                    }
                                                }}
                                            >
                                                {row.timeSlot || '--'}
                                            </Button>
                                        </TableCell>
                                        <TableCell sx={{ width: 44 }}>
                                            {!isViewMode && (isSuperAdmin || !isPaymentPaidForEdit) && (
                                                <IconButton
                                                    size="small"
                                                    onClick={() => updateServiceRow(row.id, { remove: true })}
                                                    sx={{ color: 'error.main' }}
                                                >
                                                    <DeleteIcon fontSize="small" />
                                                </IconButton>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Popover>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialogOpen}
                onClose={handleDeleteCancel}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '16px',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                    }
                }}
            >
                <DialogTitle sx={{
                    pb: 1,
                    background: `linear-gradient(135deg, ${theme.colors.error} 0%, ${theme.colors.errorDark} 100%)`,
                    color: 'white',
                    borderRadius: '16px 16px 0 0'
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
                            <DeleteIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            {t('booking_delete_confirm_title')}
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{
                    pt: 3,
                    pb: 2,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Typography variant="body1" sx={{ mb: 2, color: 'text.primary' }}>
                        {t('booking_delete_confirm_message')}
                    </Typography>
                    {bookingToDelete && (
                        <Box sx={{
                            bgcolor: isDark ? hexToRgba(theme.colors.error, 0.15) : hexToRgba(theme.colors.error, 0.1),
                            borderRadius: '8px',
                            p: 2,
                            mb: 2,
                            border: isDark ? `1px solid ${hexToRgba(theme.colors.error, 0.3)}` : `1px solid ${hexToRgba(theme.colors.error, 0.2)}`
                        }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1, color: 'error.main' }}>
                                {t('booking_patient')}: {getPatientName(bookingToDelete.patientId)}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                {t('booking_doctor')}: {getDoctorName(bookingToDelete.doctorId)}
                            </Typography>
                        </Box>
                    )}
                    <TextField
                        fullWidth
                        required
                        multiline
                        minRows={2}
                        label={t('booking_delete_reason_label')}
                        placeholder={t('booking_delete_reason_placeholder')}
                        value={deleteComment}
                        onChange={(e) => {
                            setDeleteComment(e.target.value);
                            if (deleteCommentError && (e.target.value || '').trim().length >= 10) setDeleteCommentError('');
                        }}
                        error={!!deleteCommentError}
                        helperText={deleteCommentError || t('booking_delete_reason_hint')}
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '10px',
                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : '#f5f5f5',
                            },
                        }}
                    />
                </DialogContent>

                <DialogActions sx={{
                    p: 3,
                    pt: 2,
                    gap: 2,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button
                        onClick={handleDeleteCancel}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'grey.300',
                            color: 'text.primary',
                            '&:hover': {
                                borderColor: isDark ? 'rgba(255, 255, 255, 0.5)' : 'grey.400',
                                bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'grey.50'
                            }
                        }}
                    >
                        {t('cancel')}
                    </Button>
                    <Button
                        onClick={handleDeleteConfirm}
                        variant="contained"
                        color="error"
                        disabled={(deleteComment || '').trim().length < 10}
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            background: `linear-gradient(135deg, ${theme.colors.error} 0%, ${theme.colors.errorDark} 100%)`,
                            boxShadow: `0 4px 12px ${hexToRgba(theme.colors.error, 0.3)}`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.errorDark} 0%, ${hexToRgba(theme.colors.errorDark, 0.8)} 100%)`,
                                boxShadow: `0 6px 16px ${hexToRgba(theme.colors.error, 0.4)}`
                            }
                        }}
                        startIcon={<DeleteIcon />}
                    >
                        {t('delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Restore Confirmation Dialog */}
            <Dialog
                open={restoreDialogOpen}
                onClose={handleRestoreCancel}
                maxWidth="xs"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '16px',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.success, 0.15)}`,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                    }
                }}
            >
                <DialogTitle sx={{
                    pb: 1,
                    background: `linear-gradient(135deg, ${theme.colors.success} 0%, ${hexToRgba(theme.colors.success, 0.75)} 100%)`,
                    color: 'white',
                    borderRadius: '16px 16px 0 0'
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
                            <RestoreFromTrashIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            {t('booking_restore_confirm_title')}
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{
                    pt: 3,
                    pb: 2,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Typography variant="body1" sx={{ mb: 2, color: 'text.primary' }}>
                        {t('booking_restore_confirm_message')}
                    </Typography>
                    {bookingToRestore && (
                        <Box sx={{
                            bgcolor: isDark ? hexToRgba(theme.colors.success, 0.15) : hexToRgba(theme.colors.success, 0.1),
                            borderRadius: '8px',
                            p: 2,
                            border: isDark ? `1px solid ${hexToRgba(theme.colors.success, 0.35)}` : `1px solid ${hexToRgba(theme.colors.success, 0.2)}`
                        }}>
                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 1, color: 'success.main' }}>
                                {t('booking_patient')}: {getPatientName(bookingToRestore.patientId)}
                            </Typography>
                            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                {t('booking_doctor')}: {getDoctorName(bookingToRestore.doctorId)}
                            </Typography>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{
                    p: 3,
                    pt: 2,
                    gap: 2,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button
                        onClick={handleRestoreCancel}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'grey.300',
                            color: 'text.primary',
                        }}
                    >
                        {t('cancel')}
                    </Button>
                    <Button
                        onClick={handleRestoreConfirm}
                        variant="contained"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            background: `linear-gradient(135deg, ${theme.colors.success} 0%, ${hexToRgba(theme.colors.success, 0.75)} 100%)`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${hexToRgba(theme.colors.success, 0.9)} 0%, ${hexToRgba(theme.colors.success, 0.65)} 100%)`,
                            },
                        }}
                        startIcon={<RestoreFromTrashIcon />}
                    >
                        {t('yes')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* QR Code Dialog */}
            <Dialog
                open={qrDialogOpen}
                onClose={handleQrDialogClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '16px',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                <DialogTitle sx={{
                    pb: 1,
                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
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
                            <QrCodeIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            {i18n.language === 'ru' ? 'QR Р В Р’В Р РЋРІР‚СњР В Р’В Р РЋРІР‚СћР В Р’В Р СћРІР‚В Р В Р’В Р СћРІР‚ВР В Р’В Р вЂ™Р’В»Р В Р Р‹Р В Р РЏ Р В Р’В Р РЋРІР‚СћР В Р’В Р РЋРІР‚вЂќР В Р’В Р вЂ™Р’В»Р В Р’В Р вЂ™Р’В°Р В Р Р‹Р Р†Р вЂљРЎв„ўР В Р Р‹Р Р†Р вЂљРІвЂћвЂ“' : 'To\'lov uchun QR kod'}
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent
                    sx={{
                        pt: 3,
                        pb: 2,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        color: 'text.primary',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        overflow: 'hidden',
                        flex: '1 1 auto',
                        minHeight: 0
                    }}
                >
                    {loadingQr ? (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
                            <CircularProgress size={60} />
                            <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                                {i18n.language === 'ru' ? 'QR Р В Р’В Р РЋРІР‚СњР В Р’В Р РЋРІР‚СћР В Р’В Р СћРІР‚В Р В Р’В Р РЋРІР‚вЂњР В Р’В Р вЂ™Р’ВµР В Р’В Р В РІР‚В¦Р В Р’В Р вЂ™Р’ВµР В Р Р‹Р В РІР‚С™Р В Р’В Р вЂ™Р’В°Р В Р Р‹Р Р†Р вЂљР’В Р В Р’В Р РЋРІР‚ВР В Р Р‹Р В Р РЏР В Р’В Р вЂ™Р’В»Р В Р’В Р вЂ™Р’В°Р В Р’В Р В РІР‚В¦Р В Р’В Р РЋРІР‚ВР В Р’В Р РЋР’ВР В Р’В Р РЋРІР‚СћР В РЎС›Р Р†Р вЂљРЎвЂќР В Р’В Р СћРІР‚ВР В Р’В Р вЂ™Р’В°...' : 'QR kod yaratilmoqda...'}
                            </Typography>
                        </Box>
                    ) : qrCodeUrl ? (
                        <>
                            <Box sx={{
                                p: 3,
                                bgcolor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                borderRadius: '12px',
                                mb: 2,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                flexShrink: 0
                            }}>
                                <QRCodeCanvas
                                    value={qrCodeUrl}
                                    size={280}
                                    level="H"
                                    includeMargin={true}
                                    style={{ borderRadius: '8px' }}
                                />
                            </Box>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{
                                    mt: 1,
                                    mb: 2,
                                    textAlign: 'center',
                                    wordBreak: 'break-all',
                                    px: 2,
                                    maxWidth: '100%',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}
                            >
                                {qrCodeUrl}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                                <Button
                                    variant="outlined"
                                    startIcon={<ContentCopyIcon />}
                                    onClick={() => {
                                        navigator.clipboard.writeText(qrCodeUrl);
                                        toast.success(i18n.language === 'ru' ? 'URL Р В Р Р‹Р В РЎвЂњР В Р’В Р РЋРІР‚СњР В Р’В Р РЋРІР‚СћР В Р’В Р РЋРІР‚вЂќР В Р’В Р РЋРІР‚ВР В Р Р‹Р В РІР‚С™Р В Р’В Р РЋРІР‚СћР В Р’В Р В РІР‚В Р В Р’В Р вЂ™Р’В°Р В Р’В Р В РІР‚В¦' : 'URL nusxalandi');
                                    }}
                                >
                                    {i18n.language === 'ru' ? 'Р В Р’В Р В Р вЂ№Р В Р’В Р РЋРІР‚СњР В Р’В Р РЋРІР‚СћР В Р’В Р РЋРІР‚вЂќР В Р’В Р РЋРІР‚ВР В Р Р‹Р В РІР‚С™Р В Р’В Р РЋРІР‚СћР В Р’В Р В РІР‚В Р В Р’В Р вЂ™Р’В°Р В Р Р‹Р Р†Р вЂљРЎв„ўР В Р Р‹Р В Р вЂ° URL' : 'URL ni nusxalash'}
                                </Button>
                                <Button
                                    variant="outlined"
                                    startIcon={<OpenInNewIcon />}
                                    onClick={() => {
                                        window.open(qrCodeUrl, '_blank', 'noopener,noreferrer');
                                    }}
                                >
                                    {i18n.language === 'ru' ? 'Р В Р’В Р РЋРІР‚С”Р В Р Р‹Р Р†Р вЂљРЎв„ўР В Р’В Р РЋРІР‚СњР В Р Р‹Р В РІР‚С™Р В Р Р‹Р Р†Р вЂљРІвЂћвЂ“Р В Р Р‹Р Р†Р вЂљРЎв„ўР В Р Р‹Р В Р вЂ° URL' : 'URL ni ochish'}
                                </Button>
                            </Box>
                        </>
                    ) : (
                        <Typography variant="body1" color="text.secondary" sx={{ py: 4 }}>
                            {i18n.language === 'ru' ? 'QR Р В Р’В Р РЋРІР‚СњР В Р’В Р РЋРІР‚СћР В Р’В Р СћРІР‚В Р В Р’В Р РЋР’ВР В Р’В Р вЂ™Р’В°Р В Р’В Р В РІР‚В Р В Р’В Р вЂ™Р’В¶Р В Р Р‹Р РЋРІР‚СљР В Р’В Р СћРІР‚В Р В Р Р‹Р В Р Р‰Р В Р’В Р РЋР’ВР В Р’В Р вЂ™Р’В°Р В Р Р‹Р В РЎвЂњ' : 'QR kod mavjud emas'}
                        </Typography>
                    )}
                </DialogContent>

                <DialogActions sx={{
                    p: 3,
                    pt: 2,
                    flexShrink: 0,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button
                        onClick={handleQrDialogClose}
                        variant="contained"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                            },
                        }}
                    >
                        {t('close')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Reschedule modal: navbatni boshqa kunga / boshqa shifokorga ko'chirish */}
            <Dialog
                open={rescheduleModalOpen}
                onClose={() => {
                    setRescheduleModalOpen(false);
                    setRescheduleBooking(null);
                    setRescheduleSelectedDoctor(null);
                    setRescheduleSelectedDate('');
                    setRescheduleSelectedTime('');
                }}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '20px',
                        overflow: 'hidden',
                        boxShadow: isDark ? '0 24px 48px rgba(0, 0, 0, 0.4)' : `0 24px 48px ${hexToRgba(theme.colors.primary, 0.12)}`,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column',
                        border: isDark ? `1px solid ${hexToRgba(theme.colors.primary, 0.2)}` : 'none',
                    },
                }}
            >
                <DialogTitle sx={{
                    py: 2,
                    px: 3,
                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                    color: 'white',
                    boxShadow: `0 4px 20px ${hexToRgba(theme.colors.primary, 0.3)}`,
                }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ p: 1, borderRadius: '12px', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <AccessTimeIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold" sx={{ letterSpacing: '0.02em' }}>
                            {t('reschedule_title') || "Navbatni boshqa kunga ko'chirish"}
                        </Typography>
                    </Box>
                </DialogTitle>
                <DialogContent sx={{ pt: 4, pb: 3, px: 3, mt: 0 }}>
                    {rescheduleBooking && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: '16px',
                                    bgcolor: isDark ? hexToRgba(theme.colors.primary, 0.06) : hexToRgba(theme.colors.primary, 0.04),
                                    border: `1px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                }}
                            >
                                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: 'primary.main', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    {t('reschedule_pick_day') || 'Kunni tanlang'}
                                </Typography>
                                <FormControl fullWidth size="small" sx={{ minWidth: 200, mb: 2 }}>
                                    <InputLabel>{t('booking_doctor') || 'Shifokor'}</InputLabel>
                                    <Select
                                        value={rescheduleSelectedDoctor?.id ?? ''}
                                        label={t('booking_doctor') || 'Shifokor'}
                                        onChange={(e) => {
                                            const id = e.target.value;
                                            const doc = rescheduleDoctors.find(d => String(d.id) === String(id));
                                            setRescheduleSelectedDoctor(doc || null);
                                            setRescheduleSelectedTime('');
                                        }}
                                        sx={{ borderRadius: '12px', bgcolor: isDark ? 'action.hover' : '#fff' }}
                                    >
                                        {rescheduleDoctors.map((doc) => (
                                            <MenuItem key={doc.id} value={doc.id}>
                                                {[doc.lastname, doc.firstname, doc.middlename].filter(Boolean).join(' ')}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 1.5 }}>
                                    {rescheduleDays.map((dateStr) => {
                                        const isActive = rescheduleSelectedDate === dateStr;
                                        const d = dateStr ? new Date(dateStr + 'T12:00:00') : null;
                                        const dayLabel = d ? d.getDate() : '';
                                        const weekday = d ? (['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan'])[d.getDay()] : '';
                                        return (
                                            <Box
                                                key={dateStr}
                                                onClick={() => { setRescheduleSelectedDate(dateStr); setRescheduleSelectedTime(''); }}
                                                sx={{
                                                    p: 1.5,
                                                    textAlign: 'center',
                                                    borderRadius: '12px',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease',
                                                    bgcolor: isActive ? 'primary.main' : (isDark ? 'action.hover' : 'grey.100'),
                                                    color: isActive ? 'primary.contrastText' : 'text.primary',
                                                    boxShadow: isActive ? `0 4px 12px ${hexToRgba(theme.colors.primary, 0.35)}` : 'none',
                                                    '&:hover': { bgcolor: isActive ? 'primary.dark' : (isDark ? 'action.selected' : 'grey.200') },
                                                }}
                                            >
                                                <Typography variant="caption" display="block" sx={{ opacity: isActive ? 0.9 : 0.8 }}>{weekday}</Typography>
                                                <Typography variant="body2" fontWeight={700}>{dayLabel}</Typography>
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Paper>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: '16px',
                                    bgcolor: isDark ? hexToRgba(theme.colors.primary, 0.06) : hexToRgba(theme.colors.primary, 0.04),
                                    border: `1px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                }}
                            >
                                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: 'primary.main', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                    {t('reschedule_pick_time') || 'Vaqtni tanlang'}
                                </Typography>
                                {rescheduleSlotsLoading ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                                        <CircularProgress size={28} sx={{ color: 'primary.main' }} />
                                    </Box>
                                ) : (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                                        {rescheduleTimeSlots.map((slot) => {
                                            const isActive = rescheduleSelectedTime === slot;
                                            return (
                                                <Button
                                                    key={slot}
                                                    size="small"
                                                    variant={isActive ? 'contained' : 'outlined'}
                                                    onClick={() => setRescheduleSelectedTime(slot)}
                                                    sx={{
                                                        minWidth: 64,
                                                        borderRadius: '10px',
                                                        fontWeight: 600,
                                                        textTransform: 'none',
                                                        boxShadow: isActive ? `0 2px 8px ${hexToRgba(theme.colors.primary, 0.3)}` : 'none',
                                                    }}
                                                >
                                                    {slot}
                                                </Button>
                                            );
                                        })}
                                        {!rescheduleSlotsLoading && rescheduleTimeSlots.length === 0 && rescheduleSelectedDoctor && rescheduleSelectedDate && (
                                            <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
                                                {t('reschedule_no_slots') || 'Bu kunda bo\'sh vaqt yo\'q'}
                                            </Typography>
                                        )}
                                    </Box>
                                )}
                            </Paper>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2.5, px: 3, borderTop: 1, borderColor: 'divider', bgcolor: isDark ? 'action.hover' : 'grey.50', gap: 1.5 }}>
                    <Button
                        onClick={() => {
                            setRescheduleModalOpen(false);
                            setRescheduleBooking(null);
                            setRescheduleSelectedDoctor(null);
                            setRescheduleSelectedDate('');
                            setRescheduleSelectedTime('');
                        }}
                    >
                        {t('close')}
                    </Button>
                    <Button
                        variant="contained"
                        disabled={!rescheduleBooking || !rescheduleSelectedDoctor?.id || !rescheduleSelectedDate || !rescheduleSelectedTime || rescheduleSaveLoading}
                        onClick={async () => {
                            if (!rescheduleBooking || !rescheduleSelectedDoctor?.id || !rescheduleSelectedDate || !rescheduleSelectedTime) return;
                            setRescheduleSaveLoading(true);
                            try {
                                const timePart = (rescheduleSelectedTime || '').length === 5 ? rescheduleSelectedTime + ':00' : (rescheduleSelectedTime || '00:00:00');
                                const newStartTimeStr = `${rescheduleSelectedDate}T${timePart}`;
                                const res = await api.post('/api/booking/reschedule', {
                                    bookingId: rescheduleBooking.id,
                                    newDoctorId: rescheduleSelectedDoctor.id,
                                    newStartTime: newStartTimeStr,
                                });
                                if (res.data?.resultCode === 0) {
                                    toast.success(t('reschedule_success') || 'Bron boshqa vaqtga ko\'chirildi');
                                    setRescheduleModalOpen(false);
                                    setRescheduleBooking(null);
                                    setRescheduleSelectedDoctor(null);
                                    setRescheduleSelectedDate('');
                                    setRescheduleSelectedTime('');
                                    fetchBookings();
                                } else {
                                    toast.error(res.data?.resultNote || t('reschedule_error') || 'Xatolik');
                                }
                            } catch (e) {
                                console.error('Reschedule error', e);
                                toast.error(e.response?.data?.resultNote || t('reschedule_error') || 'Xatolik');
                            } finally {
                                setRescheduleSaveLoading(false);
                            }
                        }}
                    >
                        {rescheduleSaveLoading ? <CircularProgress size={20} /> : (t('reschedule_save') || 'Saqlash')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Check/Receipt Dialog */}
            <Dialog
                open={checkDialogOpen}
                onClose={handleCheckDialogClose}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '16px',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                        maxHeight: '90vh',
                        display: 'flex',
                        flexDirection: 'column'
                    }
                }}
            >
                <DialogTitle sx={{
                    pb: 1,
                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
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
                            <PrintIcon sx={{ fontSize: 28 }} />
                        </Box>
                        <Typography variant="h6" fontWeight="bold">
                            {t('check_dialog_title') || 'Chek'}
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{
                    pt: 3,
                    pb: 2,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    {checkDataLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                            <CircularProgress />
                        </Box>
                    ) : checkGroups.length > 0 && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {isLabOnlyCheck || isSingleDoctorCheck ? (
                                /* Bitta check: laboratoriya yoki barcha xizmatlar bitta shifokorda */
                                (() => {
                                    const items = checkGroups[0]?.items || [];
                                    const first = items[0];
                                    const startTime = first?.startTime ? new Date(first.startTime) : null;
                                    const visitTime = startTime && !isNaN(startTime)
                                        ? startTime.toLocaleTimeString(checkLocale, { hour: '2-digit', minute: '2-digit' })
                                        : '--:--';
                                    const doctor = doctors.find((doc) => String(doc.id) === String(first?.doctorId));
                                    const roomFromApi = first?.room !== undefined && first?.room !== null ? String(first.room) : null;
                                    const roomText = roomFromApi != null
                                        ? roomFromApi
                                        : (doctor?.room != null ? String(doctor.room) : (doctor?.doctorRoomId ? roomNumberById.get(String(doctor.doctorRoomId)) || String(doctor.doctorRoomId) : '-'));
                                    const doctorShortName = first?.doctorShortName != null && first?.doctorShortName !== ''
                                        ? first.doctorShortName
                                        : getDoctorShortNameForCheck(first?.doctorId);
                                    return (
                                        <Box
                                            className="check-content check-content-lab"
                                            sx={{
                                                width: '100%',
                                                margin: '0 auto',
                                                fontFamily: 'monospace',
                                                fontSize: '14px',
                                                lineHeight: '1.4',
                                                textAlign: 'center',
                                                '@media print': {
                                                    maxWidth: '72mm',
                                                    margin: '0 auto',
                                                    fontSize: '16px !important',
                                                    fontWeight: '600',
                                                    lineHeight: '1.3 !important',
                                                    display: 'block !important',
                                                    visibility: 'visible !important',
                                                    textAlign: 'center !important',
                                                    padding: '0 !important',
                                                    pageBreakAfter: 'auto !important',
                                                    breakAfter: 'auto !important',
                                                    pageBreakInside: 'avoid !important',
                                                    breakInside: 'avoid !important',
                                                },
                                            }}
                                        >
                                            <Box sx={{ textAlign: 'center', mb: 2, fontSize: '16px' }}>
                                                {(() => {
                                                    const now = new Date();
                                                    return `${now.toLocaleDateString(checkLocale, { day: '2-digit', month: '2-digit', year: 'numeric' })}, ${now.toLocaleTimeString(checkLocale, { hour: '2-digit', minute: '2-digit' })}`;
                                                })()}
                                            </Box>
                                            <Box sx={{ textAlign: 'center', mb: 2 }}>
                                                <Box component="img" src={logoImage} alt="Hadicha Medical" sx={{ maxWidth: '120px', height: 'auto', '@media print': { maxWidth: '45mm !important', width: '45mm !important', height: 'auto !important' } }} />
                                            </Box>
                                            <Typography variant="h4" sx={{ textAlign: 'center', fontWeight: '900', mb: 1, mt: 1, fontSize: '24px', '@media print': { fontSize: '28px !important', fontWeight: '900 !important' } }}>
                                                {t('booking_order')} - {checkBooking.orderNumber ?? 0}
                                            </Typography>
                                            <Box sx={{ borderTop: '2px dashed #000', mb: 2, width: '100%' }} />
                                            <Box sx={{ mb: 1.5, textAlign: 'left', display: 'inline-block', width: '100%' }}>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_patient')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(checkBooking.patient?.fullName) || getPatientName(checkBooking.patientId, checkBooking)}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_birth_date')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(() => {
                                                    const p = checkBooking.patient || (allPatients && allPatients.find(u => u.id === checkBooking.patientId));
                                                    const dob = p?.birthDate || p?.birth_date || p?.birthdate;
                                                    const normalizedDob = normalizeBirthDate(dob);
                                                    if (!normalizedDob) return '---';
                                                    return normalizedDob.split('-').reverse().join('.');
                                                })()}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>
                                                    {t('phone')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(() => {
                                                        const p = checkBooking.patient || (allPatients && allPatients.find(u => u.id === checkBooking.patientId));
                                                        const phone = p?.phone || p?.phone1 || p?.login || '';
                                                        return phone || '---';
                                                    })()}</Box>
                                                </Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_visit_time')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{visitTime}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_room')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{roomText}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_doctor')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{doctorShortName}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_registrator')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(checkBooking.registrar?.fullName) || getRegistrarShortNameForCheck(checkBooking.registrar)}</Box></Typography>
                                            </Box>
                                            <Box sx={{ borderTop: '2px dashed #000', my: 1, display: 'none' }} />
                                            <TableContainer sx={{
                                                border: '0.5px solid #000',
                                                borderRadius: 0,
                                                overflow: 'hidden',
                                            }}>
                                                <Table
                                                    size="small"
                                                    sx={{
                                                        borderCollapse: 'collapse',
                                                        '& th, & td': {
                                                            border: '0.5px solid #000',
                                                        },
                                                    }}
                                                >
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell sx={{ fontWeight: 'bold', width: 26, p: 0.25, fontSize: '19px' }}>{t('check_service_no')}</TableCell>
                                                            <TableCell sx={{ fontWeight: 'bold', p: 0.25, fontSize: '19px' }}>{t('check_service')}</TableCell>
                                                            <TableCell sx={{ fontWeight: 'bold', width: 78, p: 0.25, textAlign: 'right', fontSize: '17px' }}>{t('check_price')}</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {items.map((item, idx) => (
                                                            <TableRow key={item.id || idx}>
                                                                <TableCell sx={{ p: 0.25, fontSize: '19px' }} className="check-service-index">{idx + 1}</TableCell>
                                                                <TableCell>
                                                                    <Typography
                                                                        variant="body2"
                                                                        className="check-service-name"
                                                                        sx={{
                                                                            fontWeight: 700,
                                                                            fontSize: '16px',
                                                                            '@media print': { fontSize: '16px !important' },
                                                                        }}
                                                                    >
                                                                        {getLowCategoryName(item.lowCategoryId) || t('check_unknown_service')}
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell sx={{ textAlign: 'right', p: 0.25, fontSize: '16px' }}>
                                                                    <Box component="span" className="check-service-price">
                                                                        {item.price != null ? item.price.toLocaleString() : '0'}
                                                                    </Box>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                            {items.length >= 1 && (
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, pt: 1, fontWeight: 'bold', fontSize: 'inherit', '@media print': { display: 'flex !important', visibility: 'visible !important' } }}>
                                                    <Typography variant="body2" sx={{ flex: 1, textAlign: 'left', fontWeight: 'bold', fontSize: 'inherit' }}>{t('check_sum')}</Typography>
                                                    <Typography variant="body2" sx={{ width: '90px', textAlign: 'right', fontWeight: 'bold', fontSize: 'inherit' }}>
                                                        {items.reduce((s, i) => s + (Number(i.price) || 0), 0).toLocaleString()}
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    );
                                })()
                            ) : (
                                checkGroups.map((group, index) => {
                                    const items = group.items || [];
                                    const first = items[0];
                                    const startTime = first?.startTime ? new Date(first.startTime) : null;
                                    const visitTime = startTime && !isNaN(startTime)
                                        ? startTime.toLocaleTimeString(checkLocale, { hour: '2-digit', minute: '2-digit' })
                                        : '--:--';
                                    const doctor = doctors.find((doc) => String(doc.id) === String(first?.doctorId));
                                    const roomFromApi = first?.room !== undefined && first?.room !== null ? String(first.room) : null;
                                    const roomText = roomFromApi != null
                                        ? roomFromApi
                                        : (doctor?.room !== null && doctor?.room !== undefined
                                            ? String(doctor.room)
                                            : (doctor?.doctorRoomId ? roomNumberById.get(String(doctor.doctorRoomId)) || String(doctor.doctorRoomId) : '-'));
                                    const doctorShortName = first?.doctorShortName != null && first?.doctorShortName !== ''
                                        ? first.doctorShortName
                                        : getDoctorShortNameForCheck(first?.doctorId);
                                    return (
                                        <Box
                                            key={`${first?.id || first?.lowCategoryId || index}`}
                                            className="check-content"
                                            sx={{
                                                width: '100%',
                                                margin: '0 auto',
                                                fontFamily: 'monospace',
                                                fontSize: '14px',
                                                lineHeight: '1.4',
                                                textAlign: 'center',
                                                pageBreakAfter: index < checkGroups.length - 1 ? 'always' : 'auto',
                                                breakAfter: index < checkGroups.length - 1 ? 'page' : 'auto',
                                                '@media print': {
                                                    maxWidth: '72mm',
                                                    margin: '0 auto',
                                                    fontSize: '16px !important',
                                                    fontWeight: '600',
                                                    lineHeight: '1.3 !important',
                                                    pageBreakAfter: index < checkGroups.length - 1 ? 'always' : 'auto',
                                                    breakAfter: index < checkGroups.length - 1 ? 'page' : 'auto',
                                                    display: 'block !important',
                                                    visibility: 'visible !important',
                                                    textAlign: 'center !important',
                                                    padding: '0 !important',
                                                },
                                            }}
                                        >
                                            <Box sx={{ textAlign: 'center', mb: 2, fontSize: '16px' }}>
                                                {(() => {
                                                    const now = new Date();
                                                    const date = now.toLocaleDateString(checkLocale, { day: '2-digit', month: '2-digit', year: 'numeric' });
                                                    const time = now.toLocaleTimeString(checkLocale, { hour: '2-digit', minute: '2-digit' });
                                                    return `${date}, ${time}`;
                                                })()}
                                            </Box>
                                            <Box sx={{ textAlign: 'center', mb: 2 }}>
                                                <Box component="img" src={logoImage} alt="Hadicha Medical" sx={{ maxWidth: '120px', height: 'auto', '@media print': { maxWidth: '45mm !important', width: '45mm !important', height: 'auto !important' } }} />
                                            </Box>
                                            <Typography variant="h4" sx={{ textAlign: 'center', fontWeight: '900', mb: 1, mt: 1, fontSize: '24px', '@media print': { fontSize: '28px !important', fontWeight: '900 !important' } }}>
                                                {t('booking_order')} - {checkBooking.orderNumber ?? 0}
                                            </Typography>
                                            <Box sx={{ borderTop: '2px dashed #000', mb: 2, width: '100%' }} />
                                            <Box sx={{ mb: 1.5, textAlign: 'left', display: 'inline-block', width: '100%' }}>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_patient')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(checkBooking.patient?.fullName) || getPatientName(checkBooking.patientId, checkBooking)}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_birth_date')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(() => {
                                                    const p = checkBooking.patient || (allPatients && allPatients.find(u => u.id === checkBooking.patientId));
                                                    const dob = p?.birthDate || p?.birth_date || p?.birthdate;
                                                    const normalizedDob = normalizeBirthDate(dob);
                                                    if (!normalizedDob) return '---';
                                                    return normalizedDob.split('-').reverse().join('.');
                                                })()}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>
                                                    {t('phone')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(() => {
                                                        const p = checkBooking.patient || (allPatients && allPatients.find(u => u.id === checkBooking.patientId));
                                                        const phone = p?.phone || p?.phone1 || p?.login || '';
                                                        return phone || '---';
                                                    })()}</Box>
                                                </Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_visit_time')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{visitTime}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_room')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{roomText}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_doctor')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{doctorShortName}</Box></Typography>
                                                <Typography variant="body1" sx={{ mb: 0.2, fontSize: 'inherit' }}>{t('check_registrator')}: <Box component="span" sx={{ fontWeight: 'bold' }}>{(checkBooking.registrar?.fullName) || getRegistrarShortNameForCheck(checkBooking.registrar)}</Box></Typography>
                                            </Box>
                                            <Box sx={{ borderTop: '2px dashed #000', my: 1, display: 'none' }} />
                                            <TableContainer sx={{
                                                border: '0.5px solid #000',
                                                borderRadius: 0,
                                                overflow: 'hidden',
                                            }}>
                                                <Table
                                                    size="small"
                                                    sx={{
                                                        borderCollapse: 'collapse',
                                                        '& th, & td': {
                                                            border: '0.5px solid #000',
                                                        },
                                                    }}
                                                >
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell sx={{ fontWeight: 'bold', width: 26, p: 0.25, fontSize: '19px' }}>{t('check_service_no')}</TableCell>
                                                            <TableCell sx={{ fontWeight: 'bold', p: 0.25, fontSize: '19px' }}>{t('check_service')}</TableCell>
                                                            <TableCell sx={{ fontWeight: 'bold', width: 78, p: 0.25, textAlign: 'right', fontSize: '17px' }}>{t('check_price')}</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {items.map((item, idx) => (
                                                            <TableRow key={item.id || idx}>
                                                                <TableCell sx={{ p: 0.25, fontSize: '19px' }} className="check-service-index">{idx + 1}</TableCell>
                                                                <TableCell>
                                                                    <Typography
                                                                        variant="body2"
                                                                        className="check-service-name"
                                                                        sx={{
                                                                            fontWeight: 700,
                                                                            fontSize: '16px',
                                                                            '@media print': { fontSize: '16px !important' },
                                                                        }}
                                                                    >
                                                                        {getLowCategoryName(item.lowCategoryId) || t('check_unknown_service')}
                                                                    </Typography>
                                                                </TableCell>
                                                                <TableCell sx={{ textAlign: 'right', p: 0.25, fontSize: '16px' }}>
                                                                    <Box component="span" className="check-service-price">
                                                                        {item.price ? item.price.toLocaleString() : '0'}
                                                                    </Box>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Box>
                                    );
                                })
                            )}
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{
                    p: 3,
                    pt: 2,
                    flexShrink: 0,
                    gap: 2,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button
                        onClick={handleCheckDialogClose}
                        variant="outlined"
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 3,
                            borderColor: isDark ? 'rgba(255, 255, 255, 0.3)' : 'grey.300',
                            color: 'text.primary',
                            '&:hover': {
                                borderColor: isDark ? 'rgba(255, 255, 255, 0.5)' : 'grey.400',
                                bgcolor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'grey.50'
                            }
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
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                            },
                        }}
                    >
                        {t('check_print')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Bemor tarixi modal (yakunlangan/to'langan qabullar) */}
            <Dialog
                open={patientHistoryModalOpen}
                onClose={() => setPatientHistoryModalOpen(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    sx: {
                        borderRadius: '16px',
                        boxShadow: isDark ? '0px 8px 32px rgba(0, 0, 0, 0.5)' : `0px 8px 32px ${hexToRgba(theme.colors.primary, 0.15)}`,
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        maxWidth: 1050,
                    }
                }}
            >
                <DialogTitle sx={{
                    background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                    color: 'white',
                    borderRadius: '16px 16px 0 0',
                }}>
                    {patientHistoryData.patientName} – {t('patient_history_services_shown')}
                </DialogTitle>
                <DialogContent sx={{ pt: 2, pb: 1 }}>
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: '12px', mt: 2 }}>
                        <Table size="small" sx={{ borderCollapse: 'collapse', '& td, & th': { border: '1px solid', borderColor: 'divider' } }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700 }}>{t('patient_history_col_no')}</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{t('patient_history_col_doctor')}</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{t('patient_history_col_created')}</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{t('patient_history_col_visit_time')}</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{t('patient_history_col_service')}</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }} align="right">{t('patient_history_col_price')}</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>{t('patient_history_col_book_type')}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {(() => {
                                    const allRows = patientHistoryData.rows || [];
                                    const from = patientHistoryPage * patientHistoryRowsPerPage;
                                    const to = from + patientHistoryRowsPerPage;
                                    const paginatedRows = allRows.slice(from, to);
                                    return paginatedRows.map((row) => (
                                        <TableRow key={`${row.rowNum}-${row.startTime}-${row.serviceNameUz || row.serviceNameRu}`}>
                                            <TableCell>{row.rowNum}</TableCell>
                                            <TableCell>{row.doctorFio || '—'}</TableCell>
                                            <TableCell>{row.createdAt ? formatDateDdMmYyyyHhMm(row.createdAt) : '—'}</TableCell>
                                            <TableCell>{row.startTime ? formatDateDdMmYyyyHhMm(row.startTime) : '—'}</TableCell>
                                            <TableCell>{i18n.language === 'ru' ? (row.serviceNameRu || row.serviceNameUz || '—') : (row.serviceNameUz || row.serviceNameRu || '—')}</TableCell>
                                            <TableCell align="right">{(row.servicePrice != null ? row.servicePrice : 0).toLocaleString()}</TableCell>
                                            <TableCell>{row.bookType === 'TG' ? (t('booking_type_online') || 'Online') : (t('booking_type_live') || 'Jonli')}</TableCell>
                                        </TableRow>
                                    ));
                                })()}
                            </TableBody>
                        </Table>
                        <TablePagination
                            component="div"
                            count={patientHistoryData.rows?.length || 0}
                            page={patientHistoryPage}
                            onPageChange={(_, newPage) => setPatientHistoryPage(newPage)}
                            rowsPerPage={patientHistoryRowsPerPage}
                            onRowsPerPageChange={(e) => {
                                setPatientHistoryRowsPerPage(parseInt(e.target.value, 10));
                                setPatientHistoryPage(0);
                            }}
                            rowsPerPageOptions={[5, 10, 25, 50, 100]}
                            labelRowsPerPage={t('rows_per_page') || 'Rows per page'}
                            labelDisplayedRows={({ count }) => `${t('total') || 'Итого'}: ${count !== -1 ? count : '…'}`}
                            sx={{
                                borderTop: '1px solid',
                                borderColor: 'divider',
                                backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'grey.100',
                                borderRadius: '0 0 12px 12px',
                                minHeight: 48,
                                '& .MuiTablePagination-toolbar': {
                                    minHeight: 48,
                                    paddingLeft: 2,
                                    paddingRight: 2,
                                },
                                '& .MuiTablePagination-selectLabel': {
                                    color: 'text.secondary',
                                    fontWeight: 500,
                                },
                                '& .MuiTablePagination-displayedRows': {
                                    color: 'text.secondary',
                                    fontWeight: 500,
                                },
                                '& .MuiTablePagination-select': {
                                    borderRadius: '8px',
                                    backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'grey.200',
                                    paddingTop: 0.75,
                                    paddingBottom: 0.75,
                                },
                                '& .MuiIconButton-root': {
                                    borderRadius: '8px',
                                    '&.Mui-selected': {
                                        backgroundColor: theme.colors.primary,
                                        color: 'white',
                                        '&:hover': { backgroundColor: theme.colors.primaryDark },
                                    },
                                },
                            }}
                        />
                    </TableContainer>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setPatientHistoryModalOpen(false)} variant="outlined">
                        {t('close')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Edit Order Number Dialog */}
            <Dialog
                open={editOrderDialogOpen}
                onClose={() => setEditOrderDialogOpen(false)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>Navbat raqamini o'zgartirish</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label="Navbat raqami"
                            type="number"
                            value={newOrderNumber}
                            onChange={(e) => setNewOrderNumber(e.target.value)}
                            size="small"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setEditOrderDialogOpen(false)}>Bekor qilish</Button>
                    <Button onClick={handleSaveOrderNumber} variant="contained">Saqlash</Button>
                </DialogActions>
            </Dialog>

            {/* Print Styles - Receipt Format (80mm thermal printer) */}
            <style>{`
                @media print {
                    @page {
                        margin: 0;
                        size: auto;
                    }
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    body * {
                        visibility: hidden;
                    }
                    .MuiDialog-root {
                        position: absolute !important;
                        top: 0 !important;
                        left: 0 !important;
                        width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        z-index: 999999 !important;
                        background: white !important;
                        visibility: visible !important;
                        display: block !important;
                    }
                    .MuiDialog-container {
                        position: static !important;
                        display: block !important;
                        height: auto !important;
                        width: 100% !important;
                        overflow: visible !important;
                        visibility: visible !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .MuiBackdrop-root {
                        display: none !important;
                        visibility: hidden !important;
                    }
                    .MuiDialog-paper {
                        position: static !important;
                        box-shadow: none !important;
                        margin: 0 !important;
                        max-width: none !important;
                        width: 80mm !important;
                        min-width: 80mm !important;
                        height: auto !important;
                        max-height: none !important;
                        border: none !important;
                        background: white !important;
                        visibility: visible !important;
                        display: block !important;
                        transform: none !important;
                        padding: 0 !important;
                        overflow: visible !important;
                    }
                    .MuiDialogTitle-root,
                    .MuiDialogActions-root {
                        display: none !important;
                        visibility: hidden !important;
                    }
                    .MuiDialogContent-root {
                        padding: 0 !important;
                        overflow: visible !important;
                        height: auto !important;
                        max-height: none !important;
                        visibility: visible !important;
                        display: block !important;
                        width: 100% !important;
                        max-width: 100% !important;
                    }
                    .check-content {
                        position: relative !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 !important;
                        padding: 2mm !important;
                        visibility: visible !important;
                        display: block !important;
                        page-break-after: always !important;
                        break-after: page !important;
                        page-break-inside: avoid !important;
                    }
                    .check-content:last-child {
                        page-break-after: auto !important;
                        break-after: auto !important;
                    }
                    /* Lab (TOP_CATEGORY_ID=2): bitta check, Xprinter XP-80T da har bir xizmat alohida sahifa boР В Р вЂ Р В РІР‚С™Р вЂ™Р’Вlib ketmasligi */
                    .check-content-lab,
                    .check-content.check-content-lab {
                        page-break-after: auto !important;
                        break-after: auto !important;
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    .check-content-lab *,
                    .check-content.check-content-lab * {
                        page-break-after: avoid !important;
                        page-break-before: avoid !important;
                        break-after: avoid !important;
                        break-before: avoid !important;
                    }
                    .check-content * {
                        visibility: visible !important;
                        color: black !important;
                        background: white !important;
                    }
                    .check-content .MuiBox-root,
                    .check-content .MuiTypography-root {
                        visibility: visible !important;
                        font-size: inherit !important;
                    }
                    .check-content .MuiBox-root[style*="display: flex"] {
                        display: flex !important;
                    }
                    .check-content img {
                        max-width: 45mm !important;
                        width: 45mm !important;
                        height: auto !important;
                    }
                    .check-content .MuiTypography-h6 {
                        font-size: 18px !important;
                        font-weight: bold !important;
                    }
                    .check-content .MuiTypography-body2 {
                        font-size: 12px !important;
                    }
                    .check-content .MuiBox-root[style*="fontSize"] {
                        font-size: 12px !important;
                    }
                    .check-content .check-service-name {
                        font-size: 16px !important;
                        font-weight: 700 !important;
                    }
                    .check-content .check-service-price {
                        font-size: 16px !important;
                        font-weight: 600 !important;
                    }
                    .check-content .check-service-index {
                        font-size: 16px !important;
                        font-weight: 600 !important;
                    }
                }
                }
            `}</style>

            <Dialog
                open={clickCheckPreviewOpen}
                onClose={() => setClickCheckPreviewOpen(false)}
                maxWidth="md"
                fullWidth
            >
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {t('click_check_file_label')}
                    <IconButton onClick={() => setClickCheckPreviewOpen(false)}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                    {clickCheckPreviewUrl && (
                        <Box
                            component="img"
                            src={clickCheckPreviewUrl}
                            alt="Click check preview"
                            sx={{ maxWidth: '100%', maxHeight: '75vh', objectFit: 'contain' }}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
            <Dialog
                open={editPatientModalOpen}
                onClose={() => setEditPatientModalOpen(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: { borderRadius: '20px', p: 1 }
                }}
            >
                <DialogTitle sx={{ fontWeight: 600, fontSize: '1.25rem', pb: 1, color: '#333' }}>
                    Bemorni o'zgartirish
                </DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        <Grid item xs={12} sm={12}>
                            <Autocomplete
                                freeSolo
                                options={allPatients}
                                loading={loadingPatients}
                                getOptionLabel={(option) => {
                                    if (typeof option === 'string') return option;
                                    const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || option.login || '';
                                    return name;
                                }}
                                filterOptions={(options, params) => {
                                    const { inputValue } = params;
                                    const searchTerm = (inputValue || '').toLowerCase().trim();
                                    if (!searchTerm) return options;
                                    return options.filter(option => {
                                        const phone = (option.phone || option.phone1 || option.login || '').toLowerCase();
                                        const fullName = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ').toLowerCase();
                                        return phone.includes(searchTerm) || fullName.includes(searchTerm);
                                    });
                                }}
                                value={editPatientData.patientId ? allPatients.find(p => p.id === editPatientData.patientId || String(p.id) === String(editPatientData.patientId)) : editPatientSearchValue}
                                inputValue={editPatientSearchValue}
                                onInputChange={(event, newInputValue, reason) => {
                                    setEditPatientSearchValue(newInputValue);
                                    if (reason !== 'reset') {
                                        const parts = newInputValue.split(' ');
                                        setEditPatientData(prev => ({
                                            ...prev,
                                            patientId: '',
                                            lastname: parts[0] || '',
                                            firstname: parts[1] || '',
                                            middlename: parts[2] || ''
                                        }));
                                    }
                                }}
                                onChange={(event, newValue) => {
                                    if (newValue && typeof newValue === 'object' && newValue.id) {
                                        let pPhone = newValue.phone || newValue.phone1 || newValue.login || '';
                                        if (pPhone && !pPhone.startsWith('+')) pPhone = '+' + pPhone;

                                        let pGender = newValue.gender || 'Ayol';
                                        if (pGender.toLowerCase() === 'erkak' || pGender.toLowerCase() === 'mujskoy' || pGender.toLowerCase() === 'mujskoy jins') pGender = 'Erkak';
                                        else if (pGender.toLowerCase() === 'ayol' || pGender.toLowerCase() === 'jenskiy' || pGender.toLowerCase() === 'jenskiy jins') pGender = 'Ayol';

                                        let pBirthDate = newValue.birthDate || newValue.birth_date || '';
                                        if (pBirthDate && pBirthDate.includes('-')) {
                                            const parts = pBirthDate.split('-');
                                            if (parts[0].length === 4) pBirthDate = `${parts[2]}.${parts[1]}.${parts[0]}`;
                                            else pBirthDate = pBirthDate.replace(/-/g, '.');
                                        }

                                        const name = [newValue.lastname, newValue.firstname, newValue.middlename].filter(Boolean).join(' ');
                                        setEditPatientData(prev => ({
                                            ...prev,
                                            patientId: newValue.id,
                                            lastname: newValue.lastname || '',
                                            firstname: newValue.firstname || '',
                                            middlename: newValue.middlename || '',
                                            phone: pPhone,
                                            gender: pGender,
                                            birthDate: pBirthDate
                                        }));
                                        setEditPatientSearchValue(name);
                                    } else if (typeof newValue === 'string') {
                                        const parts = newValue.split(' ');
                                        setEditPatientData(prev => ({
                                            ...prev,
                                            patientId: '',
                                            lastname: parts[0] || '',
                                            firstname: parts[1] || '',
                                            middlename: parts[2] || ''
                                        }));
                                        setEditPatientSearchValue(newValue);
                                    } else {
                                        setEditPatientData(prev => ({
                                            ...prev,
                                            patientId: '',
                                            lastname: '',
                                            firstname: '',
                                            middlename: '',
                                            phone: '',
                                            gender: 'Ayol',
                                            birthDate: ''
                                        }));
                                        setEditPatientSearchValue('');
                                    }
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Bemor F.I.Sh. *"
                                        fullWidth
                                        variant="outlined"
                                        InputProps={{ ...params.InputProps, sx: { borderRadius: '12px', bgcolor: '#F4F6F8' } }}
                                        helperText="Bemor ismini qidiring yoki yangisini kiriting"
                                    />
                                )}
                                renderOption={(props, option) => {
                                    const name = [option.lastname, option.firstname, option.middlename].filter(Boolean).join(' ') || option.login || '';
                                    const phone = option.phone || option.phone1 || option.login || '';
                                    return (
                                        <li {...props} key={option.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '8px 16px' }}>
                                            <Typography variant="body1" sx={{ fontWeight: 600 }}>{name}</Typography>
                                            {phone && (
                                                <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                                                    {phone}
                                                </Typography>
                                            )}
                                        </li>
                                    );
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Telefon raqami"
                                fullWidth
                                variant="outlined"
                                value={editPatientData.phone}
                                onChange={(e) => setEditPatientData({ ...editPatientData, phone: e.target.value })}
                                InputProps={{ sx: { borderRadius: '12px', bgcolor: '#F4F6F8' } }}
                                placeholder="+998"
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <FormControl fullWidth variant="outlined">
                                <InputLabel>Jinsi</InputLabel>
                                <Select
                                    value={editPatientData.gender}
                                    onChange={(e) => setEditPatientData({ ...editPatientData, gender: e.target.value })}
                                    label="Jinsi"
                                    sx={{ borderRadius: '12px', bgcolor: '#F4F6F8' }}
                                >
                                    <MenuItem value="Erkak">Erkak</MenuItem>
                                    <MenuItem value="Ayol">Ayol</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                label="Tug'ilgan sana"
                                fullWidth
                                variant="outlined"
                                value={editPatientData.birthDate}
                                onChange={(e) => setEditPatientData({ ...editPatientData, birthDate: e.target.value })}
                                InputProps={{ sx: { borderRadius: '12px', bgcolor: '#F4F6F8' } }}
                                placeholder="dd.mm.yyyy"
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 2, pt: 0, mt: 2 }}>
                    <Button
                        onClick={() => setEditPatientModalOpen(false)}
                        color="inherit"
                        sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3 }}
                    >
                        Bekor qilish
                    </Button>
                    <Button
                        onClick={handleEditPatientSave}
                        disabled={editPatientLoading}
                        variant="contained"
                        color="primary"
                        sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 4, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                    >
                        {editPatientLoading ? <CircularProgress size={24} color="inherit" /> : "Saqlash"}
                    </Button>
                </DialogActions>
            </Dialog>
            {/* History Modal */}
            <BookingHistoryModal
                open={historyModalOpen}
                onClose={() => setHistoryModalOpen(false)}
                bookingId={historyBookingId}
                patientName={historyPatientName}
                doctors={doctors}
            />
            <DoctorScheduleBoard
                open={scheduleBoardOpen}
                onClose={() => setScheduleBoardOpen(false)}
                doctors={doctors}
                loading={loading}
            />
        </>
    );
}








