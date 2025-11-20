package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.telegram.telegrambots.bots.TelegramWebhookBot;
import uz.education.entity.User;
import uz.education.repository.UserRepository;
import org.telegram.telegrambots.meta.api.methods.AnswerCallbackQuery;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.objects.CallbackQuery;
import org.telegram.telegrambots.meta.api.objects.Contact;
import org.telegram.telegrambots.meta.api.objects.Message;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.ReplyKeyboardMarkup;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.KeyboardButton;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.KeyboardRow;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.ReplyKeyboardRemove;
import org.telegram.telegrambots.meta.api.objects.webapp.WebAppInfo;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;

import java.util.ArrayList;
import java.util.List;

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
    public String getBotToken() {
        return botToken;
    }

    @Override
    public String getBotUsername() {
        return botUsername;
    }

    @Override
    public String getBotPath() {
        // Return the webhook path (without domain)
        // e.g., if webhook-url is https://www.mctac.uz/api/telegram/webhook
        // return "/api/telegram/webhook"
        if (webhookUrl != null && !webhookUrl.isEmpty()) {
            try {
                java.net.URI uri = java.net.URI.create(webhookUrl);
                return uri.getPath();
            } catch (Exception e) {
                return "/api/telegram/webhook";
            }
        }
        return "/api/telegram/webhook";
    }

    @Override
    public org.telegram.telegrambots.meta.api.methods.BotApiMethod<?> onWebhookUpdateReceived(Update update) {
        // Process update in background thread to return quickly
        new Thread(() -> {
            if (update.hasMessage()) {
                Message message = update.getMessage();
                String chatId = message.getChatId().toString();

                if (message.hasText()) {
                    String messageText = message.getText();
                    
                    if (messageText.equals("/start")) {
                        handleStartCommand(chatId, message);
                    } else if (messageText.equals("🇺🇿 O'zbek tili") || messageText.equals("🇺🇿 Ўзбек тили")) {
                        handleLanguageSelection(chatId, "uz");
                    } else if (messageText.equals("🇷🇺 Русский язык")) {
                        handleLanguageSelection(chatId, "ru");
                    } else if (messageText.equals("📱 Telefon raqamni ulashish") || messageText.equals("📱 Поделиться номером")) {
                        // This is handled by contact sharing, but we can show instruction
                        sendPhoneInstructionMessage(chatId, getUserLanguage(chatId));
                    }
                } else if (message.hasContact()) {
                    handleContactReceived(chatId, message);
                }
            } else if (update.hasCallbackQuery()) {
                handleCallbackQuery(update.getCallbackQuery());
            }
        }).start();
        
        // Return null as we handle responses asynchronously via execute() method
        return null;
    }

    private void handleStartCommand(String chatId, Message message) {
        // Get telegram ID from message
        Long telegramUserId = message.getFrom() != null ? message.getFrom().getId() : null;
        
        if (telegramUserId == null) {
            // If we can't get telegram ID, show language selection
            sendLanguageSelection(chatId);
            return;
        }
        
        String telegramIdStr = telegramUserId.toString();
        
        // Try to find user by telegram_id
        try {
            var userOpt = userRepository.findByTelegramId(telegramIdStr);
            
            if (userOpt.isPresent()) {
                // User found by telegram_id, they have shared phone before
                User user = userOpt.get();
                String phone = user.getPhone();
                String userLang = user.getLang() != null && !user.getLang().isEmpty() ? user.getLang() : "uz";
                
                if (phone != null && !phone.isEmpty()) {
                    // User has phone number, send Web App button immediately in their language
                    System.out.println("User found by telegram_id: " + telegramIdStr + ", phone: " + phone + ", lang: " + userLang);
                    sendWebAppButton(chatId, phone, telegramIdStr, userLang);
                    return;
                }
            }
        } catch (Exception e) {
            System.err.println("Error finding user by telegram_id: " + e.getMessage());
        }
        
        // User not found or doesn't have phone, show language selection first
        sendLanguageSelection(chatId);
    }
    
    private void sendLanguageSelection(String chatId) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        message.setText("🏥 Mermaid Clinics botiga xush kelibsiz!\n" +
                       "Добро пожаловать в бот Mermaid Clinics!\n\n" +
                       "Tilni tanlang / Выберите язык:");

        // Use Reply Keyboard for language selection
        ReplyKeyboardMarkup keyboardMarkup = new ReplyKeyboardMarkup();
        List<KeyboardRow> keyboard = new ArrayList<>();
        
        KeyboardRow row1 = new KeyboardRow();
        row1.add(new KeyboardButton("🇺🇿 O'zbek tili"));
        keyboard.add(row1);
        
        KeyboardRow row2 = new KeyboardRow();
        row2.add(new KeyboardButton("🇷🇺 Русский язык"));
        keyboard.add(row2);
        
        keyboardMarkup.setKeyboard(keyboard);
        keyboardMarkup.setOneTimeKeyboard(true);
        keyboardMarkup.setResizeKeyboard(true);
        message.setReplyMarkup(keyboardMarkup);

        try {
            execute(message);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
    }
    
    private void handleLanguageSelection(String chatId, String language) {
        // Save language preference temporarily (we'll save it to user when they register)
        // For now, proceed to phone request
        sendPhoneRequestMessage(chatId, language);
    }
    
    private String getUserLanguage(String chatId) {
        // Try to get user language from database
        try {
            // We can't easily get by chatId, so we'll use default
            return "uz"; // Default language
        } catch (Exception e) {
            return "uz";
        }
    }
    
    private void sendPhoneInstructionMessage(String chatId, String language) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        
        if ("ru".equals(language)) {
            message.setText("📱 Пожалуйста, нажмите кнопку ниже, чтобы поделиться своим номером телефона.");
        } else {
            message.setText("📱 Iltimos, telefon raqamingizni ulashish uchun quyidagi tugmani bosing.");
        }

        try {
            execute(message);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
    }
    
    private void sendPhoneRequestMessage(String chatId, String language) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        
        if ("ru".equals(language)) {
            message.setText("📱 Для продолжения поделитесь своим номером телефона:");
        } else {
            message.setText("📱 Davom etish uchun telefon raqamingizni ulashing:");
        }

        // Use Reply Keyboard (not inline) for phone sharing
        ReplyKeyboardMarkup keyboardMarkup = new ReplyKeyboardMarkup();
        List<KeyboardRow> keyboard = new ArrayList<>();
        
        KeyboardRow row = new KeyboardRow();
        KeyboardButton phoneButton = new KeyboardButton(
            "ru".equals(language) ? "📱 Поделиться номером" : "📱 Telefon raqamni ulashish"
        );
        phoneButton.setRequestContact(true);
        row.add(phoneButton);
        keyboard.add(row);
        
        keyboardMarkup.setKeyboard(keyboard);
        keyboardMarkup.setOneTimeKeyboard(true);
        keyboardMarkup.setResizeKeyboard(true);
        message.setReplyMarkup(keyboardMarkup);

        try {
            execute(message);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
    }

    private void handleContactReceived(String chatId, Message message) {
        Contact contact = message.getContact();
        if (contact == null) {
            return;
        }

        String phoneNumber = contact.getPhoneNumber();
        String telegramId = contact.getUserId() != null
                ? contact.getUserId().toString()
                : (message.getFrom() != null ? message.getFrom().getId().toString() : chatId);
        
        // Clean phone number (remove + and spaces)
        String cleanPhone = phoneNumber.replaceAll("[^0-9]", "");
        
        // Save phone number and telegram_id to database
        // This way, next time /start is pressed, we can find the user by telegram_id
        try {
            var userOpt = userRepository.findByPhone(cleanPhone);
            if (userOpt.isPresent()) {
                // User exists, update telegram_id if not set
                User user = userOpt.get();
                if (user.getTelegramId() == null || user.getTelegramId().isEmpty()) {
                    user.setTelegramId(telegramId);
                    userRepository.save(user);
                    System.out.println("Updated telegram_id for user with phone: " + cleanPhone);
                } else {
                    System.out.println("User found with phone: " + cleanPhone + ", telegram_id already set");
                }
            } else {
                // User doesn't exist yet, will be created when they open web app
                // But we can pre-create it here with telegram_id
                System.out.println("User not found with phone: " + cleanPhone + ", will be created on web app open");
            }
        } catch (Exception e) {
            System.err.println("Error checking/updating user by phone: " + e.getMessage());
        }
        
        // Remove the keyboard after contact is received
        SendMessage removeKeyboard = new SendMessage();
        removeKeyboard.setChatId(chatId);
        removeKeyboard.setText("✅ Telefon raqam qabul qilindi: " + cleanPhone);
        removeKeyboard.setReplyMarkup(new ReplyKeyboardRemove(true));
        
        try {
            execute(removeKeyboard);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
        
        // Send Web App button immediately (default language for now)
        sendWebAppButton(chatId, cleanPhone, telegramId, "uz");
    }


    private void sendWebAppButton(String chatId, String phoneNumber, String telegramId, String language) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        
        if ("ru".equals(language)) {
            message.setText("\uD83C\uDF10 Нажмите кнопку ниже, чтобы открыть веб-приложение:");
        } else {
            message.setText("\uD83C\uDF10 Web ilovani ochish uchun quyidagi tugmani bosing:");
        }

        // Use Reply Keyboard instead of Inline Keyboard for Web App
        ReplyKeyboardMarkup keyboardMarkup = new ReplyKeyboardMarkup();
        List<KeyboardRow> keyboard = new ArrayList<>();
        
        KeyboardRow row = new KeyboardRow();
        KeyboardButton webAppButton = new KeyboardButton(
            "ru".equals(language) ? "\uD83C\uDF10 Открыть приложение" : "\uD83C\uDF10 Web Ilovani Ochish"
        );
        
        // Create WebApp URL without parameters for security
        String webAppUrlWithProtocol = this.webAppUrl.startsWith("http") 
            ? this.webAppUrl 
            : "https://" + this.webAppUrl;
        
        // Use setWebApp() for Telegram Web App (built-in)
        WebAppInfo webAppInfo = new WebAppInfo();
        webAppInfo.setUrl(webAppUrlWithProtocol + "/telegram-login?phone=" + phoneNumber + "&telegram_id=" + telegramId + "&lang=" + language);
        webAppButton.setWebApp(webAppInfo);
        
        System.out.println("Created WebApp button with URL: " + webAppUrlWithProtocol + "/telegram-login?lang=" + language);
        
        row.add(webAppButton);
        keyboard.add(row);
        
        keyboardMarkup.setKeyboard(keyboard);
        keyboardMarkup.setOneTimeKeyboard(true);
        keyboardMarkup.setResizeKeyboard(true);
        message.setReplyMarkup(keyboardMarkup);

        try {
            execute(message);
        } catch (TelegramApiException e) {
            System.err.println("Failed to send WebApp button: " + e.getMessage());
            e.printStackTrace();
            
            // Fallback: send the direct URL as text
            SendMessage fallbackMessage = new SendMessage();
            fallbackMessage.setChatId(chatId);
            if ("ru".equals(language)) {
                fallbackMessage.setText("\uD83C\uDF10 Откройте веб-приложение по ссылке:\n\n" +
                                       webAppUrlWithProtocol + "\n\n" +
                                       "Если кнопка не работает, откройте ссылку в браузере.");
            } else {
                fallbackMessage.setText("\uD83C\uDF10 Web ilovani ochish uchun quyidagi havolani bosing:\n\n" +
                                       webAppUrlWithProtocol + "\n\n" +
                                       "Agar tugma ishlamasa, havolani brauzerida oching.");
            }
            
            try {
                execute(fallbackMessage);
            } catch (TelegramApiException ex) {
                ex.printStackTrace();
            }
        }
    }

    private void handleCallbackQuery(CallbackQuery callbackQuery) {
        // Callback queries are no longer needed since we use Reply Keyboard
        // But keep this method for backward compatibility
        
        // Answer callback query to remove loading state
        AnswerCallbackQuery answerCallbackQuery = new AnswerCallbackQuery();
        answerCallbackQuery.setCallbackQueryId(callbackQuery.getId());
        
        try {
            execute(answerCallbackQuery);
        } catch (TelegramApiException e) {
            e.printStackTrace();
        }
    }
}
