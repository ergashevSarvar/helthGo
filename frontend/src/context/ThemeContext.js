// src/context/ThemeContext.js
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { createTheme as createMuiTheme } from '@mui/material/styles';
import { getTheme } from '../theme/themes';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// System preference'ni detect qilish
const getSystemThemeMode = () => {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
};

export const ThemeProvider = ({ children }) => {
  const [themeId, setThemeId] = useState(() => {
    // LocalStorage'dan theme'ni o'qish
    return localStorage.getItem('app_theme') || 'default';
  });

  const [themeMode, setThemeMode] = useState(() => {
    // LocalStorage'dan theme mode'ni o'qish, default: 'light'
    return localStorage.getItem('app_theme_mode') || 'light';
  });

  const [sidebarExpanded, setSidebarExpanded] = useState(() => {
    // LocalStorage'dan sidebar holatini o'qish
    const saved = localStorage.getItem('sidebar_expanded');
    return saved !== null ? saved === 'true' : true; // Default: ochiq
  });

  // System preference'ni track qilish
  const [systemPreference, setSystemPreference] = useState(getSystemThemeMode);

  // System preference o'zgarganda yangilash
  useEffect(() => {
    if (themeMode !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      setSystemPreference(e.matches ? 'dark' : 'light');
    };

    // Modern browsers
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } 
    // Legacy browsers
    else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, [themeMode]);

  // Haqiqiy mode'ni hisoblash (system bo'lsa system preference, aks holda tanlangan mode)
  const actualMode = themeMode === 'system' ? systemPreference : themeMode;

  const customTheme = getTheme(themeId);

  // Dark mode uchun color'lar
  const getThemeColors = (mode) => {
    if (mode === 'dark') {
      return {
        primary: customTheme.colors.primary,
        primaryLight: customTheme.colors.primaryLight,
        primaryDark: customTheme.colors.primaryDark,
        secondary: customTheme.colors.secondary,
        background: '#1a1a1a',
        surface: '#2d2d2d',
        text: '#ffffff',
        textLight: '#b0b0b0',
        success: customTheme.colors.success,
        warning: customTheme.colors.warning,
        error: customTheme.colors.error,
        info: customTheme.colors.info,
      };
    }
    return customTheme.colors;
  };

  const themeColors = getThemeColors(actualMode);

  // MUI Theme'ni dynamic yaratish
  const muiTheme = useMemo(() => {
    return createMuiTheme({
      palette: {
        mode: actualMode,
        primary: {
          main: themeColors.primary,
          light: themeColors.primaryLight,
          dark: themeColors.primaryDark,
          contrastText: '#ffffff',
        },
        secondary: {
          main: themeColors.secondary,
          contrastText: '#ffffff',
        },
        success: {
          main: themeColors.success,
        },
        warning: {
          main: themeColors.warning,
        },
        error: {
          main: themeColors.error,
        },
        info: {
          main: themeColors.info,
        },
        background: {
          default: themeColors.background,
          paper: themeColors.surface,
        },
        text: {
          primary: themeColors.text,
          secondary: themeColors.textLight,
        },
        divider: actualMode === 'dark' ? '#404040' : '#E2E8F0',
      },
      typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      },
    });
  }, [customTheme, actualMode, themeColors]);

  // Theme o'zgarganda LocalStorage'ga saqlash va CSS variables'ni yangilash
  useEffect(() => {
    localStorage.setItem('app_theme', themeId);
    
    // CSS custom properties'ni yangilash
    const root = document.documentElement;
    Object.entries(themeColors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
  }, [themeId, themeColors]);

  // Theme mode o'zgarganda LocalStorage'ga saqlash
  useEffect(() => {
    localStorage.setItem('app_theme_mode', themeMode);
  }, [themeMode]);

  // Sidebar holati o'zgarganda saqlash
  useEffect(() => {
    localStorage.setItem('sidebar_expanded', sidebarExpanded);
  }, [sidebarExpanded]);

  const changeTheme = (newThemeId) => {
    setThemeId(newThemeId);
  };

  const changeThemeMode = (newMode) => {
    setThemeMode(newMode);
  };

  const toggleSidebar = () => {
    setSidebarExpanded(prev => !prev);
  };

  const value = {
    theme: customTheme,
    muiTheme,
    themeId,
    themeMode,
    actualMode,
    changeTheme,
    changeThemeMode,
    sidebarExpanded,
    setSidebarExpanded,
    toggleSidebar,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
