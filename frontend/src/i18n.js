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
            "hisobot": "Ҳисобот",
            "hisobotlar": "Ҳисоботлар",
            "summa": "Сумма",
            "tavsif": "Тавсиф",
            "tolov_turi": "Тўлов тури",
            "naqd": "Нақд",
            "elektron": "Электрон",
            "qoshish": "Қўшиш",
            "yaratilgan_sana": "Яратилган сана",
            "no_rows": "Маълумот йўқ",
            "rows_per_page": "Саҳифада қаторлар",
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
            "qr_scanner_menu": "QR kod",
            "qr_scanner_title": "QR kodni o'qing",
            "qr_scanner_instruction": "Kamerani QR kodga qarating",
            "qr_scanner_last_value": "Oxirgi o'qilgan qiymat",
            "qr_scanner_tg_hint": "Telegram ilovasida kamera ochildi, QR kodni skanerlang.",
            
            // Menu Section Titles
            "menu_main": "АСОСИЙ",
            "menu_categories": "КАТЕГОРИЯЛАР",
            "menu_profile": "ПРОФИЛ",
            "menu_settings": "СОЗЛАМАЛАР",

            // Recent Activity
            "recent_activity": "Сўнгги Фаолият",
            "recent_bookings": "Сўнгги навбатлар",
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

            // Bookings
            "bookings": "Брон қилиш",
            "page_bookings": "Брон қилиш",
            "page_bookings_subtitle": "Бронларни бошқариш",
            "booking_list": "Бронлар рўйхати",
            "booking_total": "Жами {{count}} та брон",
            "booking_no_data": "Ҳозирча бронлар рўйхати бўш",
            "booking_create_title": "Янги брон қўшиш",
            "booking_edit_title": "Брон маълумотларини таҳрирлаш",
            "booking_view_title": "Брон маълумотлари",
            "booking_search_placeholder": "Брон қидириш (бемор, шифокор, ID...)",
            "booking_load_error": "Бронлар маълумотларини юклашда хатолик",
            "booking_save_success": "Брон маълумотлари муваффақиятли сақланди!",
            "booking_save_error": "Сақлашда хатолик юз берди",
            "booking_delete_success": "Брон муваффақиятли ўчирилди!",
            "booking_delete_error": "Ўчиришда хатолик юз берди",
            "booking_validation_error": "Илтимос, барча мажбурий майдонларни тўлдиринг",
            "booking_patient": "Бемор",
            "booking_doctor": "Шифокор",
            "booking_status": "Ҳолат",
            "booking_status_payment": "Тўлов ҳолати",
            "booking_start_time": "Бошланиш вақти",
            "booking_finished_time": "Тугаш вақти",
            "booking_price": "Нарх",
            "booking_description": "Тавсиф",
            "booking_notes": "Эслатмалар",
            "booking_date_range": "Сана оралиғи",
            "booking_date_from": "Бошланиш санаси",
            "booking_date_to": "Тугаш санаси",
            "booking_filter_status": "Ҳолат бўйича филтр",
            "booking_filter_payment": "Тўлов бўйича филтр",
            "booking_status_created": "Яратилган",
            "booking_status_completed": "Якунланган",
            "booking_status_cancelled": "Бекор қилинган",
            "booking_status_arrived": "Етиб келган",
            "booking_status_pending": "Кутилмоқда",
            "booking_status_confirmed": "Тасдиқланган",
            "booking_payment_not_paid": "Тўланмаган",
            "booking_payment_paid": "Тўланган",
            "booking_payment_pending": "Тўланмаган",
            "booking_all_status": "Барча ҳолатлар",
            "booking_all_payment": "Барча тўловлар",
            "booking_online_live": "Онлайн/Жонли",
            "booking_type": "Тури",
            "phone": "Телефон",
            "service": "Хизмат",
            "visit_date": "Ташриф санаси",
            "visit_time": "Ташриф вақти",
            "created_date": "Яратилган сана",
            "sum": "сум",
            "patient": "Бемор",
            "payment_status": "Тўлов ҳолати",
            "actions": "Амаллар",
            "confirm_arrival": "Тасдиқлаш",
            "patient_arrival_confirm_text": "бемор етиб келганлигини тасдиқлайсизми?",
            "patient_arrival_confirmed": "Бемор етиб келганлиги тасдиқланди",
            "error_occurred": "Хатолик юз берди",
            "yes": "Ҳа",

            // Queue Display
            "queue_management": "Навбатлар бошқаруви",
            "queue_all": "Барча навбатлар",
            "queue_in_queue": "Навбатда",
            "queue_in_consultation": "Доктор қабулида",
            "queue_completed": "Якунланган",
            "queue_cancelled": "Бекор қилинган",
            "queue_unknown": "Номаълум",
            "queue_table_number": "№",
            "queue_table_patient": "Бемор ФИШ",
            "queue_table_doctor": "Доктор ФИШ",
            "queue_table_top_category": "Юқори категория",
            "queue_table_low_category": "Қуйи категория",
            "queue_table_status": "Ҳолати",
            "queue_table_booking_time": "Брон қилинган вақт",
            "queue_loading": "Маълумотлар юкланмоқда...",
            "queue_no_data": "Ҳозирча навбатлар йўқ",

            // Low Categories Validation
            "low_category_name_uz_required": "Кategoriya nomi (UZ) kiritilishi shart",
            "low_category_name_ru_required": "Кategoriya nomi (RU) kiritilishi shart",
            "low_category_category_required": "Asosiy kategoriya tanlanishi shart",
            "low_category_top_category_required": "Yuqori kategoriya tanlanishi shart",
            "low_category_price1_required": "Narx 1 kiritilishi shart va 0 dan katta bo'lishi kerak",
            "low_category_price2_required": "Narx 2 kiritilishi shart va 0 dan katta bo'lishi kerak",
            "low_category_treat_time_required": "O'rtacha muolaja vaqti kiritilishi shart va 0 dan katta bo'lishi kerak",
            "low_category_break_time_required": "Tanaffus vaqti kiritilishi shart va 0 dan katta bo'lishi kerak",

            // Partners
            "partners": "Hamkorlar",
            "add_partner": "Hamkor qo'shish",
            "edit_partner": "Hamkorni tahrirlash",
            "delete_partner": "Hamkorni o'chirish",
            "delete_partner_confirm": "{{name}} hamkorni o'chirishni istaysizmi?",
            "full_name": "To'liq ism",
            "firstname": "Ism",
            "lastname": "Familiya",
            "middlename": "Otasining ismi",
            "doctor_type": "Shifokor turi",
            "bonus_percent": "Bonus foizi (%)",
            "partner_firstname_required": "Ism kiritilishi shart",
            "partner_lastname_required": "Familiya kiritilishi shart",
            "partner_bonus_percent_required": "Bonus foizi kiritilishi shart va 0 dan katta bo'lishi kerak",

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
            "qr_scanner_menu": "QR-код",
            "qr_scanner_title": "Сканировать QR-код",
            "qr_scanner_instruction": "Наведите камеру на QR-код",
            "qr_scanner_last_value": "Последнее считанное значение",
            "qr_scanner_tg_hint": "В Telegram открыт сканер, наведите камеру на QR-код.",
            
            // Menu Section Titles
            "menu_main": "ОСНОВНОЕ",
            "menu_categories": "КАТЕГОРИИ",
            "menu_profile": "ПРОФИЛЬ",
            "menu_settings": "НАСТРОЙКИ",

            // Recent Activity
            "recent_activity": "Последняя активность",
            "recent_bookings": "Последние очереди",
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

            // Bookings
            "bookings": "Бронирование",
            "page_bookings": "Бронирование",
            "page_bookings_subtitle": "Управление бронированиями",
            "booking_list": "Список бронирований",
            "booking_total": "Всего {{count}} бронирований",
            "booking_no_data": "Список бронирований пуст",
            "booking_create_title": "Добавить новое бронирование",
            "booking_edit_title": "Редактировать бронирование",
            "booking_view_title": "Информация о бронировании",
            "booking_search_placeholder": "Поиск бронирования (пациент, врач, ID...)",
            "booking_load_error": "Ошибка при загрузке бронирований",
            "booking_save_success": "Бронирование успешно сохранено!",
            "booking_save_error": "Ошибка при сохранении",
            "booking_delete_success": "Бронирование успешно удалено!",
            "booking_delete_error": "Ошибка при удалении",
            "booking_validation_error": "Пожалуйста, заполните все обязательные поля",
            "booking_patient": "Пациент",
            "booking_doctor": "Врач",
            "booking_status": "Статус",
            "booking_status_payment": "Статус оплаты",
            "booking_start_time": "Время начала",
            "booking_finished_time": "Время окончания",
            "booking_price": "Цена",
            "booking_description": "Описание",
            "booking_notes": "Примечания",
            "booking_date_range": "Диапазон дат",
            "booking_date_from": "Дата начала",
            "booking_date_to": "Дата окончания",
            "booking_filter_status": "Фильтр по статусу",
            "booking_filter_payment": "Фильтр по оплате",
            "booking_status_created": "Создано",
            "booking_status_completed": "Завершено",
            "booking_status_cancelled": "Отменено",
            "booking_status_arrived": "Прибыл",
            "booking_status_pending": "Ожидает",
            "booking_status_confirmed": "Подтверждено",
            "booking_payment_not_paid": "Не оплачено",
            "booking_payment_paid": "Оплачено",
            "booking_payment_pending": "Не оплачено",
            "booking_all_status": "Все статусы",
            "booking_all_payment": "Все оплаты",
            "booking_online_live": "Онлайн/Живо",
            "booking_type": "Тип",
            "phone": "Телефон",
            "service": "Услуга",
            "visit_date": "Дата приема",
            "visit_time": "Время приема",
            "created_date": "Дата создания",
            "sum": "сум",
            "patient": "Пациент",
            "payment_status": "Статус оплаты",
            "actions": "Действия",
            "confirm_arrival": "Подтверждение",
            "patient_arrival_confirm_text": "пациент прибыл?",
            "patient_arrival_confirmed": "Прибытие пациента подтверждено",
            "error_occurred": "Произошла ошибка",
            "yes": "Да",

            // Queue Display
            "queue_management": "Управление очередями",
            "queue_all": "Все очереди",
            "queue_in_queue": "В очереди",
            "queue_in_consultation": "На приеме у врача",
            "queue_completed": "Завершено",
            "queue_cancelled": "Отменено",
            "queue_unknown": "Неизвестно",
            "queue_table_number": "№",
            "queue_table_patient": "ФИО пациента",
            "queue_table_doctor": "ФИО врача",
            "queue_table_top_category": "Верхняя категория",
            "queue_table_low_category": "Подкатегория",
            "queue_table_status": "Статус",
            "queue_table_booking_time": "Время бронирования",
            "queue_loading": "Загрузка данных...",
            "queue_no_data": "Очередей пока нет",

            // Low Categories Validation
            "low_category_name_uz_required": "Название категории (UZ) обязательно",
            "low_category_name_ru_required": "Название категории (RU) обязательно",
            "low_category_category_required": "Основная категория должна быть выбрана",
            "low_category_top_category_required": "Верхняя категория должна быть выбрана",
            "low_category_price1_required": "Цена 1 обязательна и должна быть больше 0",
            "low_category_price2_required": "Цена 2 обязательна и должна быть больше 0",
            "low_category_treat_time_required": "Среднее время лечения обязательно и должно быть больше 0",
            "low_category_break_time_required": "Время перерыва обязательно и должно быть больше 0",

            // Partners
            "partners": "Партнеры",
            "add_partner": "Добавить партнера",
            "edit_partner": "Редактировать партнера",
            "delete_partner": "Удалить партнера",
            "delete_partner_confirm": "Вы уверены, что хотите удалить партнера {{name}}?",
            "full_name": "Полное имя",
            "firstname": "Имя",
            "lastname": "Фамилия",
            "middlename": "Отчество",
            "doctor_type": "Тип врача",
            "bonus_percent": "Бонусный процент (%)",
            "partner_firstname_required": "Имя обязательно для заполнения",
            "partner_lastname_required": "Фамилия обязательна для заполнения",
            "partner_bonus_percent_required": "Бонусный процент обязателен и должен быть больше 0",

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
