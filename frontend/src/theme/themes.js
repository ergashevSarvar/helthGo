// src/theme/themes.js
export const themes = {
  default: {
    id: 'default',
    name: 'Default',
    nameUz: 'Standart',
    nameRu: 'Стандартный',
    colors: {
      primary: '#465399',
      primaryLight: '#4C5BA7',
      primaryDark: '#3a4680',
      secondary: '#808BC1',
      accent: '#5D6DBF',
      background: '#f8f9fa',
      surface: '#ffffff',
      text: '#2c3e50',
      textLight: '#6c757d',
      success: '#28a745',
      warning: '#ffc107',
      error: '#dc3545',
      info: '#17a2b8',
    }
  },
  brand: {
    id: 'brand',
    name: 'Brand',
    nameUz: 'Brend',
    nameRu: 'Бренд',
    colors: {
      primary: '#0891b2',
      primaryLight: '#06b6d4',
      primaryDark: '#0e7490',
      secondary: '#67e8f9',
      accent: '#22d3ee',
      background: '#f0f9ff',
      surface: '#ffffff',
      text: '#164e63',
      textLight: '#475569',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
    }
  },
  teal: {
    id: 'teal',
    name: 'Teal',
    nameUz: 'Moviy-yashil',
    nameRu: 'Бирюзовый',
    colors: {
      primary: '#059669',
      primaryLight: '#10b981',
      primaryDark: '#047857',
      secondary: '#34d399',
      accent: '#6ee7b7',
      background: '#f0fdf4',
      surface: '#ffffff',
      text: '#064e3b',
      textLight: '#065f46',
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
      info: '#3b82f6',
    }
  },
  rose: {
    id: 'rose',
    name: 'Rose',
    nameUz: 'Pushti',
    nameRu: 'Розовый',
    colors: {
      primary: '#e11d48',
      primaryLight: '#f43f5e',
      primaryDark: '#be123c',
      secondary: '#fb7185',
      accent: '#fda4af',
      background: '#fff1f2',
      surface: '#ffffff',
      text: '#881337',
      textLight: '#9f1239',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#dc2626',
      info: '#3b82f6',
    }
  }
};

export const getTheme = (themeId = 'default') => {
  return themes[themeId] || themes.default;
};

export const getThemeList = () => {
  return Object.values(themes);
};
