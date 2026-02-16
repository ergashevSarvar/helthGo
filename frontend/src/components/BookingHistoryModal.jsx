import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';

const BookingHistoryModal = ({ open, onClose, bookingId, patientName, doctors = [] }) => {
    const { t } = useTranslation();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && bookingId) {
            fetchHistory();
        }
    }, [open, bookingId]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/api/booking/history/${bookingId}`);
            if (response.data.resultCode === 0) {
                setHistory(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
        }
    };

    const getActionLabel = (actionType) => {
        switch (actionType) {
            case 'CREATE': return t('action_create') || 'Yaratildi';
            case 'UPDATE': return t('action_update') || 'Tahrirlandi';
            case 'DELETE': return t('action_delete') || 'O\'chirildi';
            case 'RESTORE': return t('action_restore') || 'Tiklandi';
            case 'REISSUE': return t('action_reissue') || 'Qayta yaratildi';
            default: return actionType;
        }
    };

    const getActionColor = (actionType) => {
        switch (actionType) {
            case 'CREATE': return 'success';
            case 'UPDATE': return 'info';
            case 'DELETE': return 'error';
            case 'RESTORE': return 'warning';
            case 'REISSUE': return 'primary';
            default: return 'default';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const translateValue = (field, value) => {
        if (!value || value === '-') return value;

        // Check if field is related to payment type
        if (field === 'To\'lov turi' || field === 'paymentType') {
            const lowerVal = value.toLowerCase();
            if (lowerVal === 'cash') return t('payment_method_cash') || 'Naqd';
            if (lowerVal === 'card') return t('payment_method_card') || 'Terminal';
            if (lowerVal === 'electron') return t('payment_method_electronic') || 'Payme';
            if (lowerVal === 'click') return t('payment_method_click') || 'Click';
            if (lowerVal === 'mixed') return t('payment_method_mixed') || 'Aralash';
        }

        // Check if field is related to Doctor
        if (field === 'Shifokor' || field === 'Doctor' || field === 'doctorId' || field === 'doctor_id') {
            const doctor = doctors.find(d => d.id === value || String(d.id) === String(value));
            if (doctor) {
                return [doctor.lastname, doctor.firstname, doctor.middlename].filter(Boolean).join(' ');
            }
        }

        return value;
    };

    const processHistoryToRows = () => {
        const rows = [];
        history.forEach((item) => {
            const date = formatDate(item.createdAt);
            const user = item.userFullName || item.createdBy || 'Tizim';
            const action = getActionLabel(item.actionType);
            const actionColor = getActionColor(item.actionType);

            let fields = [];
            let oldValues = [];
            let newValues = [];

            if (item.description && item.description.includes('; ')) {
                fields = item.description.split('; ');
            } else if (item.description) {
                fields = [item.description];
            }

            if (item.oldValue) oldValues = item.oldValue.split('|||');
            if (item.newValue) newValues = item.newValue.split('|||');

            // If we have field details, create a row for each field
            if (fields.length > 0 && (oldValues.length > 0 || newValues.length > 0)) {
                fields.forEach((field, index) => {
                    rows.push({
                        uniqueId: `${item.id}_${index}`,
                        originalId: item.id,
                        date: date,
                        user: user,
                        action: action,
                        actionColor: actionColor,
                        field: field,
                        oldValue: translateValue(field, oldValues[index] || '-'),
                        newValue: translateValue(field, newValues[index] || '-')
                    });
                });
            } else {
                // Fallback for events without specific detailed changes (like just "Created" or status changes without logs)
                rows.push({
                    uniqueId: item.id,
                    originalId: item.id,
                    date: date,
                    user: user,
                    action: action,
                    actionColor: actionColor,
                    field: item.description || '-',
                    oldValue: '-',
                    newValue: '-'
                });
            }
        });
        return rows;
    };

    const rows = processHistoryToRows();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xl"
            fullWidth
            PaperProps={{
                sx: { minHeight: '50vh' }
            }}
        >
            <DialogTitle>
                {patientName ? `${t('patient') || 'Bemor'}: ${patientName}` : (t('booking_history') || 'Bron tarixi')}
            </DialogTitle>
            <DialogContent dividers>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                        <CircularProgress />
                    </Box>
                ) : rows.length === 0 ? (
                    <Typography align="center" color="textSecondary">
                        {t('no_history') || 'Tarix mavjud emas'}
                    </Typography>
                ) : (
                    <TableContainer component={Paper} variant="outlined">
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>№</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{t('date') || 'Sana'}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{t('user') || 'Foydalanuvchi'}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{t('action') || 'Harakat'}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{t('field') || 'Maydon'}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{t('old_value') || 'Eski qiymat'}</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>{t('new_value') || 'Yangi qiymat'}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((row, index) => (
                                    <TableRow key={row.uniqueId} hover>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell>{row.date}</TableCell>
                                        <TableCell>{row.user}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={row.action}
                                                color={row.actionColor}
                                                size="small"
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>{row.field}</TableCell>
                                        <TableCell sx={{ color: 'error.main', maxWidth: 300, wordBreak: 'break-word' }}>
                                            {row.oldValue}
                                        </TableCell>
                                        <TableCell sx={{ color: 'success.main', maxWidth: 300, wordBreak: 'break-word' }}>
                                            {row.newValue}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} color="primary">
                    {t('close') || 'Yopish'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default BookingHistoryModal;
