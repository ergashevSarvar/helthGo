package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import jakarta.annotation.PostConstruct;
import org.telegram.telegrambots.bots.TelegramLongPollingBot;
import uz.education.entity.Booking;
import uz.education.entity.BookingSurvey;
import uz.education.entity.User;
import uz.education.repository.BookingRepository;
import uz.education.repository.BookingSurveyRepository;
import uz.education.repository.UserRepository;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.methods.AnswerCallbackQuery;
import org.telegram.telegrambots.meta.api.objects.*;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.*;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.*;
import org.telegram.telegrambots.meta.api.objects.webapp.WebAppInfo;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
@ConditionalOnProperty(name = "telegram.bot.enabled", havingValue = "true", matchIfMissing = true)
public class TelegramBotService extends TelegramLongPollingBot {

    @Value("${telegram.bot.token}")
    private String botToken;

    @Value("${telegram.bot.username}")
    private String botUsername;

    @Value("${telegram.bot.web-app-url}")
    private String webAppUrl;

    @Value("${telegram.bot.webhook-url:}")
    private String webhookUrl;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private BookingSurveyRepository bookingSurveyRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // Store selected language per chatId until phone is received
    private final Map<String, String> chatLanguageMap = new HashMap<>();
    private final Map<String, String> pendingSurveyCommentByChatId = new ConcurrentHashMap<>();

    @PostConstruct
    public void init() {
        System.out.println("========================================");
        System.out.println("TelegramBotService initialized (Long Polling Mode)");
        System.out.println("Bot Token: "
                + (botToken != null ? botToken.substring(0, Math.min(10, botToken.length())) + "..." : "NULL"));
        System.out.println("Bot Username: " + botUsername);
        System.out.println("Web App URL: " + webAppUrl);
        System.out.println("========================================");
    }

    @Override
    public String getBotToken() {
        return botToken;
    }

    @Override
    public String getBotUsername() {
        return botUsername;
    }

    @Override
    public void onUpdateReceived(Update update) {
        System.out.println("Received update: " + update);

        new Thread(() -> {
            try {
                if (update.hasMessage()) {
                    Message msg = update.getMessage();
                    String chatId = msg.getChatId().toString();
                    System.out.println("Processing message from chatId: " + chatId);

                    if (msg.hasText()) {
                        String text = msg.getText().trim();
                        System.out.println("Message text: " + text);

                        if (handleSurveyCommentIfExpected(chatId, msg, text)) {
                            return;
                        }

                        if (text.startsWith("/start")) {
                            System.out.println("Handling /start command");
                            handleStart(chatId, msg);
                        } else if (text.equals("🇺🇿 O'zbek tili")) {
                            System.out.println("Handling Uzbek language selection");
                            requestPhone(chatId, "uz");
                        } else if (text.equals("🇷🇺 Русский язык")) {
                            System.out.println("Handling Russian language selection");
                            requestPhone(chatId, "ru");
                        } else {
                            System.out.println("Unknown text command: " + text);
                            // Fallback in case of slightly different characters
                            if (text.contains("O'zbek") || text.contains("Uzbek")) {
                                requestPhone(chatId, "uz");
                            } else if (text.contains("Русский") || text.contains("Russian")) {
                                requestPhone(chatId, "ru");
                            }
                        }
                    }

                    if (msg.hasContact()) {
                        System.out.println("Processing contact");
                        handleContact(chatId, msg);
                    }

                } else if (update.hasCallbackQuery()) {
                    System.out.println("Processing callback query");
                    handleCallbackQuery(update.getCallbackQuery());
                }

            } catch (Exception e) {
                System.err.println("Error processing update: " + e.getMessage());
                e.printStackTrace();

                // Try to send error message to user
                try {
                    if (update.hasMessage()) {
                        Message msg = update.getMessage();
                        String chatId = msg.getChatId().toString();
                        SendMessage errorMsg = new SendMessage(chatId,
                                "❌ Xatolik yuz berdi. Iltimos, qayta urinib ko'ring.\n" +
                                        "❌ Произошла ошибка. Пожалуйста, попробуйте снова.");
                        safe(errorMsg);
                    }
                } catch (Exception ex) {
                    System.err.println("Failed to send error message: " + ex.getMessage());
                }
            }
        }).start();
    }

