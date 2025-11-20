package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.telegram.telegrambots.bots.TelegramWebhookBot;
import uz.education.entity.User;
import uz.education.repository.UserRepository;
import org.telegram.telegrambots.meta.api.methods.BotApiMethod;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.methods.AnswerCallbackQuery;
import org.telegram.telegrambots.meta.api.objects.*;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.*;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.*;
import org.telegram.telegrambots.meta.api.objects.webapp.WebAppInfo;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;

import java.util.*;

@Service
@ConditionalOnProperty(name = "telegram.bot.enabled", havingValue = "true", matchIfMissing = true)
public class TelegramBotService extends TelegramWebhookBot {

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

    @Override
    public String getBotToken() { return botToken; }

    @Override
    public String getBotUsername() { return botUsername; }

    @Override
    public String getBotPath() {
        if (webhookUrl != null && !webhookUrl.isEmpty()) {
            try {
                var uri = java.net.URI.create(webhookUrl);
                return uri.getPath();
            } catch (Exception ignored) {}
        }
        return "/api/telegram/webhook";
    }

    @Override
    public BotApiMethod<?> onWebhookUpdateReceived(Update update) {

        new Thread(() -> {
            try {
                if (update.hasMessage()) {
                    Message msg = update.getMessage();
                    String chatId = msg.getChatId().toString();

                    if (msg.hasText()) {
                        switch (msg.getText()) {
                            case "/start" -> handleStart(chatId, msg);
                            case "🇺🇿 O'zbek tili" -> requestPhone(chatId, "uz");
                            case "🇷🇺 Русский язык" -> requestPhone(chatId, "ru");
                        }
                    }

                    if (msg.hasContact()) {
                        handleContact(chatId, msg);
                    }

                } else if (update.hasCallbackQuery()) {
                    AnswerCallbackQuery ack = new AnswerCallbackQuery(update.getCallbackQuery().getId());
                    execute(ack);
                }

            } catch (Exception e) {
                e.printStackTrace();
            }
        }).start();

        return null;
    }

    // ------------------------------
    //  START HANDLING
    // ------------------------------
    private void handleStart(String chatId, Message msg) {
        Long tgId = msg.getFrom().getId();
        String telegramId = tgId.toString();

        Optional<User> userOpt = userRepository.findByTelegramId(telegramId);

        if (userOpt.isPresent() && userOpt.get().getPhone() != null) {
            User u = userOpt.get();
            sendWebAppButton(chatId, u.getPhone(), telegramId, u.getLang() != null ? u.getLang() : "uz");
            return;
        }

        sendLanguageSelect(chatId);
    }

    // ------------------------------
    //  LANGUAGE SELECT
    // ------------------------------
    private void sendLanguageSelect(String chatId) {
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

        safe(msg);
    }

    // ------------------------------
    //  PHONE REQUEST
    // ------------------------------
    private void requestPhone(String chatId, String lang) {
        SendMessage msg = new SendMessage(chatId,
                lang.equals("ru") ?
                        "📱 Отправьте ваш номер телефона:" :
                        "📱 Telefon raqamingizni yuboring:");

        KeyboardButton phone = new KeyboardButton(
                lang.equals("ru") ? "📱 Отправить номер" : "📱 Telefonni yuborish"
        );
        phone.setRequestContact(true);

        ReplyKeyboardMarkup markup = new ReplyKeyboardMarkup();
        markup.setResizeKeyboard(true);
        markup.setKeyboard(List.of(new KeyboardRow(List.of(phone))));

        msg.setReplyMarkup(markup);

        safe(msg);
    }

    // ------------------------------
    //  CONTACT RECEIVED
    // ------------------------------
    private void handleContact(String chatId, Message msg) {
        Contact c = msg.getContact();
        String phone = c.getPhoneNumber().replaceAll("[^0-9]", "");
        String telegramId = c.getUserId().toString();

        Optional<User> userOpt = userRepository.findByPhone(phone);
        User user;

        if (userOpt.isPresent()) {
            user = userOpt.get();
        } else {
            user = new User();
            user.setPhone(phone);
        }

        user.setTelegramId(telegramId);
        user.setLang("uz");
        userRepository.save(user);

        safe(new SendMessage(chatId, "✅ Telefon raqamingiz qabul qilindi."));

        sendWebAppButton(chatId, phone, telegramId, "uz");
    }

    // ------------------------------
    //  INLINE WEBAPP BUTTON (FULLSCREEN)
    // ------------------------------
    private void sendWebAppButton(String chatId, String phone, String telegramId, String lang) {

        String url = webAppUrl.startsWith("http")
                ? webAppUrl
                : "https://" + webAppUrl;

        url += "/telegram-login?phone=" + phone + "&telegram_id=" + telegramId + "&lang=" + lang;

        SendMessage msg = new SendMessage(chatId,
                lang.equals("ru") ?
                        "🌐 Открыть веб-приложение:" :
                        "🌐 Web ilovani ochish uchun:");

        InlineKeyboardButton btn = new InlineKeyboardButton(
                lang.equals("ru") ? "🌐 Открыть приложение" : "🌐 Web Ilovani Ochish"
        );

        btn.setWebApp(new WebAppInfo(url));

        InlineKeyboardMarkup markup = new InlineKeyboardMarkup();
        markup.setKeyboard(List.of(List.of(btn)));

        msg.setReplyMarkup(markup);

        safe(msg);
    }

    // ------------------------------
    // Helper safe sender
    // ------------------------------
    private void safe(SendMessage msg) {
        try { execute(msg); }
        catch (Exception e) { e.printStackTrace(); }
    }
}
