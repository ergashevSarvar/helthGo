package uz.education.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.telegram.telegrambots.bots.TelegramLongPollingBot;
import uz.education.entity.User;
import uz.education.repository.UserRepository;
import org.telegram.telegrambots.meta.api.methods.AnswerCallbackQuery;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.methods.updatingmessages.EditMessageText;
import org.telegram.telegrambots.meta.api.objects.CallbackQuery;
import org.telegram.telegrambots.meta.api.objects.Contact;
import org.telegram.telegrambots.meta.api.objects.Message;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.ReplyKeyboardMarkup;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.KeyboardButton;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.KeyboardRow;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.InlineKeyboardMarkup;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.buttons.InlineKeyboardButton;
import org.telegram.telegrambots.meta.api.objects.replykeyboard.ReplyKeyboardRemove;
import org.telegram.telegrambots.meta.api.objects.webapp.WebAppInfo;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;

import java.util.ArrayList;
import java.util.List;

@Service
@ConditionalOnProperty(name = "telegram.bot.enabled", havingValue = "true", matchIfMissing = true)
public class TelegramBotService extends TelegramLongPollingBot {

    @Value("${telegram.bot.token}")
    private String botToken;

    @Value("${telegram.bot.username}")
    private String botUsername;

    @Value("${telegram.bot.web-app-url}")
    private String webAppUrl;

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
    public void onUpdateReceived(Update update) {
        if (update.hasMessage()) {
            Message message = update.getMessage();
            String chatId = message.getChatId().toString();

            if (message.hasText()) {
                String messageText = message.getText();
                
                if (messageText.equals("/start")) {
                    handleStartCommand(chatId, message);
                }
            } else if (message.hasContact()) {
                handleContactReceived(chatId, message);
            }
        } else if (update.hasCallbackQuery()) {
            handleCallbackQuery(update.getCallbackQuery());
        }
    }

    private void handleStartCommand(String chatId, Message message) {
        // Get telegram ID from message
        Long telegramUserId = message.getFrom() != null ? message.getFrom().getId() : null;
        
        if (telegramUserId == null) {
            // If we can't get telegram ID, just request phone
            sendPhoneRequestMessage(chatId);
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
                
                if (phone != null && !phone.isEmpty()) {
                    // User has phone number, send Web App button immediately
                    System.out.println("User found by telegram_id: " + telegramIdStr + ", phone: " + phone);
                    sendWebAppButton(chatId, phone, telegramIdStr);
                    return;
                }
            }
        } catch (Exception e) {
            System.err.println("Error finding user by telegram_id: " + e.getMessage());
        }
        
        // User not found or doesn't have phone, request phone number
        sendPhoneRequestMessage(chatId);
    }
    
    private void sendPhoneRequestMessage(String chatId) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        message.setText("🏥 Mermaid Clinics botiga xush kelibsiz!\n\n" +
                       "Davom etish uchun telefon raqamingizni ulashing:");

        // Use Reply Keyboard (not inline) for phone sharing
        ReplyKeyboardMarkup keyboardMarkup = new ReplyKeyboardMarkup();
        List<KeyboardRow> keyboard = new ArrayList<>();
        
        KeyboardRow row = new KeyboardRow();
        KeyboardButton phoneButton = new KeyboardButton("📱 Telefon raqamni ulashish");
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
        
        // Send Web App button immediately
        sendWebAppButton(chatId, cleanPhone, telegramId);
    }


    private void sendWebAppButton(String chatId, String phoneNumber, String telegramId) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        message.setText("\uD83C\uDF10 Web ilovani ochish uchun quyidagi tugmani bosing:");

        // Use InlineKeyboard with WebApp button (not URL) for Telegram built-in Web App
        InlineKeyboardMarkup keyboardMarkup = new InlineKeyboardMarkup();
        List<List<InlineKeyboardButton>> keyboard = new ArrayList<>();
        
        List<InlineKeyboardButton> row = new ArrayList<>();
        InlineKeyboardButton webAppButton = new InlineKeyboardButton();
        webAppButton.setText("\uD83C\uDF10 Web Ilovani Ochish");
        
        // Create WebApp URL with parameters
        // Format: www.mctac.uz/?phone=...&telegram_id=... (stored without https://)
        // But Telegram Web Apps require HTTPS, so we add it here
        String webAppUrlWithProtocol = this.webAppUrl.startsWith("http") 
            ? this.webAppUrl 
            : "https://" + this.webAppUrl;
        String fullWebAppUrl = webAppUrlWithProtocol + "/?phone=" + phoneNumber + "&telegram_id=" + telegramId;
        
        // Use setWebApp() instead of setUrl() to open as Telegram Web App (built-in)
        WebAppInfo webAppInfo = new WebAppInfo();
        webAppInfo.setUrl(fullWebAppUrl);
        webAppButton.setWebApp(webAppInfo);
        
        System.out.println("Created WebApp button with URL: " + fullWebAppUrl);
        
        row.add(webAppButton);
        keyboard.add(row);
        
        keyboardMarkup.setKeyboard(keyboard);
        message.setReplyMarkup(keyboardMarkup);

        try {
            execute(message);
        } catch (TelegramApiException e) {
            System.err.println("Failed to send WebApp button: " + e.getMessage());
            e.printStackTrace();
            
            // Fallback: send the direct URL as text
            SendMessage fallbackMessage = new SendMessage();
            fallbackMessage.setChatId(chatId);
            fallbackMessage.setText("\uD83C\uDF10 Web ilovani ochish uchun quyidagi havolani bosing:\n\n" +
                                   fullWebAppUrl + "\n\n" +
                                   "Agar tugma ishlamasa, havolani brauzerida oching.");
            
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
        String chatId = callbackQuery.getMessage().getChatId().toString();
        String data = callbackQuery.getData();
        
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
