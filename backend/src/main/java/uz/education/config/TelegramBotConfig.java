package uz.education.config;

import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.event.ContextRefreshedEvent;
import org.springframework.context.event.EventListener;
import org.telegram.telegrambots.meta.TelegramBotsApi;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;
import org.telegram.telegrambots.updatesreceivers.DefaultBotSession;
import uz.education.services.TelegramBotService;

@Configuration
@ConfigurationProperties(prefix = "telegram.bot")
@ConditionalOnProperty(name = "telegram.bot.enabled", havingValue = "true", matchIfMissing = true)
@Data
public class TelegramBotConfig {
    
    private String token;
    private String username;
    private String webhookUrl;
    private String webAppUrl;
    
    @Autowired
    private TelegramBotService telegramBotService;
    
    @EventListener(ContextRefreshedEvent.class)
    public void init() {
        try {
            // Delete existing webhook first
            System.out.println("Deleting existing webhook to use long polling...");
            try {
                org.telegram.telegrambots.meta.api.methods.updates.DeleteWebhook deleteWebhook = 
                    new org.telegram.telegrambots.meta.api.methods.updates.DeleteWebhook();
                deleteWebhook.setDropPendingUpdates(true);
                telegramBotService.execute(deleteWebhook);
                System.out.println("Webhook deleted successfully.");
            } catch (Exception e) {
                System.out.println("Note: Could not delete webhook (might not exist): " + e.getMessage());
            }
            
            // Register bot for long polling
            System.out.println("Registering bot for long polling...");
            TelegramBotsApi botsApi = new TelegramBotsApi(DefaultBotSession.class);
            botsApi.registerBot(telegramBotService);
            
            System.out.println("========================================");
            System.out.println("Telegram Bot successfully registered in Long Polling mode");
            System.out.println("Bot is now listening for updates...");
            System.out.println("========================================");
        } catch (TelegramApiException e) {
            System.err.println("Failed to register Telegram bot: " + e.getMessage());
            e.printStackTrace();
        } catch (Exception e) {
            System.err.println("Error during bot initialization: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
