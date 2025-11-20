export const TELEGRAM_LANGS = ['uz', 'ru'];

export const getTelegramLang = (language) => {
    const code = typeof language === 'string' ? language.split('-')[0] : '';
    return TELEGRAM_LANGS.includes(code) ? code : 'uz';
};
