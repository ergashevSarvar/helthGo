// src/i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation resources
const resources = {
    uz: {
        translation: {
            // Dashboard
            "dashboard": "Bosh sahifa",
            "welcome": "Xush kelibsiz",
            "search": "Qidirish...",

            // Stats Cards
            "total_students": "Jami O'quvchilar",
            "active_teachers": "Faol O'qituvchilar",
            "revenue": "Daromad",
            "active_courses": "Faol Kurslar",
            "since_last_week": "O'tgan haftadan beri",
            "total_courses": "Jami kurslar",

            // Menu Items - General
            "teachers": "O'qituvchilar",
            "students": "O'quvchilar",
            "classes": "Sinflar",
            "courses": "Kurslar",
            "payments": "To'lovlar",
            "reports": "Hisobotlar",
            "messages": "Xabarlar",
            "settings": "Sozlamalar",
            "profile": "Profil",

            // New Role-based Menu Items
            "doctors": "Shifokorlar",
            "doctor_schedules": "Shifokor ish vaqtlari",
            "patients": "Bemorlar",
            "queues": "Navbatlar",
            "top_categories": "Yuqori kategoriyalar",
            "categories": "Kategoriyalar", 
            "low_categories": "Quyi kategoriyalar",
            
            // Menu Section Titles
            "menu_main": "ASOSIY",
            "menu_categories": "KATEGORIYALAR",
            "menu_profile": "PROFIL",
            "menu_settings": "SOZLAMALAR",

            // Recent Activity
            "recent_activity": "So'nggi Faoliyat",
            "view_all": "Hammasini ko'rish",
            "activity": "Faoliyat",
            "name_course": "Ism / Kurs",
            "date": "Sana",
            "status": "Holat",
            "active": "Faol",
            "completed": "Bajarilgan",

            // Actions
            "logout": "Chiqish",
            "exit_system": "Tizimdan chiqish",
            "exit_confirm_title": "Tizimdan chiqishni tasdiqlaysizmi?",
            "exit_confirm": "Haqiqatan ham tizimdan chiqmoqchimisiz?",
            "exit_confirm_text": "Barcha ma'lumotlar saqlanadi, lekin qayta kirish uchun login va parol kiritishingiz kerak bo'ladi.",
            "exit_yes": "Ha, chiqish",
            "exit_cancel": "Bekor qilish",

            // Footer
            "medical_center": "Tibbiy markaz",
            
            // Dashboard Welcome
            "dashboard_welcome_message": "Hadicha Medical tizimiga xush kelibsiz. Barcha xizmatlar va ma'lumotlar bu yerda.",

            // Profile
            "edit": "Tahrirlash",
            "save": "Saqlash",
            "cancel": "Bekor qilish",

            // Courses
            "create_course": "Kurs yaratish",
            "edit_course": "Kursni tahrirlash",
            "name": "Nomi",
            "code": "Kod",
            "price": "Narx",
            "duration": "Davomiyligi",
            "actions": "Amallar",
            "inactive": "Nofaol",
            "all": "Barchasi",
            "description": "Tavsif",
            "photo": "Rasm",
            "no_data": "Ma'lumot yo'q",
            "confirm_delete_course": "Kursni o'chirishni tasdiqlaysizmi?",
            "saved": "Saqlandi",
            "created": "Yaratildi",
            "save_failed": "Saqlashda xatolik",
            "forbidden_courses": "Bu bo'lim uchun ruxsat yo'q (403)",

            "confirm_delete": "O'chirishni tasdiqlaysizmi?",
            "confirm_delete_course_text": "Quyidagi kursni o'chirishni istaysizmi?",
            "delete": "O'chirish",

            // Additional translations
            "status": "Holat",
            "completed": "Bajarilgan",

        }
    },
    ru: {
        translation: {
            // Dashboard
            "dashboard": "Главная",
            "welcome": "Добро пожаловать",
            "search": "Поиск...",

            // Stats Cards
            "total_students": "Всего студентов",
            "active_teachers": "Активные преподаватели",
            "revenue": "Доход",
            "active_courses": "Активные курсы",
            "since_last_week": "С прошлой недели",
            "total_courses": "Всего курсов",

            // Menu Items - General
            "teachers": "Преподаватели",
            "students": "Студенты",
            "classes": "Классы",
            "courses": "Курсы",
            "payments": "Платежи",
            "reports": "Отчеты",
            "messages": "Сообщения",
            "settings": "Настройки",
            "profile": "Профиль",

            // New Role-based Menu Items
            "doctors": "Врачи",
            "doctor_schedules": "Расписание врачей",
            "patients": "Пациенты",
            "queues": "Очереди",
            "top_categories": "Верхние категории",
            "categories": "Категории",
            "low_categories": "Подкатегории",
            
            // Menu Section Titles
            "menu_main": "ОСНОВНОЕ",
            "menu_categories": "КАТЕГОРИИ",
            "menu_profile": "ПРОФИЛЬ",
            "menu_settings": "НАСТРОЙКИ",

            // Recent Activity
            "recent_activity": "Последняя активность",
            "view_all": "Показать все",
            "activity": "Активность",
            "name_course": "Имя / Курс",
            "date": "Дата",
            "status": "Статус",
            "active": "Активно",
            "completed": "Завершено",

            // Actions
            "logout": "Выход",
            "exit_system": "Выйти из системы",
            "exit_confirm_title": "Подтвердить выход из системы?",
            "exit_confirm": "Вы действительно хотите выйти из системы?",
            "exit_confirm_text": "Все данные будут сохранены, но для повторного входа потребуется ввести логин и пароль.",
            "exit_yes": "Да, выйти",
            "exit_cancel": "Отмена",

            // Footer
            "medical_center": "Медицинский центр",
            
            // Dashboard Welcome
            "dashboard_welcome_message": "Добро пожаловать в систему Hadicha Medical. Все услуги и информация здесь.",

            // Profile
            "edit": "Редактировать",
            "save": "Сохранить",
            "cancel": "Отмена",

            // Courses
            "create_course": "Создать курс",
            "edit_course": "Редактировать курс",
            "name": "Название",
            "code": "Код",
            "price": "Цена",
            "duration": "Длительность",
            "actions": "Действия",
            "inactive": "Неактивно",
            "all": "Все",
            "description": "Описание",
            "no_data": "Нет данных",
            "confirm_delete_course": "Подтвердить удаление курса?",
            "saved": "Сохранено",
            "created": "Создано",
            "save_failed": "Ошибка при сохранении",

            "confirm_delete": "Подтверждаете удаление?",
            "confirm_delete_course_text": "Вы уверены, что хотите удалить этот курс?",
            "delete": "Удалить",

            // Additional translations
            "status": "Статус",
            "completed": "Завершено",

        }
    }
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        fallbackLng: 'uz',
        debug: false,
        interpolation: {
            escapeValue: false
        },
        detection: {
            order: ['localStorage', 'navigator'],
            caches: ['localStorage']
        }
    });

// Clean up any old 'oz' language preference and set to 'uz'
if (typeof window !== 'undefined') {
    const currentLang = localStorage.getItem('i18nextLng');
    if (currentLang === 'oz') {
        localStorage.setItem('i18nextLng', 'uz');
        i18n.changeLanguage('uz');
    }
}

export default i18n;
