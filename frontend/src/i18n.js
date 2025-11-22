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
            "specializations": "Мутахассисликлар",
            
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
            "page_holidays": "Та'тиллар",
            "page_specializations": "Мутахассисликлар",
            "page_holidays_subtitle": "Шифокорлар та'тиllarini бошқариш",

            // Holidays
            "holidays": "Та'тиллар",
            "holidays_list": "Та'тиллар рўйхати",
            "holidays_total": "Жами {{count}} та та'тил",
            "holidays_no_data": "Ҳозирча та'тиллар рўйхати бўш",
            "holiday_doctor": "Шифокор",
            "holiday_type": "Тури",
            "holiday_description": "Тавсиф",
            "holiday_start_date": "Бошланиш вақти",
            "holiday_end_date": "Тугаш вақти",
            "holiday_create_title": "Янги та'тил қўшиш",
            "holiday_edit_title": "Та'тил маълумотларини таҳрирлаш",
            "holiday_view_title": "Та'тил маълумотлари",
            "holiday_search_placeholder": "Та'тил қидириш (шифокор, тавсиф, тур...)",
            "holiday_load_error": "Та'тиллар маълумотларини юклашда хатолик",
            "holiday_save_success": "Та'тил маълумотлари муваффақиятли сақланди!",
            "holiday_save_error": "Сақлашда хатолик юз берди",
            "holiday_validation_error": "Илтимос, барча мажбурий майдонларни тўлдиринг",
            "holiday_user_required": "Шифокор танлаш мажбурий",
            "holiday_start_date_required": "Бошланиш вақти киритиш мажбурий",
            "holiday_end_date_required": "Тугаш вақти киритиш мажбурий",
            "holiday_end_before_start": "Тугаш вақти бошланиш вақтидан олдин бўлиши мумкин эмас",
            "holiday_error": "Хатолик юз берди",
            "loading": "Маълумотлар юкланмоқда...",
            "close": "Ёпиш",

            // Specializations
            "add_new": "Янги қўшиш",
            "add_specialization": "Янги мутахассислик",
            "edit_specialization": "Мутахассисликни таҳрирлаш",
            "confirm_delete_specialization": "мутахассисликни ўчиришни истайсизми",
            "search_specializations": "Мутахассислик қидириш (номи, ID...)",

            // Smena (Shift)
            "smena": "Смена",
            "smena_day": "Кундузги",
            "smena_night": "Кечки",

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
            "specializations": "Специализации",
            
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
            "page_holidays": "Отпуска",
            "page_specializations": "Специализации",
            "page_holidays_subtitle": "Управление отпусками врачей",

            // Holidays
            "holidays": "Отпуска",
            "holidays_list": "Список отпусков",
            "holidays_total": "Всего {{count}} отпусков",
            "holidays_no_data": "Список отпусков пуст",
            "holiday_doctor": "Врач",
            "holiday_type": "Тип",
            "holiday_description": "Описание",
            "holiday_start_date": "Дата начала",
            "holiday_end_date": "Дата окончания",
            "holiday_create_title": "Добавить новый отпуск",
            "holiday_edit_title": "Редактировать отпуск",
            "holiday_view_title": "Информация об отпуске",
            "holiday_search_placeholder": "Поиск отпуска (врач, описание, тип...)",
            "holiday_load_error": "Ошибка при загрузке отпусков",
            "holiday_save_success": "Отпуск успешно сохранен!",
            "holiday_save_error": "Ошибка при сохранении",
            "holiday_validation_error": "Пожалуйста, заполните все обязательные поля",
            "holiday_user_required": "Выбор врача обязателен",
            "holiday_start_date_required": "Дата начала обязательна",
            "holiday_end_date_required": "Дата окончания обязательна",
            "holiday_end_before_start": "Дата окончания не может быть раньше даты начала",
            "holiday_error": "Произошла ошибка",
            "loading": "Загрузка данных...",
            "close": "Закрыть",

            // Specializations
            "add_new": "Добавить новое",
            "add_specialization": "Новая специализация",
            "edit_specialization": "Редактировать специализацию",
            "confirm_delete_specialization": "специализацию удалить?",
            "search_specializations": "Поиск специализации (название, ID...)",

            // Smena (Shift)
            "smena": "Смена",
            "smena_day": "Дневная",
            "smena_night": "Ночная",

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
