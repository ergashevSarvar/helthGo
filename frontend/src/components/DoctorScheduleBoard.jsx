import React, { useState, useEffect } from 'react';
import {
    Box,
    Dialog,
    AppBar,
    Toolbar,
    IconButton,
    Typography,
    Slide,
    Avatar,
    TextField,
    InputAdornment,
    Paper,
    Grid,
    CircularProgress,
    Chip
} from '@mui/material';
import {
    Close as CloseIcon,
    Search as SearchIcon,
    Event as EventIcon,
    WorkOutline as WorkIcon,
    LocalHospital as HospitalIcon,
    AccessTime as AccessTimeIcon,
    Telegram as TelegramIcon,
    DesktopWindows as DesktopIcon,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTheme } from '@mui/material/styles'; // Use MUI's useTheme for palette mode

const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="up" ref={ref} {...props} />;
});

const DoctorScheduleBoard = ({ open, onClose }) => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [doctorTypes, setDoctorTypes] = useState([]);
    const [weekDays, setWeekDays] = useState([]);
    const [selectedDoctorId, setSelectedDoctorId] = useState(null);
    const [bookings, setBookings] = useState([]);
    const [bookingLoading, setBookingLoading] = useState(false);
    const muiTheme = useTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const [searchTerm, setSearchTerm] = useState('');
    const [bookingCounts, setBookingCounts] = useState({});
    const [expandedBookings, setExpandedBookings] = useState(new Set());
    const [doctorWH, setDoctorWH] = useState(null);

    const toggleBookingExpansion = (e, bookingId) => {
        e.stopPropagation();
        setExpandedBookings(prev => {
            const next = new Set(prev);
            if (next.has(bookingId)) {
                next.delete(bookingId);
            } else {
                next.add(bookingId);
            }
            return next;
        });
    };

    const fetchBookingCounts = async () => {
        try {
            const response = await api.get('/api/booking/getFutureCounts');
            if (response.data.resultCode === 0) {
                setBookingCounts(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching booking counts:', error);
        }
    };

    useEffect(() => {
        if (open) {
            fetchBookingCounts();
            const interval = setInterval(fetchBookingCounts, 60000);
            return () => clearInterval(interval);
        }
    }, [open]);

    // Fetch doctor types on mount to map speciality IDs
    useEffect(() => {
        const fetchDoctorTypes = async () => {
            try {
                const response = await api.post('/api/doctortype/all', {});
                if (response.data.resultCode === 0) {
                    setDoctorTypes(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching doctor types:', error);
            }
        };
        fetchDoctorTypes();
    }, []);

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const response = await api.post('/api/doctor/all', {});
            if (response.data.resultCode === 0) {
                const docs = response.data.data;
                // Filter only doctors (exclude nurses as requested)
                const filteredDocs = docs.filter(doc =>
                    doc.userType === 'doctor'
                );
                setDoctors(filteredDocs);

                // Select first doctor by default if none selected
                if (filteredDocs.length > 0 && !selectedDoctorId) {
                    setSelectedDoctorId(filteredDocs[0].id);
                }
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
            toast.error(t('error_loading_doctors'));
        } finally {
            setLoading(false);
        }
    };

    const fetchBookings = async () => {
        if (!selectedDoctorId || weekDays.length === 0) return;

        setBookingLoading(true);
        try {
            const startDate = safeDateToISOString(weekDays[0].fullDate, 'date');
            const endDate = safeDateToISOString(weekDays[6].fullDate, 'date');

            const response = await api.post('/api/booking/getAllByDoctorId', {
                doctorId: selectedDoctorId,
                dateFrom: startDate,
                dateTo: endDate
            });

            if (response.data.resultCode === 0) {
                const allBookings = response.data.data || [];
                console.log('[DoctorScheduleBoard] Fetched bookings:', allBookings.length);

                // Filter out past bookings based on current time
                const now = new Date();
                const futureBookings = allBookings.filter(b => {
                    if (!b.startTime) return false;
                    const startTime = new Date(b.startTime);
                    console.log(`[Booking] ID: ${b.id}, StartTime: ${b.startTime}, Parsed: ${startTime}, Now: ${now}, IsFuture: ${startTime > now}`);
                    return startTime > now;
                });
                console.log('[DoctorScheduleBoard] Future bookings:', futureBookings.length);
                // For debugging: showing ALL bookings temporarily to see if logic is the issue
                setBookings(allBookings);
            } else {
                setBookings([]);
            }
        } catch (error) {
            console.error('Error fetching bookings:', error);
            toast.error(t('error_loading_bookings'));
        } finally {
            setBookingLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    useEffect(() => {
        if (selectedDoctorId && weekDays.length > 0) {
            fetchBookings();

            // Fetch doctor working hours
            const fetchDoctorWH = async () => {
                try {
                    const response = await api.post('/api/wh/getByUserId', { userId: selectedDoctorId });
                    if (response.data.resultCode === 0) {
                        setDoctorWH(response.data.data);
                    } else {
                        setDoctorWH(null);
                    }
                } catch (error) {
                    console.error('Error fetching doctor working hours:', error);
                    setDoctorWH(null);
                }
            };
            fetchDoctorWH();
        }
    }, [selectedDoctorId, weekDays]);

    // Helper to format date safely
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
        return date.toISOString();
    };

    // Helper to generate random pastel color
    const getRandomPastelColor = (id) => {
        const hue = (parseInt(id.slice(-4), 16) || 0) % 360;
        return `hsl(${hue}, 70%, 85%)`; // Pastel color
    };

    const getDoctorTypeName = (specialityId) => {
        if (!specialityId) return t('specialist_default', 'Specialist');

        const type = doctorTypes.find(dt => String(dt.id) === String(specialityId));
        if (type) {
            return i18n.language === 'ru' ? (type.nameRu || type.nameUz) : (type.nameUz || type.nameRu);
        }
        return t('specialist_default', 'Specialist');
    };

    // Helper function to get photo URL (same as Doctors.jsx)
    const getPhotoUrl = (photoPath) => {
        if (!photoPath) return null;

        // If it's already a data URL (base64), return as is
        if (photoPath.startsWith('data:image/')) {
            return photoPath;
        }

        // If it's already a full URL, return as is
        if (photoPath.startsWith('http://') || photoPath.startsWith('https://')) {
            return photoPath;
        }

        // If it's a file path, construct the URL to static/photos directory
        if (photoPath && photoPath.trim() !== '') {
            // Remove any leading slashes and construct the full URL
            const cleanPath = photoPath.replace(/^\/+/, '');
            const baseUrl = window.location.origin;
            return `${baseUrl}/photos/${cleanPath}`;
        }

        return null;
    };


    useEffect(() => {
        // Generate dynamic week days starting from CURRENT WEEK'S MONDAY
        const days = [];
        const today = new Date();

        // Calculate Monday of the current week
        const dayOfWeek = today.getDay(); // 0-6 (Sun-Sat)
        // Distance to Monday: if today is Mon(1), dist=0. If Sun(0), dist=6.
        const diff = (dayOfWeek + 6) % 7;
        const monday = new Date(today);
        monday.setDate(today.getDate() - diff);

        // Get helper arrays from i18n
        const dayNames = t('days', { returnObjects: true });
        const monthNames = t('months', { returnObjects: true });

        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);

            // Manual formatting: "Thursday, 07 October"
            // If arrays are missing (e.g. English fallback issues), use default safely
            const dayName = Array.isArray(dayNames) ? dayNames[d.getDay()] : d.toLocaleDateString(i18n.language, { weekday: 'long' });
            const monthName = Array.isArray(monthNames) ? monthNames[d.getMonth()] : d.toLocaleDateString(i18n.language, { month: 'long' });
            const dayNum = String(d.getDate()).padStart(2, '0');

            // Construct full string
            const formattedDayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
            const dateStr = `${dayNum} ${monthName}`;

            days.push({ day: formattedDayName, date: dateStr, fullDate: d });
        }
        setWeekDays(days);
    }, [i18n.language, t]);

    const filteredDoctors = doctors.filter(doc => {
        const fullName = `${doc.lastname} ${doc.firstname} ${doc.middlename}`.toLowerCase();
        return fullName.includes(searchTerm.toLowerCase());
    });

    return (
        <Dialog
            fullScreen
            open={open}
            onClose={onClose}
            TransitionComponent={Transition}
        >
            <AppBar sx={{ position: 'relative', bgcolor: 'background.paper', color: 'text.primary', boxShadow: 1 }}>
                <Toolbar>
                    <EventIcon sx={{ mr: 2, color: 'primary.main' }} />
                    <Typography sx={{ ml: 0, flex: 1 }} variant="h6" component="div">
                        {t('doctor_schedule_board_title')}
                    </Typography>
                    <IconButton edge="start" color="inherit" onClick={onClose} aria-label="close">
                        <CloseIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden', bgcolor: 'background.default' }}>
                {/* Left Sidebar - Doctor List */}
                <Paper
                    elevation={2}
                    sx={{
                        width: 340,
                        minWidth: 340,
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        borderRight: 1,
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                        zIndex: 2
                    }}
                >
                    <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder={t('search_doctor_placeholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                        />
                    </Box>
                    <Box sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: isDark ? 'background.default' : '#F4F6F8' }}>
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}><CircularProgress size={24} /></Box>
                        ) : (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {filteredDoctors.map((doc) => (
                                    <Paper
                                        key={doc.id}
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            mb: 1, // Reduced margin between boxes from 2 to 1
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 2,
                                            cursor: 'pointer',
                                            borderRadius: '16px',
                                            transition: 'all 0.2s ease',
                                            bgcolor: selectedDoctorId === doc.id ? (isDark ? 'rgba(33, 150, 243, 0.15)' : '#E3F2FD') : 'background.paper',
                                            border: '1px solid',
                                            borderColor: selectedDoctorId === doc.id ? 'primary.main' : 'divider',
                                            boxShadow: selectedDoctorId === doc.id ? (isDark ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(33, 150, 243, 0.1)') : 'none',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.3)' : '0 4px 12px rgba(0,0,0,0.05)',
                                                borderColor: 'primary.main'
                                            }
                                        }}
                                        onClick={() => setSelectedDoctorId(doc.id)}
                                    >
                                        <Avatar
                                            src={getPhotoUrl(doc.photo)}
                                            alt={doc.firstname}
                                            sx={{
                                                width: 56,
                                                height: 56,
                                                borderRadius: '16px', // Rounded square avatar
                                                bgcolor: 'primary.light'
                                            }}
                                        >
                                            {doc.firstname?.[0]}
                                        </Avatar>
                                        <Box sx={{ minWidth: 0, flex: 1 }}>
                                            <Typography variant="subtitle1" fontWeight="bold" noWrap>
                                                {doc.lastname} {doc.firstname}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" noWrap>
                                                {getDoctorTypeName(doc.speciality)}
                                            </Typography>
                                        </Box>
                                        {bookingCounts[doc.id] > 0 && (
                                            <Box sx={{
                                                bgcolor: 'error.main',
                                                color: 'white',
                                                borderRadius: '50%',
                                                width: 24,
                                                height: 24,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                                ml: 1
                                            }}>
                                                {bookingCounts[doc.id]}
                                            </Box>
                                        )}
                                    </Paper>
                                ))}
                            </Box>
                        )}
                    </Box>
                </Paper>

                {/* Right Content - Calendar Grid */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    {/* Calendar Header Days */}
                    <Box sx={{ display: 'flex', borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
                        {/* Removed Time Icon Column */}
                        {/* Removed Time Icon Column */}
                        {weekDays.map((dayObj, index) => {
                            const dayBookings = bookings.filter(b => {
                                const timeToUse = b.insTime || b.startTime;
                                if (!timeToUse) return false;
                                const d = new Date(timeToUse);
                                d.setHours(d.getHours() - 3); // Shift back by 3 hours to align with 03:00 shift boundary
                                return d.getDate() === dayObj.fullDate.getDate() &&
                                    d.getMonth() === dayObj.fullDate.getMonth() &&
                                    d.getFullYear() === dayObj.fullDate.getFullYear();
                            });

                            return (
                                <Box
                                    key={index}
                                    sx={{
                                        flex: 1,
                                        p: 2,
                                        textAlign: 'center',
                                        borderRight: index !== weekDays.length - 1 ? 1 : 0,
                                        borderColor: 'divider',
                                        bgcolor: index === 0 ? (isDark ? 'rgba(33, 150, 243, 0.1)' : '#E3F2FD') : 'transparent' // Highlight today
                                    }}
                                >
                                    <Typography variant="subtitle2" color="text.secondary" fontWeight="bold">
                                        {dayObj.day}
                                        {(() => {
                                            if (!doctorWH) return null;

                                            // JS getDay(): 0=Sun, 1=Mon, ..., 6=Sat
                                            const jsDay = dayObj.fullDate.getDay();
                                            let isWorking = false;

                                            switch (jsDay) {
                                                case 0: isWorking = doctorWH.sunday > 0; break;
                                                case 1: isWorking = doctorWH.monday > 0; break;
                                                case 2: isWorking = doctorWH.tuesday > 0; break;
                                                case 3: isWorking = doctorWH.wednesday > 0; break;
                                                case 4: isWorking = doctorWH.thursday > 0; break;
                                                case 5: isWorking = doctorWH.friday > 0; break;
                                                case 6: isWorking = doctorWH.saturday > 0; break;
                                                default: break;
                                            }

                                            const text = isWorking ? (i18n.language === 'ru' ? 'Рабочий день' : 'Ish kuni') : (i18n.language === 'ru' ? 'Выходной' : 'Dam');
                                            const color = isWorking ? 'success.main' : 'error.main';

                                            return (
                                                <Typography
                                                    component="span"
                                                    sx={{
                                                        ml: 1,
                                                        fontSize: '0.7rem',
                                                        fontWeight: 'bold',
                                                        color: color,
                                                        border: `1px solid`,
                                                        borderColor: color,
                                                        borderRadius: '12px',
                                                        px: 0.8,
                                                        py: 0.2,
                                                        display: 'inline-block'
                                                    }}
                                                >
                                                    {text}
                                                </Typography>
                                            );
                                        })()}
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                                        <Typography variant="h6" fontWeight="bold">{dayObj.date}</Typography>
                                        {dayBookings.length > 0 && (
                                            <Box
                                                sx={{
                                                    backgroundColor: 'primary.main',
                                                    color: 'white',
                                                    borderRadius: '50%',
                                                    width: 24,
                                                    height: 24,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                                }}
                                            >
                                                {dayBookings.length}
                                            </Box>
                                        )}
                                    </Box>
                                </Box>
                            );
                        })}
                    </Box>

                    {/* Time Slots Grid (No time column) */}
                    <Box sx={{ flex: 1, overflowY: 'auto', display: 'flex' }}>
                        {/* Days Columns */}
                        {weekDays.map((dayObj, index) => {
                            // Find bookings for this day
                            const dayBookings = bookings.filter(b => {
                                const timeToUse = b.insTime || b.startTime;
                                if (!timeToUse) return false;
                                const d = new Date(timeToUse);
                                d.setHours(d.getHours() - 3); // Shift back by 3 hours for 03:00 shift boundary
                                return d.getDate() === dayObj.fullDate.getDate() &&
                                    d.getMonth() === dayObj.fullDate.getMonth() &&
                                    d.getFullYear() === dayObj.fullDate.getFullYear();
                            }).sort((a, b) => {
                                const timeA = a.insTime || a.startTime;
                                const timeB = b.insTime || b.startTime;
                                return new Date(timeA) - new Date(timeB);
                            });

                            return (
                                <Box key={index} sx={{ flex: 1, borderRight: index !== weekDays.length - 1 ? 1 : 0, borderColor: 'divider', position: 'relative', minWidth: 150 }}>

                                    <Box sx={{ p: 1, height: '100%', minHeight: 500, display: 'flex', flexDirection: 'column', gap: 1, pt: 2 }}>
                                        {bookingLoading ? (
                                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                                                <CircularProgress size={24} />
                                            </Box>
                                        ) : (
                                            dayBookings.map(booking => {
                                                const isPast = new Date(booking.startTime) < new Date();
                                                const isExpanded = expandedBookings.has(booking.id);
                                                const showCollapsed = isPast && !isExpanded;

                                                return (
                                                    <Paper
                                                        key={booking.id}
                                                        elevation={0}
                                                        sx={{
                                                            p: showCollapsed ? 1 : 1.5,
                                                            borderRadius: '12px',
                                                            bgcolor: getRandomPastelColor(booking.id),
                                                            cursor: 'pointer',
                                                            transition: 'all 0.2s ease',
                                                            border: '1px solid transparent',
                                                            '&:hover': {
                                                                transform: 'scale(1.02)',
                                                                filter: 'brightness(0.95)',
                                                                borderColor: 'rgba(0,0,0,0.1)'
                                                            }
                                                        }}
                                                        onClick={() => {
                                                            if (isPast) {
                                                                toggleBookingExpansion({ stopPropagation: () => { } }, booking.id);
                                                            }
                                                        }}
                                                    >
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: showCollapsed ? 0 : 0.5 }}>
                                                            <Typography
                                                                variant={showCollapsed ? "caption" : "subtitle2"}
                                                                fontWeight="bold"
                                                                sx={{ color: '#000', lineHeight: 1.2, flex: 1, pr: 1 }}
                                                            >
                                                                {booking.patientName || booking.patient?.firstname || t('patient')}
                                                            </Typography>

                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                {/* Online/Offline Icon based on bookType */}
                                                                {booking.bookType === 'TG' ? (
                                                                    <TelegramIcon sx={{ fontSize: 16, color: '#0088cc' }} titleAccess="Online (Telegram)" />
                                                                ) : (
                                                                    <DesktopIcon sx={{ fontSize: 16, color: '#555' }} titleAccess="Offline (PC)" />
                                                                )}

                                                                {/* Collapse/Expand Icon for past bookings */}
                                                                {isPast && (
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={(e) => toggleBookingExpansion(e, booking.id)}
                                                                        sx={{ p: 0, ml: 0.5 }}
                                                                    >
                                                                        {isExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                        </Box>

                                                        {!showCollapsed && (
                                                            <>
                                                                <Typography
                                                                    variant="caption"
                                                                    sx={{ display: 'block', color: 'text.secondary', fontSize: '0.7rem', mb: 0.5 }}
                                                                >
                                                                    {i18n.language === 'ru' ? (booking.serviceNameRu || t('service')) : (booking.serviceNameUz || t('service'))}
                                                                </Typography>
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                                                                    <AccessTimeIcon sx={{ fontSize: 14, color: '#444' }} />
                                                                    <Typography variant="caption" sx={{ color: '#444', fontWeight: 600 }}>
                                                                        {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                    </Typography>
                                                                </Box>
                                                            </>
                                                        )}
                                                    </Paper>
                                                );
                                            })
                                        )}

                                        {/* Add Visit Button Placeholder - optional */}
                                        {/* <Button variant="outlined" size="small" fullWidth sx={{ mt: 1, borderRadius: '8px', borderStyle: 'dashed', textTransform: 'none' }}>
                                            + {t('add_visit')}
                                        </Button> */}
                                    </Box>
                                </Box>
                            );
                        })}
                    </Box>
                </Box>
            </Box>
        </Dialog>
    );
};

export default DoctorScheduleBoard;
