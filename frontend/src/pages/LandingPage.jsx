import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  useTheme,
  alpha,
  IconButton,
  Avatar,
  Paper,
  Fab,
  Zoom,
  Menu,
  MenuItem
} from '@mui/material';
import { keyframes } from '@emotion/react';

// Icons
import ShieldIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import AutoGraphIcon from '@mui/icons-material/AutoGraph';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import StarIcon from '@mui/icons-material/Star';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

// Assets
import d1 from '../assets/d1.png';
import d2 from '../assets/d2.png';
import d3 from '../assets/d3.png';
import d4 from '../assets/d4.png';
import d5 from '../assets/d5.png';
import m1 from '../assets/m1.PNG';
import m2 from '../assets/m2.PNG';

// Animations
const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
  100% { transform: translateY(0px); }
`;

const floatReverse = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(20px); }
  100% { transform: translateY(0px); }
`;

const pulseGlow = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(0, 114, 255, 0.4); }
  70% { box-shadow: 0 0 0 20px rgba(0, 114, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(0, 114, 255, 0); }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
`;

// Constants
const features = [
  {
    icon: <ShieldIcon sx={{ fontSize: 40, color: '#00C6FF' }} />,
    title: 'Yuqori Xavfsizlik',
    description: 'Ma\'lumotlaringiz eng zamonaviy shifrlash usullari bilan himoyalangan.'
  },
  {
    icon: <SpeedIcon sx={{ fontSize: 40, color: '#0072FF' }} />,
    title: 'Tezkor Ishlash',
    description: 'Tizim soniyaning mingdan bir bo\'lagida so\'rovlarni qayta ishlaydi.'
  },
  {
    icon: <AutoGraphIcon sx={{ fontSize: 40, color: '#00C6FF' }} />,
    title: 'Aniq Analitika',
    description: 'Barcha moliyaviy va operatsion ma\'lumotlar bir joyda mujassam.'
  },
  {
    icon: <SupportAgentIcon sx={{ fontSize: 40, color: '#0072FF' }} />,
    title: '24/7 Qo\'llab-quvvatlash',
    description: 'Sizning biznesingiz uchun doimo uzluksiz texnik yordam.'
  }
];

const pricingPlans = [
  {
    title: 'Boshlang\'ich',
    price: '99k',
    period: '/oyiga',
    features: ['1000 ta mijoz', 'Asosiy hisobotlar', '1 ta shifokor profili', 'Telegram bot orqali bron'],
    buttonText: 'Tanlash',
    highlighted: false
  },
  {
    title: 'Professional',
    price: '299k',
    period: '/oyiga',
    features: ['Cheksiz mijozlar', 'Kengaytirilgan analitika', '10 ta shifokor profili', 'To\'lov tizimlari integratsiyasi', '24/7 yordam'],
    buttonText: 'Hoziroq boshlash',
    highlighted: true
  },
  {
    title: 'Korporativ',
    price: 'Kelishilgan',
    period: '',
    features: ['Cheksiz filiallar', 'Maxsus funksional', 'Shaxsiy menejer', 'O\'z domenida bot'],
    buttonText: 'Bog\'lanish',
    highlighted: false
  }
];

const testimonials = [
  {
    name: "Dr. Alisher Valiyev",
    role: "Klinika rahbari",
    comment: "Ushbu tizim bizning ishimizni 3 barobar tezlashtirdi. Bemordan navbat kutish asabbuzarliklari yo'qoldi.",
    avatar: "https://i.pravatar.cc/150?img=11"
  },
  {
    name: "Nargiza Karimova",
    role: "Bosh administrator",
    comment: "Juda qulay interfeys, asosiysi hamma narsa bitta oynada joylashgan. Analitika bo'limi ajoyib ishlangan.",
    avatar: "https://i.pravatar.cc/150?img=5"
  },
  {
    name: "Sardor Rustamov",
    role: "Stomatolog",
    comment: "Telegram bot orqali yozilish funksiyasi orqali yangi mijozlar oqimi 40% ga oshdi!",
    avatar: "https://i.pravatar.cc/150?img=12"
  }
];


// --- TRANSLATIONS ---
const tDict = {
  uz: {
    nav: ['Imkoniyatlar', 'Afzalliklar', 'Narxlar', 'Fikrlar'],
    registerBtn: "Ro'yxatdan o'tish",
    loginBtn: "Tizimga kirish",
    heroTitle1: "Klinikangiz uchun ",
    heroTitle2: "Aqlli Boshqaruv",
    heroDesc: "Shifokorlar ish vaqti, bemorlar navbati, moliyaviy hisobotlar va Telegram orqali avtomatik yozilish — barchasi bitta innovatsion platformada.",
    heroBtn1: "Bepul Sinab Ko'rish",
    heroBtn2: "Batafsil",
    dashboardTitle1: "Zamonaviy ",
    dashboardTitle2: "Boshqaruv Paneli",
    dashboardDesc: "Hammasi sizning nazoratingizda. Batafsil hisobotlar, tushumlar va mijozlar bazasini bir joydan boshqaring.",
    telegramTitle1: "Telegram Orqali ",
    telegramTitle2: "Online Yozilish",
    telegramDesc: "Bemorlar endi klinika raqamini terib ovora bo'lishmaydi. Bizning avtomatlashtirilgan Telegram bot orqali ular o'zlariga qulay vaqtni tanlab, 1 daqiqa ichida shifokor qabuliga yozilishlari mumkin.",
    telegramItems: [
      'Bemor xabarnomalarni Telegramdan oladi',
      'Shifokor grafikiga to\'g\'ridan-to\'g\'ri tushadi',
      'Administratorlar ishi 70% ga yengillashadi',
      'To\'lovlarni bot orqali qabul qilish (Payme/Click)'
    ],
    featuresTitle: "Nima uchun aynan biz?",
    featuresDesc: "Sizning biznesingiz muvaffaqiyati uchun yaratilgan afzalliklar",
    pricingTitle: "Hamyonbop Tarflar",
    pricingDesc: "O'z klienkangiz hajmidan kelib chiqib mos tarifni tanlang",
    testimonialsTitle: "Mijozlarimiz fikrlari",
    ctaTitle: "Bugunoq samaradorlikni oshiring",
    ctaDesc: "Tizimga ulanish bepul va hech qanday yashirin to'lovlarsiz.",
    ctaBtn: "Tizimga kirish",
    footerRight: "Barcha huquqlar himoyalangan.",
    upBtn: "Tepaga"
  },
  ru: {
    nav: ['Возможности', 'Преимущества', 'Цены', 'Отзывы'],
    registerBtn: "Регистрация",
    loginBtn: "Войти",
    heroTitle1: "Умное Управление ",
    heroTitle2: "Для Вашей Клиники",
    heroDesc: "График работы врачей, очередь пациентов, финансовые отчеты и автоматическая запись через Telegram — всё в одной инновационной платформе.",
    heroBtn1: "Попробовать бесплатно",
    heroBtn2: "Подробнее",
    dashboardTitle1: "Современная ",
    dashboardTitle2: "Панель Управления",
    dashboardDesc: "Всё под вашим контролем. Управляйте подробными отчетами, доходами и базой клиентов из одного места.",
    telegramTitle1: "Онлайн Запись Через ",
    telegramTitle2: "Telegram",
    telegramDesc: "Пациентам больше не нужно звонить в клинику. Через нашего автоматизированного Telegram бота они могут выбрать удобное время и записаться к врачу за 1 минуту.",
    telegramItems: [
      'Пациент получает уведомления в Telegram',
      'Запись попадает прямо в график врача',
      'Работа администратора облегчается на 70%',
      'Прием платежей через бота (Payme/Click)'
    ],
    featuresTitle: "Почему именно мы?",
    featuresDesc: "Преимущества, созданные для успеха вашего бизнеса",
    pricingTitle: "Доступные Тарифы",
    pricingDesc: "Выберите подходящий тариф в зависимости от размера вашей клиники",
    testimonialsTitle: "Отзывы наших клиентов",
    ctaTitle: "Повысьте эффективность уже сегодня",
    ctaDesc: "Подключение к системе бесплатно и без скрытых платежей.",
    ctaBtn: "Войти в систему",
    footerRight: "Все права защищены.",
    upBtn: "Наверх"
  }
};

const tFeatures = {
  uz: [
    { title: 'Yuqori Xavfsizlik', description: 'Ma\'lumotlaringiz eng zamonaviy shifrlash usullari bilan himoyalangan.' },
    { title: 'Tezkor Ishlash', description: 'Tizim soniyaning mingdan bir bo\'lagida so\'rovlarni qayta ishlaydi.' },
    { title: 'Aniq Analitika', description: 'Barcha moliyaviy va operatsion ma\'lumotlar bir joyda mujassam.' },
    { title: '24/7 Qo\'llab-quvvatlash', description: 'Sizning biznesingiz uchun doimo uzluksiz texnik yordam.' }
  ],
  ru: [
    { title: 'Высокая Безопасность', description: 'Ваши данные защищены современными методами шифрования.' },
    { title: 'Быстрая Работа', description: 'Система обрабатывает запросы за миллисекунды.' },
    { title: 'Точная Аналитика', description: 'Вся финансовая и операционная информация собрана в одном месте.' },
    { title: '24/7 Поддержка', description: 'Непрерывная техническая поддержка для вашего бизнеса.' }
  ]
};

const tPricing = {
  uz: [
    { title: 'Boshlang\'ich', price: '99k', period: '/oyiga', features: ['1000 ta mijoz', 'Asosiy hisobotlar', '1 ta shifokor profili', 'Telegram bot orqali bron'], buttonText: 'Tanlash' },
    { title: 'Professional', price: '299k', period: '/oyiga', features: ['Cheksiz mijozlar', 'Kengaytirilgan analitika', '10 ta shifokor profili', 'To\'lov tizimlari integratsiyasi', '24/7 yordam'], buttonText: 'Hoziroq boshlash' },
    { title: 'Korporativ', price: 'Kelishilgan', period: '', features: ['Cheksiz filiallar', 'Maxsus funksional', 'Shaxsiy menejer', 'O\'z domenida bot'], buttonText: 'Bog\'lanish' }
  ],
  ru: [
    { title: 'Базовый', price: '99k', period: '/месяц', features: ['1000 клиентов', 'Базовые отчеты', '1 профиль врача', 'Запись через Telegram бот'], buttonText: 'Выбрать' },
    { title: 'Профессиональный', price: '299k', period: '/месяц', features: ['Безлимит клиентов', 'Расширенная аналитика', '10 профилей врачей', 'Интеграция систем оплаты', '24/7 поддержка'], buttonText: 'Начать сейчас' },
    { title: 'Корпоративный', price: 'Свой тариф', period: '', features: ['Безлимит филиалов', 'Специальный функционал', 'Личный менеджер', 'Бот на своем домене'], buttonText: 'Связаться' }
  ]
};

const tTestimonials = {
  uz: [
    { name: "Dr. Alisher Valiyev", role: "Klinika rahbari", comment: "Ushbu tizim bizning ishimizni 3 barobar tezlashtirdi. Bemordan navbat kutish asabbuzarliklari yo'qoldi.", avatar: "https://i.pravatar.cc/150?img=11" },
    { name: "Nargiza Karimova", role: "Bosh administrator", comment: "Juda qulay interfeys, asosiysi hamma narsa bitta oynada joylashgan. Analitika bo'limi ajoyib ishlangan.", avatar: "https://i.pravatar.cc/150?img=5" },
    { name: "Sardor Rustamov", role: "Stomatolog", comment: "Telegram bot orqali yozilish funksiyasi orqali yangi mijozlar oqimi 40% ga oshdi!", avatar: "https://i.pravatar.cc/150?img=12" }
  ],
  ru: [
    { name: "Д-р Алишер Валиев", role: "Руководитель клиники", comment: "Эта система ускорила нашу работу в 3 раза. Проблеми с очередями исчезли.", avatar: "https://i.pravatar.cc/150?img=11" },
    { name: "Наргиза Каримова", role: "Администратор", comment: "Очень удобный интерфейс. Больше всего порадовал модуль аналитики.", avatar: "https://i.pravatar.cc/150?img=5" },
    { name: "Сардор Рустамов", role: "Стоматолог", comment: "Благодаря записи через Telegram поток новых клиентов вырос на 40%!", avatar: "https://i.pravatar.cc/150?img=12" }
  ]
};
// ----------------------

// Context is needed if we want to hook into the global theme, but for this standalone landing page
// we can also maintain its own brilliant looking standalone theme or hook into the existing one if desired.

export default function LandingPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);

  const [lang, setLang] = useState(() => {
    return localStorage.getItem('guestLang') || 'uz';
  });
  const t = tDict[lang];
  const feats = tFeatures[lang];
  const prices = tPricing[lang];
  const tests = tTestimonials[lang];

  const [anchorElLang, setAnchorElLang] = useState(null);

  const handleLangMenuOpen = (event) => {
    setAnchorElLang(event.currentTarget);
  };

  const handleLangMenuClose = () => {
    setAnchorElLang(null);
  };

  const changeLanguage = (newLang) => {
    setLang(newLang);
    localStorage.setItem('guestLang', newLang);
    handleLangMenuClose();
  };

  // Set default to false (Light mode), check localStorage first
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('guestTheme');
    return savedTheme ? savedTheme === 'dark' : false;
  });

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('guestTheme', newTheme ? 'dark' : 'light');
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      setScrollY(scrollPos);
    };
    // Listen on both window and document to catch any scrolling element
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      try {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {
        element.scrollIntoView(true);
      }
    }
  };

  const scrollToTop = () => {
    const element = document.getElementById('top-anchor');
    if (element) {
      try {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) {
        element.scrollIntoView(true);
      }
    } else {
      window.scrollTo(0, 0);
    }
  };

  const currentTheme = {
    bg: isDarkMode ? '#0B0F19' : '#F8FAFC',
    bgSecondary: isDarkMode ? '#0F1523' : '#FFFFFF',
    text: isDarkMode ? 'white' : '#1E293B',
    textSecondary: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(30,41,59,0.7)',
    cardBg: isDarkMode ? 'rgba(255,255,255,0.03)' : '#FFFFFF',
    cardBorder: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
  };

  return (
    <Box sx={{ bgcolor: currentTheme.bg, color: currentTheme.text, minHeight: '100vh', overflowX: 'hidden', fontFamily: 'Inter, sans-serif', transition: 'background-color 0.3s' }}>

      {/* Hidden anchor at the very top for scrolling */}
      <div id="top-anchor" style={{ position: 'absolute', top: 0, left: 0 }} />

      {/* Navbar overlay */}
      <Box sx={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        px: { xs: 2, md: 6 },
        py: 2,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 1000,
        background: scrollY > 50
          ? (isDarkMode ? alpha('#0B0F19', 0.9) : alpha('#FFFFFF', 0.9))
          : (isDarkMode ? alpha('#0B0F19', 0.4) : alpha('#FFFFFF', 0.4)),
        backdropFilter: 'blur(12px)',
        borderBottom: scrollY > 50
          ? (isDarkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.05)')
          : '1px solid transparent',
        transition: 'all 0.3s ease'
      }}>
        <Typography variant="h5" sx={{ fontWeight: 800, background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          HelthGo
        </Typography>

        {/* Center Navigation Links - hidden on small screens */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 4, alignItems: 'center' }}>
          {t.nav.map((item, index) => {
            const idMap = ['dashboard', 'features', 'pricing', 'testimonials'];
            return (
              <Typography
                key={item}
                onClick={() => scrollToSection(idMap[index])}
                sx={{
                  fontWeight: 500,
                  color: currentTheme.text,
                  cursor: 'pointer',
                  position: 'relative',
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    width: '0',
                    height: '2px',
                    bottom: '-4px',
                    left: '0',
                    backgroundColor: '#00C6FF',
                    transition: 'width 0.3s ease'
                  },
                  '&:hover::after': { width: '100%' }
                }}
              >
                {item}
              </Typography>
            );
          })}
        </Box>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>

          {/* Language Selector */}
          <Button
            onClick={handleLangMenuOpen}
            sx={{ color: currentTheme.text, minWidth: 'auto', fontWeight: 600, display: 'flex', gap: 1, alignItems: 'center' }}
          >
            {lang === 'uz' ? (
              <><img src="https://flagcdn.com/w20/uz.png" width="20" alt="UZ" /> O'Z</>
            ) : (
              <><img src="https://flagcdn.com/w20/ru.png" width="20" alt="RU" /> RU</>
            )}
          </Button>
          <Menu
            anchorEl={anchorElLang}
            open={Boolean(anchorElLang)}
            onClose={handleLangMenuClose}
            sx={{ mt: 1 }}
          >
            <MenuItem onClick={() => changeLanguage('uz')} sx={{ display: 'flex', gap: 1 }}>
              <img src="https://flagcdn.com/w20/uz.png" width="20" alt="UZ" /> O'zbekcha
            </MenuItem>
            <MenuItem onClick={() => changeLanguage('ru')} sx={{ display: 'flex', gap: 1 }}>
              <img src="https://flagcdn.com/w20/ru.png" width="20" alt="RU" /> Русский
            </MenuItem>
          </Menu>

          <IconButton
            onClick={toggleTheme}
            sx={{ color: currentTheme.text }}
          >
            {isDarkMode ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
          <Button
            variant="outlined"
            onClick={() => navigate('/register')}
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              borderRadius: '30px',
              textTransform: 'none',
              fontWeight: 600,
              px: 3,
              borderColor: currentTheme.textSecondary,
              color: currentTheme.text,
              '&:hover': {
                borderColor: '#00C6FF',
                background: 'rgba(0, 198, 255, 0.05)'
              }
            }}
          >
            {t.registerBtn}
          </Button>
          <Button
            variant="contained"
            onClick={() => navigate('/login')}
            sx={{
              borderRadius: '30px',
              textTransform: 'none',
              fontWeight: 600,
              px: 3,
              background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)',
              animation: `${pulseGlow} 2s infinite`,
              '&:hover': {
                background: 'linear-gradient(90deg, #0072FF 0%, #00C6FF 100%)',
                transform: 'scale(1.05)'
              },
              transition: 'all 0.3s ease'
            }}
          >
            {t.loginBtn}
          </Button>
        </Box>
      </Box>

      {/* HERO SECTION */}
      <Box sx={{
        position: 'relative',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        pt: 10,
        overflow: 'hidden'
      }}>
        {/* Abstract Background Shapes */}
        <Box sx={{ position: 'absolute', top: '10%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(0,198,255,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(40px)', animation: `${float} 10s infinite ease-in-out` }} />
        <Box sx={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(0,114,255,0.15) 0%, rgba(0,0,0,0) 70%)', borderRadius: '50%', filter: 'blur(60px)', animation: `${floatReverse} 15s infinite ease-in-out` }} />

        <Container maxWidth="lg">
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={6} sx={{ animation: `${fadeIn} 1s ease-out` }}>
              <Typography variant="h2" sx={{ fontWeight: 900, lineHeight: 1.1, mb: 3, fontSize: { xs: '2.5rem', md: '4rem' } }}>
                {t.heroTitle1} <br />
                <span style={{ background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{t.heroTitle2}</span>
              </Typography>
              <Typography variant="h6" sx={{ color: currentTheme.textSecondary, mb: 4, fontWeight: 400, lineHeight: 1.6 }}>
                {t.heroDesc}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/login')}
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    borderRadius: '30px',
                    px: 4, py: 1.5,
                    fontSize: '1.1rem',
                    textTransform: 'none',
                    fontWeight: 600,
                    background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)',
                    '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 10px 20px rgba(0, 114, 255, 0.4)' },
                    transition: 'all 0.3s'
                  }}
                >
                  {t.heroBtn1}
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  sx={{
                    borderRadius: '30px',
                    px: 4, py: 1.5,
                    fontSize: '1.1rem',
                    textTransform: 'none',
                    fontWeight: 600,
                    borderColor: currentTheme.textSecondary,
                    color: currentTheme.text,
                    '&:hover': { background: isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', borderColor: currentTheme.text },
                  }}
                >
                  {t.heroBtn2}
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6} sx={{ position: 'relative', display: { xs: 'none', md: 'block' } }}>
              <Box sx={{ position: 'relative', height: '600px', width: '100%', perspective: '1000px' }}>
                {/* 3D Dashboard Mockups */}
                <Box
                  component="img"
                  src={d1}
                  sx={{
                    position: 'absolute',
                    top: '10%',
                    right: '5%',
                    width: '90%',
                    borderRadius: '16px',
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                    transform: 'rotateY(-15deg) rotateX(5deg) translateZ(0)',
                    animation: `${float} 6s infinite ease-in-out`,
                    border: '1px solid rgba(255,255,255,0.1)'
                  }}
                />
                <Box
                  component="img"
                  src={m1}
                  sx={{
                    position: 'absolute',
                    bottom: '10%',
                    left: '5%',
                    width: '45%',
                    borderRadius: '24px',
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                    transform: 'translateZ(100px) rotateY(-5deg)',
                    animation: `${floatReverse} 7s infinite ease-in-out`,
                    border: '4px solid #1A2035'
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* DASHBOARDS SHOWCASE SECTION */}
      <Box id="dashboard" sx={{ py: 15, position: 'relative', background: currentTheme.bgSecondary, transition: 'background-color 0.3s', scrollMarginTop: '80px' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
              {t.dashboardTitle1} <span style={{ color: '#00C6FF' }}>{t.dashboardTitle2}</span>
            </Typography>
            <Typography variant="h6" sx={{ color: currentTheme.textSecondary, fontWeight: 400, maxWidth: '600px', mx: 'auto' }}>
              {t.dashboardDesc}
            </Typography>
          </Box>

          <Grid container spacing={4} sx={{ position: 'relative', perspective: '1200px' }}>
            <Grid item xs={12} md={8}>
              <Box
                component="img"
                src={d2}
                sx={{
                  width: '100%',
                  borderRadius: '16px',
                  border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none',
                  boxShadow: isDarkMode ? '0 30px 60px rgba(0,0,0,0.4)' : '0 20px 40px rgba(0,0,0,0.1)',
                  transition: 'transform 0.5s',
                  '&:hover': { transform: 'scale(1.02)' }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, height: '100%' }}>
                <Box
                  component="img"
                  src={d3}
                  sx={{
                    width: '100%',
                    flex: 1,
                    objectFit: 'cover',
                    borderRadius: '16px',
                    border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none',
                    boxShadow: isDarkMode ? '0 20px 40px rgba(0,0,0,0.3)' : '0 10px 20px rgba(0,0,0,0.05)',
                    transition: 'transform 0.5s',
                    '&:hover': { transform: 'translateX(-10px)' }
                  }}
                />
                <Box
                  component="img"
                  src={d4}
                  sx={{
                    width: '100%',
                    flex: 1,
                    objectFit: 'cover',
                    borderRadius: '16px',
                    border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none',
                    boxShadow: isDarkMode ? '0 20px 40px rgba(0,0,0,0.3)' : '0 10px 20px rgba(0,0,0,0.05)',
                    transition: 'transform 0.5s',
                    '&:hover': { transform: 'translateX(-10px)' }
                  }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* MOBILE BOOKING & TELEGRAM SECTION */}
      <Box sx={{ py: 15, position: 'relative' }}>
        <Container maxWidth="lg">
          <Grid container spacing={8} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box sx={{ position: 'relative', height: '600px', display: 'flex', justifyContent: 'center' }}>
                <Box
                  component="img"
                  src={m1}
                  sx={{
                    height: '90%',
                    borderRadius: '32px',
                    border: isDarkMode ? '8px solid #1A2035' : '8px solid #F1F5F9',
                    position: 'absolute',
                    left: '10%',
                    top: '5%',
                    transform: 'rotate(-5deg)',
                    boxShadow: isDarkMode ? '0 30px 60px rgba(0,0,0,0.5)' : '0 15px 30px rgba(0,0,0,0.1)',
                    animation: `${float} 8s infinite ease-in-out`
                  }}
                />
                <Box
                  component="img"
                  src={m2}
                  sx={{
                    height: '90%',
                    borderRadius: '32px',
                    border: isDarkMode ? '8px solid #1A2035' : '8px solid #F1F5F9',
                    position: 'absolute',
                    right: '10%',
                    top: '15%',
                    transform: 'rotate(5deg)',
                    boxShadow: isDarkMode ? '0 30px 60px rgba(0,0,0,0.5)' : '0 15px 30px rgba(0,0,0,0.1)',
                    animation: `${floatReverse} 9s infinite ease-in-out`
                  }}
                />
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="h3" sx={{ fontWeight: 800, mb: 3 }}>
                {t.telegramTitle1} <br />
                <span style={{ color: '#0072FF' }}>{t.telegramTitle2}</span>
              </Typography>
              <Typography variant="h6" sx={{ color: currentTheme.textSecondary, mb: 4, fontWeight: 400, lineHeight: 1.6 }}>
                {t.telegramDesc}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {t.telegramItems.map((item, i) => (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CheckCircleIcon sx={{ color: '#00C6FF' }} />
                    <Typography variant="h6" sx={{ fontWeight: 500 }}>{item}</Typography>
                  </Box>
                ))}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* FEATURES SECTION */}
      <Box id="features" sx={{ py: 15, background: currentTheme.bgSecondary, transition: 'background-color 0.3s', scrollMarginTop: '80px' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
              {t.featuresTitle}
            </Typography>
            <Typography variant="h6" sx={{ color: currentTheme.textSecondary, fontWeight: 400 }}>
              {t.featuresDesc}
            </Typography>
          </Box>
          <Grid container spacing={4}>
            {features.map((feature, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <Paper sx={{
                  p: 4,
                  height: '100%',
                  background: currentTheme.cardBg,
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${currentTheme.cardBorder}`,
                  borderRadius: '24px',
                  transition: 'all 0.3s',
                  boxShadow: isDarkMode ? 'none' : '0 10px 30px rgba(0,0,0,0.03)',
                  '&:hover': {
                    transform: 'translateY(-10px)',
                    background: isDarkMode ? 'rgba(255,255,255,0.08)' : '#F1F5F9',
                    borderColor: 'rgba(0,198,255,0.3)'
                  }
                }}>
                  <Box sx={{ mb: 3 }}>{feature.icon}</Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 2, color: currentTheme.text }}>
                    {feats[idx].title}
                  </Typography>
                  <Typography sx={{ color: currentTheme.textSecondary, lineHeight: 1.6 }}>
                    {feats[idx].description}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* FULL DASHBOARD PREVIEW */}
      <Box sx={{ py: 15 }}>
        <Container maxWidth="xl">
          <Box
            component="img"
            src={d5}
            sx={{
              width: '100%',
              borderRadius: '24px',
              border: isDarkMode ? '1px solid rgba(255,255,255,0.1)' : 'none',
              boxShadow: isDarkMode ? '0 40px 80px rgba(0,0,0,0.6)' : '0 20px 40px rgba(0,0,0,0.1)',
              display: 'block'
            }}
          />
        </Container>
      </Box>

      {/* PRICING SECTION */}
      <Box id="pricing" sx={{ py: 15, background: currentTheme.bgSecondary, transition: 'background-color 0.3s', scrollMarginTop: '80px' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
              {t.pricingTitle}
            </Typography>
            <Typography variant="h6" sx={{ color: currentTheme.textSecondary, fontWeight: 400 }}>
              {t.pricingDesc}
            </Typography>
          </Box>
          <Grid container spacing={4} justifyContent="center" alignItems="center">
            {prices.map((plan, idx) => (
              <Grid item xs={12} md={4} key={idx}>
                <Card sx={{
                  background: pricingPlans[idx].highlighted
                    ? (isDarkMode ? 'linear-gradient(180deg, rgba(0,114,255,0.1) 0%, rgba(0,0,0,0) 100%)' : 'linear-gradient(180deg, rgba(0,114,255,0.05) 0%, #FFFFFF 100%)')
                    : currentTheme.cardBg,
                  border: pricingPlans[idx].highlighted ? '1px solid #00C6FF' : `1px solid ${currentTheme.cardBorder}`,
                  borderRadius: '24px',
                  color: currentTheme.text,
                  boxShadow: isDarkMode ? 'none' : '0 15px 35px rgba(0,0,0,0.05)',
                  transform: pricingPlans[idx].highlighted ? 'scale(1.05)' : 'scale(1)',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: pricingPlans[idx].highlighted ? 'scale(1.08)' : 'scale(1.03)'
                  }
                }}>
                  <CardContent sx={{ p: 5, textAlign: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 600, mb: 2, color: pricingPlans[idx].highlighted ? '#0072FF' : currentTheme.text }}>
                      {plan.title}
                    </Typography>
                    <Typography variant="h3" sx={{ fontWeight: 800, mb: 1 }}>
                      {plan.price}<Typography component="span" variant="h6" sx={{ color: currentTheme.textSecondary }}>{plan.period}</Typography>
                    </Typography>
                    <Box sx={{ my: 4, display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {plan.features.map((feature, i) => (
                        <Typography key={i} sx={{ color: isDarkMode ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                          <CheckCircleIcon fontSize="small" sx={{ color: pricingPlans[idx].highlighted ? '#0072FF' : currentTheme.textSecondary }} />
                          {feature}
                        </Typography>
                      ))}
                    </Box>
                    <Button
                      variant={pricingPlans[idx].highlighted ? "contained" : "outlined"}
                      fullWidth
                      sx={{
                        borderRadius: '30px',
                        py: 1.5,
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '1.1rem',
                        ...(pricingPlans[idx].highlighted && {
                          background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)',
                        }),
                        ...(!pricingPlans[idx].highlighted && {
                          color: currentTheme.text,
                          borderColor: currentTheme.textSecondary
                        })
                      }}
                    >
                      {plan.buttonText}
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* TESTIMONIALS SECTION */}
      <Box id="testimonials" sx={{ py: 15, scrollMarginTop: '80px' }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 10 }}>
            <Typography variant="h3" sx={{ fontWeight: 800, mb: 2 }}>
              {t.testimonialsTitle}
            </Typography>
          </Box>
          <Grid container spacing={4}>
            {tests.map((test, idx) => (
              <Grid item xs={12} md={4} key={idx}>
                <Paper sx={{
                  p: 4,
                  background: currentTheme.cardBg,
                  borderRadius: '24px',
                  border: `1px solid ${currentTheme.cardBorder}`,
                  boxShadow: isDarkMode ? 'none' : '0 10px 30px rgba(0,0,0,0.03)',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <Box sx={{ display: 'flex', gap: 1, color: '#FFD700', mb: 3 }}>
                    {[1, 2, 3, 4, 5].map(star => <StarIcon key={star} />)}
                  </Box>
                  <Typography sx={{ color: currentTheme.textSecondary, fontStyle: 'italic', mb: 4, flex: 1, fontSize: '1.1rem', lineHeight: 1.6 }}>
                    "{test.comment}"
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar src={test.avatar} sx={{ width: 50, height: 50 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 700, color: currentTheme.text }}>{test.name}</Typography>
                      <Typography sx={{ color: currentTheme.textSecondary, fontSize: '0.9rem' }}>{test.role}</Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* FOOTER CTA */}
      <Box sx={{ py: 10, background: isDarkMode ? 'linear-gradient(180deg, #0F1523 0%, #0B0F19 100%)' : 'linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)', textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 3 }}>
            {t.ctaTitle}
          </Typography>
          <Typography variant="h6" sx={{ color: currentTheme.textSecondary, mb: 5, fontWeight: 400 }}>
            {t.ctaDesc}
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/login')}
            sx={{
              borderRadius: '30px',
              px: 6, py: 2,
              fontSize: '1.2rem',
              textTransform: 'none',
              fontWeight: 700,
              background: 'linear-gradient(90deg, #00C6FF 0%, #0072FF 100%)',
              '&:hover': { transform: 'scale(1.05)', boxShadow: '0 10px 30px rgba(0, 114, 255, 0.5)' },
              transition: 'all 0.3s',
              animation: `${pulseGlow} 2s infinite`
            }}
          >
            {t.ctaBtn}
          </Button>
          <Box sx={{ mt: 10, borderTop: `1px solid ${currentTheme.cardBorder}`, pt: 4, color: currentTheme.textSecondary }}>
            <Typography>&copy; 2026 HelthGo SaaS. {t.footerRight}</Typography>
          </Box>
        </Container>
      </Box>

      {/* Scroll to top FAB */}
      <Zoom in={scrollY > 200}>
        <Box
          sx={{
            position: 'fixed',
            bottom: 40,
            right: 40,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            cursor: 'pointer',
            transition: 'transform 0.3s ease',
            '&:hover': {
              transform: 'scale(1.05)'
            }
          }}
          onClick={scrollToTop}
        >
          <Typography sx={{ color: isDarkMode ? 'white' : '#1E293B', fontWeight: 700, fontSize: '1.2rem', display: { xs: 'none', sm: 'block' } }}>
            {t.upBtn}
          </Typography>
          <Fab
            size="medium"
            aria-label="scroll back to top"
            sx={{
              background: '#F15A42', // Orange/Red color from the reference image
              boxShadow: '0 10px 20px rgba(241, 90, 66, 0.4)',
              '&:hover': {
                background: '#E04830',
              }
            }}
          >
            <KeyboardArrowUpIcon sx={{ color: 'white', fontSize: 32 }} />
          </Fab>
        </Box>
      </Zoom>

    </Box>
  );
}
