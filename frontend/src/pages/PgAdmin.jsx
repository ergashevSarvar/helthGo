import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Tabs,
    Tab,
    Typography,
    TextField,
    Button,
    IconButton,
    Snackbar,
    Alert
} from '@mui/material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { useTranslation } from 'react-i18next';
import { Search as SearchIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import api from '../api/axios';

function TabPanel(props) {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

const PgAdmin = () => {
    const { t } = useTranslation();
    const [tabValue, setTabValue] = useState(0);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Initialize dates to today on mount
    useEffect(() => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const todayStr = `${yyyy}-${mm}-${dd}`;
        setDateFrom(todayStr);
        setDateTo(todayStr);
    }, []);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const requestBody = {
                dateFrom: dateFrom || null,
                dateTo: dateTo || null
            };

            const response = await api.post('/api/booking/getRaw', requestBody);
            if (response.data && response.data.resultCode === 0) {
                // Ensure each row has an id for DataGrid
                const data = response.data.data.map(item => ({
                    ...item,
                    id: item.id || item.bookingId, // Fallback if id is missing
                    // Use raw data, do not flatten objects
                }));
                setBookings(data);
            } else {
                showSnackbar('Error fetching bookings: ' + response.data.resultNote, 'error');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            showSnackbar('Error fetching bookings', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (dateFrom && dateTo && tabValue === 0) {
            fetchBookings();
        }
    }, [dateFrom, dateTo, tabValue]);

    const handleProcessRowUpdate = async (newRow, oldRow) => {
        try {
            const payload = { ...newRow };

            // Ensure numeric fields are numbers
            if (payload.status) payload.status = Number(payload.status);
            if (payload.statusPayment) payload.statusPayment = Number(payload.statusPayment);
            if (payload.price) payload.price = Number(payload.price);
            if (payload.priceCash) payload.priceCash = Number(payload.priceCash);
            if (payload.priceCard) payload.priceCard = Number(payload.priceCard);
            if (payload.priceElectron) payload.priceElectron = Number(payload.priceElectron);
            if (payload.orderNumber) payload.orderNumber = Number(payload.orderNumber);
            if (payload.alarm1) payload.alarm1 = Number(payload.alarm1);
            if (payload.alarm3) payload.alarm3 = Number(payload.alarm3);
            if (payload.isDeleted) payload.isDeleted = Number(payload.isDeleted);


            const response = await api.post('/api/booking/save', payload);

            if (response.data && response.data.success) {
                showSnackbar('Update successful', 'success');
                return newRow;
            } else {
                showSnackbar('Update failed: ' + response.data.message, 'error');
                return oldRow; // Revert change
            }
        } catch (error) {
            console.error('Update error:', error);
            showSnackbar('Update failed', 'error');
            return oldRow;
        }
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    // Define columns exact match to Booking.java
    const columns = [
        { field: 'id', headerName: 'id', width: 200, editable: false },
        { field: 'patientId', headerName: 'patient_id', width: 200, editable: true },
        { field: 'doctorId', headerName: 'doctor_id', width: 200, editable: true },
        { field: 'topCategoryId', headerName: 'top_category_id', width: 130, type: 'number', editable: true },
        { field: 'categoryId', headerName: 'category_id', width: 130, type: 'number', editable: true },
        { field: 'lowCategoryId', headerName: 'low_category_id', width: 130, type: 'number', editable: true },
        { field: 'status', headerName: 'status', width: 100, type: 'number', editable: true },
        { field: 'statusPayment', headerName: 'status_payment', width: 120, type: 'number', editable: true },
        { field: 'paymentType', headerName: 'payment_type', width: 120, editable: true },
        { field: 'paymmentType', headerName: 'paymment_type', width: 120, editable: true },
        { field: 'price', headerName: 'price', width: 100, type: 'number', editable: true },
        { field: 'priceCash', headerName: 'price_cash', width: 100, type: 'number', editable: true },
        { field: 'priceCard', headerName: 'price_card', width: 100, type: 'number', editable: true },
        { field: 'priceElectron', headerName: 'price_electron', width: 100, type: 'number', editable: true },
        { field: 'description', headerName: 'description', width: 200, editable: true },
        { field: 'notes', headerName: 'notes', width: 200, editable: true },
        { field: 'bookingTime', headerName: 'booking_time', width: 160, editable: false },
        { field: 'startTime', headerName: 'start_time', width: 160, editable: false },
        { field: 'finishedTime', headerName: 'finished_time', width: 160, editable: false },
        { field: 'realFinishedTime', headerName: 'real_finished_time', width: 160, editable: false },
        { field: 'arrivedTime', headerName: 'arrived_time', width: 160, editable: false },
        { field: 'insTime', headerName: 'ins_time', width: 160, editable: false },
        { field: 'updTime', headerName: 'upd_time', width: 160, editable: false },
        { field: 'insUser', headerName: 'ins_user', width: 150, editable: false },
        { field: 'updUser', headerName: 'upd_user', width: 150, editable: false },
        { field: 'isDeleted', headerName: 'is_deleted', width: 100, type: 'number', editable: true },
        { field: 'orderNumber', headerName: 'order_number', width: 100, type: 'number', editable: true },
        { field: 'unicod', headerName: 'unicod', width: 120, editable: true },
        { field: 'bookType', headerName: 'book_type', width: 100, editable: true },
        { field: 'partnerId', headerName: 'partner_id', width: 200, editable: true },
        { field: 'alarm1', headerName: 'alarm1', width: 100, type: 'number', editable: true },
        { field: 'alarm3', headerName: 'alarm3', width: 100, type: 'number', editable: true },
    ];

    return (
        <Box sx={{ width: '100%', height: 'calc(100vh - 100px)', overflow: 'hidden', p: 2 }}>
            <Paper sx={{ width: '100%', mb: 2, p: 2 }}>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold' }}>
                    PgAdmin Dashboard (Super User)
                </Typography>

                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs value={tabValue} onChange={handleTabChange} aria-label="pgadmin tabs">
                        <Tab label="Bookings" />
                    </Tabs>
                </Box>
            </Paper>

            <TabPanel value={tabValue} index={0} style={{ height: 'calc(100% - 140px)' }}>
                <Box sx={{ mb: 2, display: 'flex', gap: 2, alignItems: 'center' }}>
                    <TextField
                        label="From (insTime)"
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        size="small"
                        InputLabelProps={{ shrink: true }}
                    />
                    <TextField
                        label="To (insTime)"
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        size="small"
                        InputLabelProps={{ shrink: true }}
                    />
                    <Button
                        variant="contained"
                        startIcon={<RefreshIcon />}
                        onClick={fetchBookings}
                    >
                        Refresh Data
                    </Button>
                </Box>

                <Paper sx={{ height: '100%', width: '100%' }}>
                    <DataGrid
                        rows={bookings}
                        columns={columns}
                        loading={loading}
                        processRowUpdate={handleProcessRowUpdate}
                        onProcessRowUpdateError={(error) => console.error(error)}
                        slots={{ toolbar: GridToolbar }}
                        initialState={{
                            pagination: {
                                paginationModel: { pageSize: 25, page: 0 },
                            },
                        }}
                        pageSizeOptions={[25, 50, 100]}
                        checkboxSelection
                        disableRowSelectionOnClick
                    />
                </Paper>
            </TabPanel>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default PgAdmin;
