// src/context/ThemeContext.js
import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { createTheme as createMuiTheme } from '@mui/material/styles';
import { getTheme } from '../theme/themes';
import api from '../api/axios';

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
  // User ma'lumotlarini o'qish
  const getUserData = () => {
    try {
      const userDataStr = localStorage.getItem('userData');
      if (userDataStr) {
        return JSON.parse(userDataStr);
      }
    } catch (error) {
      console.error('Error parsing userData:', error);
    }
    return null;
  };

  const [themeId, setThemeId] = useState(() => {
    // Avval userData'dan o'qish, keyin localStorage'dan
    const userData = getUserData();
    if (userData?.themeId) {
      return userData.themeId;
    }
    return localStorage.getItem('app_theme') || 'default';
  });

  const [themeMode, setThemeMode] = useState(() => {
    // Avval userData'dan o'qish, keyin localStorage'dan
    const userData = getUserData();
    if (userData?.themeMode) {
      return userData.themeMode;
    }
    return localStorage.getItem('app_theme_mode') || 'light';
  });

  const [sidebarExpanded, setSidebarExpanded] = useState(() => {
    // Avval userData'dan o'qish, keyin localStorage'dan
    const userData = getUserData();
    if (userData?.sidebarExpanded !== undefined) {
      return userData.sidebarExpanded === 'true' || userData.sidebarExpanded === true;
    }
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

  // Dark mode tanlanganda, alohida dark theme ishlatamiz
  // Light mode tanlanganda, tanlangan themeId'dan foydalanamiz
  const effectiveThemeId = actualMode === 'dark' ? 'dark' : themeId;
  const customTheme = getTheme(effectiveThemeId);

  // Dark mode uchun alohida rang palitrasi, light mode uchun tanlangan theme ranglari
  const themeColors = customTheme.colors;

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

  // User login qilganda yoki userData o'zgarganda interface settings'ni yuklash
  useEffect(() => {
    const loadUserSettings = async () => {
      try {
        const userData = getUserData();
        if (userData?.id) {
          const response = await api.post('/api/user/userById', { userId: userData.id });
          if (response.data.resultCode === 0 && response.data.data) {
            const user = response.data.data;
            
            // Interface settings'ni yangilash
            if (user.themeMode) {
              setThemeMode(user.themeMode);
              localStorage.setItem('app_theme_mode', user.themeMode);
            }
            if (user.themeId) {
              setThemeId(user.themeId);
              localStorage.setItem('app_theme', user.themeId);
            }
            if (user.sidebarExpanded !== undefined) {
              const expanded = user.sidebarExpanded === 'true' || user.sidebarExpanded === true;
              setSidebarExpanded(expanded);
              localStorage.setItem('sidebar_expanded', expanded.toString());
            }
            
            // LocalStorage'dagi userData'ni yangilash
            const updatedUserData = { ...userData, ...user };
            localStorage.setItem('userData', JSON.stringify(updatedUserData));
          }
        }
      } catch (error) {
        console.error('Error loading user settings:', error);
      }
    };
    
    loadUserSettings();
  }, []); // Faqat bir marta ishga tushadi

  // userData localStorage'da o'zgarganda interface settings'ni yangilash
  useEffect(() => {
    const checkUserData = () => {
      const userData = getUserData();
      if (userData?.id) {
        // Interface settings'ni yangilash
        // Har safar localStorage'dan o'qib, current state bilan solishtiramiz
        const currentThemeMode = localStorage.getItem('app_theme_mode') || 'light';
        const currentThemeId = localStorage.getItem('app_theme') || 'default';
        const currentSidebarExpanded = localStorage.getItem('sidebar_expanded') === 'true';
        
        if (userData.themeMode && userData.themeMode !== currentThemeMode) {
          setThemeMode(userData.themeMode);
          localStorage.setItem('app_theme_mode', userData.themeMode);
        }
        if (userData.themeId && userData.themeId !== currentThemeId) {
          setThemeId(userData.themeId);
          localStorage.setItem('app_theme', userData.themeId);
        }
        if (userData.sidebarExpanded !== undefined) {
          const expanded = userData.sidebarExpanded === 'true' || userData.sidebarExpanded === true;
          if (expanded !== currentSidebarExpanded) {
            setSidebarExpanded(expanded);
            localStorage.setItem('sidebar_expanded', expanded.toString());
          }
        }
      }
    };

    // Storage event listener (boshqa tab'da o'zgarishlar uchun)
    const handleStorageChange = (e) => {
      if (e.key === 'userData' && e.newValue) {
        checkUserData();
      }
    };

    // Custom event listener (o'z tab'da o'zgarishlar uchun)
    const handleCustomStorageChange = () => {
      checkUserData();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userDataUpdated', handleCustomStorageChange);

    // Initial check
    checkUserData();

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userDataUpdated', handleCustomStorageChange);
    };
  }, []); // Faqat bir marta ishga tushadi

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

  // Interface settings'ni API'ga saqlash funksiyasi (debounced)
  const saveInterfaceSettings = async (settings) => {
    try {
      const userData = getUserData();
      if (userData?.id) {
        await api.put('/api/user/profile', {
          themeMode: settings.themeMode !== undefined ? settings.themeMode : themeMode,
          themeId: settings.themeId !== undefined ? settings.themeId : themeId,
          sidebarExpanded: settings.sidebarExpanded !== undefined ? settings.sidebarExpanded : sidebarExpanded.toString(),
        });
        // LocalStorage'dagi userData'ni yangilash
        const updatedUserData = { ...userData, ...settings };
        localStorage.setItem('userData', JSON.stringify(updatedUserData));
      }
    } catch (error) {
      console.error('Error saving interface settings:', error);
    }
  };

  const changeTheme = (newThemeId) => {
    setThemeId(newThemeId);
    // API'ga saqlash
    saveInterfaceSettings({ themeId: newThemeId });
  };

  const changeThemeMode = (newMode) => {
    setThemeMode(newMode);
    // API'ga saqlash
    saveInterfaceSettings({ themeMode: newMode });
  };

  const toggleSidebar = () => {
    setSidebarExpanded(prev => {
      const newValue = !prev;
      // API'ga saqlash
      saveInterfaceSettings({ sidebarExpanded: newValue.toString() });
      return newValue;
    });
  };

  const setSidebarExpandedWithSave = (expanded) => {
    setSidebarExpanded(expanded);
    // API'ga saqlash
    saveInterfaceSettings({ sidebarExpanded: expanded.toString() });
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
    setSidebarExpanded: setSidebarExpandedWithSave,
    toggleSidebar,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
