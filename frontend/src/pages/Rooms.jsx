// src/pages/Rooms.jsx
import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Stack,
    CircularProgress,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    MeetingRoom as RoomIcon,
} from '@mui/icons-material';
import DraggableFab from '../components/DraggableFab';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ModernLayout from '../components/ModernLayout';
import { roomAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';
import { useTheme } from '../context/ThemeContext';
import { useTheme as useMuiTheme } from '@mui/material';

const Rooms = forwardRef(({ hideLayout = false }, ref) => {
    const { t } = useTranslation();
    const [activeItem, setActiveItem] = useState('rooms');
    const [userData, setUserData] = useState(null);
    const isSuperAdmin = (userData?.userType || userData?.user_type)?.toLowerCase() === 'superadmin';
    const muiTheme = useMuiTheme();
    const isDark = muiTheme.palette.mode === 'dark';
    const { theme } = useTheme();
    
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
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [formData, setFormData] = useState({
        roomNumber: '',
        description: ''
    });

    useEffect(() => {
        if (!hideLayout) {
            setFavicon('/logo_main.png');
            const storedUserData = localStorage.getItem('userData');
            if (storedUserData) {
                try {
                    setUserData(JSON.parse(storedUserData));
                } catch (error) {
                    console.error('Error parsing user data:', error);
                }
            }
        }
        loadRooms();
    }, [hideLayout]);

    const loadRooms = async () => {
        setLoading(true);
        try {
            const response = await roomAPI.getAll();
            if (response.data.resultCode === 0) {
                setRooms(response.data.data || []);
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error loading rooms:', error);
            toast.error('Xonalarni yuklashda xatolik');
        } finally {
            setLoading(false);
        }
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleOpenDialog = (room = null) => {
        if (room) {
            setSelectedRoom(room);
            setFormData({
                roomNumber: room.roomNumber || '',
                description: room.description || ''
            });
        } else {
            setSelectedRoom(null);
            setFormData({
                roomNumber: '',
                description: ''
            });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedRoom(null);
        setFormData({
            roomNumber: '',
            description: ''
        });
    };

    const handleSave = async () => {
        if (!formData.roomNumber || formData.roomNumber === '') {
            toast.error('Xona tartib raqami kiritilishi shart');
            return;
        }

        setLoading(true);
        try {
            let response;
            if (selectedRoom) {
                // Update
                response = await roomAPI.update({
                    id: selectedRoom.id,
                    ...formData,
                    roomNumber: parseInt(formData.roomNumber)
                });
            } else {
                // Create
                response = await roomAPI.create({
                    ...formData,
                    roomNumber: parseInt(formData.roomNumber)
                });
            }

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                handleCloseDialog();
                loadRooms();
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving room:', error);
            toast.error('Saqlashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedRoom) return;

        setLoading(true);
        try {
            const response = await roomAPI.delete(selectedRoom.id);
            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                setDeleteDialogOpen(false);
                setSelectedRoom(null);
                loadRooms();
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error deleting room:', error);
            toast.error('O\'chirishda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDeleteDialog = (room) => {
        setSelectedRoom(room);
        setDeleteDialogOpen(true);
    };

    // Expose openDialog method to parent via ref
    useImperativeHandle(ref, () => ({
        openDialog: () => handleOpenDialog(null)
    }));

    const content = (
        <>
                <Box sx={{ 
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%'
                }}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: 3,
                            borderRadius: 3,
                            width: '100%',
                            overflow: 'hidden',
                            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.2)}`,
                            background: isDark ? hexToRgba(theme.colors.surface, 0.8) : hexToRgba(theme.colors.surface, 0.6),
                            backdropFilter: 'blur(20px) saturate(180%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                            boxShadow: isDark ? '0px 4px 16px rgba(0, 0, 0, 0.3)' : `0px 4px 16px ${hexToRgba(theme.colors.primary, 0.06)}`,
                        }}
                    >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <RoomIcon color="primary" />
                            <Typography variant="h5" fontWeight="bold">
                                {t('rooms')} ({rooms.length} {t('ta') || 'ta'})
                            </Typography>
                        </Box>
                    </Box>

                    {loading && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
                        <Table>
                            <TableHead>
                                <TableRow sx={{
                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                }}>
                                    <TableCell sx={{ 
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }} align="center">№</TableCell>
                                    <TableCell sx={{ 
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }} align="center">ID</TableCell>
                                    <TableCell sx={{ 
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>Tartib raqami</TableCell>
                                    <TableCell sx={{ 
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>Izoh</TableCell>
                                    <TableCell sx={{ 
                                        fontWeight: 600,
                                        color: 'text.primary',
                                        borderBottom: isDark ? '2px solid rgba(255, 255, 255, 0.1)' : `2px solid ${hexToRgba(theme.colors.primary, 0.12)}`,
                                    }}>Amallar</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rooms.map((room, index) => (
                                    <TableRow
                                        key={room.id}
                                        sx={{ 
                                            '&:hover': { 
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.1) : hexToRgba(theme.colors.primary, 0.05),
                                            },
                                            '&:nth-of-type(even)': {
                                                backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.02),
                                            },
                                            transition: 'all 0.2s ease',
                                        }}
                                    >
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }} align="center">
                                            <Typography variant="body2" fontWeight="600" color="text.secondary">
                                                {index + 1}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }} align="center">
                                            <Typography variant="body2" fontWeight="600" color="text.secondary">
                                                {room.id || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2" fontWeight={500}>
                                                {room.roomNumber || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            color: 'text.primary',
                                        }}>
                                            <Typography variant="body2">
                                                {room.description || '-'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell sx={{
                                            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                        }}>
                                            <Stack direction="row" spacing={1}>
                                                <IconButton
                                                    size="small"
                                                    color="primary"
                                                    onClick={() => handleOpenDialog(room)}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                                {isSuperAdmin && (
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleOpenDeleteDialog(room)}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                )}
                                            </Stack>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {rooms.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell 
                                            colSpan={5} 
                                            align="center" 
                                            sx={{ 
                                                py: 4,
                                                borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${hexToRgba(theme.colors.primary, 0.08)}`,
                                            }}
                                        >
                                            <Typography color="text.secondary">
                                                {t('no_data')}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
                </Box>

                {/* Floating Action Button - Only show when not in Classifier */}
                {!hideLayout && (
                    <DraggableFab
                        color="primary"
                        aria-label="add"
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
                        onClick={() => handleOpenDialog()}
                    >
                        <AddIcon sx={{ fontSize: 20 }} />
                    </DraggableFab>
                )}
            
            {/* Create/Edit Dialog */}
            <Dialog 
                open={dialogOpen} 
                onClose={handleCloseDialog} 
                maxWidth="sm" 
                fullWidth
                PaperProps={{
                    sx: { 
                        borderRadius: '16px',
                        backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                        backgroundImage: 'none',
                    }
                }}
            >
                <DialogTitle sx={{ 
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                    borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    {selectedRoom ? t('edit_room') : t('add_room')}
                </DialogTitle>
                <DialogContent sx={{ 
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Stack spacing={3} sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            label={t('room_number') || 'Tartib raqami *'}
                            type="number"
                            value={formData.roomNumber}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (value === '' || /^\d+$/.test(value)) {
                                    setFormData({ ...formData, roomNumber: value });
                                }
                            }}
                            required
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                    borderRadius: '12px',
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
                        <TextField
                            fullWidth
                            label={t('description') || 'Izoh'}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            multiline
                            rows={3}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    backgroundColor: isDark ? hexToRgba(theme.colors.primary, 0.08) : hexToRgba(theme.colors.primary, 0.03),
                                    borderRadius: '12px',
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
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ 
                    p: 3,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button onClick={handleCloseDialog}>
                        {t('cancel')}
                    </Button>
                    <Button 
                        onClick={handleSave} 
                        variant="contained"
                        disabled={loading}
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.primaryDark} 0%, ${hexToRgba(theme.colors.primaryDark, 0.8)} 100%)`,
                            },
                        }}
                    >
                        {loading ? <CircularProgress size={20} /> : t('save')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog 
                open={deleteDialogOpen} 
                onClose={() => setDeleteDialogOpen(false)}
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
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                    borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    {t('confirm_delete')}
                </DialogTitle>
                <DialogContent sx={{ 
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    color: 'text.primary',
                }}>
                    <Typography>
                        "{selectedRoom?.roomNumber}" {t('confirm_delete_room')}?
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ 
                    p: 3,
                    backgroundColor: isDark ? theme.colors.surface : '#ffffff',
                    borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e0e0e0',
                }}>
                    <Button onClick={() => setDeleteDialogOpen(false)}>
                        {t('cancel')}
                    </Button>
                    <Button 
                        onClick={handleDelete} 
                        color="error" 
                        variant="contained"
                        disabled={loading}
                        sx={{
                            background: `linear-gradient(135deg, ${theme.colors.error} 0%, ${theme.colors.errorDark} 100%)`,
                            boxShadow: `0 4px 12px ${hexToRgba(theme.colors.error, 0.3)}`,
                            '&:hover': {
                                background: `linear-gradient(135deg, ${theme.colors.errorDark} 0%, ${hexToRgba(theme.colors.errorDark, 0.8)} 100%)`,
                                boxShadow: `0 6px 16px ${hexToRgba(theme.colors.error, 0.4)}`
                            }
                        }}
                    >
                        {loading ? <CircularProgress size={20} /> : t('delete')}
                    </Button>
                </DialogActions>
            </Dialog>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );

    if (hideLayout) {
        return content;
    }

    return (
        <>
            <ModernLayout
                user={userData}
                activeItem={activeItem}
                onMenuItemClick={handleMenuItemClick}
            >
                {content}
            </ModernLayout>
        </>
    );
});

Rooms.displayName = 'Rooms';

export default Rooms;

