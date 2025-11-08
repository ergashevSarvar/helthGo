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

            // Menu Items
            "teachers": "O'qituvchilar",
            "students": "O'quvchilar",
            "classes": "Sinflar",
            "courses": "Kurslar",
            "payments": "To'lovlar",
            "reports": "Hisobotlar",
            "messages": "Xabarlar",
            "settings": "Sozlamalar",
            "profile": "Profil",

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

            // Footer
            "education_center": "O'quv markaz",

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

            "confirm_delete": "O‘chirishni tasdiqlaysizmi?",
            "confirm_delete_course_text": "Quyidagi kursni o‘chirishni istaysizmi?",
            "delete": "O‘chirish",

        }
    },
    oz: {
        translation: {
            // Dashboard
            "dashboard": "Бош саҳифа",
            "welcome": "Хуш келибсиз",
            "search": "Қидириш...",

            // Stats Cards
            "total_students": "Жами ўқувчилар",
            "active_teachers": "Фаол ўқитувчилар",
            "revenue": "Даромад",
            "active_courses": "Фаол курслар",
            "since_last_week": "Ўтган ҳафтадан бери",
            "total_courses": "Жами курслар",

            // Menu Items
            "teachers": "Ўқитувчилар",
            "students": "Ўқувчилар",
            "classes": "Синфлар",
            "courses": "Курслар",
            "payments": "Тўловлар",
            "reports": "Ҳисоботлар",
            "messages": "Хабарлар",
            "settings": "Созламалар",
            "profile": "Профил",

            // Recent Activity
            "recent_activity": "Сўнгги фаолият",
            "view_all": "Ҳаммасини кўриш",
            "activity": "Фаолият",
            "name_course": "Исм / Курс",
            "date": "Сана",
            "status": "Ҳолат",
            "active": "Фаол",
            "completed": "Бажарилган",

            // Actions
            "logout": "Чиқиш",

            // Footer
            "education_center": "Ўқув маркази",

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
            "no_data": "Маълумот йўқ",
            "confirm_delete_course": "Курсни ўчиришни тасдиқлайсизми?",
            "saved": "Сақланди",
            "created": "Яратилди",
            "save_failed": "Сақлашда хатолик",
            "confirm_delete": "Ўчиришни тасдиқлайсизми?",
            "confirm_delete_course_text": "Қуйидаги курсни ўчиришни хоҳлайсизми?",
            "delete": "Ўчириш",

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

            // Menu Items
            "teachers": "Преподаватели",
            "students": "Студенты",
            "classes": "Классы",
            "courses": "Курсы",
            "payments": "Платежи",
            "reports": "Отчеты",
            "messages": "Сообщения",
            "settings": "Настройки",
            "profile": "Профиль",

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

            // Footer
            "education_center": "Учебный центр",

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

export default i18n;
