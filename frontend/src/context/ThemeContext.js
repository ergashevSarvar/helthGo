// src/context/ThemeContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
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

  const theme = getTheme(themeId);

  // Theme o'zgarganda LocalStorage'ga saqlash va CSS variables'ni yangilash
  useEffect(() => {
    localStorage.setItem('app_theme', themeId);
    
    // CSS custom properties'ni yangilash
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
  }, [themeId, theme]);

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
    theme,
    themeId,
    changeTheme,
    sidebarExpanded,
    setSidebarExpanded,
    toggleSidebar,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
