// src/telegram/components/TelegramLanguageToggle.jsx
import React from 'react';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { RussiaFlag, UzbekistanFlag } from '../../components/LanguageSwitcher';

const languageOrder = ['uz', 'ru', 'en'];

const baseStyles = {
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    borderRadius: 10,
    padding: '6px 10px',
    boxShadow: '0 10px 24px rgba(0,0,0,0.08)',
    backgroundColor: '#ffffff',
    '&:active': { transform: 'scale(0.98)' },
};

export default function TelegramLanguageToggle({ sx = {}, ariaLabel }) {
    const { i18n } = useTranslation();
    const activeLangCode = languageOrder.includes(i18n.language?.split('-')[0])
        ? i18n.language.split('-')[0]
        : 'uz';

    const toggleLanguage = () => {
        const currentIndex = languageOrder.indexOf(activeLangCode);
        const nextLang = languageOrder[(currentIndex + 1) % languageOrder.length];
        i18n.changeLanguage(nextLang);
        localStorage.setItem('i18nextLng', nextLang);
    };

    return (
        <Box onClick={toggleLanguage} aria-label={ariaLabel} sx={{ ...baseStyles, ...sx }}>
            {activeLangCode === 'ru' ? <RussiaFlag /> : <UzbekistanFlag />}
        </Box>
    );
}
