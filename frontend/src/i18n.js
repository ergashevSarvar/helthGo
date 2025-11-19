// src/i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation resources
const resources = {
    uz: {
        translation: {
            // Dashboard
            "dashboard": "Бош саҳифа",
            "welcome": "Хуш келибсиз",
            "search": "Қидириш...",

            // Stats Cards
            "total_students": "Жами Ўқувчилар",
            "active_teachers": "Фаол Ўқитувчилар",
            "revenue": "Даромад",
            "active_courses": "Фаол Курслар",
            "since_last_week": "Ўтган ҳафтадан бери",
            "total_courses": "Жами курслар",
            "medical_services": "Тиббий хизматлар",

            // Menu Items - General
            "teachers": "Ўқитувчилар",
            "students": "Ўқувчилар",
            "classes": "Синфлар",
            "courses": "Курслар",
            "payments": "Тўловлар",
            "reports": "Ҳисоботлар",
            "messages": "Хабарлар",
            "settings": "Созламалар",
            "profile": "Профил",

            // New Role-based Menu Items
            "doctors": "Шифокорлар",
            "doctor_schedules": "Иш вақтлари",
            "patients": "Беморлар",
            "queues": "Навбатлар",
            "top_categories": "Юқори категориялар",
            "categories": "Категориялар", 
            "low_categories": "Қуйи категориялар",
            
            // Menu Section Titles
            "menu_main": "АСОСИЙ",
            "menu_categories": "КАТЕГОРИЯЛАР",
            "menu_profile": "ПРОФИЛ",
            "menu_settings": "СОЗЛАМАЛАР",

            // Recent Activity
            "recent_activity": "Сўнгги Фаолият",
            "view_all": "Ҳаммасини кўриш",
            "dashboard_welcome_message": "Hadicha Medical тиббий марказига хуш келибсиз",
            "activity": "Фаолият",
            "name_course": "Исм / Курс",
            "date": "Сана",
            "status": "Ҳолат",
            "active": "Фаол",
            "completed": "Бажарилган",

            // Actions
            "logout": "Чиқиш",
            "exit_system": "Тизимдан чиқиш",
            "exit_confirm_title": "Тизимдан чиқишни тасдиқлайсизми?",
            "exit_confirm": "Ҳақиқатан ҳам тизимдан чиқмоқчимисиз?",
            "exit_confirm_text": "Тизимдан чиқишни тасдиқлайсизми?",
            "exit_yes": "Ҳа, чиқиш",
            "exit_cancel": "Бекор қилиш",

            // Footer
            "medical_center": "Тиббий марказ",
            
            // Dashboard Welcome
            "dashboard_welcome_message": "Hadicha Medical тиббий марказига хуш келибсиз. Барча хизматлар ва маълумотлар бу ерда.",

            // Profile
            "edit": "Таҳрирлаш",
            "save": "Сақлаш",
            "cancel": "Бекор қилиш",

            // Courses
            "create_course": "Курс яратиш",
            "edit_course": "Курсни таҳрирлаш",
            "name": "Номи",
            "code": "Код",
            "price": "Нарх",
            "duration": "Давомийлиги",
            "actions": "Амаллар",
            "inactive": "Нофаол",
            "all": "Барчаси",
            "description": "Тавсиф",
            "photo": "Расм",
            "no_data": "Маълумот йўқ",
            "confirm_delete_course": "Курсни ўчиришни тасдиқлайсизми?",
            "saved": "Сақланди",
            "created": "Яратилди",
            "save_failed": "Сақлашда хатолик",
            "forbidden_courses": "Бу бўлим учун рухсат йўқ (403)",

            "confirm_delete": "Ўчиришни тасдиқлайсизми?",
            "confirm_delete_course_text": "Қуйидаги курсни ўчиришни истайсизми?",
            "delete": "Ўчириш",

            // Additional translations
            "status": "Ҳолат",
            "completed": "Бажарилган",
            "medical_center": "Тиббий марказ",
            "exit_system": "Тизимдан чиқиш",
            "exit_confirm_title": "Тизимдан чиқиш",
            "exit_confirm_text": "Ҳақиқатан ҳам тизимдан чиқмоқчимисиз?",

            // Page Titles
            "page_dashboard": "Бош саҳифа",
            "page_doctors": "Шифокорлар",
            "page_doctors_subtitle": "Тиббий марказ шифокорлари бошқаруви",
            "page_doctor_working_hours": "Шифокор Иш Вақтлари",
            "page_doctor_working_hours_subtitle": "Шифокорлар иш жадвалини бошқариш",
            "page_profile": "Профил",
            "page_categories": "Категориялар",
            "page_top_categories": "Юқори категориялар",
            "page_low_categories": "Қуйи категориялар",
            "page_courses": "Курслар",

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
            "medical_services": "Медицинские услуги",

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
            "dashboard_welcome_message": "Добро пожаловать в медицинский центр Hadicha Medical",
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
            "dashboard_welcome_message": "Добро пожаловать в медицинский центр Hadicha Medical. Все услуги и информация здесь.",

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
            "medical_center": "Медицинский центр",
            "exit_system": "Выйти из системы",
            "exit_confirm_title": "Выход из системы",
            "exit_confirm_text": "Вы действительно хотите выйти из системы?",

            // Page Titles
            "page_dashboard": "Главная",
            "page_doctors": "Врачи",
            "page_doctors_subtitle": "Управление врачами медицинского центра",
            "page_doctor_working_hours": "Расписание врачей",
            "page_doctor_working_hours_subtitle": "Управление расписанием врачей",
            "page_profile": "Профиль",
            "page_categories": "Категории",
            "page_top_categories": "Верхние категории",
            "page_low_categories": "Подкатегории",
            "page_courses": "Курсы",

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
