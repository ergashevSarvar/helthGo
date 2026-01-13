// src/theme/themes.js
export const themes = {
  default: {
    id: 'default',
    name: 'Default Blue',
    nameUz: 'Standart Ko\'k',
    nameRu: 'Стандартный Синий',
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
  ocean: {
    id: 'ocean',
    name: 'Ocean Breeze',
    nameUz: 'Okean Shamoli',
    nameRu: 'Океанский Бриз',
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
  sunset: {
    id: 'sunset',
    name: 'Sunset Glow',
    nameUz: 'Quyosh Botishi',
    nameRu: 'Закат',
    colors: {
      primary: '#f97316',
      primaryLight: '#fb923c',
      primaryDark: '#ea580c',
      secondary: '#fbbf24',
      accent: '#f59e0b',
      background: '#fffbeb',
      surface: '#ffffff',
      text: '#78350f',
      textLight: '#92400e',
      success: '#22c55e',
      warning: '#eab308',
      error: '#dc2626',
      info: '#06b6d4',
    }
  },
  forest: {
    id: 'forest',
    name: 'Forest Green',
    nameUz: 'O\'rmon Yashil',
    nameRu: 'Лесной Зелёный',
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
  purple: {
    id: 'purple',
    name: 'Royal Purple',
    nameUz: 'Qirollik Binafsha',
    nameRu: 'Королевский Фиолетовый',
    colors: {
      primary: '#7c3aed',
      primaryLight: '#8b5cf6',
      primaryDark: '#6d28d9',
      secondary: '#a78bfa',
      accent: '#c4b5fd',
      background: '#faf5ff',
      surface: '#ffffff',
      text: '#4c1d95',
      textLight: '#5b21b6',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444',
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
