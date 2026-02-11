// src/pages/Settings.jsx
import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    Tabs,
    Tab,
    TextField,
    Button,
    Grid,
    CircularProgress
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import ModernLayout from '../components/ModernLayout';
import ThemeSelector from '../components/ThemeSelector';
import {
    Palette as ThemeIcon,
    Business as BusinessIcon,
    Edit as EditIcon,
    Save as SaveIcon
} from '@mui/icons-material';
import { setFavicon } from '../utils/favicon';
import { companyDetailsAPI } from '../api/companyDetails';
import { toast } from 'react-toastify';

function TabPanel({ children, value, index, ...other }) {
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`settings-tabpanel-${index}`}
            aria-labelledby={`settings-tab-${index}`}
            {...other}
        >
            {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
        </div>
    );
}

export default function Settings() {
    const [activeItem, setActiveItem] = useState('settings');
    const [tabValue, setTabValue] = useState(0);
    const [userData, setUserData] = useState(null);
    const { t } = useTranslation();
    const { theme, actualMode } = useTheme();
    const isDark = actualMode === 'dark';

    // Company Details State
    const [companyDetails, setCompanyDetails] = useState({
        companyName: '',
        inn: '',
        phone1: '',
        phone2: '',
        mfo: '',
        bankName: '',
        bankCardNumber: '',
        accountNumber: '',
        oked: '',
        address: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setFavicon('/logo_main.png');

        // Get user data from localStorage
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                const user = JSON.parse(storedUserData);
                setUserData(user);
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }

        fetchCompanyDetails();
    }, []);

    const fetchCompanyDetails = async () => {
        try {
            setLoading(true);
            const response = await companyDetailsAPI.get();
            if (response.data && response.data.resultCode === 0) {
                // If data is null/empty, we keep the default empty state
                if (response.data.data) {
                    const cardDigits = (response.data.data.bankCardNumber || '').replace(/\D/g, '').slice(0, 16);
                    const formattedCardNumber = cardDigits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
                    setCompanyDetails({
                        ...response.data.data,
                        bankCardNumber: formattedCardNumber
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching company details:', error);
            toast.error('Ma\'lumotlarni yuklashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleMenuItemClick = (itemId) => {
        setActiveItem(itemId);
    };

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name === 'bankCardNumber') {
            const digitsOnly = value.replace(/\D/g, '').slice(0, 16);
            const formatted = digitsOnly.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
            setCompanyDetails(prev => ({
                ...prev,
                bankCardNumber: formatted
            }));
            return;
        }
        setCompanyDetails(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        try {
            setLoading(true);
            const response = await companyDetailsAPI.save(companyDetails);
            if (response.data && response.data.resultCode === 0) {
                toast.success('Ma\'lumotlar muvaffaqiyatli saqlandi');
                setIsEditing(false);
                if (response.data.data) {
                    const cardDigits = (response.data.data.bankCardNumber || '').replace(/\D/g, '').slice(0, 16);
                    const formattedCardNumber = cardDigits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
                    setCompanyDetails({
                        ...response.data.data,
                        bankCardNumber: formattedCardNumber
                    });
                }
            } else {
                toast.error('Saqlashda xatolik yuz berdi');
            }
        } catch (error) {
            console.error('Error saving company details:', error);
            toast.error('Saqlashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ModernLayout
            user={userData}
            activeItem={activeItem}
            onMenuItemClick={handleMenuItemClick}
        >
            <Paper
                elevation={0}
                sx={{
                    borderRadius: '12px',
                    border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${theme.colors.primary}33`,
                    backgroundColor: isDark ? theme.colors.surface : `${theme.colors.primary}05`,
                    backgroundImage: 'none',
                    overflow: 'hidden',
                    boxShadow: isDark ? 'none' : `0 4px 20px ${theme.colors.primary}15`,
                }}
            >
                <Tabs
                    value={tabValue}
                    onChange={handleTabChange}
                    sx={{
                        borderBottom: 1,
                        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0,0,0,0.1)',
                        backgroundColor: 'transparent',
                        '& .MuiTab-root': {
                            textTransform: 'none',
                            fontSize: '1rem',
                            fontWeight: 500,
                            color: 'text.secondary',
                            '&:hover': {
                                color: theme.colors.primary,
                            },
                        },
                        '& .Mui-selected': {
                            color: `${theme.colors.primary} !important`,
                        },
                        '& .MuiTabs-indicator': {
                            backgroundColor: theme.colors.primary,
                        },
                    }}
                >
                    <Tab
                        icon={<ThemeIcon />}
                        iconPosition="start"
                        label={t('theme') || 'Mavzu'}
                    />
                    <Tab
                        icon={<BusinessIcon />}
                        iconPosition="start"
                        label={t('legal_entity_info') || "Yuridik shaxs ma'lumotlari"}
                    />
                </Tabs>

                <Box sx={{ p: 3 }}>
                    <TabPanel value={tabValue} index={0}>
                        <ThemeSelector />
                    </TabPanel>
                    <TabPanel value={tabValue} index={1}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: '12px',
                                border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : `1px solid ${theme.colors.primary}20`,
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : `${theme.colors.primary}08`,
                                boxShadow: isDark ? 'none' : `0 2px 12px ${theme.colors.primary}10`,
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                <Typography variant="h6" sx={{ color: 'text.primary' }}>
                                    {t('legal_entity_info') || "Yuridik shaxs ma'lumotlari"}
                                </Typography>
                                <Button
                                    variant="contained"
                                    onClick={isEditing ? handleSave : () => setIsEditing(true)}
                                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : (isEditing ? <SaveIcon /> : <EditIcon />)}
                                    disabled={loading}
                                    sx={{
                                        textTransform: 'none',
                                        background: isEditing
                                            ? 'linear-gradient(135deg, #4CAF50 0%, #2E7D32 100%)'
                                            : `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%)`,
                                    }}
                                >
                                    {isEditing ? (t('save') || 'Сақлаш') : (t('edit') || 'Таҳрирлаш')}
                                </Button>
                            </Box>

                            <Grid container spacing={3}>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label={t('company_name') || "Yuridik shaxs nomi"}
                                        name="companyName"
                                        value={companyDetails.companyName || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                borderRadius: '12px',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('inn') || "INN"}
                                        name="inn"
                                        value={companyDetails.inn || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                borderRadius: '12px',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('oked') || "OKED"}
                                        name="oked"
                                        value={companyDetails.oked || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                borderRadius: '12px',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('phone1') || "Telefon-1"}
                                        name="phone1"
                                        value={companyDetails.phone1 || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                borderRadius: '12px',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('phone2') || "Telefon-2"}
                                        name="phone2"
                                        value={companyDetails.phone2 || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                borderRadius: '12px',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('mfo') || "MFO"}
                                        name="mfo"
                                        value={companyDetails.mfo || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                borderRadius: '12px',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('account_number') || "P/C (Hisob raqam)"}
                                        name="accountNumber"
                                        value={companyDetails.accountNumber || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                borderRadius: '12px',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('bank_name') || "Bank nomi"}
                                        name="bankName"
                                        value={companyDetails.bankName || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label={t('bank_card_number') || "Банк карта рақам"}
                                        name="bankCardNumber"
                                        value={companyDetails.bankCardNumber || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        variant="outlined"
                                        placeholder="1234 5678 9012 3456"
                                        inputProps={{
                                            inputMode: 'numeric',
                                            pattern: '[0-9 ]*',
                                            maxLength: 19
                                        }}
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label={t('address') || "Manzil"}
                                        name="address"
                                        value={companyDetails.address || ''}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        multiline
                                        rows={3}
                                        variant="outlined"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.8)',
                                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                                    borderColor: theme.colors.primary,
                                                },
                                            }
                                        }}
                                    />
                                </Grid>
                            </Grid>
                        </Paper>
                    </TabPanel>
                </Box>
            </Paper>
        </ModernLayout>
    );
}