    // ------------------------------
    // START HANDLING
    // ------------------------------
    private void handleStart(String chatId, Message msg) {
        System.out.println("handleStart called for chatId: " + chatId);
        try {
            Long tgId = msg.getFrom().getId();
            String telegramId = tgId.toString();
            System.out.println("Telegram ID: " + telegramId);

            Optional<User> userOpt = userRepository.findByTelegramId(telegramId);

            if (userOpt.isPresent() && userOpt.get().getPhone() != null && !userOpt.get().getPhone().isEmpty()
                    && userOpt.get().getIsDeleted() == 0) {
                User u = userOpt.get();
                System.out.println("Existing user found with phone: " + u.getPhone());
                String lang = u.getLang() != null && !u.getLang().isEmpty() ? u.getLang() : "uz";
                boolean sent = sendWebAppButton(chatId, u.getPhone(), telegramId, lang);
                if (!sent) {
                    safe(new SendMessage(chatId, lang.equals("ru") ? "⚠️ Произошла ошибка при отправке кнопки."
                            : "⚠️ Tugmani yuborishda xatolik yuz berdi."));
                }
                return;
            }

            System.out.println("No existing user found, sending language selection");
            sendLanguageSelect(chatId);
        } catch (Exception e) {
            System.err.println("Error in handleStart: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // ------------------------------
    // LANGUAGE SELECT
    // ------------------------------
    private void sendLanguageSelect(String chatId) {
        System.out.println("sendLanguageSelect called for chatId: " + chatId);
        try {
            SendMessage msg = new SendMessage(chatId,
                    "🏥 Mermaid Clinics botiga xush kelibsiz!\n" +
                            "Добро пожаловать!\n\n" +
                            "Tilni tanlang / Выберите язык:");

            ReplyKeyboardMarkup markup = new ReplyKeyboardMarkup();
            markup.setResizeKeyboard(true);

            List<KeyboardRow> rows = new ArrayList<>();
            rows.add(new KeyboardRow(List.of(new KeyboardButton("🇺🇿 O'zbek tili"))));
            rows.add(new KeyboardRow(List.of(new KeyboardButton("🇷🇺 Русский язык"))));

            markup.setKeyboard(rows);
            msg.setReplyMarkup(markup);

            System.out.println("Sending language selection message");
            safe(msg);
        } catch (Exception e) {
            System.err.println("Error in sendLanguageSelect: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // ------------------------------
    // PHONE REQUEST
    // ------------------------------
    private void requestPhone(String chatId, String lang) {
        // Store selected language for this chat
        chatLanguageMap.put(chatId, lang);

        SendMessage msg = new SendMessage(chatId,
                lang.equals("ru") ? "📱 Отправьте ваш номер телефона через кнопку ниже:"
                        : "📱 Telefon raqamingizni pastdagi tugma orqali yuboring:");

        KeyboardButton phone = new KeyboardButton(
                lang.equals("ru") ? "📱 Отправить номер" : "📱 Telefonni yuborish");
        phone.setRequestContact(true);

        ReplyKeyboardMarkup markup = new ReplyKeyboardMarkup();
        markup.setResizeKeyboard(true);
        markup.setKeyboard(List.of(new KeyboardRow(List.of(phone))));

        msg.setReplyMarkup(markup);

        safe(msg);
    }

    // ------------------------------
    // CONTACT RECEIVED
    // ------------------------------
    private void handleContact(String chatId, Message msg) {
        Contact c = msg.getContact();
        String phone = c.getPhoneNumber().replaceAll("[^0-9]", "");
        String telegramId = c.getUserId().toString();

        // Get selected language from map, default to "uz"
        String lang = chatLanguageMap.getOrDefault(chatId, "uz");
        chatLanguageMap.remove(chatId); // Clean up after use

        // Get user info from Telegram
        org.telegram.telegrambots.meta.api.objects.User telegramUser = msg.getFrom();
        String tgUsername = telegramUser.getUserName() != null ? telegramUser.getUserName() : "";
        String tgUserId = telegramUser.getId().toString();
        String firstName = telegramUser.getFirstName() != null ? telegramUser.getFirstName() : "";
        String lastName = telegramUser.getLastName() != null ? telegramUser.getLastName() : "";

        // Prepare password: phone + *
        String password = phone + "*";
        String encodedPassword = passwordEncoder.encode(password);

        // Try to find existing user by phone or telegram_id
        Optional<User> userOptByPhone = userRepository.findByPhone(phone);
        Optional<User> userOptByTelegramId = userRepository.findByTelegramId(telegramId);
        Optional<User> userOptByLogin = userRepository.findByLogin(phone);

        User user;

        if (userOptByPhone.isPresent()) {
            // User exists by phone
            user = userOptByPhone.get();

            // Reactivate if deleted
            if (user.getIsDeleted() == 1) {
                user.setIsDeleted(0);
                user.setState(0);
            }

            // Update telegram info if not set
            if (user.getTelegramId() == null || user.getTelegramId().isEmpty()) {
                user.setTelegramId(telegramId);
            }
            if (user.getTgUserId() == null || user.getTgUserId().isEmpty()) {
                user.setTgUserId(tgUserId);
            }
            if (user.getTgUsername() == null || user.getTgUsername().isEmpty()) {
                user.setTgUsername(tgUsername);
            }

            // Update language
            user.setLang(lang);

            // Update password if needed (phone + *)
            if (user.getPassword() == null || user.getPassword().isEmpty() ||
                    !passwordEncoder.matches(password, user.getPassword())) {
                user.setPassword(encodedPassword);
            }

            // Update login if empty
            if (user.getLogin() == null || user.getLogin().isEmpty()) {
                user.setLogin(phone);
            }

        } else if (userOptByTelegramId.isPresent()) {
            // User exists by telegram_id
            user = userOptByTelegramId.get();

            // Reactivate if deleted
            if (user.getIsDeleted() == 1) {
                user.setIsDeleted(0);
                user.setState(0);
            }

            // Update phone if not set
            if (user.getPhone() == null || user.getPhone().isEmpty()) {
                user.setPhone(phone);
            }

            // Update telegram info
            user.setTgUserId(tgUserId);
            if (tgUsername != null && !tgUsername.isEmpty()) {
                user.setTgUsername(tgUsername);
            }

            // Update language
            user.setLang(lang);

            // Update password if needed
            if (user.getPassword() == null || user.getPassword().isEmpty() ||
                    !passwordEncoder.matches(password, user.getPassword())) {
                user.setPassword(encodedPassword);
            }

            // Update login if empty
            if (user.getLogin() == null || user.getLogin().isEmpty()) {
                user.setLogin(phone);
            }

        } else if (userOptByLogin.isPresent()) {
            // User exists by login (phone number)
            user = userOptByLogin.get();

            // Reactivate if deleted
            if (user.getIsDeleted() == 1) {
                user.setIsDeleted(0);
                user.setState(0);
            }

            // Update phone if not set
            if (user.getPhone() == null || user.getPhone().isEmpty()) {
                user.setPhone(phone);
            }

            // Update telegram info
            user.setTelegramId(telegramId);
            user.setTgUserId(tgUserId);
            if (tgUsername != null && !tgUsername.isEmpty()) {
                user.setTgUsername(tgUsername);
            }

            // Update languageL
            user.setLang(lang);

            // Update password if needed
            if (user.getPassword() == null || user.getPassword().isEmpty() ||
                    !passwordEncoder.matches(password, user.getPassword())) {
                user.setPassword(encodedPassword);
            }

        } else {
            // Create new user
            user = new User();
            user.setLogin(phone);
            user.setPassword(encodedPassword);
            user.setPhone(phone);
            user.setTelegramId(telegramId);
            user.setTgUserId(tgUserId);
            user.setTgUsername(tgUsername);
            user.setLang(lang);
            user.setFirstname(firstName);
            user.setLastname(lastName);
            user.setUserType("patient");
            user.setState(0);
            user.setEmailConfirmed(0);
        }

        userRepository.save(user);

        String successMessage = lang.equals("ru") ? "✅ Ваш номер телефона принят."
                : "✅ Telefon raqamingiz qabul qilindi.";
        safe(new SendMessage(chatId, successMessage));

        sendWebAppButton(chatId, phone, telegramId, lang);
    }

    // ------------------------------
    // INLINE WEBAPP BUTTON (FULLSCREEN)
    // ------------------------------
    private boolean sendWebAppButton(String chatId, String phone, String telegramId, String lang) {

        String base = webAppUrl.startsWith("http") ? webAppUrl : null;
        String host = base != null ? base : webAppUrl;
        if (base == null) {
            // Telegram strictly requires https for WebAppInfo.
            // If we use http:// to test on local IPs, the Telegram API server will throw
            // Bad Request.
            base = "https://" + host;
        }
        String url = base + "/telegram/login?phone=" + phone + "&telegram_id=" + telegramId + "&lang=" + lang;

        // Ensure https scheme just in case the provided webAppUrl is http
        if (url.startsWith("http://")) {
            url = url.replaceFirst("http://", "https://");
        }

        SendMessage msg = new SendMessage(chatId,
                lang.equals("ru") ? "🌐 Запись на онлайн приём:" : "🌐 Online qabulga yozilish:");

        InlineKeyboardButton btn = new InlineKeyboardButton(
                lang.equals("ru") ? "🌐 Запись на онлайн приём" : "🌐 Online qabulga yozilish");

        btn.setWebApp(new WebAppInfo(url));

        InlineKeyboardMarkup markup = new InlineKeyboardMarkup();
        markup.setKeyboard(List.of(List.of(btn)));

        msg.setReplyMarkup(markup);

        return safe(msg);
    }

    private void handleCallbackQuery(CallbackQuery callbackQuery) {
        try {
            AnswerCallbackQuery ack = new AnswerCallbackQuery(callbackQuery.getId());
            execute(ack);
        } catch (Exception ackEx) {
            System.err.println("Callback ack failed: " + ackEx.getMessage());
        }

        try {
            String data = callbackQuery.getData();
            if (data == null || data.isBlank()) {
                return;
            }
            if (data.startsWith("survey_yes:")) {
                processSurveyAnswer(callbackQuery, 1, data.substring("survey_yes:".length()));
                return;
            }
            if (data.startsWith("survey_no:")) {
                processSurveyAnswer(callbackQuery, 0, data.substring("survey_no:".length()));
            }
        } catch (Exception e) {
            System.err.println("Error processing callback: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void processSurveyAnswer(CallbackQuery callbackQuery, int accepted, String bookingId) {
        String chatId = callbackQuery.getFrom().getId().toString();
        if (callbackQuery.getMessage() != null && callbackQuery.getMessage().getChatId() != null) {
            chatId = callbackQuery.getMessage().getChatId().toString();
        }

        if (bookingId == null || bookingId.isBlank()) {
            safe(new SendMessage(chatId, "Survey ma'lumotida xatolik bor."));
            return;
        }

        Optional<Booking> bookingOpt = bookingRepository.findById(bookingId);
        if (bookingOpt.isEmpty() || bookingOpt.get().getIsDeleted() == 1) {
            safe(new SendMessage(chatId, "Bu navbat topilmadi yoki o'chirilgan."));
            return;
        }

        Booking booking = bookingOpt.get();
        Optional<User> patientOpt = userRepository.findById(booking.getPatientId());
        String telegramUserId = callbackQuery.getFrom().getId().toString();
        if (patientOpt.isEmpty() || patientOpt.get().getTelegramId() == null
                || !telegramUserId.equals(patientOpt.get().getTelegramId())) {
            safe(new SendMessage(chatId, "Bu so'rov sizga tegishli emas."));
            return;
        }

        if (accepted == 1) {
            saveSurveyAnswer(booking, 1, "");
            pendingSurveyCommentByChatId.put(chatId, bookingId);
            safe(new SendMessage(chatId,
                    "Rahmat. Iltimos, fikringizni matn ko'rinishida yozib yuboring."));
            return;
        }

        saveSurveyAnswer(booking, 0, "");
        pendingSurveyCommentByChatId.remove(chatId);
        safe(new SendMessage(chatId, "Rahmat. Javobingiz qabul qilindi."));
    }

    private boolean handleSurveyCommentIfExpected(String chatId, Message msg, String text) {
        String pendingBookingId = pendingSurveyCommentByChatId.get(chatId);
        if (pendingBookingId == null) {
            return false;
        }

        if (text == null || text.isBlank()) {
            safe(new SendMessage(chatId, "Iltimos, fikringizni yozib yuboring."));
            return true;
        }

        if (text.startsWith("/")) {
            return false;
        }

        Optional<Booking> bookingOpt = bookingRepository.findById(pendingBookingId);
        if (bookingOpt.isEmpty() || bookingOpt.get().getIsDeleted() == 1) {
            pendingSurveyCommentByChatId.remove(chatId);
            safe(new SendMessage(chatId, "Bu navbat topilmadi yoki o'chirilgan."));
            return true;
        }

        Booking booking = bookingOpt.get();
        Optional<User> patientOpt = userRepository.findById(booking.getPatientId());
        String telegramUserId = msg.getFrom() != null ? msg.getFrom().getId().toString() : "";
        if (patientOpt.isEmpty() || patientOpt.get().getTelegramId() == null
                || !telegramUserId.equals(patientOpt.get().getTelegramId())) {
            pendingSurveyCommentByChatId.remove(chatId);
            safe(new SendMessage(chatId, "Bu so'rov sizga tegishli emas."));
            return true;
        }

        saveSurveyAnswer(booking, 1, text);
        pendingSurveyCommentByChatId.remove(chatId);
        safe(new SendMessage(chatId, "Rahmat. Izohingiz saqlandi."));
        return true;
    }

    private void saveSurveyAnswer(Booking booking, int accepted, String description) {
        BookingSurvey survey = bookingSurveyRepository.findByBookId(booking.getId())
                .orElseGet(BookingSurvey::new);
        survey.setBookId(booking.getId());
        survey.setPatientId(booking.getPatientId());
        survey.setAccepted(accepted);
        survey.setDescription(description == null ? "" : description.trim());
        bookingSurveyRepository.save(survey);
    }

    public boolean sendSurveyMessage(String chatId, String bookingId) {
        try {
            SendMessage msg = new SendMessage(chatId,
                    "Hurmatli mijoz, oxirgi shifokor qabuliga kirgan taassurotingiz haqida qisqacha fikringizni bildiring. "
                            +
                            "Online band qilingan vaqtingizda shifokor qabuliga kira oldingizmi? "
                            +
                            "Qo'shimcha imkoniyatlardagi kamchilik va qulayliklar haqida fikr bildirasizmi?");

            InlineKeyboardButton yesBtn = new InlineKeyboardButton("Xa");
            yesBtn.setCallbackData("survey_yes:" + bookingId);

            InlineKeyboardButton noBtn = new InlineKeyboardButton("Yo'q");
            noBtn.setCallbackData("survey_no:" + bookingId);

            InlineKeyboardMarkup markup = new InlineKeyboardMarkup();
            markup.setKeyboard(List.of(List.of(yesBtn, noBtn)));
            msg.setReplyMarkup(markup);

            return safe(msg);
        } catch (Exception e) {
            System.err.println("Error sending survey message to chatId " + chatId + ": " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    // ------------------------------
    // Helper safe sender
    // ------------------------------
    private boolean safe(SendMessage msg) {
        try {
            System.out.println("Sending message to chatId: " + msg.getChatId());
            execute(msg);
            System.out.println("Message sent successfully");
            return true;
        } catch (Exception e) {
            System.err.println("Error sending message: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    // ------------------------------
    // Public method to send reminder message
    // ------------------------------
    public void sendReminderMessage(String chatId, String message) {
        try {
            SendMessage msg = new SendMessage(chatId, message);
            msg.setParseMode("HTML"); // Enable HTML formatting
            safe(msg);
        } catch (Exception e) {
            System.err.println("Error sending reminder message to chatId " + chatId + ": " + e.getMessage());
            e.printStackTrace();
        }
    }
}
