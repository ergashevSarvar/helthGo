// Modern Healthcare Management System Theme
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#4C5BA7',
            light: '#6B7BC4',
            dark: '#3A4480',
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#764ba2',
            light: '#9168b8',
            dark: '#5a3a7d',
            contrastText: '#ffffff',
        },
        success: {
            main: '#48BB78',
            light: '#68D391',
            dark: '#38A169',
        },
        warning: {
            main: '#F6AD55',
            light: '#F6C77E',
            dark: '#DD6B20',
        },
        error: {
            main: '#F56565',
            light: '#FC8181',
            dark: '#C53030',
        },
        info: {
            main: '#4299E1',
            light: '#63B3ED',
            dark: '#3182CE',
        },
        background: {
            default: '#E8EBF3',
            paper: 'rgba(255, 255, 255, 0.6)',
        },
        text: {
            primary: '#2D3748',
            secondary: '#718096',
            disabled: '#CBD5E0',
        },
        divider: '#E2E8F0',
        gradient: {
            primary: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            success: 'linear-gradient(135deg, #48BB78 0%, #38A169 100%)',
            warning: 'linear-gradient(135deg, #F6AD55 0%, #DD6B20 100%)',
            info: 'linear-gradient(135deg, #4299E1 0%, #3182CE 100%)',
        },
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontSize: '2.5rem',
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
        },
        h2: {
            fontSize: '2rem',
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: '-0.01em',
        },
        h3: {
            fontSize: '1.75rem',
            fontWeight: 600,
            lineHeight: 1.3,
        },
        h4: {
            fontSize: '1.5rem',
            fontWeight: 600,
            lineHeight: 1.4,
        },
        h5: {
            fontSize: '1.25rem',
            fontWeight: 600,
            lineHeight: 1.4,
        },
        h6: {
            fontSize: '1.125rem',
            fontWeight: 600,
            lineHeight: 1.4,
        },
        subtitle1: {
            fontSize: '1rem',
            fontWeight: 500,
            lineHeight: 1.5,
        },
        subtitle2: {
            fontSize: '0.875rem',
            fontWeight: 500,
            lineHeight: 1.5,
        },
        body1: {
            fontSize: '1rem',
            fontWeight: 400,
            lineHeight: 1.6,
        },
        body2: {
            fontSize: '0.875rem',
            fontWeight: 400,
            lineHeight: 1.6,
        },
        button: {
            fontSize: '0.875rem',
            fontWeight: 600,
            textTransform: 'none',
            letterSpacing: '0.02em',
        },
        caption: {
            fontSize: '0.75rem',
            fontWeight: 400,
            lineHeight: 1.5,
        },
    },
    shape: {
        borderRadius: 12,
    },
    shadows: [
        'none',
        '0px 2px 4px rgba(0, 0, 0, 0.04)',
        '0px 4px 8px rgba(0, 0, 0, 0.04)',
        '0px 8px 16px rgba(0, 0, 0, 0.08)',
        '0px 12px 24px rgba(0, 0, 0, 0.08)',
        '0px 16px 32px rgba(0, 0, 0, 0.12)',
        '0px 20px 40px rgba(0, 0, 0, 0.12)',
        '0px 24px 48px rgba(0, 0, 0, 0.16)',
        '0px 2px 4px rgba(102, 126, 234, 0.08)',
        '0px 4px 8px rgba(102, 126, 234, 0.12)',
        '0px 8px 16px rgba(102, 126, 234, 0.16)',
        '0px 12px 24px rgba(102, 126, 234, 0.16)',
        '0px 16px 32px rgba(102, 126, 234, 0.20)',
        '0px 20px 40px rgba(102, 126, 234, 0.20)',
        '0px 24px 48px rgba(102, 126, 234, 0.24)',
        '0px 32px 64px rgba(102, 126, 234, 0.24)',
        '0px 2px 8px rgba(0, 0, 0, 0.04)',
        '0px 4px 12px rgba(0, 0, 0, 0.04)',
        '0px 8px 20px rgba(0, 0, 0, 0.08)',
        '0px 12px 28px rgba(0, 0, 0, 0.08)',
        '0px 16px 36px rgba(0, 0, 0, 0.12)',
        '0px 20px 44px rgba(0, 0, 0, 0.12)',
        '0px 24px 52px rgba(0, 0, 0, 0.16)',
        '0px 32px 68px rgba(0, 0, 0, 0.16)',
        '0px 40px 84px rgba(0, 0, 0, 0.20)',
    ],
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    padding: '10px 24px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    textTransform: 'none',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0px 4px 12px rgba(102, 126, 234, 0.24)',
                    },
                },
                contained: {
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    '&:hover': {
                        background: 'linear-gradient(135deg, #5568d3 0%, #63408c 100%)',
                    },
                },
                outlined: {
                    borderWidth: '1.5px',
                    '&:hover': {
                        borderWidth: '1.5px',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    boxShadow: '0px 4px 16px rgba(76, 91, 167, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.4)',
                    '&:hover': {
                        boxShadow: '0px 8px 24px rgba(76, 91, 167, 0.12)',
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    backdropFilter: 'blur(20px) saturate(180%)',
                    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                    boxShadow: '0px 4px 16px rgba(76, 91, 167, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.4)',
                },
                elevation1: {
                    boxShadow: '0px 4px 16px rgba(76, 91, 167, 0.06)',
                },
                elevation2: {
                    boxShadow: '0px 6px 20px rgba(76, 91, 167, 0.08)',
                },
                elevation3: {
                    boxShadow: '0px 8px 24px rgba(76, 91, 167, 0.10)',
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 10,
                        '& fieldset': {
                            borderColor: '#E2E8F0',
                            borderWidth: '1.5px',
                        },
                        '&:hover fieldset': {
                            borderColor: '#CBD5E0',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: '#667eea',
                            borderWidth: '2px',
                        },
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    fontWeight: 500,
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                },
            },
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    '&:hover': {
                        backgroundColor: 'rgba(102, 126, 234, 0.08)',
                    },
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: '#2D3748',
                    fontSize: '0.875rem',
                    borderRadius: 8,
                    padding: '8px 12px',
                },
                arrow: {
                    color: '#2D3748',
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    borderRight: '1px solid rgba(226, 232, 240, 0.6)',
                    boxShadow: '4px 0px 24px rgba(0, 0, 0, 0.04)',
                },
            },
        },
    },
});

export default theme;

