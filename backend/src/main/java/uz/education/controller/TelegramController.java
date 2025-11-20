package uz.education.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.telegram.telegrambots.meta.api.methods.BotApiMethod;
import org.telegram.telegrambots.meta.api.objects.Update;
import uz.education.services.TelegramBotService;

@RestController
@RequestMapping("/api/telegram")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TelegramController {

    private final TelegramBotService telegramBotService;

    @PostMapping("/webhook")
    public BotApiMethod<?> webhook(@RequestBody Update update) {
        try {
            System.out.println("========================================");
            System.out.println("Webhook received at: " + java.time.LocalDateTime.now());
            System.out.println("Update ID: " + (update != null ? update.getUpdateId() : "NULL"));
            if (update != null && update.hasMessage()) {
                System.out.println("Message from: " + update.getMessage().getFrom().getUserName());
                System.out.println("Message text: " + update.getMessage().getText());
                System.out.println("Chat ID: " + update.getMessage().getChatId());
            }
            System.out.println("========================================");
            
            if (update == null) {
                System.err.println("ERROR: Update is NULL!");
                return null;
            }
            
            BotApiMethod<?> result = telegramBotService.onWebhookUpdateReceived(update);
            System.out.println("Webhook processed successfully, returning: " + (result != null ? result.getClass().getSimpleName() : "null"));
            return result;
        } catch (Exception e) {
            System.err.println("ERROR in webhook endpoint: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
}
