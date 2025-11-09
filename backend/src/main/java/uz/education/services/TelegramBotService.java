package uz.education.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.telegram.telegrambots.bots.TelegramLongPollingBot;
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
                    sendPhoneRequestMessage(chatId);
                }
            } else if (message.hasContact()) {
                handleContactReceived(chatId, message);
            }
        } else if (update.hasCallbackQuery()) {
            handleCallbackQuery(update.getCallbackQuery());
        }
    }

    private void sendPhoneRequestMessage(String chatId) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        message.setText("🏥 Mermaid Clinics botiga xush kelibsiz!\n\n" +
                       "Davom etish uchun telefon raqamingizni ulashing:");

        // Use inline keyboard for better UI (like in the image)
        InlineKeyboardMarkup keyboardMarkup = new InlineKeyboardMarkup();
        List<List<InlineKeyboardButton>> keyboard = new ArrayList<>();
        
        List<InlineKeyboardButton> row = new ArrayList<>();
        InlineKeyboardButton phoneButton = new InlineKeyboardButton();
        phoneButton.setText("📱 Telefon raqamni ulashish");
        phoneButton.setCallbackData("request_phone_" + chatId);
        row.add(phoneButton);
        keyboard.add(row);
        
        keyboardMarkup.setKeyboard(keyboard);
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
        
<<<<<<< HEAD
        removeRequestKeyboard(chatId);
=======
        // Store user's phone and telegram info for later authentication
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
        
        // This will be used when user opens the web app
>>>>>>> 5f5607e0f94a90c7e12f56674cac826b26894c44
        sendWebAppButton(chatId, cleanPhone, telegramId);
    }

    private void removeRequestKeyboard(String chatId) {
        SendMessage removeKeyboardMessage = new SendMessage();
        removeKeyboardMessage.setChatId(chatId);
        removeKeyboardMessage.setText("✅ Telefon raqam qabul qilindi.");

        ReplyKeyboardRemove keyboardRemove = new ReplyKeyboardRemove();
        keyboardRemove.setRemoveKeyboard(true);
        keyboardRemove.setSelective(false);
        removeKeyboardMessage.setReplyMarkup(keyboardRemove);

        try {
            execute(removeKeyboardMessage);
        } catch (TelegramApiException e) {
            System.err.println("Failed to remove reply keyboard: " + e.getMessage());
        }
    }

    private void sendWebAppButton(String chatId, String phoneNumber, String telegramId) {
        SendMessage message = new SendMessage();
        message.setChatId(chatId);
        message.setText("\uD83C\uDF10 Web ilovani ochish uchun quyidagi tugmani bosing:");

        // Use InlineKeyboard with WebApp URL for better Telegram integration
        InlineKeyboardMarkup keyboardMarkup = new InlineKeyboardMarkup();
        List<List<InlineKeyboardButton>> keyboard = new ArrayList<>();
        
        List<InlineKeyboardButton> row = new ArrayList<>();
        InlineKeyboardButton webAppButton = new InlineKeyboardButton();
        webAppButton.setText("\uD83C\uDF10 Web Ilovani Ochish");
        
        // Create WebApp URL with parameters
        String fullWebAppUrl = this.webAppUrl + "?phone=" + phoneNumber + "&telegram_id=" + telegramId;
        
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
            
            // Fallback: send the direct URL as text
            SendMessage fallbackMessage = new SendMessage();
            fallbackMessage.setChatId(chatId);
            fallbackMessage.setText("\uD83C\uDF10 Web ilovani ochish uchun quyidagi havolani bosing:\n\n" +
                                   this.webAppUrl + "?phone=" + phoneNumber + "&telegram_id=" + telegramId + "\n\n" +
                                   "Agar tugma ishlamasa, havolani brauzerida oching.");
            
            try {
                execute(fallbackMessage);
            } catch (TelegramApiException ex) {
                ex.printStackTrace();
            }
        }
    }

    private void handleCallbackQuery(CallbackQuery callbackQuery) {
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
        
        // Handle different callback data
        if (data.startsWith("request_phone_")) {
            // Handle phone request - send contact request message with ReplyKeyboard
            SendMessage contactMessage = new SendMessage();
            contactMessage.setChatId(chatId);
            contactMessage.setText("📱 Telefon raqamingizni ulashish uchun quyidagi tugmani bosing:");
            
            // Create contact request keyboard (this must be ReplyKeyboard)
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
            contactMessage.setReplyMarkup(keyboardMarkup);
            
            try {
                execute(contactMessage);
            } catch (TelegramApiException e) {
                e.printStackTrace();
            }
            
        } else if (data.startsWith("open_webapp_")) {
            // Parse callback data: open_webapp_phoneNumber_telegramId
            String[] parts = data.split("_");
            if (parts.length >= 4) {
                String phoneNumber = parts[2];
                String telegramId = parts[3];
                
                // Edit the message to show the web app link with clear instructions
                EditMessageText editMessage = new EditMessageText();
                editMessage.setChatId(chatId);
                editMessage.setMessageId(callbackQuery.getMessage().getMessageId());
                editMessage.setText("\uD83C\uDF10 Web ilovani ochish:\n\n" +
                                  "👆 Quyidagi havolani bosing:\n" +
                                  webAppUrl + "?phone=" + phoneNumber + "&telegram_id=" + telegramId + "\n\n" +
                                  "📱 Havolani bosganingizdan so'ng avtomatik tizimga kirasiz!\n\n" +
                                  "💡 Agar ishlamasa, havolani nusxa olib brauzeringizda oching.");
                
                try {
                    execute(editMessage);
                } catch (TelegramApiException e) {
                    e.printStackTrace();
                }
            }
        }
    }
}
