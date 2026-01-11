// src/pages/Partners.jsx
import React, { useState, useEffect } from 'react';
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
    Autocomplete,
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Handshake as PartnerIcon,
} from '@mui/icons-material';
import { Fab } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from '../components/Sidebar';
import DashboardHeader from '../components/DashboardHeader';
import { partnerAPI } from '../api/partners';
import { specializationAPI } from '../api/categories';
import { setFavicon } from '../utils/favicon';

export default function Partners() {
    const { t, i18n } = useTranslation();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [activeItem, setActiveItem] = useState('partners');
    const [userData, setUserData] = useState(null);
    const [partners, setPartners] = useState([]);
    const [doctorTypes, setDoctorTypes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedPartner, setSelectedPartner] = useState(null);
    const [formData, setFormData] = useState({
        firstname: '',
        lastname: '',
        middlename: '',
        doctorType: '',
        bonusPercent: ''
    });
    const [selectedDoctorType, setSelectedDoctorType] = useState(null);
    const [errors, setErrors] = useState({
        firstname: '',
        lastname: '',
        middlename: '',
        doctorType: '',
        bonusPercent: ''
    });

    useEffect(() => {
        setFavicon('/logo_main.png');
        
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                setUserData(JSON.parse(storedUserData));
            } catch (error) {
                console.error('Error parsing user data:', error);
            }
        }
        loadPartners();
        loadDoctorTypes();
    }, []);

    const loadDoctorTypes = async () => {
        try {
            const response = await specializationAPI.getAll();
            if (response.data.resultCode === 0) {
                setDoctorTypes(response.data.data || []);
            }
        } catch (error) {
            console.error('Error loading doctor types:', error);
        }
    };

    const getDoctorTypeName = (doctorType) => {
        if (!doctorType) return '';
        const currentLang = i18n.language || 'uz';
        const name = currentLang === 'ru' ? doctorType.nameRu : doctorType.nameUz;
        return name || '';
    };

    const findDoctorTypeByName = (name) => {
        if (!name) return null;
        const currentLang = i18n.language || 'uz';
        return doctorTypes.find(dt => {
            const dtName = currentLang === 'ru' ? dt.nameRu : dt.nameUz;
            return dtName === name;
        }) || null;
    };

    const loadPartners = async () => {
        setLoading(true);
        try {
            const response = await partnerAPI.getAll();
            if (response.data.resultCode === 0) {
                setPartners(response.data.data || []);
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error loading partners:', error);
            toast.error('Hamkorlarni yuklashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (partner = null) => {
        if (partner) {
            setSelectedPartner(partner);
            const doctorTypeObj = findDoctorTypeByName(partner.doctorType);
            setSelectedDoctorType(doctorTypeObj);
            setFormData({
                firstname: partner.firstname || '',
                lastname: partner.lastname || '',
                middlename: partner.middlename || '',
                doctorType: partner.doctorType || '',
                bonusPercent: partner.bonusPercent || ''
            });
        } else {
            setSelectedPartner(null);
            setSelectedDoctorType(null);
            setFormData({
                firstname: '',
                lastname: '',
                middlename: '',
                doctorType: '',
                bonusPercent: ''
            });
        }
        setErrors({
            firstname: '',
            lastname: '',
            middlename: '',
            doctorType: '',
            bonusPercent: ''
        });
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedPartner(null);
        setSelectedDoctorType(null);
        setFormData({
            firstname: '',
            lastname: '',
            middlename: '',
            doctorType: '',
            bonusPercent: ''
        });
        setErrors({
            firstname: '',
            lastname: '',
            middlename: '',
            doctorType: '',
            bonusPercent: ''
        });
    };

    const handleSave = async () => {
        const newErrors = {
            firstname: '',
            lastname: '',
            middlename: '',
            doctorType: '',
            bonusPercent: ''
        };

        let hasErrors = false;

        if (!formData.firstname || !formData.firstname.trim()) {
            newErrors.firstname = 'Ism kiritilishi shart';
            hasErrors = true;
        }

        if (!formData.lastname || !formData.lastname.trim()) {
            newErrors.lastname = 'Familiya kiritilishi shart';
            hasErrors = true;
        }

        if (!formData.middlename || !formData.middlename.trim()) {
            newErrors.middlename = 'Otasining ismi kiritilishi shart';
            hasErrors = true;
        }

        if (!formData.doctorType || !formData.doctorType.trim()) {
            newErrors.doctorType = 'Shifokor turini tanlash shart';
            hasErrors = true;
        }

        if (!formData.bonusPercent || formData.bonusPercent === '') {
            newErrors.bonusPercent = 'Bonus foiz kiritilishi shart';
            hasErrors = true;
        } else {
            const bonusValue = parseInt(formData.bonusPercent);
            if (bonusValue < 1 || bonusValue > 99) {
                newErrors.bonusPercent = 'Bonus foiz 1 dan 99 gacha bo\'lishi kerak';
                hasErrors = true;
            }
        }

        setErrors(newErrors);

        if (hasErrors) {
            return;
        }

        setLoading(true);
        try {
            let response;
            const dataToSend = {
                ...formData,
                bonusPercent: formData.bonusPercent === '' ? 0 : parseFloat(formData.bonusPercent)
            };
            
            if (selectedPartner) {
                response = await partnerAPI.update({
                    id: selectedPartner.id,
                    ...dataToSend
                });
            } else {
                response = await partnerAPI.create(dataToSend);
            }

            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                handleCloseDialog();
                loadPartners();
                setErrors({
                    firstname: '',
                    lastname: '',
                    middlename: '',
                    doctorType: '',
                    bonusPercent: ''
                });
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving partner:', error);
            toast.error('Saqlashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedPartner) return;

        setLoading(true);
        try {
            const response = await partnerAPI.delete(selectedPartner.id);
            if (response.data.resultCode === 0) {
                toast.success(response.data.resultNote);
                setDeleteDialogOpen(false);
                setSelectedPartner(null);
                loadPartners();
            } else {
                toast.error(response.data.resultNote || 'Xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error deleting partner:', error);
            toast.error('O\'chirishda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDeleteDialog = (partner) => {
        setSelectedPartner(partner);
        setDeleteDialogOpen(true);
    };

    const getFullName = (partner) => {
        return [partner.lastname, partner.firstname, partner.middlename]
            .filter(Boolean)
            .join(' ') || '-';
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar
                user={userData}
                onMenuItemClick={setActiveItem}
                activeItem={activeItem}
                open={sidebarOpen}
                onToggle={() => setSidebarOpen(!sidebarOpen)}
            />
            <Box sx={{ flexGrow: 1, p: 3 }}>
                <DashboardHeader />
                <Paper sx={{ p: 3, mt: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h4" fontWeight="bold">
                            {t('partners')}
                        </Typography>
                    </Box>

                    {loading && partners.length === 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>{t('full_name')}</strong></TableCell>
                                        <TableCell><strong>{t('doctor_type')}</strong></TableCell>
                                        <TableCell><strong>{t('bonus_percent')}</strong></TableCell>
                                        <TableCell><strong>{t('actions')}</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {partners.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">
                                                <Typography color="text.secondary" sx={{ py: 4 }}>
                                                    {t('no_data')}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        partners.map((partner) => {
                                            const doctorTypeObj = findDoctorTypeByName(partner.doctorType);
                                            const doctorTypeDisplay = doctorTypeObj ? getDoctorTypeName(doctorTypeObj) : (partner.doctorType || '-');
                                            return (
                                                <TableRow key={partner.id} hover>
                                                    <TableCell>{getFullName(partner)}</TableCell>
                                                    <TableCell>{doctorTypeDisplay}</TableCell>
                                                    <TableCell>{partner.bonusPercent}%</TableCell>
                                                <TableCell>
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() => handleOpenDialog(partner)}
                                                        size="small"
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        color="error"
                                                        onClick={() => handleOpenDeleteDialog(partner)}
                                                        size="small"
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </Paper>

                {/* Create/Edit Dialog */}
                <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                    <DialogTitle>
                        {selectedPartner ? t('edit_partner') : t('add_partner')}
                    </DialogTitle>
                    <DialogContent>
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <TextField
                                fullWidth
                                label={t('firstname') + ' *'}
                                value={formData.firstname}
                                onChange={(e) => {
                                    let value = e.target.value;
                                    // Birinchi harfni katta, qolganlarini kichik qilish
                                    if (value.length > 0) {
                                        value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                                    }
                                    setFormData({ ...formData, firstname: value });
                                    if (errors.firstname) {
                                        setErrors({ ...errors, firstname: '' });
                                    }
                                }}
                                error={!!errors.firstname}
                                helperText={errors.firstname}
                            />
                            <TextField
                                fullWidth
                                label={t('lastname') + ' *'}
                                value={formData.lastname}
                                onChange={(e) => {
                                    let value = e.target.value;
                                    // Birinchi harfni katta, qolganlarini kichik qilish
                                    if (value.length > 0) {
                                        value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                                    }
                                    setFormData({ ...formData, lastname: value });
                                    if (errors.lastname) {
                                        setErrors({ ...errors, lastname: '' });
                                    }
                                }}
                                error={!!errors.lastname}
                                helperText={errors.lastname}
                            />
                            <TextField
                                fullWidth
                                label={t('middlename') + ' *'}
                                value={formData.middlename}
                                onChange={(e) => {
                                    let value = e.target.value;
                                    // Birinchi harfni katta, qolganlarini kichik qilish
                                    if (value.length > 0) {
                                        value = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                                    }
                                    setFormData({ ...formData, middlename: value });
                                    if (errors.middlename) {
                                        setErrors({ ...errors, middlename: '' });
                                    }
                                }}
                                error={!!errors.middlename}
                                helperText={errors.middlename}
                            />
                            <Autocomplete
                                fullWidth
                                options={doctorTypes}
                                value={selectedDoctorType}
                                onChange={(event, newValue) => {
                                    setSelectedDoctorType(newValue);
                                    const doctorTypeName = newValue ? getDoctorTypeName(newValue) : '';
                                    setFormData({ ...formData, doctorType: doctorTypeName });
                                    if (errors.doctorType) {
                                        setErrors({ ...errors, doctorType: '' });
                                    }
                                }}
                                getOptionLabel={(option) => option ? getDoctorTypeName(option) : ''}
                                isOptionEqualToValue={(option, value) => {
                                    if (!value) return false;
                                    return option.id === value.id;
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label={t('doctor_type') + ' *'}
                                        placeholder={t('doctor_type')}
                                        error={!!errors.doctorType}
                                        helperText={errors.doctorType}
                                    />
                                )}
                                noOptionsText={t('no_data')}
                                filterOptions={(options, { inputValue }) => {
                                    if (!inputValue) return options;
                                    const currentLang = i18n.language || 'uz';
                                    return options.filter(option => {
                                        const name = currentLang === 'ru' ? option.nameRu : option.nameUz;
                                        return name && name.toLowerCase().includes(inputValue.toLowerCase());
                                    });
                                }}
                            />
                            <TextField
                                fullWidth
                                type="text"
                                label={t('bonus_percent') + ' *'}
                                value={formData.bonusPercent}
                                onChange={(e) => {
                                    let value = e.target.value;
                                    // Faqat raqamlar va bo'sh qator qabul qilinadi
                                    if (value === '' || /^\d+$/.test(value)) {
                                        // Maksimal 99 dan oshmasin
                                        if (value !== '' && parseInt(value) > 99) {
                                            value = '99';
                                        }
                                        setFormData({ ...formData, bonusPercent: value });
                                        if (errors.bonusPercent) {
                                            setErrors({ ...errors, bonusPercent: '' });
                                        }
                                    }
                                }}
                                error={!!errors.bonusPercent}
                                helperText={errors.bonusPercent || '1 dan 99 gacha bo\'lgan butun son'}
                                placeholder="Masalan: 5"
                                inputProps={{ maxLength: 2 }}
                            />
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseDialog}>{t('cancel')}</Button>
                        <Button onClick={handleSave} variant="contained" disabled={loading}>
                            {loading ? <CircularProgress size={20} /> : t('save')}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Delete Confirmation Dialog */}
                <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                    <DialogTitle>{t('delete_partner')}</DialogTitle>
                    <DialogContent>
                        <Typography>
                            {t('delete_partner_confirm', { name: selectedPartner ? getFullName(selectedPartner) : '' })}
                        </Typography>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setDeleteDialogOpen(false)}>{t('cancel')}</Button>
                        <Button onClick={handleDelete} variant="contained" color="error" disabled={loading}>
                            {loading ? <CircularProgress size={20} /> : t('delete')}
                        </Button>
                    </DialogActions>
                </Dialog>

                <ToastContainer />
                
                {/* Floating Action Button */}
                <Fab
                    color="primary"
                    aria-label="add"
                    sx={{
                        position: 'fixed',
                        bottom: 24,
                        right: 24,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        boxShadow: '0 8px 24px rgba(102, 126, 234, 0.4)',
                        width: 64,
                        height: 64,
                        zIndex: 1000,
                        '&:hover': {
                            background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                            boxShadow: '0 12px 32px rgba(102, 126, 234, 0.6)',
                            transform: 'scale(1.1)',
                        },
                        transition: 'all 0.3s ease'
                    }}
                    onClick={() => handleOpenDialog()}
                >
                    <AddIcon sx={{ fontSize: 28 }} />
                </Fab>
            </Box>
        </Box>
    );
}
