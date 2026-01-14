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

export const ThemeProvider = ({ children }) => {
  const [themeId, setThemeId] = useState(() => {
    // LocalStorage'dan theme'ni o'qish
    return localStorage.getItem('app_theme') || 'default';
  });

  const [sidebarExpanded, setSidebarExpanded] = useState(() => {
    // LocalStorage'dan sidebar holatini o'qish
    const saved = localStorage.getItem('sidebar_expanded');
    return saved !== null ? saved === 'true' : true; // Default: ochiq
  });

  const customTheme = getTheme(themeId);

  // MUI Theme'ni dynamic yaratish
  const muiTheme = useMemo(() => {
    return createMuiTheme({
      palette: {
        mode: 'light',
        primary: {
          main: customTheme.colors.primary,
          light: customTheme.colors.primaryLight,
          dark: customTheme.colors.primaryDark,
          contrastText: '#ffffff',
        },
        secondary: {
          main: customTheme.colors.secondary,
          contrastText: '#ffffff',
        },
        success: {
          main: customTheme.colors.success,
        },
        warning: {
          main: customTheme.colors.warning,
        },
        error: {
          main: customTheme.colors.error,
        },
        info: {
          main: customTheme.colors.info,
        },
        background: {
          default: customTheme.colors.background,
          paper: customTheme.colors.surface,
        },
        text: {
          primary: customTheme.colors.text,
          secondary: customTheme.colors.textLight,
        },
        divider: '#E2E8F0',
      },
      typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      },
    });
  }, [customTheme]);

  // Theme o'zgarganda LocalStorage'ga saqlash va CSS variables'ni yangilash
  useEffect(() => {
    localStorage.setItem('app_theme', themeId);
    
    // CSS custom properties'ni yangilash
    const root = document.documentElement;
    Object.entries(customTheme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
  }, [themeId, customTheme]);

  // Sidebar holati o'zgarganda saqlash
  useEffect(() => {
    localStorage.setItem('sidebar_expanded', sidebarExpanded);
  }, [sidebarExpanded]);

  const changeTheme = (newThemeId) => {
    setThemeId(newThemeId);
  };

  const toggleSidebar = () => {
    setSidebarExpanded(prev => !prev);
  };

  const value = {
    theme: customTheme,
    muiTheme,
    themeId,
    changeTheme,
    sidebarExpanded,
    setSidebarExpanded,
    toggleSidebar,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
